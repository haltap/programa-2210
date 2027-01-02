// Sonidos grabados (src/sonidos, ver CREDITOS.md) y algún efecto breve hecho en el momento.
let ctx = null, salida = null, mudo = false;

export function activar() {
  if (ctx) return ctx.resume();
  ctx = new AudioContext(); salida = ctx.createGain(); salida.gain.value = mudo ? 0 : 0.8; salida.connect(ctx.destination);
  for (const n of GRABADOS) traer(n);
}
const GRABADOS = ["aplauso", "ovacion", "risa", "gasp1", "gasp2", "gasp3", "ooh", "redoble", "telefono", "campana", "publico", "puerta", "corredera", "pasos", "logro", "maullido1", "maullido2", "maullido3", "ascensor", "apertura"];
const cintas = new Map();
function traer(n) {
  if (!cintas.has(n)) cintas.set(n, fetch(new URL(`./sonidos/${n}.mp3`, import.meta.url)).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null));
  return cintas.get(n);
}
// pone una grabación; «dura» la recorta con un fundido, «destino» permite cortarla después
function poner(nombre, { ini = 0, fuerza = 1, ritmo = 1, desde = 0, dura = 0, destino = salida, bucle = false, entra = 0.03, cae = 0.5 } = {}) {
  if (!ctx) return null;
  const cuando = ctx.currentTime + ini, g = ctx.createGain(), mando = { parar: () => {} };
  let cortado = false;
  mando.parar = (en = 0.4) => { cortado = true; const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, en / 3); setTimeout(() => g.disconnect(), en * 1000 + 200); };
  traer(nombre).then((b) => {
    if (!b || cortado || (!bucle && ctx.currentTime > cuando + 1.5)) return;
    const f = ctx.createBufferSource(); f.buffer = b; f.loop = bucle; f.playbackRate.value = ritmo;
    const t = Math.max(cuando, ctx.currentTime), todo = (b.duration - desde) / ritmo, largo = Math.min(dura || todo, todo); // el fundido de salida nunca pasa del final de la cinta
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(fuerza, t + Math.min(entra, largo * 0.4));
    if (!bucle) { g.gain.setValueAtTime(fuerza, t + Math.max(Math.min(entra, largo * 0.4), largo - cae)); g.gain.linearRampToValueAtTime(0.0001, t + largo); }
    f.connect(g).connect(destino); f.start(t, desde); if (!bucle) f.stop(t + largo + 0.05);
  });
  return mando;
}
export function silenciar() { mudo = !mudo; if (salida) salida.gain.value = mudo ? 0 : 0.8; return mudo; }

function nota(f, ini, dura, fuerza, tipo = "triangle", fin = f) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + ini;
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(fin, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(salida); o.start(t); o.stop(t + dura + 0.05);
}
function soplo(ini, dura, f, fuerza) {
  const n = Math.ceil(ctx.sampleRate * dura), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; filtro.type = "bandpass"; filtro.frequency.value = f; filtro.Q.value = 0.8; g.gain.value = fuerza;
  s.connect(filtro).connect(g).connect(salida); s.start(ctx.currentTime + ini);
}

