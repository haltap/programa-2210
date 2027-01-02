// El vestíbulo y el piso de producción: un hotel antiguo de noche, en ámbar, ocre y madera oscura,
// con faroles de vidrio, terciopelo verde, sombras entintadas y nadie... como si acabaran de irse.
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo } from "./tinta.js";
import { halo, charco, reflector } from "./efectos.js";
import { espejar, cristal } from "./espejo.js";
import { pegarNotas } from "./notas.js";
import { relojPie, relojPared, percheroArbol, percheroBarra, campanilla, armadura, banderines, florero } from "./enseres.js";
import { platica } from "./senas.js";
import { empleado } from "./personal.js";
import { colgarCartel } from "./posters.js";
import { colgarPintura } from "./pinturas.js";
import { casillas, avisos } from "./mobiliario.js";

export const E = 80; // centro del ascensor en la planta baja
export const P2 = 6, Z = 9; // altura del segundo piso y medio ancho del edificio
export const ESC = { z: -8.25, z0: -8.8, z1: -7.7 }; // la escalera, pegada al muro del fondo
export const OBSTACULOS = { abajo: [], arriba: [] };

const H = 5.9, X0 = E + 0.92, X1 = E + 9.88; // el muro de la puerta queda por dentro de las molduras de la fachada
const LARGO = X1 - X0, CX = (X0 + X1) / 2;
const ORO = 0xc9a44c, LATON = 0x9a7430, NOGAL = 0x3a2010, CAOBA = 0x582c16, VERDE = 0x1c4a32, VERDE2 = 0x27603f, MARFIL = 0xd8c49a, CUERO = 0x6a3a1c, HIERRO = 0x241c18;
const TINTA = "#140b06";
const estorbo = (donde, x, z, w, d) => donde.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);

const repetir = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const hoja = (padre, w, h, material, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(x, y, z); m.rotation.order = "YXZ"; m.rotation.set(rx, ry, 0); padre.add(m); return m; };
const pintada = (mapa) => toon(0xffffff, mapa);
const letrero = (texto, w = 520, h = 130, px = 56) => lienzo(w, h, (c) => {
  c.fillStyle = "#2a1608"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9a44c"; c.lineWidth = 7; c.strokeRect(6, 6, w - 12, h - 12); c.lineWidth = 2; c.strokeRect(18, 18, w - 36, h - 36);
  c.fillStyle = "#ffe0a0"; c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, w / 2, h / 2 + 3, w - 48);
});

