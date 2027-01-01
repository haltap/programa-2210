// Cada quien del elenco hace su número: el dibujo cambia de pose cuadro a cuadro,
// el cuerpo salta, gira o se agacha, y sus cosas vuelan alrededor.
import { ELENCO, dibujarMiembro } from "./elenco.js";
import { dibujarPresentador } from "./presentador.js";
import { dibujarElla, posar, AN, AL } from "./ella.js";

const TAU = Math.PI * 2, T = "#120c16";
const lienzo = (w, h, f) => { const l = document.createElement("canvas"); l.width = w; l.height = h; f(l.getContext("2d")); return l; };
const s = Math.sin, abs = Math.abs;

/* ---------- utilería que vuela ---------- */
const trazo = (c, d, col, g = 5) => { const p = new Path2D(d); if (col) { c.fillStyle = col; c.fill(p); } c.strokeStyle = T; c.lineWidth = g; c.lineJoin = "round"; c.stroke(p); };
const COSAS = {
  nota: (c, col) => { c.fillStyle = col; c.strokeStyle = T; c.lineWidth = 4; c.beginPath(); c.ellipse(-6, 14, 12, 9, -0.4, 0, TAU); c.fill(); c.stroke(); trazo(c, "M4 12V-22Q20-16 22 0", null, 6); },
  pez: (c, col) => { trazo(c, "M-24 0Q-6-18 16 0Q-6 18-24 0Z", col); trazo(c, "M14 0L30-12V12Z", col); c.fillStyle = T; c.beginPath(); c.arc(-12, -3, 3, 0, TAU); c.fill(); },
  estrella: (c, col) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - 1.57, r = i % 2 ? 9 : 22; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = T; c.lineWidth = 4; c.stroke(); },
  carta: (c, col) => { trazo(c, "M-15-22H15V22H-15Z", "#f4ecdc"); trazo(c, "M0-10L9 0L0 10L-9 0Z", col, 3); },
  pelota: (c, col) => { c.fillStyle = col; c.strokeStyle = T; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.stroke(); trazo(c, "M-16-4Q0 6 16-4", null, 3); },
  hoja: (c) => { trazo(c, "M-17-22H17V22H-17Z", "#f4ecdc"); for (const y of [-10, 0, 10]) trazo(c, `M-10 ${y}H10`, null, 2.5); },
  huella: (c, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, 7, 13, 11, 0, 0, TAU); c.fill(); for (const [x, y] of [[-13, -8], [-4, -15], [6, -15], [15, -8]]) { c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); } },
  zeta: (c, col) => { c.fillStyle = col; c.strokeStyle = T; c.lineWidth = 5; c.font = "bold 44px serif"; c.textAlign = "center"; c.strokeText("Z", 0, 14); c.fillText("Z", 0, 14); },
  burbuja: (c) => { c.strokeStyle = "#dff4ff"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.stroke(); c.beginPath(); c.arc(-6, -6, 5, 3.4, 5); c.stroke(); },
  pluma: (c, col) => { trazo(c, "M0-26Q16-8 4 18L-4 18Q-16-8 0-26Z", col, 3); trazo(c, "M0-18V28", null, 3); },
};
const pieza = (c, cual, x, y, giro, escala, col, alfa = 1) => { c.save(); c.translate(x, y); c.rotate(giro); c.scale(escala * 1.5, escala * 1.5); c.globalAlpha = alfa; COSAS[cual](c, col); c.restore(); };
// maneras de moverse alrededor de alguien (t en segundos, centro 320,440)
const VUELOS = {
  sube: (c, cosa, t, cols) => { for (let i = 0; i < 9; i++) { const u = (t * 0.45 + i / 9) % 1, k = i % 2 ? 1 : -1; pieza(c, cosa, 320 + k * (150 + (i % 3) * 45) + s(u * 9 + i) * 22, 700 - u * 660, s(u * 6 + i) * 0.4, 0.8 + (i % 3) * 0.25, cols[i % cols.length], Math.min(1, (1 - u) * 3)); } },
  orbita: (c, cosa, t, cols, delante) => { for (let i = 0; i < 8; i++) { const a = t * 2.1 + (i / 8) * TAU; if (s(a) > 0 !== delante) continue; pieza(c, cosa, 320 + Math.cos(a) * 250, 380 + s(a) * 90, a * 1.3, 0.9 + s(a) * 0.3, cols[i % cols.length]); } },
  malabar: (c, cosa, t, cols) => { for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i / 5) % 1, x = 140 + u * 360; pieza(c, cosa, x, 330 - s(u * Math.PI) * 270, u * 9, 1.25, cols[i % cols.length]); } },
  lluvia: (c, cosa, t, cols) => { for (let i = 0; i < 16; i++) { const u = (t * (0.35 + (i % 4) * 0.07) + i * 0.137) % 1; pieza(c, cosa, ((i * 97) % 600) + 20 + s(u * 7 + i) * 18, -30 + u * 760, u * 5 + i, 0.6 + (i % 3) * 0.2, cols[i % cols.length]); } },
  estalla: (c, cosa, t, cols) => { const u = (t % 1.4) / 1.4; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; pieza(c, cosa, 320 + Math.cos(a) * (90 + u * 260), 360 + s(a) * (90 + u * 260), u * 4 + i, 1.1 - u * 0.4, cols[i % cols.length], 1 - u); } },
};
const flashes = (c, t) => { for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i * 0.37) % 1; if (u > 0.16) continue; const x = [70, 565, 110][i], y = [180, 260, 520][i]; c.save(); c.globalAlpha = 1 - u * 6; pieza(c, "estrella", x, y, u * 3, 3.2, "#fffbe8"); c.restore(); } };