// ---- el público, grabado de verdad ----
const azar = (a, b) => a + Math.random() * (b - a);
// las reacciones suben y bajan como un público de verdad, y la que llega releva con suavidad a la anterior
let gente = [];
function reaccion(nombre, o) {
  gente.forEach((m) => m.parar(1.1));
  gente = [poner(nombre, o)].filter(Boolean);
}
export const aplaudir = (s = 2.5) => reaccion("aplauso", { fuerza: 0.8, dura: s + 1.6, entra: 0.45, cae: 1.5 });
export const reir = (s = 1.8) => reaccion("risa", { fuerza: 0.85, dura: s + 1.4, entra: 0.25, cae: 1.1 });
export const ooh = () => reaccion("ooh", { fuerza: 0.8, dura: 2.8, entra: 0.3, cae: 1.1 });
export const asombro = () => { gente.forEach((m) => m.parar(0.8)); gente = ["gasp1", "gasp2", "gasp3", "gasp1", "gasp3"].map((n, i) => poner(n, { ini: i * 0.06, ritmo: azar(0.88, 1.14), fuerza: 0.5, entra: 0.1, cae: 0.6 })).filter(Boolean); };
export const ternura = () => reaccion("ooh", { ritmo: 0.9, fuerza: 0.55, dura: 3, entra: 0.4, cae: 1.3 });
export const ovacion = (s = 3.5) => reaccion("ovacion", { fuerza: 0.95, dura: s + 2.2, entra: 0.6, cae: 2 });
// «awww»: varias voces de la grada, cada una en su tono, que suben tantito y se derriten
export function aww() {
  if (!ctx) return;
  gente.forEach((m) => m.parar(0.8)); gente = [];
  const t = ctx.currentTime + 0.05;
  for (let i = 0; i < 9; i++) {
    const base = [196, 220, 247, 294, 330, 392][i % 6] * azar(0.97, 1.03), ini = t + azar(0, 0.16), o = ctx.createOscillator(), g = ctx.createGain(), vib = ctx.createOscillator(), hondo = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(base, ini); o.frequency.linearRampToValueAtTime(base * 1.16, ini + 0.35); o.frequency.exponentialRampToValueAtTime(base * 0.8, ini + 1.9);
    vib.frequency.value = azar(4.5, 6); hondo.gain.value = base * 0.014; vib.connect(hondo).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, ini); g.gain.linearRampToValueAtTime(0.06, ini + 0.35); g.gain.setTargetAtTime(0.0001, ini + 1.1, 0.35);
    for (const [f1, f2, k] of [[730, 420, 1], [1150, 800, 0.5]]) { const fil = ctx.createBiquadFilter(), n = ctx.createGain(); fil.type = "bandpass"; fil.Q.value = 5; n.gain.value = k; fil.frequency.setValueAtTime(f1, ini); fil.frequency.linearRampToValueAtTime(f2, ini + 1.5); o.connect(fil).connect(n).connect(g); } // la boca pasa de «a» a «u»
    g.connect(salida); o.start(ini); vib.start(ini); o.stop(ini + 2.4); vib.stop(ini + 2.4);
  }
}
// una tos seca: dos golpes de aire con un poco de garganta
export function tos() {
  if (!ctx) return;
  for (const [ini, k] of [[0, 1], [0.24, 0.65]]) { soplo(ini, 0.14, 900, 1.1 * k); soplo(ini, 0.09, 2600, 0.5 * k); voz(ini, 0.11, [210, 130], { fuerza: 0.16 * k, boca: 650, cierra: 400 }); }
}
export function silencioIncomodo() {
  if (!ctx) return;
  gente.forEach((m) => m.parar(0.35)); gente = [];
  if (rumor) rumor.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  ocupada = Math.max(ocupada, ctx.currentTime + 3.6); // hasta la música se calla
  setTimeout(tos, 900);
  for (const ini of [1.7, 2.5]) for (let i = 0; i < 4; i++) nota(4300, ini + i * 0.07, 0.04, 0.05, "sine"); // grillo
}
// baja la música poco a poco, sin tijeretazo
export function desvanecer(s = 5) {
  if (!ctx) return;
  cinta?.parar(s); cinta = null;
  const viejos = sonando; sonando = [];
  for (const g of viejos) g.gain.setTargetAtTime(0, ctx.currentTime, s / 3);
  setTimeout(() => viejos.forEach((g) => g.disconnect()), s * 1000);
  ocupada = ctx.currentTime + s * 0.4; // la del vestíbulo va entrando mientras esta se despide
}
export const telefono = () => poner("telefono", { fuerza: 0.7, dura: 1.4 });
export const campana = () => poner("campana", { fuerza: 0.5 });
export const redoble = () => poner("redoble", { fuerza: 0.7 });
export const cortinilla = () => poner("logro", { fuerza: 0.5 });
// un solo paso, recortado de la grabación de tacones
let golpes = null;
export const paso = (suelo = "madera") => {
  if (!ctx) return;
  traerGolpes();
  if (!golpes?.length) return;
  const v = { calle: [1, 0.35], marmol: [1.08, 0.32], madera: [0.88, 0.4], alfombra: [0.7, 0.16] }[suelo] ?? [0.9, 0.35];
  poner("pasos", { desde: golpes[Math.floor(Math.random() * golpes.length)], dura: 0.22, ritmo: v[0], fuerza: v[1] });
};
function traerGolpes() {
  if (golpes) return;
  golpes = [];
  traer("pasos").then((b) => {
    if (!b) return;
    const d = b.getChannelData(0); let alto = 0;
    for (let i = 0; i < d.length; i++) alto = Math.max(alto, Math.abs(d[i]));
    for (let i = 0; i < d.length - b.sampleRate * 0.3; i++) if (Math.abs(d[i]) > alto * 0.35) { golpes.push(Math.max(0, i / b.sampleRate - 0.01)); i += Math.round(b.sampleRate * 0.32); }
  });
}
export const puerta = () => poner("puerta", { fuerza: 0.5, dura: 1.6 });
export const reja = () => poner("corredera", { fuerza: 0.45, dura: 1.4 });
export const motor = () => {};
// los demás gatos no dicen palabras: maúllan, cada uno en su tono
let ultimoBalbuceo = 0;
export function balbuceo(letras = 30, tono = 1, fuerza = 0.07) {
  if (!ctx || ctx.currentTime < ultimoBalbuceo) return;
  ultimoBalbuceo = ctx.currentTime + 1.6;
  const f = fuerza * 5, voz = VOCES[(turno = (turno + 1 + Math.floor(Math.random() * 3)) % VOCES.length)];
  voz(tono * azar(0.9, 1.12), f);
}