/* ---------- lo dibujado: rombos, tapiz, boiserie, casetones y cenefa ---------- */
const rombos = () => lienzo(256, 256, (c) => {
  c.fillStyle = "#2a1236"; c.fillRect(0, 0, 256, 256);
  const rombo = (x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); c.stroke(); };
  c.strokeStyle = TINTA; c.lineWidth = 5; rombo(128, 128, 126, "#b98238"); c.lineWidth = 2; rombo(128, 128, 96, "#7a3462"); rombo(128, 128, 30, "#2a1236");
  for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) rombo(x, y, 34, "#c99a4c");
  c.strokeStyle = "#ffe4a84a"; c.lineWidth = 7; for (const [x, l] of [[58, 150], [84, 90], [190, 60]]) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x - 22, 40 + l); c.stroke(); } // el brillo del encerado
  c.strokeStyle = "#140b0666"; c.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const x = (i * 97) % 256, y = (i * 61) % 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9 + (i % 7), y - 6); c.stroke(); }
});
const tapizOcre = () => lienzo(256, 256, (c) => {
  c.fillStyle = "#4e2058"; c.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 64) { c.fillStyle = "#35143f"; c.fillRect(x, 0, 22, 256); c.fillStyle = "#8a3c7a"; c.fillRect(x + 22, 0, 3, 256); c.fillRect(x + 61, 0, 2, 256); }
  c.strokeStyle = "#c99a4c"; c.lineWidth = 2.5;
  for (let y = 0; y <= 256; y += 64) for (let x = 43; x < 256; x += 64) { const d = ((x - 43) / 64) % 2 ? 32 : 0; c.beginPath(); c.moveTo(x, y + d - 16); c.lineTo(x + 9, y + d); c.lineTo(x, y + d + 16); c.lineTo(x - 9, y + d); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(x, y + d - 7); c.lineTo(x, y + d + 7); c.stroke(); }
  c.strokeStyle = "#2a160880"; c.lineWidth = 1.5; for (let i = 0; i < 180; i++) { const x = (i * 149) % 256, y = (i * 83) % 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7, y - 9); c.stroke(); }
});
const boiserie = () => lienzo(256, 256, (c) => {
  c.fillStyle = "#35182e"; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "#7a461c"; c.lineWidth = 2; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(i * 9, 0); c.bezierCurveTo(i * 9 + 9, 80, i * 9 - 9, 170, i * 9 + 3, 256); c.stroke(); }
  const marco = (x, y, w, h) => { c.fillStyle = "#170a18"; c.fillRect(x, y, w, h); c.fillStyle = "#47203c"; c.fillRect(x + 9, y + 9, w - 15, h - 15); c.fillStyle = "#a8702e"; c.fillRect(x + 9, y + h - 9, w - 15, 4); c.fillRect(x + w - 10, y + 9, 4, h - 15); c.strokeStyle = TINTA; c.lineWidth = 3; c.strokeRect(x + 26, y + 26, w - 50, h - 50); };
  marco(30, 30, 196, 196);
  c.strokeStyle = TINTA; c.lineWidth = 7; c.strokeRect(0, 0, 256, 256);
  c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(40 + i * 6, 42); c.lineTo(40, 42 + i * 6); c.stroke(); } // rayado de sombra
});
const caseton = () => lienzo(256, 256, (c) => {
  c.fillStyle = "#3a1e0c"; c.fillRect(0, 0, 256, 256);
  for (const [m, col] of [[22, "#1c0d05"], [44, "#4a2812"], [62, "#241005"]]) { c.fillStyle = col; c.fillRect(m, m, 256 - m * 2, 256 - m * 2); c.strokeStyle = TINTA; c.lineWidth = 4; c.strokeRect(m, m, 256 - m * 2, 256 - m * 2); c.fillStyle = "#c99a4c55"; c.fillRect(m, 256 - m - 4, 256 - m * 2, 4); }
  c.strokeStyle = "#b8862e"; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 82); c.lineTo(174, 128); c.lineTo(128, 174); c.lineTo(82, 128); c.closePath(); c.stroke();
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { c.beginPath(); c.moveTo(128, 128); c.quadraticCurveTo(128 + dx * 30 + dy * 20, 128 + dy * 30 + dx * 20, 128 + dx * 44, 128 + dy * 44); c.quadraticCurveTo(128 + dx * 30 - dy * 20, 128 + dy * 30 - dx * 20, 128, 128); c.stroke(); }
});
const greca = () => lienzo(256, 64, (c) => {
  c.fillStyle = "#3a1c0a"; c.fillRect(0, 0, 256, 64);
  c.fillStyle = "#c99a4c"; c.fillRect(0, 4, 256, 5); c.fillRect(0, 55, 256, 5);
  for (const [col, d, g] of [[TINTA, 3, 9], ["#d8a850", 0, 6]]) { c.strokeStyle = col; c.lineWidth = g; for (let x = 0; x < 256; x += 64) { c.beginPath(); c.moveTo(x + d, 48 + d); c.lineTo(x + d, 16 + d); c.lineTo(x + 44 + d, 16 + d); c.lineTo(x + 44 + d, 38 + d); c.lineTo(x + 22 + d, 38 + d); c.lineTo(x + 22 + d, 28 + d); c.moveTo(x + d, 48 + d); c.lineTo(x + 64 + d, 48 + d); c.stroke(); } }
});
// sombra dura de cómic: negro que sale de un borde y se deshace en rayado
let tramaSombra = null;
const trama = () => (tramaSombra ??= lienzo(256, 256, (c) => {
  const k = c.createLinearGradient(0, 256, 0, 0); k.addColorStop(0, "#0c0502f2"); k.addColorStop(0.28, "#0c0502b0"); k.addColorStop(0.7, "#0c050200"); c.fillStyle = k; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "#0c0502"; c.lineCap = "round";
  for (let i = -192; i < 256; i += 16) for (const d of [0, 256]) { const largo = 110 + ((i * 7 + 990) % 80); c.lineWidth = 4; c.beginPath(); c.moveTo(i + d, 256); c.lineTo(i + d + largo * 0.7, 256 - largo); c.stroke(); } // se repite sin costura
}));
const sombraTinta = (g, w, h, x, y, z, ry = 0, rx = 0, giro = 0) => {
  const t = trama().clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / Math.min(1.4, h * 1.3), 1); t.needsUpdate = true;
  const m = hoja(g, w, h, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), x, y, z, ry, rx);
  m.rotation.z = giro; return m;
};
// mancha de sombra bajo un mueble
const bajo = (g, x, z, w, d, y = 0) => {
  const m = hoja(g, w * 1.25, d * 1.35, new THREE.MeshBasicMaterial({ map: lienzo(64, 64, (c) => { const k = c.createRadialGradient(32, 32, 10, 32, 32, 32); k.addColorStop(0, "#0a0401d8"); k.addColorStop(1, "#0a040100"); c.fillStyle = k; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), x, y + 0.02, z, 0, -Math.PI / 2);
  return m;
};

/* ---------- piezas del hotel ---------- */
// farol de vidrio colgado de su cadena: el vidrio, el armazón de latón, el charco de luz y su reflejo en el piso
function farol(g, fijo, x, z, techo, piso, esc = 1, y = techo - 1.7) {
  const alto = 0.46 * esc, r = 0.23 * esc;
  caja(fijo, 0.022, techo - y - alto / 2, 0.022, LATON, x, (techo + y + alto / 2) / 2, z, 0);
  tubo(fijo, 0.05 * esc, r * 1.25, 0.16 * esc, LATON, x, y + alto / 2 + 0.08 * esc, z, 0.012);
  tubo(fijo, r * 0.8, 0.04 * esc, 0.12 * esc, LATON, x, y - alto / 2 - 0.06 * esc, z, 0.008);
  const vidrio = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.76, alto, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc870, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  vidrio.position.set(x, y, z); g.add(vidrio);
  caja(fijo, 0.07 * esc, 0.22 * esc, 0.07 * esc, ORO, x, y, z, 0).material = brillo(0xfff2c8);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, m = caja(fijo, 0.018, alto * 1.03, 0.018, HIERRO, x + Math.sin(a) * r * 0.9, y, z + Math.cos(a) * r * 0.9, 0); m.rotation.set(Math.cos(a) * r * 0.24 / alto, 0, -Math.sin(a) * r * 0.24 / alto); }
  halo(g, x, y, z, 1.7 * esc, 0xffb04a, 0.5);
  reflector(g, new THREE.Vector3(x, y - 0.2, z), new THREE.Vector3(x, piso, z), 0.95 * esc, 0xffd070, 0.06); // cono suave, sin cantos
  // corona calada, lágrimas de cristal y borla
  pieza(new THREE.TorusGeometry(r * 1.35, 0.018 * esc, 6, 6), toon(ORO), { x, y: y + alto / 2 + 0.02, z, borde: 0.008, padre: fijo }).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, px = x + Math.sin(a) * r * 1.35, pz = z + Math.cos(a) * r * 1.35;
    caja(fijo, 0.008, 0.09 * esc, 0.008, ORO, px, y + alto / 2 - 0.03 * esc, pz, 0);
    pieza(new THREE.OctahedronGeometry(0.035 * esc), brillo(i % 2 ? 0xffe2a8 : 0xff9ac8), { x: px, y: y + alto / 2 - 0.11 * esc, z: pz, borde: 0.01, padre: fijo }).scale.y = 1.7; }
  pieza(new THREE.ConeGeometry(0.05 * esc, 0.16 * esc, 6), toon(0x9a1c4a), { x, y: y - alto / 2 - 0.2 * esc, z, borde: 0.01, padre: fijo });
  charco(g, x, z, 3.4 * esc, 3.4 * esc, 0xffa640, piso + 0.014, 0.34);
  charco(g, x, z, 0.34 * esc, 1.9 * esc, 0xffd488, piso + 0.016, 0.42); // el reflejo alargado en el piso encerado
}
// aplique: medio farol pegado al muro (k = hacia dónde mira en z)
function aplique(g, fijo, x, y, z, ry) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; fijo.add(s);
  caja(s, 0.14, 0.42, 0.03, LATON, 0, 0, 0.015, 0.008); caja(s, 0.03, 0.03, 0.14, LATON, 0, -0.08, 0.08, 0.004);
  caja(s, 0.14, 0.24, 0.12, ORO, 0, 0.06, 0.15, 0.01).material = brillo(0xffd488); caja(s, 0.2, 0.04, 0.18, HIERRO, 0, 0.2, 0.15, 0.006); caja(s, 0.16, 0.04, 0.14, HIERRO, 0, -0.08, 0.15, 0.006);
  const dx = Math.sin(ry), dz = Math.cos(ry);
  halo(g, x + dx * 0.24, y + 0.06, z + dz * 0.24, 1.25, 0xffa840, 0.55);
}
// lámpara de mesa con pantalla de vidrio
function velador(g, fijo, x, y, z, verde = false) {
  tubo(fijo, 0.08, 0.11, 0.04, LATON, x, y + 0.02, z, 0.008); tubo(fijo, 0.016, 0.022, 0.28, LATON, x, y + 0.18, z, 0.004);
  const p = pieza(new THREE.CylinderGeometry(0.09, 0.2, 0.17, 4), brillo(verde ? 0x7ab868 : 0xffc868), { x, y: y + 0.4, z, borde: 0.014, padre: fijo }); p.rotation.y = Math.PI / 4;
  halo(g, x, y + 0.36, z, 1.2, verde ? 0xc8e890 : 0xffb050, 0.55);
}
// sillón de terciopelo verde, acanalado
function sofa(fijo, g, x, z, ry, ancho, y = 0) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; fijo.add(s);
  caja(s, ancho, 0.3, 0.86, VERDE, 0, 0.29, 0, 0.026);
  caja(s, ancho, 0.62, 0.2, VERDE, 0, 0.75, 0.34, 0.024);
  const n = Math.max(3, Math.round(ancho / 0.26));
  for (let i = 0; i < n; i++) { const w = (ancho - 0.36) / n; caja(s, w - 0.012, 0.52, 0.09, VERDE2, -(ancho - 0.36) / 2 + w * (i + 0.5), 0.8, 0.21, 0.01); }
  for (const k of [-1, 1]) { caja(s, 0.2, 0.42, 0.88, VERDE, k * (ancho / 2), 0.56, 0, 0.022); caja(s, 0.27, 0.1, 0.94, VERDE2, k * (ancho / 2), 0.81, 0, 0.018);
    for (const d of [-0.34, 0.34]) tubo(s, 0.045, 0.022, 0.16, NOGAL, k * (ancho / 2 - 0.08), 0.08, d, 0.006); }
  const plazas = ancho > 1.5 ? 3 : 1;
  for (let i = 0; i < plazas; i++) { const w = (ancho - 0.24) / plazas; caja(s, w - 0.02, 0.16, 0.66, VERDE2, -(ancho - 0.24) / 2 + w * (i + 0.5), 0.52, -0.08, 0.016); }
  caja(s, ancho + 0.16, 0.05, 0.9, LATON, 0, 0.17, 0, 0.008);
}
const alfombra = (g, w, d, x, z, y, giro = 0) => {
  const m = hoja(g, w, d, pintada(lienzo(Math.round(w * 100), Math.round(d * 100), (c, W, H2) => {
    c.fillStyle = "#6a2412"; c.fillRect(0, 0, W, H2); c.strokeStyle = "#c99a4c"; c.lineWidth = 7; c.strokeRect(9, 9, W - 18, H2 - 18); c.lineWidth = 2.5; c.strokeRect(22, 22, W - 44, H2 - 44);
    const paso = 62; for (let x = 52; x < W - 30; x += paso) for (let y2 = 52; y2 < H2 - 30; y2 += paso) { c.beginPath(); c.moveTo(x, y2 - 20); c.lineTo(x + 20, y2); c.lineTo(x, y2 + 20); c.lineTo(x - 20, y2); c.closePath(); c.stroke(); c.fillStyle = "#3a1408"; c.fillRect(x - 5, y2 - 5, 10, 10); }
    c.strokeStyle = "#00000055"; c.lineWidth = 1.5; for (let i = 0; i < W * 1.2; i++) { const x = (i * 97) % W, y2 = (i * 53) % H2; c.beginPath(); c.moveTo(x, y2); c.lineTo(x + 5, y2 - 5); c.stroke(); }
  })), x, y + 0.012, z, giro, -Math.PI / 2);
  for (const k of [-1, 1]) for (let i = 0; i < w * 9; i++) caja(g, 0.018, 0.005, 0.09, MARFIL, x - w / 2 + 0.06 + i / 9, y + 0.012, z + k * (d / 2 + 0.04), 0); // flecos
  return m;
};
function mesa(fijo, x, z, w, d, alto, y = 0) {
  caja(fijo, w, 0.06, d, CAOBA, x, y + alto, z, 0.016); caja(fijo, w - 0.1, 0.07, d - 0.1, NOGAL, x, y + alto - 0.065, z, 0.008);
  for (const a of [-1, 1]) for (const b of [-1, 1]) tubo(fijo, 0.035, 0.018, alto - 0.06, NOGAL, x + a * (w / 2 - 0.09), y + (alto - 0.06) / 2, z + b * (d / 2 - 0.09), 0.006);
}
const taza = (fijo, x, y, z) => { caja(fijo, 0.15, 0.012, 0.15, MARFIL, x, y + 0.006, z, 0.004); tubo(fijo, 0.045, 0.032, 0.07, MARFIL, x, y + 0.048, z, 0.006); caja(fijo, 0.035, 0.038, 0.012, MARFIL, x + 0.058, y + 0.05, z, 0.002); };
const periodico = (g, x, y, z, giro) => hoja(g, 0.36, 0.48, pintada(lienzo(180, 240, (c) => { c.fillStyle = "#d8c89c"; c.fillRect(0, 0, 180, 240); c.fillStyle = TINTA; c.font = "700 22px Georgia, serif"; c.textAlign = "center"; c.fillText("EL MAULLIDO", 90, 30); c.fillRect(10, 40, 160, 3); c.font = '700 17px "Special Elite", monospace'; c.fillText("¡ELLA LLEGA HOY!", 90, 64); c.fillRect(14, 76, 70, 58); for (let i = 0; i < 22; i++) { c.fillRect(94, 78 + i * 7, 70 - (i % 4) * 8, 2.5); if (i > 9) c.fillRect(14, 74 + i * 7, 70 - (i % 3) * 9, 2.5); } })), x, y, z, giro, -Math.PI / 2);
function helecho(fijo, x, z, y = 0, n = 15) {
  pieza(new THREE.CylinderGeometry(0.3, 0.2, 0.46, 4), toon(CUERO), { x, y: y + 0.23, z, borde: 0.018, padre: fijo }).rotation.y = Math.PI / 4;
  caja(fijo, 0.46, 0.05, 0.46, LATON, x, y + 0.46, z, 0.008);
  for (let i = 0; i < n; i++) { const a = i * 2.4, cae = 0.25 + (i % 4) * 0.22, largo = 0.55 + (i % 3) * 0.16;
    const h = pieza(new THREE.ConeGeometry(0.07, largo, 3), toon(i % 2 ? 0x2a5a30 : 0x1a4226), { x: x + Math.sin(a) * Math.sin(cae) * largo * 0.48, y: y + 0.48 + Math.cos(cae) * largo * 0.48, z: z + Math.cos(a) * Math.sin(cae) * largo * 0.48, borde: 0.01, padre: fijo });
    h.rotation.set(Math.cos(a) * cae, 0, -Math.sin(a) * cae, "XZY"); h.scale.z = 0.3; }
}
function columna(g, fijo, x, z, alto) {
  caja(fijo, 0.64, 0.34, 0.64, NOGAL, x, 0.17, z, 0.02); caja(fijo, 0.54, 0.06, 0.54, LATON, x, 0.37, z, 0.008);
  pieza(new THREE.CylinderGeometry(0.2, 0.23, alto - 0.9, 8), toon(CAOBA), { x, y: alto / 2, z, borde: 0.022, padre: fijo }).rotation.y = Math.PI / 8;
  for (let i = 0; i < 8; i++) { const a = i * 0.785; caja(fijo, 0.02, alto - 1.3, 0.02, LATON, x + Math.sin(a) * 0.212, alto / 2, z + Math.cos(a) * 0.212, 0); }
  for (const [y, w] of [[alto - 0.44, 0.5], [alto - 0.3, 0.62], [alto - 0.16, 0.74]]) caja(fijo, w, 0.12, w, y > alto - 0.4 ? NOGAL : LATON, x, y, z, 0.012);
  bajo(g, x, z, 0.9, 0.9);
}
function maleta(fijo, x, y, z, w, h, d, color, giro = 0) {
  const s = new THREE.Group(); s.position.set(x, y + h / 2, z); s.rotation.y = giro; fijo.add(s);
  caja(s, w, h, d, color, 0, 0, 0, 0.016); for (const k of [-0.28, 0.28]) caja(s, 0.05, h + 0.012, d + 0.012, NOGAL, k * w, 0, 0, 0);
  caja(s, w * 0.24, 0.035, 0.04, NOGAL, 0, h / 2 + 0.04, 0, 0.006); caja(s, 0.1, 0.07, 0.006, MARFIL, w * 0.08, 0, d / 2 + 0.008, 0);
}
function librero(fijo, x, z, ry, y = 0, ancho = 1.5) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; fijo.add(s);
  caja(s, ancho, 2.1, 0.3, NOGAL, 0, 1.05, 0, 0.02); caja(s, ancho + 0.12, 0.1, 0.38, LATON, 0, 2.14, 0, 0.012);
  for (let f = 0; f < 4; f++) { const base = 0.14 + f * 0.48; caja(s, ancho - 0.12, 0.035, 0.06, CAOBA, 0, base, 0.17, 0);
    for (let px = -ancho / 2 + 0.09, i = f * 3; px < ancho / 2 - 0.12; i++) { const w = 0.05 + ((i * 7) % 4) * 0.016, h = 0.27 + ((i * 5) % 4) * 0.035; caja(s, w, h, 0.05, [0x7a2a14, 0x1c4a32, 0x8a6a24, 0x5a3a1a, 0x9a5a20][(i + f) % 5], px + w / 2, base + h / 2 + 0.02, 0.15, 0.006); px += w + 0.012; } }
}
const friso = (g, largo, y, x, z, ry, alto = 0.26) => { const t = repetir(greca(), largo / (alto * 4), 1); hoja(g, largo, alto, pintada(t), x, y, z, ry); };

// un paño de muro completo: boiserie abajo, tapiz ocre arriba, cenefas talladas y sombra entintada en los cantos
function pano(g, fijo, largo, alto, x, y, z, ry, huecos = []) { // huecos: [centro, ancho] de cada puerta
  const s = new THREE.Group(), f = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); f.position.copy(s.position); f.rotation.copy(s.rotation); fijo.add(f);
  hoja(s, largo, 1.32, pintada(repetir(boiserie(), largo / 0.9, 1)), 0, 0.66, 0.004);
  hoja(s, largo, alto - 1.32, pintada(repetir(tapizOcre(), largo / 1.2, (alto - 1.32) / 1.2)), 0, (alto + 1.32) / 2, 0);
  let desde = -largo / 2;
  for (const [c, w] of [...huecos, [largo / 2, 0]].sort((a, b) => a[0] - b[0])) { // las molduras bajas no cruzan las puertas
    const hasta = c - w / 2, l = hasta - desde, m = (desde + hasta) / 2;
    if (l > 0.05) { caja(f, l, 0.09, 0.1, LATON, m, 1.36, 0.05, 0.006); caja(f, l, 0.18, 0.09, NOGAL, m, 0.09, 0.045, 0.006); }
    desde = c + w / 2;
  }
  caja(f, largo, 0.22, 0.18, NOGAL, 0, alto - 0.11, 0.09, 0.01);
  friso(s, largo, alto - 0.38, 0, 0.022, 0);
  sombraTinta(s, largo, 1.4, 0, alto - 0.7, 0.03, 0, 0, Math.PI); // cae desde el techo
  sombraTinta(s, largo, 0.8, 0, 0.4, 0.12);
  for (const k of [-1, 1]) sombraTinta(s, alto, 0.7, k * (largo / 2 - 0.35), alto / 2, 0.035, 0, 0, k * Math.PI / 2); // los rincones, casi negros
}
function techo(g, fijo, y, huecoX, huecoZ) { // casetones con vigas; se recorta donde sube la escalera
  const mapa = (w, d) => pintada(repetir(caseton(), w / 1.5, d / 1.5));
  for (const [a, b, c, d] of [[huecoX, X1, -Z, Z], [X0, huecoX, huecoZ, Z]]) { const m = hoja(g, b - a, d - c, mapa(b - a, d - c), (a + b) / 2, y, (c + d) / 2, 0, Math.PI / 2); m.material = m.material; }
  for (let x = X0; x <= X1 + 0.01; x += LARGO / 6) { const c = x < huecoX ? huecoZ : -Z; caja(fijo, 0.14, 0.2, Z - c, NOGAL, x, y - 0.1, (Z + c) / 2, 0.01); }
  for (let z = -Z; z <= Z + 0.01; z += 1.5) { const a = z < huecoZ ? huecoX : X0; caja(fijo, X1 - a, 0.18, 0.14, NOGAL, (a + X1) / 2, y - 0.09, z, 0.01); caja(fijo, X1 - a, 0.02, 0.05, LATON, (a + X1) / 2, y - 0.19, z, 0); }
}