/* ---------- cómo se mueve el cuerpo: [x, y, giro, anchoK, altoK] ---------- */
const CUERPO = {
  salta: (t) => { const u = (t * 1.3) % 1, alto = s(u * Math.PI), cae = u < 0.1 || u > 0.9 ? 1 : 0; return [0, -alto * 120, s(t * 4.1) * 0.05, 1 + cae * 0.12 - alto * 0.05, 1 - cae * 0.12 + alto * 0.08]; },
  baila: (t) => [s(t * 5) * 46, -abs(s(t * 10)) * 26, s(t * 5) * 0.16, 1, 1 - abs(s(t * 10)) * 0.04],
  giro: (t) => { const u = (t * 0.55) % 1; return [0, u < 0.4 ? -s((u / 0.4) * Math.PI) * 90 : 0, 0, u < 0.4 ? Math.cos((u / 0.4) * TAU) : 1, 1 + (u >= 0.4 ? s(t * 6) * 0.025 : 0)]; },
  patina: (t) => [s(t * 2.4) * 190, -abs(s(t * 4.8)) * 8, Math.cos(t * 2.4) * 0.22, Math.cos(t * 2.4) > 0 ? 1 : -1, 1],
  cabecea: (t) => [0, abs(s(t * 7)) * 18, s(t * 7) * 0.07, 1 + abs(s(t * 7)) * 0.04, 1 - abs(s(t * 7)) * 0.05],
  duerme: (t) => [s(t * 0.9) * 14, s(t * 1.6) * 6, s(t * 0.9) * 0.2, 1 + s(t * 1.6) * 0.03, 1 - s(t * 1.6) * 0.03],
  flota: (t) => [s(t * 1.1) * 70, -90 + s(t * 1.7) * 55, s(t * 0.8) * 0.28, 1, 1],
  heroe: (t) => { const k = Math.min(1, t * 1.6); return [(1 - k) * -260, (1 - k) * -420 + (k === 1 ? -34 + s(t * 3) * 16 : 0), (1 - k) * 0.7, 1, 1]; },
  golpe: (t) => { const u = (t * 1.1) % 1; return [u < 0.25 ? -s(u * 4 * Math.PI) * 70 : 0, u < 0.25 ? -30 : 0, u < 0.25 ? -0.25 : s(t * 9) * 0.02, u < 0.25 ? 1.14 : 1, u < 0.25 ? 0.9 : 1]; },
};

// oficio → su número
const N = (cuerpo, poses, vuelo, cosa, cols, extra) => ({ cuerpo, poses, vuelo, cosa, cols, extra });
const ORO = "#ffd76a", ROSA = "#ff7ab0", CIAN = "#7ae8d8", ROJO = "#d83a4c", HUESO = "#f4ecdc";
const NUMEROS = [
  N("cabecea", ["palma1", "arriba"], "sube", "nota", [ROSA, ORO]),            // rockero
  N("salta", ["arriba", "saluda"], "malabar", "pez", [CIAN, ORO, ROSA]),       // chef
  N("flota", ["saluda", "quieto"], "orbita", "estrella", [ORO, CIAN]),          // astronauta
  N("golpe", ["senala", "jarra"], "estalla", "estrella", [ORO]),                // pirata
  N("baila", ["palma1", "palma2"], "sube", "huella", [ROSA, HUESO]),            // abuelita
  N("baila", ["senala", "cruzado"], "sube", "nota", [CIAN, ORO]),               // rapero
  N("giro", ["arriba", "saluda"], "lluvia", "pluma", [ROSA, HUESO]),            // bailarina
  N("baila", ["saluda", "jarra"], "sube", "nota", [ORO, ROJO, CIAN]),           // mariachi
  N("salta", ["saluda", "senala"], "sube", "huella", [ROJO, HUESO]),            // enfermera
  N("giro", ["arriba", "senala"], "orbita", "carta", [ROJO, "#3a2270"]),        // mago
  N("patina", ["arriba", "saluda"], "estalla", "estrella", [CIAN]),             // patinador
  N("golpe", ["jarra", "senala"], "malabar", "pelota", [ORO, ROJO]),            // vaquero
  N("salta", ["saluda", "barbilla"], "lluvia", "estrella", [ORO, "#c890ff"], "flash"), // reina
  N("baila", ["saluda", "senala"], "sube", "burbuja", [HUESO]),                 // marinero
  N("giro", ["senala", "barbilla"], "lluvia", "huella", [ROJO, CIAN, ORO]),     // pintora
  N("golpe", ["arriba", "senala"], "sube", "burbuja", [HUESO]),                 // bombera
  N("duerme", ["barbilla", "quieto"], "sube", "zeta", [CIAN, HUESO]),           // dormilón
  N("cabecea", ["palma1", "palma2"], "orbita", "nota", [ROSA, CIAN]),           // DJ
  N("golpe", ["cruzado", "arriba"], "estalla", "estrella", [ROJO, ORO], "flash"), // luchador
  N("heroe", ["arriba", "jarra"], "estalla", "estrella", [ORO, HUESO]),         // heroína
];

