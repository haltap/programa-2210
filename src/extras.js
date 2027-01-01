// Los de afuera: fanáticos, prensa y guardaespaldas. No son del elenco; cada uno sale distinto.
import * as THREE from "three";
import { deFrente } from "./frente.js";
import { dibujarGato } from "./gatos.js";

const T = "#120c16";
const f = (c, d, relleno, g = 5, borde = T) => { const p = new Path2D(d); if (relleno) { c.fillStyle = relleno; c.fill(p); } if (g) { c.strokeStyle = borde; c.lineWidth = g; c.stroke(p); } };
const o = (c, x, y, r, relleno, g = 4, borde = T) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (relleno) { c.fillStyle = relleno; c.fill(); } if (g) { c.strokeStyle = borde; c.lineWidth = g; c.stroke(); } };
const txt = (c, t, x, y, tam, col, ancho = 200) => { c.fillStyle = col; c.font = `700 ${tam}px "Caveat", cursive`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y, ancho); };
const brazo = (c, k, codo, mano, manga, pelo) => { const d = `M${192 + k * 44} 296Q${codo[0]} ${codo[1]} ${mano[0]} ${mano[1]}`; f(c, d, null, 34); f(c, d, null, 24, manga); o(c, mano[0], mano[1], 16, pelo, 5); };
const TORSO = "M160 258L224 258L252 356L260 446L124 446L132 356Z";

const PELOS = ["#d8883c", "#6e6c7a", "#e8e0d4", "#2e2a34", "#c8a078", "#8a5a3a", "#b4b0bc", "#f0c890", "#5a4a6a", "#a86a4a"];
const OJOS = ["#ffd040", "#7ad8e0", "#8ac850", "#b080e0", "#ff9a50"];
const ROPAS = ["#a8324a", "#2e6a6a", "#d8a22c", "#4a3a8a", "#c86a8a", "#3a5a34", "#8a4a2a", "#2a4a7a"];
const LETREROS = ["¡Emilia!", "22.10 ♪", "¡Mírenos!", "La queremos ver", "¡Hola!", "Fila uno"];

// manchas, rayas o antifaz sobre la cara, para que no haya dos pelajes iguales
function pelaje(c, i) {
  c.save(); c.globalAlpha = 0.55;
  const oscuro = "#2a1c22", claro = "#fff4e4";
  if (i % 4 === 0) for (const dx of [-26, 0, 26]) f(c, `M${192 + dx} 112l${dx * 0.1} 30`, null, 9, oscuro);
  else if (i % 4 === 1) { o(c, 128, 150, 30, oscuro, 0); o(c, 252, 226, 16, claro, 0); }
  else if (i % 4 === 2) { f(c, "M192 128Q228 190 226 236Q192 262 158 236Q156 190 192 128Z", claro, 0); }
  else for (const k of [-1, 1]) for (const y of [200, 216]) f(c, `M${192 + k * 92} ${y}l${-k * 30} ${4}`, null, 7, oscuro);
  c.restore();
}

// accesorios de cabeza: cada cual con el suyo
const TOCADOS = [
  (c, col) => { f(c, "M112 114Q120 58 192 58Q264 58 272 114Q192 96 112 114Z", col); o(c, 192, 52, 15, "#f4ecdc"); },        // gorro con pompón
  (c, col) => { f(c, "M84 114Q192 88 300 114Q192 138 84 114Z", col); f(c, "M134 106Q136 50 192 50Q248 50 250 106Z", col); }, // sombrero
  (c, col) => { for (const k of [-1, 1]) { f(c, `M192 88Q${192 + k * 70} 40 ${192 + k * 60} 104Z`, col); } o(c, 192, 90, 13, col); }, // moño
  (c) => { for (const k of [-1, 1]) f(c, `M${192 + k * 22} 166h${k * 58}v30h${-k * 58}z`, "#17101c", 4); f(c, "M170 176h44", null, 6); }, // lentes oscuros
  (c, col) => { f(c, "M108 158Q108 66 192 62Q276 66 276 158", null, 12, col); for (const x of [104, 280]) o(c, x, 166, 20, col); }, // audífonos
  (c) => { f(c, "M134 106L142 54L168 86L192 44L216 86L242 54L250 106Z", "#e8c050"); },                                           // corona de cartón
  () => {},
];