/* ---------- el vestíbulo ---------- */
export function vestibulo(g, fijo, vivos) {
  const HX = E + 5, HZ = ESC.z1 + 0.18, ab = OBSTACULOS.abajo;
  const piso = hoja(g, LARGO, Z * 2, pintada(repetir(rombos(), LARGO / 1.15, (Z * 2) / 1.15)), CX, 0.004, 0, 0, -Math.PI / 2); piso.receiveShadow = true;
  pano(g, fijo, LARGO, H, CX, 0, Z, Math.PI); pano(g, fijo, LARGO, H, CX, 0, -Z, 0);
  for (const k of [-1, 1]) {
    pano(g, fijo, Z - 1.04, H, X0 + 0.02, 0, k * ((Z + 1.04) / 2), Math.PI / 2); // el muro del ascensor
    pano(g, fijo, Z - 0.9, H, X1 - 0.02, 0, k * ((Z + 0.9) / 2), -Math.PI / 2); // y el de la puerta de cristal
  }
  hoja(g, 1.8, H - 2.9, pintada(repetir(tapizOcre(), 1.5, 2.5)), X1 - 0.02, (H + 2.9) / 2, 0, -Math.PI / 2);
  techo(g, fijo, H, HX, HZ);
  for (const [x, z] of [[CX, 0], [E + 5.4, 4.6], [E + 5.4, -5.2], [E + 2.6, 6.8], [E + 8.2, 6.8], [E + 8, -6.6], [E + 8.2, -0.2]]) farol(g, fijo, x, z, H, 0, x === CX && z === 0 ? 1.5 : 1, x === CX && z === 0 ? 3.9 : 3.5);
  for (const k of [-1, 1]) {
    if (k > 0) { // del lado de la escalera no van columnas: se le paraban delante
      columna(g, fijo, E + 3.4, k * 3.55, H); estorbo(ab, E + 3.4, k * 3.55, 0.6, 0.6);
      columna(g, fijo, E + 7.9, k * 6.3, H); estorbo(ab, E + 7.9, k * 6.3, 0.6, 0.6);
    }
    for (const x of k > 0 ? [E + 3.6, E + 6.45] : [E + 9.6]) aplique(g, fijo, x, 2.75, k * (Z - 0.03), k > 0 ? Math.PI : 0); // sin pisar cuadros ni escalera
    for (const z of [2.9, 5.6]) aplique(g, fijo, X0 + 0.05, 2.75, k * z, Math.PI / 2);
  }
  caja(fijo, 0.16, 0.03, 1.9, LATON, E + 9.94, 0.012, 0, 0); caja(fijo, 0.16, 0.03, 2.1, LATON, E + 9.94, P2 + 0.012, 0, 0); // umbrales
  // camino de alfombra del ascensor a la puerta
  alfombra(g, 8.6, 1.5, E + 5.4, 0, 0);

  /* ----- recepción ----- */
  const RX = E + 5.4, RZ = -2.35;
  caja(fijo, 2.7, 1.04, 0.66, CAOBA, RX, 0.52, RZ, 0.024); caja(fijo, 2.9, 0.09, 0.84, MARFIL, RX, 1.08, RZ, 0.014); caja(fijo, 2.76, 0.06, 0.72, LATON, RX, 0.08, RZ, 0.006);
  hoja(g, 2.66, 0.94, pintada(repetir(boiserie(), 4, 1)), RX, 0.55, RZ + 0.335);
  caja(fijo, 2.74, 0.04, 0.02, LATON, RX, 0.98, RZ + 0.34, 0);
  hoja(g, 0.62, 0.3, new THREE.MeshBasicMaterial({ map: letrero("22.10", 320, 150, 82), color: 0xe8d8c0 }), RX, 0.6, RZ + 0.345);
  const lila = empleado(g, "recepcion", 1.55, RX, 0.48, RZ - 0.55);
  caja(fijo, 0.52, 0.045, 0.36, MARFIL, RX - 0.5, 1.15, RZ + 0.05, 0.008); caja(fijo, 0.02, 0.055, 0.36, 0x8a2414, RX - 0.5, 1.16, RZ + 0.05, 0);
  campanilla(fijo, RX + 0.5, 1.125, RZ + 0.15);
  caja(fijo, 0.3, 0.12, 0.22, HIERRO, RX + 0.98, 1.18, RZ - 0.05, 0.012); caja(fijo, 0.36, 0.05, 0.07, HIERRO, RX + 0.98, 1.27, RZ - 0.05, 0.008);
  velador(g, fijo, RX - 1.1, 1.12, RZ - 0.02, true);
  taza(fijo, RX + 0.16, 1.125, RZ + 0.2);
  caja(fijo, 3, 3.1, 0.16, NOGAL, RX, 1.55, -3.72, 0.02); caja(fijo, 3.16, 0.14, 0.26, LATON, RX, 3.16, -3.7, 0.012);
  friso(g, 3, 3.38, RX, -3.62, 0, 0.3);
  hoja(g, 1.9, 1.5, pintada(casillas()), RX - 0.1, 1.9, -3.62);
  relojPared(g, fijo, RX + 1.17, 2.42, -3.61, 0, 0.19);
  hoja(g, 1.6, 0.36, new THREE.MeshBasicMaterial({ map: letrero("RECEPCIÓN", 520, 120, 68), color: 0xf0dcc0 }), RX, 2.86, -3.62);
  estorbo(ab, RX, -2.85, 3.05, 2);
  bajo(g, RX, RZ, 3, 1);
  const llave = new THREE.Group(); llave.position.set(RX, 1.25, RZ + 0.44); g.add(llave);
  pieza(new THREE.TorusGeometry(0.06, 0.018, 8, 18), toon(0xe8c050), { x: -0.08, y: 0, z: 0, borde: 0.008, padre: llave });
  caja(llave, 0.14, 0.022, 0.022, 0xe8c050, 0.05, 0, 0, 0.006); caja(llave, 0.02, 0.05, 0.022, 0xe8c050, 0.1, -0.03, 0, 0.004);
  const brillito = halo(g, RX, 1.25, RZ + 0.47, 0.5, 0xffd860, 0);

  /* ----- la sala de lectura, detrás de recepción ----- */
  librero(fijo, RX - 0.75, -3.97, Math.PI); librero(fijo, RX + 0.8, -3.97, Math.PI);
  estorbo(ab, RX, -4.02, 3.2, 0.5);
  alfombra(g, 3.2, 2.4, E + 5.2, -5.7, 0);
  sofa(fijo, g, E + 4.1, -5.7, -Math.PI / 2, 1.05); sofa(fijo, g, E + 6.3, -5.7, Math.PI / 2, 1.05); bajo(g, E + 4.1, -5.7, 1, 1); bajo(g, E + 6.3, -5.7, 1, 1);
  mesa(fijo, E + 5.2, -5.7, 0.7, 0.7, 0.55); velador(g, fijo, E + 5.2, 0.58, -5.75); periodico(g, E + 5.02, 0.59, -5.52, 0.5); taza(fijo, E + 5.42, 0.58, -5.55);
  estorbo(ab, E + 4.1, -5.7, 0.9, 1.15); estorbo(ab, E + 6.3, -5.7, 0.9, 1.15); estorbo(ab, E + 5.2, -5.7, 0.7, 0.7);

  /* ----- la sala principal, del lado de los sillones ----- */
  alfombra(g, 3.6, 3.2, E + 5.6, 3.9, 0);
  sofa(fijo, g, E + 5.6, 5.15, 0, 2.3); sofa(fijo, g, E + 3.85, 3.6, -Math.PI / 2, 1.05); sofa(fijo, g, E + 7.15, 2.75, Math.PI * 0.75, 1.05);
  bajo(g, E + 5.6, 5.15, 2.4, 1); bajo(g, E + 3.85, 3.6, 1, 1); bajo(g, E + 7.15, 2.75, 1, 1);
  mesa(fijo, E + 5.5, 3.7, 1.3, 0.75, 0.46); periodico(g, E + 5.2, 0.5, 3.7, -0.3); taza(fijo, E + 5.75, 0.49, 3.55); taza(fijo, E + 6, 0.49, 3.9);
  velador(g, fijo, E + 5.55, 0.49, 3.95);
  estorbo(ab, E + 5.6, 5.15, 2.55, 0.95); estorbo(ab, E + 3.85, 3.6, 0.95, 1.2); estorbo(ab, E + 7.15, 2.75, 1.05, 1.05); estorbo(ab, E + 5.5, 3.7, 1.3, 0.75);
  mesa(fijo, E + 7.25, 5.2, 0.55, 0.55, 0.62); velador(g, fijo, E + 7.25, 0.65, 5.2); estorbo(ab, E + 7.25, 5.2, 0.55, 0.55);

  /* ----- la chimenea, al fondo ----- */
  const FX = E + 5.4, FZ = Z - 0.28;
  for (const k of [-1, 1]) { caja(fijo, 0.34, 1.35, 0.5, MARFIL, FX + k * 0.95, 0.675, FZ, 0.022); caja(fijo, 0.42, 0.14, 0.56, LATON, FX + k * 0.95, 0.07, FZ, 0.01); }
  caja(fijo, 2.24, 0.34, 0.5, MARFIL, FX, 1.5, FZ, 0.022); caja(fijo, 2.5, 0.1, 0.64, NOGAL, FX, 1.72, FZ - 0.05, 0.016);
  friso(g, 2.2, 1.5, FX, FZ - 0.256, Math.PI, 0.24);
  hoja(g, 1.56, 1.34, new THREE.MeshBasicMaterial({ color: 0x120804 }), FX, 0.67, Z - 0.06, Math.PI);
  for (let i = 0; i < 3; i++) { const l = caja(fijo, 0.8 - i * 0.14, 0.11, 0.11, NOGAL, FX + (i - 1) * 0.12, 0.14 + i * 0.09, FZ, 0.01); l.rotation.y = (i - 1) * 0.5; }
  const llamas = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.11 - Math.abs(i - 2) * 0.015, 0.5 - Math.abs(i - 2) * 0.1, 4), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffc040 : 0xe8661c })); m.position.set(FX + (i - 2) * 0.17, 0.42, FZ + (i % 2) * 0.05); g.add(m); return m; });
  const fuego = halo(g, FX, 0.5, FZ - 0.2, 2.2, 0xff8028, 0.65); charco(g, FX, Z - 1.4, 3.2, 2.6, 0xff8a2c, 0.018, 0.4);
  for (const k of [-1, 1]) { velador(g, fijo, FX + k * 0.9, 1.77, FZ - 0.05); }
  caja(fijo, 0.26, 0.34, 0.14, LATON, FX, 1.94, FZ, 0.012); caja(fijo, 0.16, 0.16, 0.01, MARFIL, FX, 1.98, FZ - 0.075, 0);
  alfombra(g, 3, 1.8, FX, 7.3, 0);
  sofa(fijo, g, FX - 1.25, 7.1, -Math.PI * 0.72, 1.05); sofa(fijo, g, FX + 1.25, 7.1, Math.PI * 0.72, 1.05); bajo(g, FX - 1.25, 7.1, 1, 1); bajo(g, FX + 1.25, 7.1, 1, 1);
  estorbo(ab, FX, FZ, 2.5, 0.65); estorbo(ab, FX - 1.25, 7.1, 1.05, 1.05); estorbo(ab, FX + 1.25, 7.1, 1.05, 1.05);

  /* ----- piano con la tapa abierta y el banco corrido ----- */
  const PX = E + 2.2, PZ = Z - 0.4;
  caja(fijo, 1.5, 1.24, 0.5, 0x2a140a, PX, 0.62, PZ, 0.022); caja(fijo, 1.6, 0.07, 0.6, NOGAL, PX, 1.27, PZ, 0.012);
  caja(fijo, 1.4, 0.07, 0.24, NOGAL, PX, 0.74, PZ - 0.34, 0.012); hoja(g, 1.3, 0.16, new THREE.MeshBasicMaterial({ color: 0xd8c8a0, map: lienzo(260, 32, (c) => { c.fillStyle = "#f0e4c4"; c.fillRect(0, 0, 260, 32); c.fillStyle = TINTA; for (let i = 0; i < 26; i++) { c.fillRect(i * 10, 0, 1.5, 32); if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(i * 10 + 6, 12, 7, 20); } }) }), PX, 0.779, PZ - 0.35, Math.PI, -Math.PI / 2);
  hoja(g, 0.44, 0.3, pintada(lienzo(150, 100, (c) => { c.fillStyle = "#e4d4a8"; c.fillRect(0, 0, 150, 100); c.strokeStyle = TINTA; c.lineWidth = 1.5; for (const y of [22, 58]) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(8, y + i * 5); c.lineTo(142, y + i * 5); c.stroke(); } c.fillStyle = TINTA; for (let i = 0; i < 12; i++) c.fillRect(20 + i * 10, 24 + ((i * 7) % 20) + (i > 5 ? 34 : 0), 5, 4); })), PX, 1.02, PZ - 0.27, Math.PI);
  mesa(fijo, PX + 0.5, PZ - 0.95, 0.7, 0.34, 0.46); velador(g, fijo, PX - 0.5, 1.31, PZ);
  estorbo(ab, PX, PZ - 0.1, 1.65, 0.85); estorbo(ab, PX + 0.5, PZ - 0.95, 0.7, 0.34); bajo(g, PX, PZ - 0.2, 1.7, 0.9);

  /* ----- reloj de pie, perchero con el abrigo olvidado y el carrito de equipaje ----- */
  const KX = E + 9.35, KZ = Z - 0.35;
  const pendulo = relojPie(g, fijo, KX, KZ, Math.PI);
  estorbo(ab, KX, KZ, 0.7, 0.45);
  const GX = E + 9.25, GZ = 4.9;
  percheroArbol(g, fijo, GX, GZ, -Math.PI / 2);
  estorbo(ab, GX - 0.05, GZ, 0.5, 0.5);
  const CARX = E + 8.6, CARZ = -3.1;
  caja(fijo, 1.1, 0.07, 0.62, 0x8a2414, CARX, 0.26, CARZ, 0.016); for (const a of [-0.5, 0.5]) for (const b of [-0.27, 0.27]) { tubo(fijo, 0.018, 0.018, 1.5, ORO, CARX + a, 1, CARZ + b, 0.006); caja(fijo, 0.09, 0.14, 0.06, HIERRO, CARX + a * 0.9, 0.12, CARZ + b, 0.006); }
  for (const b of [-0.27, 0.27]) caja(fijo, 1.04, 0.035, 0.035, ORO, CARX, 1.75, CARZ + b, 0.006); for (const a of [-0.5, 0.5]) caja(fijo, 0.035, 0.035, 0.57, ORO, CARX + a, 1.75, CARZ, 0.006);
  maleta(fijo, CARX - 0.1, 0.3, CARZ, 0.8, 0.34, 0.46, CUERO, 0.06); maleta(fijo, CARX + 0.05, 0.64, CARZ - 0.02, 0.62, 0.28, 0.4, 0x2a4a34, -0.1); maleta(fijo, CARX - 0.08, 0.92, CARZ, 0.42, 0.22, 0.32, 0x8a5a24, 0.2);
  maleta(fijo, CARX + 0.85, 0, CARZ + 0.2, 0.4, 0.52, 0.18, 0x6a2414, -0.5);
  estorbo(ab, CARX, CARZ, 1.15, 0.65); estorbo(ab, CARX + 0.85, CARZ + 0.2, 0.4, 0.4); bajo(g, CARX, CARZ, 1.2, 0.7);

  /* ----- cabina de teléfono y paragüero ----- */
  const TX = E + 9.4, TZ = -5.6;
  caja(fijo, 0.9, 0.1, 0.94, NOGAL, TX, 2.35, TZ, 0.014); caja(fijo, 0.8, 0.22, 0.84, CAOBA, TX, 2.5, TZ, 0.014);
  for (const a of [-0.4, 0.4]) for (const b of [-0.42, 0.42]) caja(fijo, 0.08, 2.3, 0.08, CAOBA, TX + a, 1.15, TZ + b, 0.01);
  for (const b of [-0.42, 0.42]) { caja(fijo, 0.8, 0.8, 0.04, CAOBA, TX, 0.4, TZ + b, 0.01); caja(fijo, 0.72, 0.03, 0.03, LATON, TX, 1.6, TZ + b, 0); }
  caja(fijo, 0.04, 2.3, 0.84, NOGAL, TX + 0.43, 1.15, TZ, 0.008); caja(fijo, 0.18, 0.28, 0.24, HIERRO, TX + 0.3, 1.35, TZ, 0.012); caja(fijo, 0.05, 0.24, 0.06, HIERRO, TX + 0.17, 1.38, TZ - 0.18, 0.006);
  hoja(g, 0.7, 0.18, new THREE.MeshBasicMaterial({ map: letrero("TELÉFONO", 360, 96, 52), color: 0xf0dcc0 }), TX - 0.405, 2.5, TZ, -Math.PI / 2);
  halo(g, TX, 2.1, TZ, 1.1, 0xffb050, 0.45);
  estorbo(ab, TX, TZ, 0.9, 0.95); bajo(g, TX, TZ, 1, 1);
  pieza(new THREE.CylinderGeometry(0.17, 0.15, 0.55, 6), toon(LATON), { x: E + 9.45, y: 0.28, z: -1.75, borde: 0.014, padre: fijo });
  for (const [d, col] of [[-0.07, 0x1a100a], [0.07, 0x6a2414]]) { tubo(fijo, 0.012, 0.05, 0.75, col, E + 9.45 + d, 0.72, -1.75, 0.006).rotation.z = -d * 2; caja(fijo, 0.08, 0.03, 0.03, NOGAL, E + 9.45 + d * 1.9, 1.11, -1.75, 0.004); }
  estorbo(ab, E + 9.45, -1.75, 0.4, 0.4);

  for (const [x, z] of [[E + 1.55, 7.9], [E + 9.4, 2.1], [E + 7.6, Z - 0.45], [E + 9.5, -5.1], [E + 2, 3.9]]) { helecho(fijo, x, z); estorbo(ab, x, z, 0.5, 0.5); bajo(g, x, z, 0.8, 0.8); }

  pegarNotas(g, 0, [[E + 3.1, 1.66, Z - 0.04, Math.PI], [E + 6.9, 1.52, Z - 0.04, Math.PI], [E + 6.35, 0.72, -2.0, 0], [E + 6.7, 2.05, -3.62, 0], [X1 - 0.06, 1.58, 2.35, -Math.PI / 2], [X1 - 0.06, 1.85, -4.55, -Math.PI / 2], [X0 + 0.06, 1.62, 3.35, Math.PI / 2], [X0 + 0.06, 1.88, -5.15, Math.PI / 2], [E + 3.4, 1.62, 3.21, Math.PI], [E + 8.25, 1.4, -6.3, Math.PI / 2]]);

  /* ----- cuadros y carteles ----- */
  [[E + 2, 2.25, Z - 0.05, Math.PI], [E + 5.4, 2.75, Z - 0.05, Math.PI], [E + 7.3, 2.25, Z - 0.05, Math.PI], [E + 8.6, 2.1, -Z + 0.05, 0]].forEach(([x, y, z, ry], n) => colgarPintura(g, n, n === 1 ? 1.2 : 0.86, x, y, z, ry));
  colgarPintura(g, 8, 0.9, X1 - 0.07, 2.2, 3.6, -Math.PI / 2); colgarPintura(g, 9, 0.9, X1 - 0.07, 2.2, -3.6, -Math.PI / 2);
  colgarCartel(g, 3, 0.86, X1 - 0.08, 2.25, -7, -Math.PI / 2); colgarCartel(g, 4, 0.86, X1 - 0.08, 2.25, 7, -Math.PI / 2);
  colgarCartel(g, 12, 0.86, X0 + 0.08, 2.15, 4.25, Math.PI / 2); colgarCartel(g, 13, 0.86, X0 + 0.08, 2.15, -4.25, Math.PI / 2); colgarCartel(g, 14, 0.86, X0 + 0.08, 2.15, 7.1, Math.PI / 2);
  hoja(g, 0.9, 0.68, pintada(avisos()), X0 + 0.09, 1.95, -6.4, Math.PI / 2);
  // espejos de cuerpo entero a los lados del ascensor, con marco escalonado
  for (const k of [-1, 1]) {
    const ez = k * 2.1;
    for (const [w, h, d, col] of [[1.24, 2.34, 0.14, LATON], [1.08, 2.46, 0.13, NOGAL], [0.88, 2.58, 0.12, LATON]]) caja(fijo, d, h, w, col, X0 + d / 2 + 0.005, 1.35, ez, 0.01);
    espejar(hoja(g, 0.98, 2.16, new THREE.MeshBasicMaterial({ color: 0xb8a8d0 }), X0 + 0.152, 1.3, ez, Math.PI / 2));
    halo(g, X0 + 0.3, 2.9, ez, 1.1, 0xffa840, 0.35);
  }
  // el arco escalonado y el letrero sobre el ascensor
  for (let i = 0; i < 4; i++) caja(fijo, 0.1, 0.14, 2.5 - i * 0.5, i % 2 ? LATON : ORO, E + 1, 3.36 + i * 0.15, 0, 0.01);
  for (let i = -5; i <= 5; i++) caja(fijo, 0.05, 0.7 - Math.abs(i) * 0.07, 0.05, ORO, E + 0.99, 4.28 - Math.abs(i) * 0.035, i * 0.14, 0.006).rotation.x = i * 0.14;
  hoja(g, 2, 0.42, new THREE.MeshBasicMaterial({ map: letrero("PISO 1 · VESTÍBULO", 640, 140, 54), color: 0xf0dcc0 }), E + 1, 3.62, 2.9, Math.PI / 2);
  hoja(g, 1.9, 0.38, new THREE.MeshBasicMaterial({ map: letrero("ESCALERA · PISO 2", 640, 128, 48), color: 0xf0dcc0 }), E + 7, 3, -Z + 0.22, 0);

  /* ----- la escalera: peldaños con alfombra y varillas de latón, balaustres torneados y costado de madera labrada ----- */
  const PASOS = 22, huella = 0.245, alza = P2 / PASOS, FRENTE = ESC.z1 + 0.02;
  const torneado = new THREE.LatheGeometry([[0.022, 0], [0.045, 0.06], [0.018, 0.14], [0.052, 0.34], [0.03, 0.5], [0.016, 0.72], [0.034, 0.82], [0.02, 0.9]].map(([r, y]) => new THREE.Vector2(r, y)), 10);
  for (let i = 0; i < PASOS; i++) { const x = E + 6.4 - i * huella, y = (i + 1) * alza;
    caja(fijo, 0.31, 0.07, 1.12, CAOBA, x, y - 0.02, ESC.z, 0.012); caja(fijo, 0.04, alza, 1.08, NOGAL, x + 0.115, y - alza / 2 - 0.03, ESC.z, 0);
    caja(fijo, 0.3, 0.016, 0.7, 0x8a1c2c, x, y + 0.022, ESC.z, 0); caja(fijo, 0.018, alza - 0.05, 0.7, 0x74162a, x + 0.14, y - alza / 2 - 0.02, ESC.z, 0);
    for (const d of [-0.31, 0.31]) caja(fijo, 0.3, 0.006, 0.04, ORO, x, y + 0.033, ESC.z + d, 0);
    tubo(fijo, 0.012, 0.012, 0.84, ORO, x + 0.15, y - alza + 0.04, ESC.z, 0.003).rotation.x = Math.PI / 2; // la varilla que sujeta la alfombra
    for (const k of [-1, 1]) caja(fijo, 0.035, 0.045, 0.05, ORO, x + 0.15, y - alza + 0.04, ESC.z + k * 0.43, 0.003);
    pieza(torneado, toon(i % 2 ? LATON : ORO), { x, y: y + 0.01, z: FRENTE, borde: 0.006, padre: fijo }); }
  const angulo = -Math.atan2(P2, PASOS * huella), medio = E + 6.4 - (PASOS - 1) * (huella / 2), largoE = Math.hypot(PASOS * huella, P2);
  caja(fijo, largoE, 0.09, 0.13, CAOBA, medio, P2 / 2 + 1.07, FRENTE, 0.012).rotation.z = angulo; caja(fijo, largoE, 0.02, 0.15, ORO, medio, P2 / 2 + 1.125, FRENTE, 0).rotation.z = angulo;
  caja(fijo, largoE, 0.3, 0.09, NOGAL, medio, P2 / 2 - 0.08, FRENTE, 0.012).rotation.z = angulo; caja(fijo, largoE, 0.035, 0.11, ORO, medio, P2 / 2 - 0.2, FRENTE, 0).rotation.z = angulo;
  { // el costado de abajo, cerrado con tableros y una puertita de escobero
    const xa = E + 6.45, xb = E + 1.15, alto = (x) => Math.max(0.05, ((E + 6.4 - x) / huella) * alza - 0.12);
    const forro = lienzo(512, 512, (c) => {
      c.fillStyle = "#4a2412"; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 70; i++) { c.strokeStyle = i % 3 ? "#00000030" : "#ffb86018"; c.lineWidth = 3; c.beginPath(); c.moveTo((i * 83) % 512, 0); c.bezierCurveTo((i * 83) % 512 + 20, 170, (i * 83) % 512 - 20, 340, (i * 83) % 512 + 6, 512); c.stroke(); }
      c.strokeStyle = "#140a06"; c.lineWidth = 12; c.strokeRect(34, 34, 444, 444); c.strokeStyle = "#c9a44c"; c.lineWidth = 7; c.strokeRect(62, 62, 388, 388); c.strokeRect(96, 96, 320, 320);
      c.beginPath(); c.moveTo(256, 120); c.lineTo(392, 256); c.lineTo(256, 392); c.lineTo(120, 256); c.closePath(); c.stroke(); c.beginPath(); c.arc(256, 256, 42, 0, 7); c.fillStyle = "#7a1c30"; c.fill(); c.stroke();
    });
    forro.wrapS = forro.wrapT = THREE.RepeatWrapping; forro.repeat.set(1 / 1.05, 1 / 1.05); forro.offset.set(0, 0);
    const f = new THREE.Shape(); f.moveTo(xb, 0); f.lineTo(xa - 0.35, 0); f.lineTo(xa - 0.35, alto(xa - 0.35)); f.lineTo(xb, alto(xb)); f.closePath();
    const costado = new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ map: forro, color: 0xd0c0c0 })); costado.position.z = FRENTE - 0.03; g.add(costado);
    caja(fijo, 0.74, 1.5, 0.04, NOGAL, E + 2.3, 0.75, FRENTE, 0.014); caja(fijo, 0.6, 1.34, 0.02, CAOBA, E + 2.3, 0.75, FRENTE + 0.025, 0.008); caja(fijo, 0.05, 0.1, 0.04, ORO, E + 2.52, 0.8, FRENTE + 0.05, 0.005);
  }
  caja(fijo, 0.2, 1.3, 0.2, NOGAL, E + 6.58, 0.65, FRENTE, 0.016); for (const y of [0.06, 1.28]) caja(fijo, 0.28, 0.12, 0.28, CAOBA, E + 6.58, y, FRENTE, 0.012); velador(g, fijo, E + 6.58, 1.34, FRENTE);
  estorbo(ab, E + 6.58, FRENTE, 0.24, 0.24);

  /* ----- quienes quedan despiertos ----- */
  const pelusa = empleado(g, "botones", 1.35, E + 2.2, 0, 1.35);
  pelusa.rotation.y = Math.PI / 2;
  empleado(g, "seguridad", 1.5, E + 9.3, 0, -6.2).rotation.y = 0.5; estorbo(ab, E + 9.3, -6.2, 0.5, 0.5);
  const charla = platica(g, [[RX, 2.25, RZ - 0.5], [E + 2.2, 1.75, 1.5], [E + 9.3, 1.9, -6.2]], [[0, "Ese libro pesa…"], [1, "¡Ya llegó la invitada!"], [2, "Despejado."], [0, "Siete vidas y ni un café."]], 3.6);
  vivos.push((dt, t) => {
    charla(t);
    lila.position.y = 0.48 + Math.sin(t * 2.2) * 0.012; llave.position.y = 1.27 + Math.sin(t * 3) * 0.03; llave.rotation.y = t * 1.4; pelusa.rotation.z = Math.sin(t * 2.6) * 0.03;
    llamas.forEach((m, i) => { const k = 0.75 + Math.abs(Math.sin(t * (6 + i) + i * 2)) * 0.5; m.scale.set(1, k, 1); m.position.y = 0.2 + 0.22 * k; });
    fuego.material.opacity = 0.55 + Math.sin(t * 11) * 0.06 + Math.sin(t * 7.3) * 0.08; pendulo.rotation.z = Math.sin(t * 2.4) * 0.14;
  });
  return { pelusa, llave, brillito };
}