// voz de gato hecha en el momento: un tono con «boca» (filtro) que se abre o se cierra, y temblor opcional
function voz(ini, dura, alturas, { fuerza = 0.2, boca = 1400, cierra = boca, tipo = "sawtooth", temblor = 0, hondo = 0.9 } = {}) {
  const t = ctx.currentTime + ini, o = ctx.createOscillator(), filtro = ctx.createBiquadFilter(), g = ctx.createGain(), pulso = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(alturas[0], t);
  alturas.slice(1).forEach((h, i) => o.frequency.linearRampToValueAtTime(h, t + (dura * (i + 1)) / (alturas.length - 1)));
  filtro.type = "bandpass"; filtro.Q.value = 2.2; filtro.frequency.setValueAtTime(boca, t); filtro.frequency.linearRampToValueAtTime(cierra, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + Math.min(0.06, dura / 4)); g.gain.setTargetAtTime(0.0001, t + dura * 0.7, dura / 9);
  if (temblor) { const l = ctx.createOscillator(), n = ctx.createGain(); l.type = "square"; l.frequency.value = temblor; n.gain.value = hondo / 2; pulso.gain.value = 1 - hondo / 2; l.connect(n).connect(pulso.gain); l.start(t); l.stop(t + dura); }
  o.connect(filtro).connect(pulso).connect(g).connect(salida); o.start(t); o.stop(t + dura + 0.05);
}
const maullidoGrabado = (k, f) => poner("maullido" + (1 + Math.floor(Math.random() * 3)), { ritmo: k, fuerza: f });
export const ronroneo = (k = 1, f = 0.35) => { if (!ctx) return; for (let i = 0; i < 2; i++) voz(i * 0.75, 0.65, [52 * k, 58 * k, 50 * k], { fuerza: f * (i ? 0.8 : 1), boca: 180, cierra: 150, temblor: 25 * k, hondo: 1 }); };
const VOCES = [
  maullidoGrabado,
  (k, f) => ronroneo(k, f),
  (k, f) => { voz(0, 0.12, [520 * k, 900 * k], { fuerza: f * 0.5, temblor: 28 }); voz(0.14, 0.18, [640 * k, 1150 * k], { fuerza: f * 0.55, temblor: 30 }); }, // trino: «prrr-uí»
  (k, f) => { voz(0, 0.9, [150 * k, 190 * k, 120 * k], { fuerza: f * 0.45, boca: 500, cierra: 300, temblor: 19, hondo: 0.7 }); }, // gruñido bajito
  (k) => { soplo(0, 0.55, 5200 * k, 0.28); soplo(0.02, 0.4, 2600 * k, 0.16); }, // bufido
  (k, f) => { for (let i = 0; i < 6; i++) voz(i * 0.075, 0.045, [760 * k, 520 * k], { fuerza: f * 0.35, boca: 2200, tipo: "square" }); }, // castañeteo: «ek-ek-ek»
  (k, f) => voz(0, 1.1, [380 * k, 620 * k, 560 * k, 300 * k], { fuerza: f * 0.45, boca: 900, cierra: 1900 }), // «miaaau» largo y quejón
  (k, f) => voz(0, 0.22, [700 * k, 980 * k, 760 * k], { fuerza: f * 0.4, boca: 1800, cierra: 1200, tipo: "triangle" }), // «mip» cortito
];
let turno = 0;
// un foco que chisporrotea antes de fallar
export const chispa = () => { if (!ctx) return; for (let i = 0; i < 7; i++) soplo(Math.random() * 0.7, 0.03, 5200, 0.14); nota(100, 0, 0.8, 0.04, "sawtooth", 96); };
// el rumor del estudio: gente de verdad conversando, que crece al acercarse
let rumor = null;
export function murmullo(fuerza) {
  if (!ctx) return;
  if (!rumor) { if (!fuerza) return; rumor = ctx.createGain(); rumor.gain.value = 0; rumor.connect(salida); poner("publico", { destino: rumor, bucle: true }); }
  rumor.gain.setTargetAtTime(fuerza * 0.3, ctx.currentTime, 0.4);
}

