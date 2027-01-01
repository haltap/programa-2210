// Sonidos hechos en el momento: aplausos, risas, «ooh», redoble y cortinilla.
let ctx = null, salida = null, mudo = false;

export function activar() {
  if (ctx) return ctx.resume();
  ctx = new AudioContext(); salida = ctx.createGain(); salida.gain.value = mudo ? 0 : 0.8; salida.connect(ctx.destination);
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

// ---- el público: palmas, carcajadas, asombro y ovación hechos con muchas voces ----
// una voz humana: dos formantes (la vocal) sobre una cuerda que vibra, más un poco de aire
function voz(ini, dura, f, fin, vocal, fuerza) {
  const t = ctx.currentTime + ini, o = ctx.createOscillator(), g = ctx.createGain(), vib = ctx.createOscillator(), hondo = ctx.createGain();
  o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(fin, t + dura);
  vib.frequency.value = 4.5 + Math.random() * 2.5; hondo.gain.value = f * 0.025; vib.connect(hondo).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + Math.min(0.09, dura * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  for (const [hz, q] of VOCALES[vocal]) { const b = ctx.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = hz * (0.92 + Math.random() * 0.16); b.Q.value = q; o.connect(b).connect(g); }
  g.connect(salida); o.start(t); vib.start(t); o.stop(t + dura + 0.05); vib.stop(t + dura + 0.05);
}
const VOCALES = { a: [[800, 7], [1200, 9]], o: [[450, 7], [850, 9]], u: [[320, 7], [800, 10]], e: [[500, 7], [1750, 10]] };
const azar = (a, b) => a + Math.random() * (b - a);
export const aplaudir = (s = 2.5) => { if (!ctx) return; for (let g = 0; g < 16; g++) { const ritmo = azar(0.17, 0.27), tono = azar(800, 2600); for (let t = azar(0, 0.4); t < s; t += ritmo * azar(0.9, 1.1)) soplo(t, 0.028, tono * azar(0.9, 1.1), 0.24 * Math.min(1, (s - t) / (s * 0.45))); } };
export const reir = (s = 1.8) => { if (!ctx) return; for (let v = 0; v < 11; v++) { let t = azar(0, 0.45), f = azar(170, 430); const vocal = v % 3 ? "a" : "e", ja = azar(0.13, 0.19);
  for (let i = 0; i < 4 + (v % 5) && t < s; i++) { voz(t, ja * 0.7, f * (1.15 - i * 0.04), f * 0.82, vocal, 0.09); soplo(t, 0.05, 1700, 0.05); t += ja; } } };
export const ooh = () => { if (!ctx) return; for (let v = 0; v < 10; v++) { const f = azar(180, 420); voz(azar(0, 0.22), azar(1.1, 1.6), f, f * 1.28, v % 4 ? "o" : "u", 0.06); } };
// asombro: un respingo corto, todos a la vez, y el cuchicheo de después
export const asombro = () => { if (!ctx) return; soplo(0, 0.5, 1500, 0.2); for (let v = 0; v < 9; v++) { const f = azar(240, 480); voz(0.06 + azar(0, 0.08), 0.55, f, f * 1.5, "a", 0.07); } for (let i = 0; i < 24; i++) soplo(0.75 + azar(0, 1), 0.09, azar(1800, 4200), 0.05); };
export const ternura = () => { if (!ctx) return; for (let v = 0; v < 9; v++) { const f = azar(260, 460); voz(azar(0, 0.15), 1.3, f * 1.2, f * 0.8, v % 2 ? "a" : "o", 0.055); } };
export const ovacion = (s = 3.5) => { if (!ctx) return; aplaudir(s); for (let v = 0; v < 8; v++) { const f = azar(320, 620); voz(azar(0, s * 0.5), azar(0.5, 0.9), f, f * 1.35, v % 2 ? "u" : "e", 0.06); } for (let i = 0; i < 3; i++) { const t = azar(0.2, s * 0.7); nota(1800, t, 0.22, 0.05, "sine", 2700); nota(2700, t + 0.24, 0.3, 0.05, "sine", 1600); } };
export const redoble = (s = 1.4) => { if (!ctx) return; for (let i = 0; i < s * 22; i++) soplo(i / 22, 0.06, 260, 0.2 + i / 90); soplo(s, 0.8, 5000, 0.25); };
export const cortinilla = () => { if (!ctx) return; [392, 494, 587, 784, 740, 587, 784].forEach((f, i) => { nota(f, i * 0.17, 0.35, 0.13); nota(f / 2, i * 0.17, 0.35, 0.09, "sine"); }); };
// cada piso suena distinto bajo los zapatos
const SUELOS = { calle: [420, 0.3], marmol: [1100, 0.26], madera: [240, 0.34], alfombra: [120, 0.2] };
export const paso = (suelo = "madera") => { if (!ctx) return; const [f, v] = SUELOS[suelo] ?? SUELOS.madera; soplo(0, 0.08, f, v); if (suelo === "marmol") nota(1500, 0.01, 0.05, 0.015, "sine", 900); };
export const puerta = () => { if (!ctx) return; nota(190, 0, 0.5, 0.05, "sawtooth", 120); soplo(0.5, 0.16, 140, 0.5); };
export const reja = () => { if (!ctx) return; for (let i = 0; i < 9; i++) soplo(i * 0.09, 0.05, 2600 - i * 120, 0.16); soplo(0.85, 0.14, 220, 0.4); };
export const motor = (s = 6) => { if (!ctx) return; nota(52, 0, s, 0.09, "sawtooth", 66); nota(104, 0, s, 0.03, "square", 118); for (let i = 0; i < s * 2; i++) soplo(i * 0.5, 0.06, 900, 0.07); nota(1320, s, 0.7, 0.07, "sine"); };
// los demás gatos no dicen palabras: murmuran, cada uno en su tono
let ultimoBalbuceo = 0;
export function balbuceo(letras = 30, tono = 1, fuerza = 0.07) {
  if (!ctx || ctx.currentTime < ultimoBalbuceo) return;
  const silabas = Math.max(3, Math.min(14, Math.round(letras / 5)));
  ultimoBalbuceo = ctx.currentTime + silabas * 0.11;
  for (let i = 0; i < silabas; i++) {
    const t = ctx.currentTime + i * 0.11 + Math.random() * 0.03, f = (170 + Math.random() * 110) * tono;
    const o = ctx.createOscillator(), filtro = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (0.85 + Math.random() * 0.35), t + 0.09);
    filtro.type = "bandpass"; filtro.Q.value = 5; filtro.frequency.setValueAtTime(500 + Math.random() * 900, t); filtro.frequency.linearRampToValueAtTime(420 + Math.random() * 700, t + 0.09);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(filtro).connect(g).connect(salida); o.start(t); o.stop(t + 0.12);
  }
}
// un foco que chisporrotea antes de fallar
export const chispa = () => { if (!ctx) return; for (let i = 0; i < 7; i++) soplo(Math.random() * 0.7, 0.03, 5200, 0.14); nota(100, 0, 0.8, 0.04, "sawtooth", 96); };
// el murmullo del estudio: un rumor continuo que crece al acercarse
let rumor = null;
export function murmullo(fuerza) {
  if (!ctx) return;
  if (!rumor) {
    const n = ctx.sampleRate * 3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0, ola = 0; i < n; i++) { ola = ola * 0.96 + (Math.random() * 2 - 1) * 0.2; d[i] = ola * (0.6 + 0.4 * Math.sin((i / n) * Math.PI * 14) * Math.sin((i / n) * Math.PI * 6)); }
    const s = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; s.loop = true; filtro.type = "bandpass"; filtro.frequency.value = 420; filtro.Q.value = 0.7; g.gain.value = 0;
    s.connect(filtro).connect(g).connect(salida); s.start(); rumor = g;
  }
  rumor.gain.setTargetAtTime(fuerza * 0.5, ctx.currentTime, 0.4);
}