/* ---------- el piso de producción: se recorre entero ---------- */
/* ---------- el balcón, por debajo y por encima ---------- */
function decorarBalcon(g, fijo, Y, F, BORDE, MEDIO) {
  const B = Y - 0.2, ar = OBSTACULOS.arriba;
  // el cielo raso de la marquesina: vigas, casetones dorados y un florón en cada uno
  for (const z of [-1.9, 0, 1.9]) caja(fijo, 3.25, 0.07, 0.12, NOGAL, F + 1.7, B - 0.01, z, 0.008);
  caja(fijo, 0.12, 0.07, MEDIO * 2 - 0.2, NOGAL, F + 1.7, B - 0.01, 0, 0.008);
  for (const x of [F + 0.9, F + 2.55]) for (const z of [-2.85, -0.95, 0.95, 2.85]) {
    for (const d of [-0.66, 0.66]) caja(fijo, 0.04, 0.03, 1.46, ORO, x + d, B, z, 0);
    for (const d of [-0.73, 0.73]) caja(fijo, 1.36, 0.03, 0.04, ORO, x, B, z + d, 0);
    caja(fijo, 1.1, 0.02, 1.2, 0x5a1c3c, x, B + 0.012, z, 0);
    caja(fijo, 0.36, 0.04, 0.36, ORO, x, B - 0.005, z, 0.008).rotation.y = Math.PI / 4;
    bola(fijo, 0.07, ORO, x, B - 0.04, z, 0).material = brillo(0xfff0c0);
  }
  // la cenefa de picos con sus focos, por las tres orillas
  const pico = (x, z, i) => { caja(fijo, 0.11, 0.11, 0.11, ORO, x, Y - 0.21, z, 0.006).rotation.set(Math.PI / 4, 0, Math.PI / 4); if (i % 3 === 0) bola(fijo, 0.035, ORO, x, Y - 0.31, z, 0).material = brillo(0xfff0c0); };
  for (let i = 0; i <= 38; i++) pico(F + 3.4, -MEDIO + i * 0.2, i);
  for (let i = 0; i < 16; i++) for (const k of [-1, 1]) pico(F + 0.3 + i * 0.2, k * MEDIO, i);
  // faroles colgados de las esquinas
  for (const z of [-2.85, 2.85]) {
    const x = F + 2.95;
    tubo(fijo, 0.012, 0.012, 0.42, LATON, x, B - 0.22, z, 0.003);
    caja(fijo, 0.22, 0.3, 0.22, 0xffd890, x, B - 0.6, z, 0.012).material = brillo(0xffd890);
    for (const d of [-0.18, 0.18]) caja(fijo, 0.3, 0.05, 0.3, HIERRO, x, B - 0.6 + d, z, 0.008);
    for (const a of [-0.12, 0.12]) for (const b of [-0.12, 0.12]) caja(fijo, 0.025, 0.32, 0.025, HIERRO, x + a, B - 0.6, z + b, 0);
    halo(g, x, B - 0.6, z, 1.5, 0xffb860, 0.5);
  }
  // arriba: alfombra, un estanque, gramófono, faroles de papel, un letrero de neón, jardineras colgadas del barandal, bancas y enredaderas
  alfombra(g, 1.7, 2.5, F + 1.35, 0, Y);
  { const x = BORDE - 0.5, z = 0; // la fuente de los camarones: taza de piedra, agua, surtidor y tres nadadores
    tubo(fijo, 0.2, 0.27, 0.22, 0x8a7a9a, x, Y + 0.11, z, 0.012); tubo(fijo, 0.44, 0.34, 0.2, 0x9a8aaa, x, Y + 0.31, z, 0.014); tubo(fijo, 0.41, 0.41, 0.02, 0x3ac0d0, x, Y + 0.415, z, 0).material = brillo(0x3aa8c0);
    tubo(fijo, 0.035, 0.05, 0.36, ORO, x, Y + 0.6, z, 0.006); bola(fijo, 0.08, ORO, x, Y + 0.82, z, 0.008);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; bola(fijo, 0.022, 0xbff0ff, x + Math.cos(a) * 0.16, Y + 0.66, z + Math.sin(a) * 0.16, 0).material = brillo(0xbff0ff); }
    for (let i = 0; i < 3; i++) { const a = i * 2.2, cx = x + Math.cos(a) * 0.26, cz = z + Math.sin(a) * 0.26; for (let q = 0; q < 4; q++) bola(fijo, 0.045 - q * 0.007, 0xf0785a, cx + Math.cos(a + 1.6 + q * 0.5) * q * 0.035, Y + 0.44, cz + Math.sin(a + 1.6 + q * 0.5) * q * 0.035, 0.004); }
    halo(g, x, Y + 0.7, z, 1.3, 0x50d8f0, 0.35); estorbo(ar, x, z, 0.9, 0.9); }
  for (const k of [-1, 1]) { // faroles de papel de la puerta a los postes
    for (let i = 1; i < 8; i++) { const u = i / 8, x = F + 0.1 + (BORDE - F - 0.1) * u, z = k * (1.25 + (MEDIO - 0.1 - 1.25) * u), y = Y + 2.62 - Math.sin(u * Math.PI) * 0.24, col = [0xff7a8a, 0xffc860, 0x8ad0c0][i % 3];
      tubo(fijo, 0.075, 0.075, 0.13, col, x, y - 0.1, z, 0.006).material = brillo(col); tubo(fijo, 0.05, 0.05, 0.03, HIERRO, x, y - 0.02, z, 0); bola(fijo, 0.012, ORO, x, y - 0.2, z, 0); } }
  { const x = BORDE - 0.4, z = -1.55; // el gramófono, con su bocina dorada
    tubo(fijo, 0.24, 0.24, 0.03, CAOBA, x, Y + 0.56, z, 0.008); tubo(fijo, 0.03, 0.14, 0.54, HIERRO, x, Y + 0.28, z, 0.006);
    caja(fijo, 0.32, 0.13, 0.32, 0x5a2a14, x, Y + 0.64, z, 0.012); tubo(fijo, 0.13, 0.13, 0.015, 0x14101c, x, Y + 0.715, z, 0.004); tubo(fijo, 0.035, 0.035, 0.02, 0xc8304c, x, Y + 0.726, z, 0);
    const bocina = tubo(fijo, 0.21, 0.03, 0.4, ORO, x - 0.13, Y + 0.98, z, 0.012); bocina.rotation.z = 0.75; estorbo(ar, x, z, 0.45, 0.45); }
  for (const [x, z] of [[BORDE - 0.4, 1.55]]) { // torre de rascar para el gato de la casa
    caja(fijo, 0.46, 0.06, 0.46, 0x6a3a7a, x, Y + 0.03, z, 0.008); tubo(fijo, 0.07, 0.07, 1.0, 0xd8b880, x, Y + 0.53, z, 0.008); for (let q = 0; q < 9; q++) tubo(fijo, 0.074, 0.074, 0.018, 0xa8884c, x, Y + 0.15 + q * 0.09, z, 0);
    caja(fijo, 0.42, 0.06, 0.42, 0x6a3a7a, x, Y + 1.06, z, 0.01); bola(fijo, 0.15, 0x2a2238, x, Y + 1.21, z, 0.012).scale.set(1.3, 0.75, 1); bola(fijo, 0.09, 0x2a2238, x - 0.14, Y + 1.3, z, 0.01);
    for (const d of [-0.05, 0.05]) caja(fijo, 0.04, 0.07, 0.03, 0x2a2238, x - 0.14, Y + 1.39, z + d, 0.004).rotation.x = d * 6; estorbo(ar, x, z, 0.5, 0.5); }
  hoja(g, 0.9, 0.9, new THREE.MeshBasicMaterial({ transparent: true, map: lienzo(256, 256, (k) => { k.shadowColor = "#ff6a96"; k.shadowBlur = 22; k.strokeStyle = "#ffd0e0"; k.lineWidth = 9; k.lineCap = "round";
    for (const d of ["M190 78C120 30 44 88 66 160C80 204 140 220 176 196", "M186 108C140 74 96 108 108 148C116 174 150 182 168 168", "M190 78C216 82 226 104 214 122L186 108Z", "M204 76C236 24 150 8 96 40", "M176 196L214 200M176 196L196 226"]) k.stroke(new Path2D(d)); k.fillStyle = "#fff"; k.beginPath(); k.arc(188, 94, 8, 0, 7); k.fill(); }) }), F + 0.09, Y + 1.75, -2.5, Math.PI / 2);
  halo(g, F + 0.2, Y + 1.75, -2.5, 1.5, 0xff5a90, 0.35);
  for (const z of [-2.9, -1.75, -0.75, 0.75, 1.75, 2.9]) {
    caja(fijo, 0.2, 0.17, 0.72, 0x8a3a2a, BORDE + 0.16, Y + 0.72, z, 0.012);
    for (let q = 0; q < 11; q++) bola(fijo, 0.06, [0x2a6a3a, 0xe85a78, 0x3a8a4a, 0xf0c040][q % 4], BORDE + 0.14 + (q % 3) * 0.04, Y + 0.84 + (q % 2) * 0.05, z - 0.3 + q * 0.06, 0.004);
  }
  for (const k of [-1, 1]) {
    const x = F + 0.4, z = k * 2.45;
    caja(fijo, 0.4, 0.07, 1.1, 0x2a5a4a, x, Y + 0.44, z, 0.012); caja(fijo, 0.07, 0.46, 1.1, 0x2a5a4a, x - 0.19, Y + 0.72, z, 0.012);
    for (const d of [-0.5, 0.5]) { caja(fijo, 0.38, 0.4, 0.05, HIERRO, x, Y + 0.2, z + d, 0.006); caja(fijo, 0.38, 0.05, 0.08, ORO, x, Y + 0.62, z + d, 0.005); }
    for (const [d, col] of [[-0.28, 0x8a1c3c], [0.22, 0xc9a44c]]) caja(fijo, 0.12, 0.24, 0.26, col, x - 0.08, Y + 0.62, z + d, 0.016).rotation.z = 0.18;
    estorbo(ar, x, z, 0.5, 1.15);
    for (let q = 0; q < 34; q++) { const y = Y + 0.15 + q * 0.07, zz = k * (3.62 + Math.sin(q * 0.9) * 0.12); caja(fijo, 0.03, 0.1, 0.09, q % 3 ? 0x2a6a3a : 0x3a8a4a, F + 0.16 + (q % 2) * 0.02, y, zz, 0.005).rotation.x = q; if (q % 7 === 3) bola(fijo, 0.045, 0xff8ab0, F + 0.19, y, zz, 0.004); }
  }
}

