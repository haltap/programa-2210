// La voz de Don Bigotes: la del propio aparato, en español, cálida y un poco cantarina.
// Si la única voz disponible es de un servidor, no se le manda nada de lo que ella contestó.
const motor = window.speechSynthesis;
let voz = null, mudo = false;

const NOMBRES = /jorge|ra[uú]l|pablo|diego|juan|carlos|enrique|andr[eé]s|alvaro|[aá]lvaro|male|hombre/i;
function elegir() {
  const es = (motor?.getVoices() ?? []).filter((v) => /^es/i.test(v.lang));
  const nota = (v) => (v.localService ? 8 : 0) + (NOMBRES.test(v.name) ? 4 : 0) + (/es[-_](mx|us|sv|co|419)/i.test(v.lang) ? 2 : 0) + (/natural|premium|enhanced|mejorada/i.test(v.name) ? 1 : 0);
  voz = es.sort((a, b) => nota(b) - nota(a))[0] ?? null;
}
if (motor) { elegir(); motor.addEventListener?.("voiceschanged", elegir); }

// el navegador solo deja hablar si la primera vez nace de un toque
export function despertar() { if (!motor) return; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; motor.speak(u); }
export function callar() { motor?.cancel(); }
export const hablando = () => !!motor && !mudo && motor.speaking;
export function enmudecer(si) { mudo = si; if (si) callar(); }
export function hablar(texto) {
  if (!motor || mudo) return false;
  voz ?? elegir();
  if (!voz) return false;
  let limpio = texto.replace(/\([^)]*\)/g, "").replace(/[♪★]/g, "");
  if (!voz.localService) limpio = limpio.replace(/«[^»]*»/g, "eso que dijo");
  motor.cancel();
  const u = new SpeechSynthesisUtterance(limpio.replace(/[«»]/g, "").trim());
  u.voice = voz; u.lang = voz.lang; u.pitch = 1.05; u.rate = 0.86; u.volume = 1;
  motor.speak(u);
  return true;
}