// música de ascensor: suena desde la caja, más fuerte cuanto más cerca (0 lejos, 1 dentro)
let hilo = null, volHilo = null, cercania = 0;
export function musicaAscensor(k) {
  if (!ctx) return;
  cercania = k;
  if (k <= 0.005) { if (hilo) { hilo.parar(1.2); hilo = volHilo = null; } return; }
  if (!hilo) { volHilo = ctx.createGain(); volHilo.gain.value = 0; volHilo.connect(salida); hilo = poner("ascensor", { destino: volHilo, bucle: true }); }
  volHilo.gain.setTargetAtTime(0.38 * k, ctx.currentTime, 0.3);
}

/* ---------- la música de fondo: compuesta aquí, nota por nota (propia, sin derechos de nadie), una por cada rincón ---------- */
const hz = (n) => 440 * 2 ** ((n - 69) / 12); // de nota MIDI a frecuencia
function timbre(bus, clase, n, t, dura, v) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = clase === "bajo" || clase === "piano" ? "triangle" : "sine"; o.frequency.value = hz(n);
  const ataque = clase === "colchon" ? dura * 0.35 : 0.012;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dura + 0.05);
  const sobre = { piano: [12, 0.22], campanita: [24, 0.18], vibra: [19, 0.12] }[clase]; // un armónico que le da cuerpo
  if (sobre) { const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.frequency.value = hz(n + sobre[0]); g2.gain.setValueAtTime(v * sobre[1], t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dura * 0.45); o2.connect(g2).connect(bus); o2.start(t); o2.stop(t + dura * 0.5); }
}
function escobilla(bus, t, v, f = 5200, dura = 0.07) {
  if (!blanco) { blanco = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = blanco.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), fil = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = blanco; fil.type = "bandpass"; fil.frequency.value = f; fil.Q.value = 0.9;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  s.connect(fil).connect(g).connect(bus); s.start(t, Math.random() * 0.8, dura + 0.02);
}
let blanco = null;
// cada tema: pulso (segundos), tiempos por compás, acordes [bajo, notas] y una melodía (grado del acorde o null) por corcheas
const _ = null;
const FONDOS = {
  calle: { pulso: 0.82, tiempos: 4, timbre: "vibra", bajo: "camina", ritmo: "escobillas", melodia: [_, _, 2, _, _, 3, 1, _, _, _, 0, _, 2, _, _, _],
    acordes: [[38, [65, 69, 72, 76]], [43, [65, 67, 70, 74]], [36, [64, 67, 71, 74]], [45, [61, 67, 70, 73]]] },
  vestibulo: { pulso: 0.56, tiempos: 3, timbre: "piano", bajo: "vals", ritmo: "nada", melodia: [3, _, 2, 1, _, _, 0, _, 1, 2, _, _],
    acordes: [[45, [60, 64, 69, 72]], [41, [60, 65, 69, 72]], [38, [62, 65, 69, 74]], [40, [62, 64, 68, 71]]] },
  planta2: { pulso: 0.52, tiempos: 4, timbre: "piano", bajo: "salta", ritmo: "chasquido", melodia: [0, _, 1, _, 2, 1, _, _, 3, _, 2, _, 1, _, 0, _],
    acordes: [[43, [62, 67, 71, 74]], [40, [64, 67, 71, 76]], [36, [64, 67, 72, 76]], [38, [62, 66, 69, 72]]] },
  balcon: { pulso: 0.92, tiempos: 4, timbre: "vibra", bajo: "largo", ritmo: "nada", arpegio: true, melodia: [_, _, _, _, 3, _, _, _, _, _, 2, _, _, _, _, _],
    acordes: [[41, [65, 69, 72, 76]], [40, [64, 67, 71, 74]], [38, [65, 69, 72, 74]], [36, [64, 67, 71, 74]]] },
  pasillo: { pulso: 0.66, tiempos: 4, timbre: "campanita", bajo: "ronda", ritmo: "escobillas", melodia: [_, 2, _, _, _, 1, _, 0, _, _, 3, _, _, _, _, _],
    acordes: [[40, [64, 67, 71, 74]], [40, [64, 67, 70, 73]], [36, [64, 67, 72, 74]], [35, [63, 66, 69, 72]]] },
  camerino: { pulso: 0.74, tiempos: 4, timbre: "campanita", bajo: "largo", ritmo: "nada", arpegio: true, melodia: [2, _, 3, _, 1, _, _, _, 0, _, 1, _, 2, _, _, _],
    acordes: [[36, [72, 76, 79, 83]], [45, [72, 76, 81, 84]], [41, [72, 77, 81, 84]], [43, [71, 74, 79, 83]]] },
  artista: { pulso: 0.6, tiempos: 4, timbre: "piano", bajo: "salta", ritmo: "escobillas", melodia: [1, 2, _, 3, _, _, 2, _, 0, _, 1, _, _, _, _, _],
    acordes: [[39, [63, 67, 70, 74]], [44, [63, 68, 72, 75]], [41, [65, 68, 72, 75]], [46, [62, 65, 68, 72]]] },
  // la entrevista: trío de jazz con platillo, contrabajo caminando, piano a contratiempo y vibráfono (ii-V-I, composición propia)
  plato: { pulso: 0.5, tiempos: 4, timbre: "vibra", bajo: "camina", ritmo: "jazz", melodia: [
      _, _, 2, 3, _, 1, _, _, 0, _, _, _, _, _, _, _, _, 1, 2, _, 3, _, 2, 1, _, _, _, _, _, _, _, _,
      3, _, _, 2, _, _, 1, _, 2, _, 0, _, _, _, _, _, _, _, _, _, 0, 1, 2, 3, _, _, 2, _, _, _, _, _],
    acordes: [[38, [65, 69, 72, 76]], [43, [65, 69, 71, 76]], [36, [64, 67, 71, 74]], [45, [61, 67, 70, 73]], [40, [62, 67, 71, 74]], [45, [61, 64, 67, 72]], [38, [65, 69, 72, 74]], [43, [65, 69, 71, 74]]] },
};
let fondo = null, ocupada = 0; // «ocupada»: hasta cuándo suena otra música (la apertura o una entrada) y esta calla
// la canción de la limusina no se corta al entrar: sigue bajita en el vestíbulo, las plantas y los pasillos
const DE_LIMO = new Set(["vestibulo", "planta2", "balcon", "pasillo", "entrevista"]);
let limo = null, enAuto = false;
function ponerLimo(fuerza) {
  if (limo) return;
  limo = ctx.createGain(); limo.gain.value = fuerza; limo.connect(salida);
  poner("apertura", { destino: limo, bucle: true, entra: 1.2 });
}
export function limusina() {
  if (!ctx) return;
  callar(); ponerLimo(0.55); enAuto = true;
  limo.gain.setTargetAtTime(0.55, ctx.currentTime, 0.2);
}
export const bajarLimusina = () => { enAuto = false; };
export function ambiente(zona, fuerza = 1) {
  if (!ctx) return;
  const ahora = ctx.currentTime;
  if (DE_LIMO.has(zona) && !enAuto) ponerLimo(0);
  limo?.gain.setTargetAtTime(ahora < ocupada ? 0 : enAuto ? 0.55 : DE_LIMO.has(zona) ? (zona === "entrevista" ? 0.09 : 0.17) * Math.max(0, 1 - cercania * 1.2) : 0, ahora, enAuto ? 0.2 : 1.6);
  if (enAuto || DE_LIMO.has(zona)) zona = null; // mientras suena ella, no hace falta otra
  if (fondo?.zona !== zona) {
    if (fondo) { const viejo = fondo.bus; viejo.gain.setTargetAtTime(0, ahora, 0.6); setTimeout(() => viejo.disconnect(), 3500); }
    fondo = null;
    if (!zona) return;
    const bus = ctx.createGain(); bus.gain.value = 0; bus.connect(salida);
    fondo = { zona, bus, paso: 0, cuando: ahora + 0.1 };
  }
  if (!fondo) return;
  fondo.bus.gain.setTargetAtTime(ahora < ocupada ? 0 : fuerza * Math.max(0, 1 - cercania * 1.2), ahora, 0.7);
  const T = FONDOS[zona], medio = T.pulso / 2, porCompas = T.tiempos * 2;
  if (fondo.cuando < ahora) fondo.cuando = ahora + 0.05;
  while (fondo.cuando < ahora + 0.4) {
    const i = fondo.paso++, t = fondo.cuando, en = i % porCompas, [raiz, notas] = T.acordes[Math.floor(i / porCompas) % T.acordes.length], b = fondo.bus;
    fondo.cuando += medio * (T.ritmo === "jazz" ? (i % 2 ? 0.72 : 1.28) : T.ritmo === "escobillas" ? (i % 2 ? 0.84 : 1.16) : 1); // con un poco de columpio
    if (en === 0) for (const n of notas.slice(0, 3)) timbre(b, "colchon", n - 12, t, medio * porCompas * 1.05, 0.018);
    if (T.bajo === "camina" && en % 2 === 0) timbre(b, "bajo", raiz + [0, 7, 10, 7][en / 2], t, T.pulso * 0.9, 0.11);
    if (T.bajo === "vals") { if (en === 0) timbre(b, "bajo", raiz, t, T.pulso, 0.12); else if (en % 2 === 0) for (const n of notas.slice(0, 3)) timbre(b, "piano", n - 12, t, T.pulso * 0.7, 0.022); }
    if (T.bajo === "salta" && (en === 0 || en === 3 || en === 4 || en === 6)) timbre(b, "bajo", raiz + (en === 4 ? 7 : en === 6 ? 12 : 0), t, T.pulso * 0.6, 0.09);
    if (T.bajo === "largo" && en === 0) timbre(b, "bajo", raiz, t, T.pulso * 3.6, 0.08);
    if (T.bajo === "ronda" && en % 2 === 0) timbre(b, "bajo", raiz + [0, 0, 3, 2][en / 2], t, T.pulso * 0.55, 0.1);
    if (T.ritmo === "escobillas" && en % 2) escobilla(b, t, 0.022);
    if (T.ritmo === "escobillas" && en % 4 === 2) escobilla(b, t, 0.035, 2600, 0.16);
    if (T.ritmo === "chasquido" && en % 4 === 2) escobilla(b, t, 0.06, 1800, 0.04);
    if (T.ritmo === "jazz") {
      if (en % 2 === 0) escobilla(b, t, 0.03, 7600, 0.22); // el platillo marca el pulso
      if (en % 4 === 3) escobilla(b, t, 0.022, 8200, 0.1);
      if (en % 4 === 2) escobilla(b, t, 0.035, 2400, 0.18); // escobillas en 2 y 4
      if (en === 3 || en === 6) for (const n of notas) timbre(b, "piano", n - 12, t, T.pulso * 0.55, 0.026);
    }
    if (T.arpegio && en % 2 === 0) timbre(b, T.timbre, notas[(en / 2) % notas.length], t, T.pulso * 1.6, 0.03);
    const g = T.melodia[i % T.melodia.length];
    if (g !== null) timbre(b, T.timbre, notas[g] + (T.arpegio ? 0 : 12), t, T.pulso * (T.timbre === "vibra" ? 2.2 : 1.3), 0.05);
  }
}
/* ---------- la canción del elenco: jazz de persecución, compuesto aquí y medido a la animación (un pulso = 0,4 s, como sus cortes) ---------- */
let jarana = null;
// re menor: bajo caminante (cuatro pulsos por compás), acorde de metales y dos vueltas de melodía en corcheas
const COMPASES = [[[38, 41, 43, 44], [62, 65, 69, 72]], [[45, 44, 43, 41], [62, 65, 69, 72]], [[43, 46, 48, 49], [62, 65, 67, 70]], [[45, 49, 52, 44], [61, 64, 67, 70]],
  [[38, 45, 44, 43], [62, 65, 69, 72]], [[46, 50, 53, 52], [62, 65, 69, 70]], [[40, 43, 46, 44], [62, 64, 67, 70]], [[45, 43, 41, 37], [61, 64, 67, 70]]];