/* ---------- un numero: cuadros dibujados una vez y reproducidos ---------- */
const guardados = new Map();
function cuadros(i, cfg) {
  const clave = i === 1 ? "ella" + JSON.stringify(cfg) : "f" + i;
  if (guardados.has(clave)) return guardados.get(clave);
  let lista;
  if (i === 0) lista = ["intriga", "senala", "habla", "sorpresa", "picardia", "rie", "aplaude", "aplaude"].map((p, k) => () => lienzo(512, 640, (c) => dibujarPresentador(c, p, k * 0.23, k % 2)));
  else if (i === 1) lista = [["saludo", 0], ["saludo", 0.14], ["baile", 0.2], ["baile", 0.65], ["paz", 0], ["salto", 0.3], ["risa", 0], ["risa", 0.1]].map(([p, t], k) => () => lienzo(AN, AL, (c) => dibujarElla(c, cfg, posar(p, t), { cuadro: k % 3 })));
  else { const n = NUMEROS[(i - 2) % NUMEROS.length]; lista = [0, 1, 0, 1].map((p, k) => () => lienzo(384, 512, (c) => dibujarMiembro(c, i - 2, n.poses[p], k % 3))); }
  const hechos = new Array(lista.length);
  const dar = (k) => (hechos[k % lista.length] ??= lista[k % lista.length]());
  dar.n = lista.length;
  guardados.set(clave, dar);
  return dar;
}
const PRESENTADOR = N("golpe", [], "orbita", "carta", ["#d83a4c", "#2a2458"], "flash");
const ELLA = N("salta", [], "sube", "estrella", [ORO, ROSA, CIAN], "flash");

// devuelve un lienzo vivo: se anima mientras siga en la página
export function acto(i, cfg) {
  const l = document.createElement("canvas"); l.width = 960; l.height = 940;
  const c = l.getContext("2d"), dar = cuadros(i, cfg), n = i === 0 ? PRESENTADOR : i === 1 ? ELLA : NUMEROS[(i - 2) % NUMEROS.length];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inicio = performance.now();
  let puesto = false;
  const pintar = (ahora) => {
    if (l.isConnected) puesto = true; else if (puesto) return;
    const t = quieto ? 0.3 : Math.max(0, (ahora - inicio) / 1000);
    const img = dar(Math.floor(t * (i < 2 ? 4 : 5)));
    const [x, y, giro, ax, ay] = quieto ? [0, 0, 0, 1, 1] : CUERPO[n.cuerpo](t);
    const alto = i === 1 ? 640 : 600, ancho = (alto * img.width) / img.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 960, 940); c.translate(160, 215);
    // su sombra se encoge cuando salta
    c.fillStyle = "#0007"; c.beginPath(); c.ellipse(320 + x, 698, 170 * Math.max(0.35, 1 + y / 300), 20, 0, 0, TAU); c.fill();
    if (n.vuelo === "orbita") VUELOS.orbita(c, n.cosa, t, n.cols, false); else VUELOS[n.vuelo](c, n.cosa, t, n.cols);
    c.save(); c.translate(320 + x, 705 + y); c.rotate(giro); c.scale(Math.abs(ax) < 0.06 ? 0.06 : ax, ay); c.drawImage(img, -ancho / 2, -alto, ancho, alto); c.restore();
    if (n.vuelo === "orbita") VUELOS.orbita(c, n.cosa, t, n.cols, true);
    if (n.extra === "flash") flashes(c, t);
    if (!quieto) requestAnimationFrame(pintar);
  };
  pintar(inicio);
  return l;
}
