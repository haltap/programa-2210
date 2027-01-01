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
function poner(nombre, { ini = 0, fuerza = 1, ritmo = 1, desde = 0, dura = 0, destino = salida, bucle = false } = {}) {
  if (!ctx) return null;
  const cuando = ctx.currentTime + ini, g = ctx.createGain(), mando = { parar: () => {} };
  let cortado = false;
  mando.parar = (en = 0.4) => { cortado = true; const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, en / 3); setTimeout(() => g.disconnect(), en * 1000 + 200); };
  traer(nombre).then((b) => {
    if (!b || cortado || (!bucle && ctx.currentTime > cuando + 1.5)) return;
    const f = ctx.createBufferSource(); f.buffer = b; f.loop = bucle; f.playbackRate.value = ritmo;
    const t = Math.max(cuando, ctx.currentTime), largo = dura || (b.duration - desde) / ritmo;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(fuerza, t + 0.03);
    if (!bucle) { g.gain.setValueAtTime(fuerza, t + Math.max(0.05, largo - 0.5)); g.gain.linearRampToValueAtTime(0.0001, t + largo); }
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
export const aplaudir = (s = 2.5) => poner("aplauso", { fuerza: 0.8, dura: Math.max(1.6, s + 0.8) });
export const reir = (s = 1.8) => poner("risa", { fuerza: 0.85, dura: s + 1.2 });
export const ooh = () => poner("ooh", { fuerza: 0.8 });
export const asombro = () => { ["gasp1", "gasp2", "gasp3", "gasp1", "gasp3"].forEach((n, i) => poner(n, { ini: i * 0.06, ritmo: azar(0.88, 1.14), fuerza: 0.5 })); };
export const ternura = () => poner("ooh", { ritmo: 0.9, fuerza: 0.55 });
export const ovacion = (s = 3.5) => poner("ovacion", { fuerza: 0.95, dura: s + 1.5 });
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

// música de ascensor, en bucle mientras ella va dentro
let hilo = null;
export function musicaAscensor(si) {
  if (!ctx || si === !!hilo) return;
  if (!si) { hilo.parar(0.6); hilo = null; return; }
  hilo = poner("ascensor", { fuerza: 0.35, bucle: true });
}
// música de cada entrada, hecha nota por nota
let sonando = [];
let cinta = null;
export function callar() { sonando.forEach((g) => g.disconnect()); sonando = []; cinta?.parar(0.3); cinta = null; }
export function musica(estilo, s = 10) {
  if (!ctx) return;
  callar();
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
