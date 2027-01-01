// Lo que ella contesta y la carta que deja le llegan por correo a quien la invitó (web3forms).
// La clave de web3forms es pública por diseño: solo sirve para escribirle a su dueño.
const CLAVE = "74788b36-491d-4125-bb32-a01524a2bae7";
const COLA = "22.10-por-enviar";
const enCasa = /^(localhost|127\.0\.0\.1)$/.test(location.hostname); // probando en la computadora no se manda nada

const leer = () => { try { return JSON.parse(localStorage.getItem(COLA)) ?? []; } catch { return []; } };
const guardar = (cola) => { try { localStorage.setItem(COLA, JSON.stringify(cola)); } catch {} };
let memoria = leer(), ocupado = null;

async function mandar(carta) {
  if (enCasa) { console.info("[correo de prueba, no enviado]", JSON.stringify(carta)); return true; }
  try {
    const r = await fetch("https://api.web3forms.com/submit", {
      method: "POST", keepalive: true, signal: AbortSignal.timeout(20000),
      referrerPolicy: "origin", // el servicio exige saber desde qué sitio llega
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ access_key: CLAVE, from_name: "22.10", ...carta }),
    });
    return r.ok && String((await r.json()).success) !== "false";
  } catch { return false; }
}

// lo que no salga (sin señal, por ejemplo) se queda guardado y sale la próxima vez
function vaciar() {
  return (ocupado ??= (async () => {
    while (memoria.length && (await mandar(memoria[0]))) { memoria.shift(); guardar(memoria); }
    return !memoria.length;
  })().finally(() => (ocupado = null)));
}
export function enviar(asunto, datos) {
  memoria.push({ subject: asunto, ...datos }); guardar(memoria);
  return vaciar();
}
addEventListener("online", vaciar);
vaciar();