const TEMA = [
  74, 0, 0, 74, 77, 0, 76, 0, 74, 0, 72, 69, 0, 0, 0, 0, 74, 0, 0, 74, 79, 0, 77, 0, 76, 0, 73, 69, 0, 0, 0, 0,
  74, 77, 81, 0, 80, 0, 81, 0, 82, 0, 81, 77, 0, 74, 0, 0, 76, 79, 82, 0, 81, 0, 79, 0, 81, 0, 0, 80, 81, 0, 0, 0,
  86, 0, 86, 84, 0, 81, 0, 0, 86, 0, 86, 84, 0, 89, 0, 0, 82, 81, 79, 77, 79, 0, 74, 0, 73, 76, 79, 82, 85, 0, 88, 0,
];
// un metal: dientes de sierra con la boca que se abre y se cierra
function metal(bus, n, t, dura, v) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = o2.type = "sawtooth"; o.frequency.value = hz(n); o2.frequency.value = hz(n) * 1.007;
  f.type = "lowpass"; f.Q.value = 3; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(3400, t + 0.05); f.frequency.setTargetAtTime(900, t + 0.06, dura / 3);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.025); g.gain.setTargetAtTime(0.0001, t + dura * 0.75, dura / 7);
  o.connect(f); o2.connect(f); f.connect(g).connect(bus); o.start(t); o2.start(t); o.stop(t + dura + 0.2); o2.stop(t + dura + 0.2);
}
export function fiesta() {
  if (!ctx || jarana) return;
  callar();
  ocupada = Infinity; // mientras suena, la música de los rincones calla
  const bus = ctx.createGain(), tope = ctx.createDynamicsCompressor(); bus.gain.value = 0.85; bus.connect(tope).connect(salida);
  const t0 = ctx.currentTime + 0.05, CORCHEA = 0.2;
  // «3, 2, 1»: tres golpes secos que suben, uno por número
  [50, 53, 57].forEach((n, k) => { const t = t0 + k * 0.4; escobilla(bus, t, 0.5, 120, 0.25); for (const x of [0, 7, 12]) metal(bus, n + x, t, 0.22, 0.07); });
  // la entrada del título
  const t1 = t0 + 1.2;
  for (const x of [62, 65, 69, 74]) metal(bus, x, t1, 1.5, 0.06);
  escobilla(bus, t1, 0.45, 6500, 1.6); escobilla(bus, t1, 0.6, 90, 0.4);
  for (let k = 0; k < 12; k++) escobilla(bus, t1 + 1.6 + k * 0.066, 0.05 + k * 0.014, 1900, 0.06); // redoble que lanza el tema
  let i = 0, cuando = t1 + 2.4;
  const golpe = () => {
    if (cuando < ctx.currentTime) cuando = ctx.currentTime + 0.05;
    while (cuando < ctx.currentTime + 0.5) {
      const en = i % 8, compas = Math.floor(i / 8), [bajos, acorde] = COMPASES[compas % 8], t = cuando, n = TEMA[i % TEMA.length];
      if (en % 2 === 0) { const b = bajos[en / 2]; timbre(bus, "bajo", b, t, 0.36, 0.24); escobilla(bus, t, 0.09, 7800, 0.18); } // contrabajo y platillo
      if (en % 4 === 3) escobilla(bus, t, 0.07, 8200, 0.08);
      if (en % 4 === 2) { escobilla(bus, t, 0.17, 1800, 0.08); } // caja en 2 y 4
      if (en === 0 || en === 4) escobilla(bus, t, 0.22, 110, 0.13);
      if (en === 3 || (en === 6 && compas % 2)) for (const x of acorde) metal(bus, x - 12, t, 0.15, 0.028); // los metales, a contratiempo
      if (n) metal(bus, n, t, TEMA[(i + 1) % TEMA.length] ? 0.17 : 0.36, 0.075); // la trompeta lleva el tema
      if (compas % 8 === 7 && en === 6) { for (const x of acorde) metal(bus, x, t, 0.5, 0.05); escobilla(bus, t, 0.3, 6000, 0.7); }
      i++; cuando += en % 2 ? CORCHEA * 0.82 : CORCHEA * 1.18; // con columpio, sin perder el pulso
    }
  };
  golpe();
  jarana = { bus, reloj: setInterval(golpe, 120) };
}
// cada cambio de escena suena: platillo y bombo
export function corte() {
  if (!jarana) return;
  const t = ctx.currentTime;
  escobilla(jarana.bus, t, 0.24, 5200, 0.45); escobilla(jarana.bus, t, 0.35, 100, 0.18);
}
function pararFiesta() {
  if (!jarana) return;
  clearInterval(jarana.reloj); const b = jarana.bus; jarana = null;
  b.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(() => b.disconnect(), 900);
}