/* ---------- más vida en producción: reflectores, cámara de cine, sillas y el café del equipo ---------- */
function decorarPlanta(g, fijo, Y) {
  const ar = OBSTACULOS.arriba;
  for (const [x, z, col] of [[E + 3.3, -1.1, 0xff8ab0], [E + 3.3, -5.7, 0x8ac0ff]]) { // reflectores apuntando a la tarima
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const p = tubo(fijo, 0.014, 0.014, 1.3, HIERRO, x + Math.cos(a) * 0.17, Y + 0.63, z + Math.sin(a) * 0.17, 0.004); p.rotation.set(-Math.sin(a) * 0.26, 0, Math.cos(a) * 0.26); }
    tubo(fijo, 0.02, 0.02, 0.4, HIERRO, x, Y + 1.4, z, 0.004);
    const foco = tubo(fijo, 0.17, 0.11, 0.3, 0x2a2238, x, Y + 1.7, z, 0.014); foco.rotation.z = -Math.PI / 2;
    const boca = tubo(fijo, 0.145, 0.145, 0.02, col, x + 0.16, Y + 1.7, z, 0.004); boca.rotation.z = -Math.PI / 2; boca.material = brillo(col);
    halo(g, x + 0.3, Y + 1.7, z, 0.9, col, 0.4); estorbo(ar, x, z, 0.45, 0.45);
  }
  { const x = E + 7.9, z = 2.55; // la cámara de cine, en su trípode
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; const p = tubo(fijo, 0.022, 0.022, 1.08, NOGAL, x + Math.cos(a) * 0.16, Y + 0.52, z + Math.sin(a) * 0.16, 0.005); p.rotation.set(-Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); }
    caja(fijo, 0.44, 0.3, 0.24, 0x2a2238, x, Y + 1.2, z, 0.016);
    for (const d of [-0.12, 0.13]) { const rollo = tubo(fijo, 0.14, 0.14, 0.09, 0x3a3450, x + d, Y + 1.49, z, 0.012); rollo.rotation.x = Math.PI / 2; const eje = tubo(fijo, 0.035, 0.035, 0.11, ORO, x + d, Y + 1.49, z, 0.004); eje.rotation.x = Math.PI / 2; }
    const lente = tubo(fijo, 0.09, 0.06, 0.2, LATON, x - 0.31, Y + 1.2, z, 0.01); lente.rotation.z = Math.PI / 2;
    estorbo(ar, x, z, 0.6, 0.6); }
  { const x = E + 8.75, z = 3.35; // la silla de dirección
    for (const d of [-0.22, 0.22]) for (const k of [-1, 1]) tubo(fijo, 0.018, 0.018, 0.72, NOGAL, x, Y + 0.33, z + d, 0.004).rotation.z = k * 0.4;
    caja(fijo, 0.42, 0.04, 0.5, 0x9a1c3c, x, Y + 0.64, z, 0.008); caja(fijo, 0.04, 0.22, 0.52, 0x9a1c3c, x + 0.22, Y + 1.02, z, 0.01);
    for (const d of [-0.26, 0.26]) { tubo(fijo, 0.018, 0.018, 0.5, NOGAL, x + 0.22, Y + 0.9, z + d, 0.004); caja(fijo, 0.4, 0.04, 0.06, NOGAL, x, Y + 0.82, z + d, 0.005); }
    estorbo(ar, x, z, 0.55, 0.65); }
  { const x = E + 6.9, z = Z - 0.3; // el café del equipo, contra el muro
    caja(fijo, 1.5, 0.84, 0.46, CAOBA, x, Y + 0.42, z, 0.018); caja(fijo, 1.58, 0.06, 0.52, ORO, x, Y + 0.87, z, 0.008);
    for (const d of [-0.37, 0.37]) { caja(fijo, 0.6, 0.6, 0.03, NOGAL, x + d, Y + 0.4, z - 0.24, 0.008); bola(fijo, 0.035, ORO, x + d * 0.3, Y + 0.44, z - 0.27, 0.004); }
    caja(fijo, 0.36, 0.42, 0.3, 0xb8b0c8, x - 0.4, Y + 1.12, z, 0.018); caja(fijo, 0.2, 0.06, 0.08, HIERRO, x - 0.4, Y + 1.1, z - 0.19, 0.006); bola(fijo, 0.04, ORO, x - 0.4, Y + 1.27, z - 0.17, 0.004).material = brillo(0xff8a60);
    for (let i = 0; i < 4; i++) tubo(fijo, 0.055, 0.045, 0.1, [MARFIL, 0x9a1c4a, 0x2a6a6a, MARFIL][i], x - 0.04 + i * 0.16, Y + 0.95, z - 0.06, 0.006);
    tubo(fijo, 0.16, 0.14, 0.05, MARFIL, x + 0.52, Y + 0.93, z + 0.08, 0.006); for (let i = 0; i < 7; i++) bola(fijo, 0.055, 0xc8843a, x + 0.52 + Math.cos(i) * 0.07, Y + 0.99 + (i % 2) * 0.04, z + 0.08 + Math.sin(i) * 0.07, 0.004);
    hoja(g, 1.1, 0.26, new THREE.MeshBasicMaterial({ map: letrero("CAFÉ DEL EQUIPO", 520, 120, 46), color: 0xf0dcc0 }), x, Y + 1.5, Z - 0.05, Math.PI); }
  // guirnaldas de focos de pared a pared
  for (const x of [E + 5, E + 8]) for (let i = 0; i <= 36; i++) { const z = -Z + 0.2 + i * ((2 * Z - 0.4) / 36), y = Y + 3.28 - Math.sin(((i % 12) / 12) * Math.PI) * 0.22;
    bola(fijo, 0.035, ORO, x, y, z, 0).material = brillo([0xfff0c0, 0xffb0d0, 0xb0e0ff][i % 3]); }
}