const fan = (c, i, pelo) => {
  const col = ROPAS[i % ROPAS.length];
  f(c, TORSO, col);
  if (i % 3 === 0) for (const y of [320, 356, 392]) f(c, `M136 ${y}H250`, null, 9, "#ffffff55");
  else if (i % 3 === 1) { f(c, "M152 270Q192 318 232 270", null, 22, ROPAS[(i + 3) % ROPAS.length]); f(c, "M210 292l12 80", null, 22, ROPAS[(i + 3) % ROPAS.length]); }
  else txt(c, "22.10", 192, 380, 46, "#fff4e0");
  if (i % 2 === 0) { // pancarta en alto
    brazo(c, -1, [70, 300], [80, 206], col, pelo); brazo(c, 1, [314, 300], [304, 206], col, pelo);
    f(c, "M56 150h272v66H56z", ["#f4ecdc", "#1b1c38", "#7c2238"][i % 3], 6); txt(c, LETREROS[(i / 2) % LETREROS.length | 0], 192, 186, 46, i % 3 ? "#ffd890" : "#7c2238", 250);
  } else { brazo(c, -1, [76, 320], [70, 250], col, pelo); brazo(c, 1, [318, 350], [248, 372], col, pelo); f(c, "M232 356h44v30h-44z", "#17141d", 4); o(c, 254, 371, 8, "#8ac8e0", 3); }
};
const prensa = (c, i, pelo) => {
  const col = ["#6a5a44", "#3a4458", "#5a3a3a"][i % 3];
  f(c, TORSO, col); f(c, "M174 260L192 300L210 260", "#f4ecdc", 4); f(c, "M160 258L192 330L224 258", null, 7, "#2a1c22");
  f(c, "M140 300h40v26h-40z", "#f4ecdc", 3); txt(c, "PRENSA", 160, 314, 18, "#a8182c", 36);
  brazo(c, -1, [84, 360], [150, 330], col, pelo); brazo(c, 1, [300, 360], [234, 330], col, pelo);
  f(c, "M140 292h104v66H140z", "#26222c", 6); f(c, "M164 274h40v20h-40z", "#26222c", 5); o(c, 192, 325, 26, "#17141d", 5); o(c, 192, 325, 14, "#5a8ac8", 3); o(c, 184, 317, 5, "#fff", 0);
  f(c, "M236 262h34v30h-34z", "#e8e4d4", 5);
};
const guardia = (c, i, pelo) => {
  f(c, "M146 258L238 258L284 350L272 446L112 446L100 350Z", "#17161f"); f(c, "M170 260L192 352L214 260Z", "#f4f0e8", 4); f(c, "M186 268h12l6 66l-12 14l-12-14z", "#17101c", 3);
  f(c, "M170 260L150 300L182 330M214 260L234 300L202 330", null, 6, "#34323f");
  brazo(c, -1, [84, 372], [172, 404], "#17161f", pelo); brazo(c, 1, [300, 372], [208, 408], "#17161f", pelo);
  for (const k of [-1, 1]) f(c, `M${192 + k * 18} 164l${k * 56} -8l${-k * 6} 34l${-k * 46} 2z`, "#0a080e", 5); f(c, "M174 172h36", null, 7);
  f(c, "M282 180q16 30 -8 74", null, 5, "#c8ccd8"); o(c, 284, 178, 9, "#17141d", 3);
  if (i % 2) f(c, "M140 128Q192 96 244 128", null, 10, "#2a2430"); // cejas de pocos amigos
};

const hechos = new Map();
export function dibujarExtra(tipo, i) {
  const clave = tipo + i;
  if (!hechos.has(clave)) {
    const l = document.createElement("canvas"); l.width = 384; l.height = 512;
    const c = l.getContext("2d"); c.lineJoin = c.lineCap = "round";
    const pelo = tipo === "guardia" ? ["#4a4450", "#6a4a3a", "#2e2a34", "#8a8490"][i % 4] : PELOS[(i * 3 + tipo.length) % PELOS.length];
    dibujarGato(c, i % 2, { pelo, ojo: OJOS[(i * 2) % OJOS.length], semilla: 60 + i * 7 + tipo.length, pose: "sentado", sinBrazos: true }, tipo === "fan" && i % 5 === 3);
    c.lineJoin = c.lineCap = "round";
    pelaje(c, i);
    ({ fan, prensa, guardia })[tipo](c, i, pelo);
    if (tipo === "fan") TOCADOS[i % TOCADOS.length](c, ROPAS[(i + 5) % ROPAS.length]);
    if (tipo === "prensa") TOCADOS[[1, 6, 4][i % 3]](c, "#4a3a2a");
    hechos.set(clave, l);
  }
  return hechos.get(clave);
}

const texturas = new Map();
export function extra(padre, tipo, i, alto, x, y, z) {
  alto *= 1.28;
  const clave = tipo + i;
  let t = texturas.get(clave);
  if (!t) { t = new THREE.CanvasTexture(dibujarExtra(tipo, i)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texturas.set(clave, t); }
  const geo = new THREE.PlaneGeometry(alto * 0.75, alto); geo.translate(0, alto / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, color: 0xe4dce8 }));
  m.position.set(x, y, z); padre.add(m);
  return deFrente(m, true);
}
