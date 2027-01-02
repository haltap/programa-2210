// La línea con Claude. Si no está conectada (o tarda), devuelve null y Don Bigotes sigue con su libreto.
const pase = new URLSearchParams(location.search).get("pase") ?? "";
const cabeceras = { "content-type": "application/json", "x-pase": pase };

export const lista = fetch("/api/don", { headers: cabeceras }).then((r) => (r.ok ? r.json() : null)).then((d) => !!d?.lista).catch(() => false);

export async function pedir(datos) {
  if (!(await lista)) return null;
  try {
    const r = await fetch("/api/don", { method: "POST", headers: cabeceras, body: JSON.stringify(datos), signal: AbortSignal.timeout(11000) });
    if (!r.ok) return null;
    const d = await r.json();
    const bien = d.gradas?.opciones?.length >= 2;
    return { tono: d.tono, replica: d.replica || null, gradas: bien ? { pregunta: d.gradas.pregunta, opciones: d.gradas.opciones.slice(0, 3).map((o) => [o.texto, o.replica, o.cierre, Math.max(-3, Math.min(10, o.sube))]) } : null };
  } catch { return null; }
}
