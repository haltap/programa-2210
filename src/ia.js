// La línea con Claude. Si no está conectada (o tarda), devuelve null y Don Bigotes sigue con su libreto.
const pase = new URLSearchParams(location.search).get("pase") ?? "";
const cabeceras = { "content-type": "application/json", "x-pase": pase };

export const lista = fetch("/api/don", { headers: cabeceras }).then((r) => (r.ok ? r.json() : null)).then((d) => !!d?.lista).catch(() => false);

// Casi siempre contesta en 1 a 4 segundos, pero de vez en cuando una consulta se queda colgada:
// si a los 4,5 s no hay respuesta (o falla), se lanza una segunda y gana la primera que llegue.
function consultar(datos) {
  return new Promise((fin) => {
    let lanzadas = 0, vivas = 0, reloj, listo = false;
    const termina = (d) => { if (listo) return; listo = true; clearTimeout(reloj); fin(d); };
    const lanzar = (espera) => {
      lanzadas++; vivas++;
      fetch("/api/don", { method: "POST", headers: cabeceras, body: JSON.stringify(datos), signal: AbortSignal.timeout(espera) })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(termina, () => { vivas--; if (listo) return; if (lanzadas < 2) { clearTimeout(reloj); lanzar(7500); } else if (!vivas) termina(null); });
    };
    lanzar(11000);
    reloj = setTimeout(() => lanzadas < 2 && lanzar(7500), 4500);
  });
}

export async function pedir(datos) {
  if (!(await lista)) return null;
  try {
    const d = await consultar(datos);
    if (!d) return null;
    const bien = d.gradas?.opciones?.length >= 2;
    return { tono: d.tono, replica: d.replica || null, gradas: bien ? { pregunta: d.gradas.pregunta, opciones: d.gradas.opciones.slice(0, 3).map((o) => [o.texto, o.replica, o.cierre, Math.max(-3, Math.min(10, o.sube))]) } : null };
  } catch { return null; }
}