export function segundo(g, fijo, vivos) {
  const Y = P2, AL = 3.4, HX = E + 5, HZ = ESC.z1 + 0.18, ar = OBSTACULOS.arriba;
  const tablas = repetir(lienzo(256, 256, (c) => {
    c.fillStyle = "#6a3c1a"; c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) { c.fillStyle = y % 64 ? "#00000022" : "#ffb85014"; c.fillRect(0, y, 256, 32); c.fillStyle = TINTA; c.fillRect(0, y, 256, 3); c.fillRect((y * 7) % 256, y, 3, 32); }
    c.strokeStyle = "#140b0670"; c.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const x = (i * 149) % 256, y = (i * 83) % 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + (i % 30), y); c.stroke(); }
  }), 1, 1);
  // el piso, con el hueco por donde llega la escalera
  for (const [a, b, c, d] of [[HX, X1, -Z, Z], [X0, HX, HZ, Z], [X0, E + 1.3, -Z, HZ]]) {
    const t = tablas.clone(); t.repeat.set((b - a) / 2, (d - c) / 2); t.needsUpdate = true;
    hoja(g, b - a, d - c, pintada(t), (a + b) / 2, Y, (c + d) / 2, 0, -Math.PI / 2);
    hoja(g, b - a, d - c, new THREE.MeshBasicMaterial({ color: 0x140a04 }), (a + b) / 2, Y - 0.03, (c + d) / 2, 0, Math.PI / 2);
  }
  pano(g, fijo, LARGO, AL, CX, Y, Z, Math.PI); pano(g, fijo, LARGO, AL, CX, Y, -Z, 0);
  for (const k of [-1, 1]) pano(g, fijo, Z - 1.04, AL, X1 - 0.02, Y, k * ((Z + 1.04) / 2), -Math.PI / 2); // a los lados del balcón
  hoja(g, 2.1, AL - 2.6, pintada(repetir(tapizOcre(), 1.7, 0.7)), X1 - 0.02, Y + (AL + 2.6) / 2, 0, -Math.PI / 2);
  for (const k of [-1, 1]) pano(g, fijo, Z - 1.04, AL, X0 + 0.02, Y, k * ((Z + 1.04) / 2), Math.PI / 2);
  techo(g, fijo, Y + AL, X0, -Z);
  for (const [x, z] of [[E + 4, 0], [E + 4, 5], [E + 7.5, 5.5], [E + 7.5, -4], [E + 3.4, -5]]) farol(g, fijo, x, z, Y + AL, Y, 0.85, Y + 2.65);
  for (const k of [-1, 1]) for (const x of [E + 3, E + 7.4]) aplique(g, fijo, x, Y + 2.3, k * (Z - 0.03), k > 0 ? Math.PI : 0);
  // barandal del hueco
  for (let x = E + 1.85; x <= HX + 0.01; x += 0.21) tubo(fijo, 0.018, 0.018, 0.92, ORO, x, Y + 0.46, HZ, 0.004);
  caja(fijo, HX - E - 1.75, 0.08, 0.1, NOGAL, (HX + E + 1.8) / 2, Y + 0.95, HZ, 0.01);
  for (let z = -Z + 0.15; z < HZ; z += 0.21) tubo(fijo, 0.018, 0.018, 0.92, ORO, HX, Y + 0.46, z, 0.004);
  caja(fijo, 0.1, 0.08, HZ + Z, NOGAL, HX, Y + 0.95, (HZ - Z) / 2, 0.01);
  alfombra(g, 7.6, 1.6, E + 5.4, 0, Y);

  // puerta de cristal al balcón: dos hojas que abren hacia fuera
  const F = E + 10;
  for (const d of [-1.08, 1.08]) caja(fijo, 0.18, 2.6, 0.16, ORO, X1 - 0.04, Y + 1.3, d, 0.012);
  caja(fijo, 0.2, 0.16, 2.34, LATON, X1 - 0.04, Y + 2.64, 0, 0.012);
  const hojas = [-1, 1].map((k) => {
    const eje = new THREE.Group(); eje.position.set(F, Y, k); g.add(eje);
    const m = -k * 0.5;
    for (const y of [0.07, 2.47]) caja(eje, 0.07, 0.14, 0.98, ORO, 0, y, m, 0.01);
    for (const d of [-0.46, 0.46]) caja(eje, 0.07, 2.5, 0.07, ORO, 0, 1.25, m + d, 0.008);
    for (const y of [0.9, 1.95]) caja(eje, 0.05, 0.04, 0.9, ORO, 0, y, m, 0.004);
    caja(eje, 0.06, 0.24, 0.05, LATON, -0.06, 1.15, -k * 0.86, 0.006);
    cristal(eje, 0.86, 2.3, 0, 1.25, m, Math.PI / 2, 0xbfe0ff);
    return { eje, k };
  });
  // la terraza sobre la calle: losa ancha, barandal de hierro, dos rincones para sentarse, macetas y farolillos
  const FONDO = 3.4, MEDIO = 3.8, BORDE = F + FONDO - 0.1;
  caja(fijo, FONDO, 0.14, MEDIO * 2, 0x5a4a6a, F + FONDO / 2, Y - 0.08, 0, 0.02); caja(fijo, FONDO + 0.06, 0.06, MEDIO * 2 + 0.06, LATON, F + FONDO / 2, Y - 0.17, 0, 0.008);
  for (let x = F + 0.3; x < BORDE; x += 0.52) caja(fijo, 0.02, 0.004, MEDIO * 2 - 0.3, 0x3a2a4a, x, Y - 0.008, 0, 0);
  for (const z of [-3.72, -1.62, 1.62, 3.72]) { pieza(new THREE.TorusGeometry(0.24, 0.035, 6, 16, Math.PI * 1.6), toon(ORO), { x: F + 0.72, y: Y - 0.52, z, borde: 0.008, padre: fijo }); caja(fijo, 0.5, 0.6, 0.2, 0x3a2a4a, F + 0.3, Y - 0.46, z, 0.016); caja(fijo, 0.9, 0.16, 0.14, 0x3a2a4a, F + 0.55, Y - 0.26, z, 0.01); }
  for (let z = -MEDIO + 0.1; z <= MEDIO - 0.09; z += 0.22) { tubo(fijo, 0.016, 0.016, 0.98, HIERRO, BORDE, Y + 0.49, z, 0.004); pieza(new THREE.TorusGeometry(0.075, 0.012, 5, 12), toon(HIERRO), { x: BORDE, y: Y + 0.62, z: z + 0.11, borde: 0.004, padre: fijo }).rotation.y = Math.PI / 2; }
  caja(fijo, 0.12, 0.09, MEDIO * 2 - 0.1, ORO, BORDE, Y + 1.0, 0, 0.012);
  for (const k of [-1, 1]) {
    for (let x = F + 0.15; x < BORDE; x += 0.22) tubo(fijo, 0.016, 0.016, 0.98, HIERRO, x, Y + 0.49, k * (MEDIO - 0.08), 0.004);
    caja(fijo, FONDO - 0.06, 0.09, 0.12, ORO, F + FONDO / 2, Y + 1.0, k * (MEDIO - 0.08), 0.012);
    helecho(fijo, BORDE - 0.35, k * 3.35, Y, 10); helecho(fijo, F + 0.4, k * 3.3, Y, 8);
    tubo(fijo, 0.035, 0.035, 2.6, HIERRO, BORDE, Y + 1.3, k * (MEDIO - 0.1), 0.006); caja(fijo, 0.18, 0.26, 0.18, 0xffd890, BORDE, Y + 2.72, k * (MEDIO - 0.1), 0.01).material = brillo(0xffd890); halo(g, BORDE - 0.05, Y + 2.72, k * (MEDIO - 0.1), 1.4, 0xffb050, 0.6);
    florero(g, fijo, F + 0.42, Y, k * 1.62);
    // un rincón a cada lado: mesa redonda con su vela y dos sillas frente a la ciudad
    const z = k * 2.35, x = F + 2.15;
    tubo(fijo, 0.34, 0.34, 0.04, CAOBA, x, Y + 0.66, z, 0.01); tubo(fijo, 0.03, 0.05, 0.64, HIERRO, x, Y + 0.33, z, 0.005); tubo(fijo, 0.2, 0.22, 0.03, HIERRO, x, Y + 0.03, z, 0.005);
    velador(g, fijo, x + 0.1, Y + 0.68, z - k * 0.08); taza(fijo, x - 0.12, Y + 0.7, z + k * 0.1);
    for (const d of [-0.56, 0.56]) { caja(fijo, 0.36, 0.06, 0.36, CUERO, x, Y + 0.42, z + d, 0.01); tubo(fijo, 0.025, 0.025, 0.4, HIERRO, x, Y + 0.2, z + d, 0.004); caja(fijo, 0.36, 0.44, 0.05, CUERO, x, Y + 0.68, z + d + Math.sign(d) * 0.17, 0.01); }
    estorbo(ar, x, z, 0.7, 1.45); estorbo(ar, F + 0.42, k * 1.62, 0.36, 0.36); estorbo(ar, BORDE - 0.35, k * 3.35, 0.5, 0.5);
  }
  for (const [x, za, zb] of [[BORDE, -MEDIO + 0.15, MEDIO - 0.15]]) for (let i = 0; i <= 30; i++) { const z = za + (i / 30) * (zb - za), y = Y + 2.55 - Math.sin(((i % 15) / 15) * Math.PI) * 0.3; caja(fijo, 0.05, 0.07, 0.05, ORO, x, y, z, 0).material = brillo([0xffd890, 0xff9ac0, 0xa8c8ff][i % 3]); }
  hoja(g, 1.3, 0.3, new THREE.MeshBasicMaterial({ map: letrero("BALCÓN", 480, 116, 60), color: 0xf0dcc0 }), X1 - 0.16, Y + 2.92, 0, -Math.PI / 2);

  decorarBalcon(g, fijo, Y, F, BORDE, MEDIO);
  decorarPlanta(g, fijo, Y);

  // letreros que cuelgan del techo: cada rincón dice lo que es
  const colgado = (texto, x, z) => { for (const d of [-0.5, 0.5]) caja(fijo, 0.012, 0.55, 0.012, LATON, x, Y + AL - 0.28, z + d, 0);
    for (const lado of [1, -1]) hoja(g, 1.3, 0.3, new THREE.MeshBasicMaterial({ map: letrero(texto, 520, 120, 50), color: 0xf0dcc0 }), x + lado * 0.012, Y + AL - 0.68, z, lado * Math.PI / 2); };
  colgado("SALA DE ENSAYO", E + 6, -2.9); colgado("UTILERÍA", E + 5.8, 3.1); colgado("VESTUARIO", E + 7, -5.6); colgado("MAQUILLAJE", E + 3.6, 6.9);

  /* ----- sala de ensayo: tarima, micrófonos, batería, atriles y banquetas en media luna ----- */
  const SX = E + 5.6, SZ = -3.4;
  alfombra(g, 3.8, 3.2, SX, SZ, Y);
  caja(fijo, 1.5, 0.14, 2.2, CAOBA, SX - 0.9, Y + 0.07, SZ, 0.02); caja(fijo, 1.54, 0.03, 2.24, LATON, SX - 0.9, Y + 0.15, SZ, 0.006);
  for (const dz of [-0.55, 0.55]) { tubo(fijo, 0.14, 0.17, 0.04, HIERRO, SX - 0.6, Y + 0.18, SZ + dz, 0.008); tubo(fijo, 0.016, 0.016, 1.2, LATON, SX - 0.6, Y + 0.78, SZ + dz, 0.004);
    caja(fijo, 0.11, 0.18, 0.11, 0xb8b0c8, SX - 0.6, Y + 1.46, SZ + dz, 0.014); for (let i = 0; i < 4; i++) caja(fijo, 0.12, 0.012, 0.12, HIERRO, SX - 0.6, Y + 1.41 + i * 0.033, SZ + dz, 0); }
  for (const [dx, dz, r, h] of [[-1.3, 0, 0.3, 0.34], [-1.15, 0.55, 0.17, 0.26], [-1.15, -0.55, 0.19, 0.3]]) { tubo(fijo, r, r, h, 0x9a1c4a, SX + dx, Y + 0.16 + h / 2 + (r < 0.25 ? 0.22 : 0), SZ + dz, 0.014); tubo(fijo, r * 1.02, r * 1.02, 0.03, MARFIL, SX + dx, Y + 0.17 + h + (r < 0.25 ? 0.22 : 0), SZ + dz, 0.006); }
  tubo(fijo, 0.012, 0.012, 0.9, LATON, SX - 1.35, Y + 0.6, SZ + 0.85, 0.004); tubo(fijo, 0.26, 0.24, 0.015, ORO, SX - 1.35, Y + 1.06, SZ + 0.85, 0.008);
  for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6, x = SX + 0.5 + Math.cos(a) * 0.75, z = SZ + Math.sin(a) * 1.35;
    tubo(fijo, 0.18, 0.18, 0.07, 0x8a1c3c, x, Y + 0.5, z, 0.012); for (const d of [-0.1, 0.1]) tubo(fijo, 0.018, 0.022, 0.46, NOGAL, x + d, Y + 0.23, z - d, 0.004);
    tubo(fijo, 0.012, 0.012, 0.9, HIERRO, x - 0.34, Y + 0.45, z, 0.004); const atril = caja(fijo, 0.04, 0.28, 0.4, HIERRO, x - 0.34, Y + 0.98, z, 0.01); atril.rotation.z = 0.35; caja(fijo, 0.012, 0.22, 0.3, MARFIL, x - 0.31, Y + 0.99, z, 0).rotation.z = 0.35; }
  estorbo(ar, SX - 0.9, SZ, 1.6, 2.3); estorbo(ar, SX + 1.0, SZ, 0.9, 2.7); bajo(g, SX - 0.9, SZ, 1.7, 2.4, Y);

  /* ----- utilería: mesa de trastos, luna de cartón, cofre, armadura, cabezas con peluca y telones enrollados ----- */
  const UX = E + 5.4, UZ = 3.1;
  alfombra(g, 3.6, 2.4, UX + 0.3, UZ, Y);
  mesa(fijo, UX, UZ, 1.5, 0.8, 0.72, Y);
  for (let i = 0; i < 3; i++) { const x = UX - 0.5 + i * 0.5; tubo(fijo, 0.09, 0.07, 0.04, NOGAL, x, Y + 0.77, UZ - 0.15, 0.006); caja(fijo, 0.16, 0.2, 0.05, [MARFIL, 0x9a1c4a, 0x2a6a6a][i], x, Y + 0.89, UZ - 0.15, 0.014);
    for (const d of [-0.04, 0.04]) caja(fijo, 0.032, 0.026, 0.01, HIERRO, x + d, Y + 0.93, UZ - 0.123, 0); }
  for (const [x, col] of [[-0.45, 0x2a1830], [0.1, 0x8a2414]]) { tubo(fijo, 0.19, 0.19, 0.025, col, UX + x, Y + 0.77, UZ + 0.18, 0.01); tubo(fijo, 0.1, 0.12, 0.17, col, UX + x, Y + 0.86, UZ + 0.18, 0.012); }
  { const luna = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, color: 0xd8d0d0, map: lienzo(256, 256, (c) => {
      const p = new Path2D("M150 8C40 20 6 120 40 188C76 254 170 262 232 206C160 222 104 184 104 124C104 74 124 34 150 8Z");
      c.fillStyle = "#f0d070"; c.fill(p); c.save(); c.clip(p); c.strokeStyle = "#8a5a1870"; c.lineWidth = 3; for (let x = -200; x < 256; x += 11) { c.beginPath(); c.moveTo(x, 256); c.lineTo(x + 130, 40); c.stroke(); } c.restore();
      c.strokeStyle = "#1c0e10"; c.lineWidth = 7; c.stroke(p); c.lineWidth = 5; c.beginPath(); c.moveTo(56, 112); c.quadraticCurveTo(72, 124, 88, 112); c.moveTo(90, 118); c.lineTo(108, 146); c.lineTo(90, 150); c.moveTo(60, 178); c.quadraticCurveTo(80, 190, 98, 174); c.stroke(); }) }));
    luna.position.set(UX + 1.6, Y + 1.1, UZ + 0.7); luna.rotation.y = -Math.PI / 2; g.add(luna); }
  caja(fijo, 0.5, 0.07, 0.8, NOGAL, UX + 1.64, Y + 0.035, UZ + 0.7, 0.012); tubo(fijo, 0.03, 0.03, 0.62, NOGAL, UX + 1.64, Y + 0.36, UZ + 0.7, 0.007); // la luna va clavada a su bastidor
  tubo(fijo, 0.02, 0.02, 0.62, NOGAL, UX + 1.6, Y + 0.31, UZ + 0.7, 0.006); caja(fijo, 0.5, 0.05, 0.5, NOGAL, UX + 1.6, Y + 0.03, UZ + 0.7, 0.008);
  caja(fijo, 0.8, 0.4, 0.5, 0x5a2a14, UX - 1.35, Y + 0.2, UZ + 0.4, 0.02); const tapa = caja(fijo, 0.8, 0.1, 0.5, 0x6a3418, UX - 1.35, Y + 0.6, UZ + 0.66, 0.016); tapa.rotation.x = -1.1;
  for (let i = 0; i < 12; i++) caja(fijo, 0.07, 0.07, 0.07, [ORO, 0xff70a0, 0x60d8c0][i % 3], UX - 1.62 + (i % 5) * 0.13, Y + 0.43 + (i % 3) * 0.04, UZ + 0.34 + (i % 4) * 0.07, 0.01).rotation.set(i, i * 2, 0);
  armadura(g, fijo, UX + 0.6, Y, UZ + 1.05, -Math.PI / 2);
  for (const k of [-1, 1]) { florero(g, fijo, X1 - 0.34, Y, k * 1.15); florero(g, fijo, X1 - 0.34, 0, k * 1.72); estorbo(ar, X1 - 0.34, k * 1.15, 0.4, 0.4); estorbo(OBSTACULOS.abajo, X1 - 0.34, k * 1.72, 0.4, 0.4); }
  banderines(g, CX, Y + 3.45, -Z + 0.08, 0, LARGO - 0.6); banderines(g, CX, Y + 3.45, Z - 0.08, Math.PI, LARGO - 0.6); banderines(g, X1 - 0.09, Y + 3.45, 0, -Math.PI / 2, 2 * Z - 1); banderines(g, X1 - 0.09, 4.6, 0, -Math.PI / 2, 2 * Z - 1);
  for (const [d, col] of [[0, 0x2a4a8a], [0.17, 0x8a2a5a], [0.08, 0x2a6a4a]]) tubo(fijo, 0.075, 0.075, 2.1, col, UX - 0.4 + d * 2.4, Y + 0.09 + (d === 0.08 ? 0.14 : 0), UZ + 1.5, 0.012).rotation.z = Math.PI / 2;
  estorbo(ar, UX, UZ, 1.6, 0.9); estorbo(ar, UX + 1.6, UZ + 0.7, 0.6, 0.6); estorbo(ar, UX - 1.35, UZ + 0.5, 0.85, 0.65); estorbo(ar, UX + 0.6, UZ + 1.05, 0.65, 0.4); estorbo(ar, UX, UZ + 1.5, 2.2, 0.25); bajo(g, UX, UZ, 1.7, 1, Y);

  pegarNotas(g, 10, [[E + 6.36, Y + 1.35, -Z + 0.46, 0], [E + 8.2, Y + 1.62, -Z + 0.46, 0], [X0 + 0.06, Y + 1.5, 4.6, Math.PI / 2], [X0 + 0.06, Y + 1.85, -4.3, Math.PI / 2], [X1 - 0.07, Y + 1.55, 3.4, -Math.PI / 2], [X1 - 0.07, Y + 1.9, -2.5, -Math.PI / 2], [E + 7.9, Y + 1.5, Z - 0.04, Math.PI]]);

  // percheros con el vestuario
  for (const [x, z] of [[E + 7.8, -6.6], [E + 6, -6.6]]) {
    percheroBarra(g, fijo, x, z, 1.5, 0, Y, Math.round(x));
    estorbo(ar, x, z, 1.6, 0.55); bajo(g, x, z, 1.6, 0.6, Y);
  }
  // maniquíes de costura
  for (const [x, z, col] of [[E + 8.9, -5.2, 0x8a2414], [E + 8.9, -7.8, 0x1c4a32]]) {
    tubo(fijo, 0.02, 0.02, 0.85, NOGAL, x, Y + 0.43, z, 0.006); caja(fijo, 0.4, 0.04, 0.4, NOGAL, x, Y + 0.02, z, 0.006);
    pieza(new THREE.CylinderGeometry(0.19, 0.12, 0.42, 8), toon(MARFIL), { x, y: Y + 1.04, z, borde: 0.016, padre: fijo }); pieza(new THREE.CylinderGeometry(0.13, 0.19, 0.2, 8), toon(MARFIL), { x, y: Y + 1.35, z, borde: 0.014, padre: fijo });
    pieza(new THREE.ConeGeometry(0.34, 0.6, 8, 1, true), toon(col), { x, y: Y + 0.6, z, borde: 0.014, padre: fijo }); caja(fijo, 0.07, 0.1, 0.07, NOGAL, x, Y + 1.5, z, 0.006);
    estorbo(ar, x, z, 0.55, 0.55);
  }
  // mesas de maquillaje con espejo y focos
  for (const x of [E + 2.6, E + 4.6]) {
    const z = Z - 0.34;
    mesa(fijo, x, z, 1.3, 0.55, 0.74, Y); caja(fijo, 1.16, 1.24, 0.06, NOGAL, x, Y + 1.5, Z - 0.08, 0.014);
    espejar(hoja(g, 0.9, 1, new THREE.MeshBasicMaterial({ color: 0xb8a8d0 }), x, Y + 1.5, Z - 0.115, Math.PI));
    for (let i = 0; i < 5; i++) for (const d of [-0.52, 0.52]) caja(fijo, 0.055, 0.075, 0.04, ORO, x + d, Y + 1.04 + i * 0.23, Z - 0.13, 0.004).material = brillo(0xffe0a0);
    for (let i = 0; i < 6; i++) tubo(fijo, 0.025, 0.032, 0.09 + (i % 3) * 0.04, [0x8a2414, MARFIL, 0xb8862e, 0x1c4a32][i % 4], x - 0.45 + i * 0.17, Y + 0.82, z + 0.04, 0.005);
    halo(g, x, Y + 1.6, Z - 0.35, 1.8, 0xffb050, 0.35);
    mesa(fijo, x, z - 0.72, 0.5, 0.44, 0.46, Y);
    estorbo(ar, x, z - 0.3, 1.35, 1.25); bajo(g, x, z, 1.4, 0.6, Y);
  }
  // el salón de descanso del equipo
  alfombra(g, 3.2, 2.6, E + 6.9, 6.3, Y);
  sofa(fijo, g, E + 6.9, 7.6, 0, 2, Y); sofa(fijo, g, E + 8.6, 6.1, Math.PI / 2, 1.05, Y);
  mesa(fijo, E + 6.9, 6.2, 1.1, 0.66, 0.46, Y); velador(g, fijo, E + 7.25, Y + 0.49, 6.2); periodico(g, E + 6.6, Y + 0.5, 6.15, 0.4); taza(fijo, E + 6.95, Y + 0.49, 6.4);
  librero(fijo, E + 8.9, Z - 0.22, Math.PI, Y, 1.6);
  estorbo(ar, E + 6.9, 7.6, 2.25, 0.95); estorbo(ar, E + 8.6, 6.1, 0.95, 1.2); estorbo(ar, E + 6.9, 6.2, 1.1, 0.66); estorbo(ar, E + 8.9, Z - 0.22, 1.7, 0.45);
  // casilleros, baúles, cajas y la escalerilla
  for (let i = 0; i < 6; i++) { const x = E + 5.9 + i * 0.46, col = [0x5a3a1a, 0x2a4a34, 0x7a3418][i % 3];
    caja(fijo, 0.44, 1.9, 0.36, col, x, Y + 0.97, -Z + 0.24, 0.014); for (let k = 0; k < 4; k++) caja(fijo, 0.22, 0.018, 0.012, HIERRO, x, Y + 1.62 + k * 0.05, -Z + 0.43, 0); caja(fijo, 0.03, 0.09, 0.03, ORO, x + 0.14, Y + 1.05, -Z + 0.44, 0.004); caja(fijo, 0.14, 0.09, 0.012, MARFIL, x, Y + 1.4, -Z + 0.43, 0.004); }
  estorbo(ar, E + 7.05, -Z + 0.24, 2.8, 0.45);
  for (const [x, z, w, giro, col] of [[E + 2.2, 4.4, 0.95, 0.2, 0x6a2414], [E + 2.35, 3.4, 0.8, -0.3, 0x2a4a34]]) { maleta(fijo, x, Y, z, w, 0.48, 0.55, col, giro); estorbo(ar, x, z, w, 0.65); bajo(g, x, z, w, 0.7, Y); }
  maleta(fijo, E + 2.2, Y + 0.48, 4.4, 0.6, 0.26, 0.38, 0x8a5a24, -0.2);
  for (const [x, z, n] of [[E + 1.7, 8.4, 3], [E + 9.4, -2, 2], [E + 1.6, 2.2, 2]]) { for (let i = 0; i < n; i++) { caja(fijo, 0.6 - i * 0.08, 0.42, 0.55 - i * 0.06, i % 2 ? 0x9a6a34 : 0x7a4a24, x, Y + 0.21 + i * 0.43, z, 0.016).rotation.y = i * 0.25; } estorbo(ar, x, z, 0.65, 0.6); bajo(g, x, z, 0.7, 0.65, Y); }
  for (const d of [-0.24, 0.24]) caja(fijo, 0.05, 2.5, 0.05, CAOBA, E + 1.35, Y + 1.2, 6 + d, 0.008).rotation.z = -0.2;
  for (let i = 0; i < 7; i++) caja(fijo, 0.05, 0.04, 0.48, CAOBA, E + 1.15 + i * 0.066, Y + 0.25 + i * 0.32, 6, 0.006);
  estorbo(ar, E + 1.35, 6, 0.6, 0.65);
  for (const [x, z] of [[E + 9.4, 4.9], [E + 9.4, -1.5 - 7], [E + 1.5, -2], [E + 1.5, 3]]) { helecho(fijo, x, z, Y, 12); estorbo(ar, x, z, 0.5, 0.5); }

  // en los muros: cuadros, carteles y avisos
  colgarPintura(g, 4, 0.86, E + 3.6, Y + 2.12, -Z + 0.06, 0); colgarPintura(g, 5, 0.86, E + 6.5, Y + 2.2, Z - 0.06, Math.PI);
  colgarPintura(g, 6, 0.8, X0 + 0.08, Y + 2.1, 3, Math.PI / 2); colgarPintura(g, 7, 0.8, X0 + 0.08, Y + 2.1, -2.6, Math.PI / 2);
  colgarCartel(g, 5, 0.7, X1 - 0.08, Y + 2.06, 1.9, -Math.PI / 2); colgarCartel(g, 15, 0.7, X1 - 0.08, Y + 2.06, -1.9, -Math.PI / 2);
  hoja(g, 1.9, 0.4, new THREE.MeshBasicMaterial({ map: letrero("PISO 2 · PRODUCCIÓN", 680, 140, 56), color: 0xf0dcc0 }), X0 + 0.1, Y + 3.3, 2.4, Math.PI / 2);
  hoja(g, 1.2, 0.3, new THREE.MeshBasicMaterial({ map: letrero("SOLO PERSONAL", 480, 120, 54), color: 0xf0c0a0 }), X1 - 0.09, Y + 2.68, 6, -Math.PI / 2);

  const gente = [["tecnica", 4.2, 2.6, 1], ["limpieza", 6.8, -1.6, -1], ["vestuario", 5, -5.4, 1]].map(([rol, x, z, dir]) => ({ m: empleado(g, rol, 1.3, E + x, Y, z), z, dir }));
  for (const p of gente) p.m.rotation.y = -Math.PI / 2;
  let puesto = 0;
  const balcon = (k) => { if (k !== puesto) { puesto = k; hojas.forEach((h) => (h.eje.rotation.y = -h.k * k * 1.7)); } };
  vivos.push((dt, t) => gente.forEach((p, i) => { p.m.position.z = p.z + Math.sin(t * 0.6 * p.dir + i * 2) * 0.4; p.m.position.y = Y + Math.abs(Math.sin(t * 5 + i)) * 0.04; }));
  return { balcon };
}
