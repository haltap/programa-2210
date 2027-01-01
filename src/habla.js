// La voz de Don Bigotes: la del propio aparato, en español, con cadencia de locutor de radio antigua.
// Si la voz elegida es de un servidor, no se le manda nada de lo que ella contestó.
const motor = window.speechSynthesis;
let voz = null, mudo = false, pendientes = 0, limite = 0, tanda = 0;

const NOMBRES = /jorge|ra[uú]l|pablo|diego|juan|carlos|enrique|andr[eé]s|alvaro|[aá]lvaro|tom[aá]s|gerardo|male|hombre/i;
function elegir() {
  const es = (motor?.getVoices() ?? []).filter((v) => /^es/i.test(v.lang));
  // primero las que suenan a persona («natural», «neural»), luego las de hombre y las de por aquí
  const nota = (v) => (/natural|neural|premium|enhanced|mejorada|google/i.test(v.name) ? 16 : 0) + (NOMBRES.test(v.name) ? 8 : 0) + (/es[-_](mx|us|sv|co|419)/i.test(v.lang) ? 2 : 0) + (v.localService ? 1 : 0);
  voz = es.sort((a, b) => nota(b) - nota(a))[0] ?? null;
}
if (motor) { elegir(); motor.addEventListener?.("voiceschanged", elegir); }

// el navegador solo deja hablar si la primera vez nace de un toque
export function despertar() { if (!motor) return; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; motor.speak(u); }
export function callar() { tanda++; pendientes = 0; motor?.cancel(); }
export const hablando = () => !!motor && !mudo && pendientes > 0 && Date.now() < limite;
export function enmudecer(si) { mudo = si; if (si) callar(); }
export function hablar(texto) {
  if (!motor || mudo) return false;
  voz ?? elegir();
  if (!voz) return false;
  let limpio = texto.replace(/\([^)]*\)/g, "").replace(/[♪★]/g, "");
  if (!voz.localService) limpio = limpio.replace(/«[^»]*»/g, "eso que dijo");
  limpio = limpio.replace(/[«»]/g, "").trim();
  callar();
  const mia = tanda;
  // frase por frase, y cada una con su entonación: preguntas arriba, remates con brío, apartes en voz baja
  const frases = limpio.match(/[^.!?…]+[.!?…]*/g)?.map((f) => f.trim()).filter((f) => /[a-záéíóúñ0-9]/i.test(f)) ?? [];
  pendientes = frases.length;
  limite = Date.now() + limpio.length * 110 + 3000; // por si el navegador no avisa que terminó
  frases.forEach((f, i) => {
    const u = new SpeechSynthesisUtterance(f);
    u.voice = voz; u.lang = voz.lang; u.volume = 1;
    const [tono, paso] = /\?/.test(f) ? [1.16, 0.94] : /!/.test(f) ? [1.12, 1.04] : /…$/.test(f) ? [0.82, 0.84] : i % 2 ? [0.9, 0.97] : [1.02, 0.92];
    u.pitch = tono; u.rate = paso;
    u.onend = u.onerror = () => { if (mia === tanda) pendientes--; };
    motor.speak(u);
  });
  return true;
}
