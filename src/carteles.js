// Parodias de artistas, versión gato: pósteres dibujados aquí, sin copiar portadas ni fotos.
import * as THREE from "three";
import { dibujarGato } from "./gatos.js";

const T = "#120c16";
function forma(c, d, relleno, grosor = 5, borde = T) {
  const p = new Path2D(d);
  if (relleno) { c.fillStyle = relleno; c.fill(p); }
  if (grosor) { c.strokeStyle = borde; c.lineWidth = grosor; c.stroke(p); }
}
const circulo = (c, x, y, r, relleno, grosor = 4) => forma(c, `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, relleno, grosor);
const rayos = (c, a, b) => { c.fillStyle = a; c.fillRect(0, 0, 384, 540); c.fillStyle = b; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(192, 210); const x = (i / 18) * 6.283; c.lineTo(192 + Math.cos(x) * 520, 210 + Math.sin(x) * 520); c.lineTo(192 + Math.cos(x + 0.17) * 520, 210 + Math.sin(x + 0.17) * 520); c.fill(); } };

// cada póster: fondo, disfraz (en las medidas del gato, 384 × 512) y letrero
export const ARTISTAS = [
  { nombre: "FREDDIE MIAURCURY", lema: "El show debe seguir (dormido)", gato: { pelo: "#5a4a48", semilla: 2, pose: "baila" },
    fondo: (c) => rayos(c, "#7a1c2c", "#9a2c34"),
    traje: (c) => {
      forma(c, "M164 268L220 268L250 422L192 440L134 422Z", "#e8c040");
      for (const y of [296, 326, 356, 386]) { forma(c, `M158 ${y}h68v11h-68z`, "#b8862a", 3); }
      forma(c, "M192 262v176", null, 4);
      forma(c, "M148 232q22-14 44 2q22-16 44-2q-14 22-44 12q-30 10-44-12z", "#1a1014", 3);
    } },
  { nombre: "DAVID MIAUWIE", lema: "¿Hay vida en el tejado?", gato: { pelo: "#c87838", panza: "#e8dccc", ojo: "#6a9ac8", semilla: 4 },
    fondo: (c) => { c.fillStyle = "#d8d0c0"; c.fillRect(0, 0, 384, 540); forma(c, "M40 0h60l-60 540H0V0z", "#c0b8ac", 0); },
    traje: (c) => {
      forma(c, "M262 86L214 168L240 172L190 282L232 190L206 184L232 100Z", "#c82838");
      forma(c, "M246 100L218 160L236 164L214 216L232 184L214 178L232 112Z", "#3868b8", 0);
    } },
  { nombre: "BILLIE GATLISH", lema: "Cuando todos dormimos, maúllo", gato: { pelo: "#2a2630", ojo: "#6ab0c8", semilla: 6, entornados: true },
    fondo: (c) => { c.fillStyle = "#101812"; c.fillRect(0, 0, 384, 540); for (let i = 0; i < 40; i++) circulo(c, (i * 97) % 384, (i * 61) % 540, 2 + (i % 3), "#8af04a", 0); },
    traje: (c) => {
      forma(c, "M104 148Q96 70 192 74Q288 70 280 148Q262 118 236 128L220 100L196 130L168 100L150 130Q124 116 104 148Z", "#8af04a");
      forma(c, "M104 148Q78 240 90 320L122 300Q108 220 132 142ZM280 148Q306 240 294 320L262 300Q276 220 252 142Z", "#17141c");
      for (let i = 0; i < 9; i++) circulo(c, 152 + i * 10, 292 + Math.sin((i / 8) * 3.14) * 26, 6, "#d8d8e0", 2);
    } },
  { nombre: "BAD GATITO", lema: "Un verano sin croquetas", gato: { pelo: "#8a6a4a", semilla: 3 },
    fondo: (c) => { const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, "#f08850"); g.addColorStop(0.6, "#e05878"); g.addColorStop(1, "#3a6a9a"); c.fillStyle = g; c.fillRect(0, 0, 384, 540); circulo(c, 300, 90, 48, "#ffd870", 0); forma(c, "M54 400Q70 250 50 150", null, 12); for (const d of ["M50 150Q0 130 6 190Q30 158 50 158Z", "M50 150Q90 104 128 150Q90 138 56 160Z", "M50 150Q40 90 90 80Q62 110 58 154Z"]) forma(c, d, "#2c5c42"); },
    traje: (c) => {
      forma(c, "M104 128Q108 58 192 56Q276 58 280 128L318 156Q192 122 66 156Z", "#e8e0c8");
      forma(c, "M88 162h92v40q-46 22-92 0zM204 162h92v40q-46 22-92 0zM180 170h24", "#17202c", 6);
      for (const x of [104, 220]) forma(c, `M${x} 172l20 0`, null, 4, "#ffffffaa");
      forma(c, "M150 270Q192 340 234 270", null, 7, "#e8c050");
    } },
  { nombre: "FRIDA GATLO", lema: "Viva la siesta", gato: { pelo: "#3a3038", semilla: 5, ojo: "#c89040" },
    fondo: (c) => { c.fillStyle = "#1e5a4a"; c.fillRect(0, 0, 384, 540); for (let i = 0; i < 9; i++) { const x = i % 2 ? 40 : 344, y = 40 + i * 58; forma(c, `M${x} ${y}q40-30 52 14q-34 24-52-14z`, "#2c7a54", 3); } },
    traje: (c) => {
      [[112, 112, "#d83a54"], [150, 86, "#e8a030"], [192, 76, "#d85a94"], [234, 86, "#e8e0d0"], [272, 112, "#d83a54"]].forEach(([x, y, col]) => { for (let p = 0; p < 6; p++) circulo(c, x + Math.cos(p * 1.05) * 17, y + Math.sin(p * 1.05) * 17, 12, col, 3); circulo(c, x, y, 9, "#f0c040", 3); });
      forma(c, "M112 132Q150 112 192 142Q234 112 272 132", null, 11);
      forma(c, "M132 268Q192 320 252 268L262 320Q192 372 122 320Z", "#b82c40");
    } },
  { nombre: "LA MONA MICHA", lema: "Leonardo da Michi, 1503", gato: { pelo: "#9a7a52", semilla: 7, entornados: true },
    fondo: (c) => { const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, "#a8a070"); g.addColorStop(1, "#3a3020"); c.fillStyle = g; c.fillRect(0, 0, 384, 540); forma(c, "M0 250Q70 190 120 250T260 240T384 220V540H0Z", "#5a6444", 0); forma(c, "M0 310Q100 270 170 330T384 300V540H0Z", "#46482c", 0); forma(c, "M30 380q60-40 40-90", null, 8, "#a8c0b0"); },
    traje: (c) => {
      forma(c, "M104 120Q62 230 80 340L124 320Q104 220 134 130ZM280 120Q322 230 304 340L260 320Q280 220 250 130Z", "#4a2c1c");
      forma(c, "M150 268Q192 300 234 268L276 450L108 450Z", "#2c2418");
      forma(c, "M120 392q72 40 144 0l-6 34q-66 34-132 0z", "#9a7a52");
    } },
  { nombre: "VINCENT VAN GATO", lema: "Noche estrellada con bigotes", gato: { pelo: "#c06830", panza: "#e0c8a0", ojo: "#4a8a70", semilla: 8 },
    fondo: (c) => { c.fillStyle = "#1c2c6a"; c.fillRect(0, 0, 384, 540); c.lineWidth = 8; for (let i = 0; i < 70; i++) { c.strokeStyle = ["#3a5ab0", "#6a90d0", "#e8c850"][i % 3]; const x = (i * 131) % 384, y = (i * 89) % 540; c.beginPath(); c.arc(x, y, 14 + (i % 4) * 7, i, i + 3.4); c.stroke(); } for (const [x, y] of [[60, 80], [320, 60], [340, 250]]) circulo(c, x, y, 20, "#f0d860", 4); },
    traje: (c) => {
      forma(c, "M82 128Q192 100 302 128Q292 158 192 140Q92 158 82 128Z", "#c89830");
      forma(c, "M128 126Q132 56 192 54Q252 56 256 126Q192 108 128 126Z", "#e0b048");
      forma(c, "M134 112Q192 94 250 112", null, 10, "#6a3a20");
      forma(c, "M150 268L192 292L234 268L258 420L192 440L126 420Z", "#2c5a70");
    } },
  { nombre: "TAYLOR MICHI", lema: "La gira de las siete vidas", gato: { pelo: "#d8c8a8", panza: "#f0e8d8", ojo: "#5a9ac0", semilla: 9, pose: "baila" },
    fondo: (c) => { rayos(c, "#5a3a8a", "#6c4a9c"); for (let i = 0; i < 46; i++) { const x = (i * 149) % 384, y = (i * 83) % 540; forma(c, `M${x} ${y - 9}L${x + 3} ${y - 3}L${x + 9} ${y}L${x + 3} ${y + 3}L${x} ${y + 9}L${x - 3} ${y + 3}L${x - 9} ${y}L${x - 3} ${y - 3}Z`, "#ffe8a0", 0); } },
    traje: (c) => {
      forma(c, "M106 150Q100 70 192 72Q284 70 278 150Q250 112 222 122Q192 96 162 124Q130 110 106 150Z", "#e8c868");
      forma(c, "M106 146Q78 240 96 300L126 278Q110 214 134 140ZM278 146Q306 240 288 300L258 278Q274 214 250 140Z", "#e8c868");
      forma(c, "M162 270L222 270L246 424L192 442L138 424Z", "#d85a8a");
      for (let i = 0; i < 22; i++) circulo(c, 162 + ((i * 23) % 62), 290 + ((i * 37) % 130), 3.5, "#fff0c0", 0);
      forma(c, "M168 234q24 30 48 0q-24 8-48 0z", "#b81c38", 3);
    } },
];

export function figura(i, cuadro = 0, cerrados = false) {
  const a = ARTISTAS[i], g = document.createElement("canvas"); g.width = 384; g.height = 512;
  const c = g.getContext("2d"); c.lineJoin = c.lineCap = "round";
  dibujarGato(c, cuadro, a.gato, cerrados); a.traje(c);
  return g;
}
const hechos = new Map();
export function cartel(i) {
  if (hechos.has(i)) return hechos.get(i);
  const a = ARTISTAS[i], l = document.createElement("canvas"), g = document.createElement("canvas");
  l.width = 384; l.height = 540; g.width = 384; g.height = 512;
  const c = l.getContext("2d"), gc = g.getContext("2d");
  c.lineJoin = c.lineCap = gc.lineJoin = gc.lineCap = "round";
  a.fondo(c);
  dibujarGato(gc, 0, a.gato);
  a.traje(gc);
  c.drawImage(g, 0, -4);
  c.fillStyle = "#f1e2c4"; c.fillRect(0, 456, 384, 84);
  c.strokeStyle = T; c.lineWidth = 6; c.strokeRect(0, 456, 384, 84); c.strokeRect(3, 3, 378, 534);
  c.fillStyle = "#3a1020"; c.textAlign = "center";
  c.font = '34px "Special Elite", monospace'; c.fillText(a.nombre, 192, 498, 360);
  c.font = '500 26px "Caveat", cursive'; c.fillText(a.lema, 192, 526, 360);
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  hechos.set(i, t);
  return t;
}

// cuadro con marco, listo para colgar
export function colgar(padre, i, ancho, x, y, z, ry = 0, ladeo = 0, marco = 0xc9a44c) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, ladeo); padre.add(g);
  const alto = ancho * (540 / 384);
  const borde = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.07, alto + 0.07, 0.03), new THREE.MeshBasicMaterial({ color: marco }));
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: cartel(i), color: 0xd8d0d4 }));
  hoja.position.z = 0.018; g.add(borde, hoja);
  return g;
}