// música de ascensor: bossa suave de vibráfono, en bucle mientras ella va dentro
let hilo = null;
const BOSSA = [[262, 330, 392, 494], [220, 262, 330, 392], [294, 349, 440, 523], [196, 247, 349, 440]];
export function musicaAscensor(si) {
  if (!ctx || si === !!hilo) return;
  if (!si) { clearInterval(hilo.reloj); hilo.bus.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5); const b = hilo.bus; setTimeout(() => b.disconnect(), 700); hilo = null; return; }
  const bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(salida);
  let c = 0;
  const compas = () => {
    const real = salida; salida = bus;
    const a = BOSSA[c++ % BOSSA.length];
    for (const [t, f] of [[0, a[0] / 2], [0.75, a[2] / 2], [1.2, a[0] / 2]]) nota(f, t, 0.45, 0.07, "sine");
    for (const t of [0.3, 0.9, 1.5]) for (const f of a.slice(1)) nota(f, t, 0.35, 0.022, "triangle");
    [a[3] * 2, a[2] * 2, a[1] * 2].forEach((f, i) => nota(f, 0.15 + i * 0.55, 0.8, 0.035, "sine"));
    for (let i = 0; i < 8; i++) soplo(i * 0.24, 0.04, 6500, i % 2 ? 0.05 : 0.025);
    salida = real;
  };
  compas(); hilo = { bus, reloj: setInterval(compas, 1920) };
}
// música de cada entrada, hecha nota por nota
let sonando = [];
export function callar() { sonando.forEach((g) => g.disconnect()); sonando = []; }
export function musica(estilo, s = 10) {
  if (!ctx) return;
  callar();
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