// música de cada entrada, hecha nota por nota
let sonando = [];
let cinta = null;
export function callar() { pararFiesta(); ocupada = 0; sonando.forEach((g) => g.disconnect()); sonando = []; cinta?.parar(0.3); cinta = null; }
export function musica(estilo, s = 10) {
  if (!ctx) return;
  callar();
  ocupada = ctx.currentTime + s;
  if (estilo === "opening" || estilo === "jazz") { cinta = poner("apertura", { fuerza: 0.55, dura: s }); return; }
  const bus = ctx.createGain(); bus.connect(salida); sonando.push(bus);
  const real = salida; salida = bus;
  const bombo = (t) => nota(140, t, 0.18, 0.28, "sine", 45), caja = (t) => soplo(t, 0.12, 1900, 0.22), plato = (t) => soplo(t, 0.04, 7000, 0.12);
  const temas = {
    baile: { paso: 0.24, f: (i, t) => { if (i % 2 === 0) bombo(t); if (i % 4 === 2) caja(t); plato(t); nota([196, 196, 233, 262][Math.floor(i / 4) % 4], t, 0.2, 0.08, "square"); if (i % 3 === 0) nota([587, 698, 784, 880][i % 4], t, 0.18, 0.05); } },
    seis: { paso: 0.28, f: (i, t) => { if (i % 4 === 0) nota(70, t, 0.5, 0.35, "sine", 55); if (i % 4 === 2) caja(t); plato(t); if (i % 8 === 6) { nota(660, t, 0.16, 0.14, "square"); nota(770, t + 0.18, 0.22, 0.14, "square"); } } },
    salto: { paso: 0.315, f: (i, t) => { if (i % 2 === 0) { bombo(t); nota(260, t, 0.24, 0.09, "triangle", 780); } else caja(t); nota([523, 659, 784, 659][i % 4], t, 0.16, 0.06, "square"); } },
    seria: { paso: 0.75, f: (i, t) => { nota(55, t, 0.75, 0.16, "sawtooth"); if (i % 2 === 0) { bombo(t); bombo(t + 0.24); } if (i % 4 === 3) nota(415, t, 1.4, 0.05, "sine", 392); } },
    jazz: { paso: 0.187, f: (i, t) => { // contrabajo caminando, escobillas y metales a contratiempo
      const bajo = [98, 110, 117, 123, 131, 123, 117, 104][Math.floor(i / 2) % 8];
      if (i % 2 === 0) { nota(bajo, t, 0.32, 0.22, "triangle"); plato(t); } else { plato(t + 0.04); soplo(t + 0.04, 0.09, 3200, 0.09); }
      if (i % 8 === 4) caja(t);
      if (i % 16 === 7 || i % 16 === 10) for (const f of [392, 466, 587, 698]) nota(f, t, i % 16 === 10 ? 0.5 : 0.14, 0.05, "sawtooth", f * 1.01);
      if (i % 32 >= 24) nota([784, 880, 932, 1047, 932, 880, 784, 698][i % 8], t, 0.16, 0.07, "square");
    } },
    // apertura: contrabajo a la carrera, metales, batería rota y un sintetizador de neón
    opening: { paso: 0.1, f: (i, t) => {
      const bajo = [73, 87, 98, 104, 110, 104, 98, 87, 65, 82, 87, 93, 98, 93, 87, 82][Math.floor(i / 2) % 16];
      if (i % 2 === 0) nota(bajo, t, 0.18, 0.2, "sawtooth", bajo * 1.02);
      if (i % 8 === 0 || i % 16 === 11) bombo(t); if (i % 8 === 4) caja(t); if (i % 2 === 0) plato(t); if (i % 16 === 14) caja(t + 0.05);
      if (i % 16 === 0 || i % 16 === 3 || i % 16 === 6) for (const f of [294, 349, 440, 523]) nota(f, t, i % 16 === 6 ? 0.35 : 0.12, 0.045, "sawtooth", f * 1.015);
      if (Math.floor(i / 32) % 2) nota([587, 698, 880, 1175][i % 4], t, 0.09, 0.035, "square");
      if (i % 64 >= 48 && i % 4 === 0) nota([880, 784, 698, 659][(i / 4) % 4], t, 0.38, 0.07, "square", [880, 784, 698, 659][(i / 4) % 4] * 0.97);
    } },
    alegre: { paso: 0.3, f: (i, t) => { if (i % 2 === 0) bombo(t); nota([392, 494, 587, 494, 440, 554, 659, 554][i % 8], t, 0.28, 0.1); if (i % 4 === 2) caja(t); } },
    diva: { paso: 0.42, f: (i, t) => { if (i % 2 === 0) bombo(t); else caja(t); nota([349, 440, 523, 659][i % 4], t, 0.5, 0.08); nota([175, 196][Math.floor(i / 4) % 2], t, 0.4, 0.1, "sine"); } },
  };
  const tema = temas[estilo] ?? temas.alegre;
  for (let i = 0; i * tema.paso < s; i++) tema.f(i, i * tema.paso);
  salida = real;
}

// el aire de radio antigua bajo la voz de Don Bigotes: siseo fino y chasquidos, solo mientras habla
let estatica = null;
export function radio(si) {
  if (!ctx) return;
  if (!estatica) {
    if (!si) return;
    const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.16 + (Math.random() > 0.9993 ? (Math.random() * 2 - 1) * 2.4 : 0);
    const s = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(); estatica = ctx.createGain();
    s.buffer = b; s.loop = true; filtro.type = "bandpass"; filtro.frequency.value = 2100; filtro.Q.value = 0.7; estatica.gain.value = 0;
    s.connect(filtro).connect(estatica).connect(salida); s.start();
  }
  estatica.gain.setTargetAtTime(si ? 0.11 : 0, ctx.currentTime, si ? 0.04 : 0.2);
}
