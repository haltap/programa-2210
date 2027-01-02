// Lo que llena un camerino: maderas con veta, terciopelo, cortinas, baúles, lámparas,
// paredes con fotos y el desorden de quien ha vivido ahí demasiado tiempo.
import * as THREE from "three";
import { toon, brillo, caja, bola, tubo, lienzo } from "./tinta.js";
import { halo, charco, sombra } from "./efectos.js";
import { suyoExtra } from "./mobiliario.js";

const ORO = 0xb79a5b, NOGAL = 0x3a2016, HUESO = 0xe9dfc4, TINTA = "#17101c";
let s = 5;
const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);

// texturas pintadas, una sola vez cada una
const hechas = new Map();
const pinta = (clave, w, h, f) => { if (!hechas.has(clave)) hechas.set(clave, lienzo(w, h, f)); return hechas.get(clave); };
const veta = (base) => pinta("veta" + base, 256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { const y = azar() * 256; c.strokeStyle = i % 3 ? "#00000038" : "#ffd8a028"; c.lineWidth = 1 + azar() * 2.5; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + azar() * 20 - 10, 170, y + azar() * 20 - 10, 256, y); c.stroke(); }
  for (let i = 0; i < 4; i++) { const x = azar() * 256, y = azar() * 256; for (const r of [4, 9, 14]) { c.strokeStyle = "#00000030"; c.beginPath(); c.ellipse(x, y, r * 2, r * 0.6, 0, 0, 7); c.stroke(); } }
});
const tela = (base) => pinta("tela" + base, 256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { const g = c.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, "#00000070"); g.addColorStop(0.5, "#ffffff22"); g.addColorStop(1, "#00000070"); c.fillStyle = g; c.fillRect(x, 0, 32, 256); }
  for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? "#ffffff12" : "#00000022"; c.fillRect(azar() * 256, azar() * 256, 1.5, 3); }
});
const cuero = (base) => pinta("cuero" + base, 128, 128, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? "#ffffff14" : "#00000030"; c.beginPath(); c.arc(azar() * 128, azar() * 128, 0.8 + azar() * 2, 0, 7); c.fill(); }
  c.strokeStyle = "#d8b860"; c.lineWidth = 3; c.setLineDash([7, 5]); c.strokeRect(9, 9, 110, 110);
});
const persa = (a, b, d) => pinta("persa" + a + b, 512, 320, (c) => {
  c.fillStyle = a; c.fillRect(0, 0, 512, 320);
  for (const [m, col, g] of [[10, d, 10], [28, b, 14], [48, d, 4]]) { c.strokeStyle = col; c.lineWidth = g; c.strokeRect(m, m, 512 - m * 2, 320 - m * 2); }
  for (let x = 84; x < 440; x += 44) for (let y = 84; y < 250; y += 44) { c.fillStyle = (x + y) % 88 ? b : d; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 12, y); c.lineTo(x, y + 14); c.lineTo(x - 12, y); c.fill(); }
  for (const r of [86, 66, 40, 18]) { c.fillStyle = r % 2 ? d : r === 66 ? a : b; c.beginPath(); c.ellipse(256, 160, r * 1.4, r, 0, 0, 7); c.fill(); c.strokeStyle = d; c.lineWidth = 3; c.stroke(); }
  for (let x = 6; x < 512; x += 12) { c.strokeStyle = HUESO; c.lineWidth = 2; for (const [y, k] of [[0, 1], [320, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y + k * 9); c.stroke(); } }
});
// una pared de fotos firmadas, carteles chicos y notas clavadas
const fotos = (semilla, col) => pinta("fotos" + semilla, 512, 320, (c) => {
  s = semilla * 911 + 3;
  for (let i = 0; i < 17; i++) {
    const x = 20 + (i % 6) * 82 + azar() * 10, y = 16 + Math.floor(i / 6) * 100 + azar() * 12, w = 54 + azar() * 20, h = 66 + azar() * 20;
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(azar() * 0.24 - 0.12); c.translate(-w / 2, -h / 2);
    c.fillStyle = i % 5 === 4 ? "#f0d870" : HUESO; c.fillRect(0, 0, w, h); c.strokeStyle = TINTA; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
    if (i % 5 === 4) { c.strokeStyle = "#5a4a2a"; c.lineWidth = 2; for (let k = 16; k < h - 8; k += 11) { c.beginPath(); c.moveTo(8, k); c.lineTo(w - 10 - azar() * 14, k); c.stroke(); } }
    else { // retratito de gato
      c.fillStyle = [col, "#33405a", "#5a3040", "#2c4a3a"][i % 4]; c.fillRect(5, 5, w - 10, h - 22);
      const cx = w / 2, cy = h * 0.46; c.fillStyle = ["#1c1822", "#8a8290", "#c88a4a", "#e8e0d0"][(i + semilla) % 4];
      c.beginPath(); c.ellipse(cx, cy, w * 0.24, h * 0.17, 0, 0, 7); c.moveTo(cx - w * 0.22, cy - 4); c.lineTo(cx - w * 0.2, cy - h * 0.27); c.lineTo(cx - 3, cy - h * 0.14); c.moveTo(cx + w * 0.22, cy - 4); c.lineTo(cx + w * 0.2, cy - h * 0.27); c.lineTo(cx + 3, cy - h * 0.14); c.fill();
      c.fillStyle = "#e8d060"; for (const k of [-1, 1]) { c.beginPath(); c.arc(cx + k * w * 0.1, cy, 4, 0, 7); c.fill(); }
      c.strokeStyle = "#3a2a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(10, h - 9); c.quadraticCurveTo(w / 2, h - 18, w - 12, h - 8); c.stroke();
    }
    c.fillStyle = "#c83a54"; c.beginPath(); c.arc(w / 2, 4, 4, 0, 7); c.fill();
    c.restore();
  }
});

const liso = (mapa, rx = 1, ry = 1, color = 0xffffff) => { const t = mapa.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return toon(color, t); };
const bloque = (g, w, h, d, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); caja(g, w, 0.001, d, TINTA, x, y - h / 2, z, 0.012).rotation.y = ry; return m; };
const hex = (n) => "#" + n.toString(16).padStart(6, "0");

// cortina con pliegues de verdad
export function cortina(g, ancho, alto, col, x, y, z, ry = 0) {
  const geo = new THREE.PlaneGeometry(ancho, alto, Math.ceil(ancho * 14), 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 17) * 0.07);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, liso(tela(col), ancho / 1.2, 1)); m.material.side = THREE.DoubleSide;
  m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  return m;
}
export function baules(g, x, z, col, ry = 0) {
  const a = liso(cuero(col)), b = liso(cuero("#4a2a1a"));
  bloque(g, 0.95, 0.46, 0.55, a, x, 0.23, z, ry); bloque(g, 0.75, 0.36, 0.45, b, x + 0.03, 0.64, z, ry + 0.16); bloque(g, 0.4, 0.22, 0.32, a, x - 0.06, 0.93, z, ry - 0.2);
  for (const d of [-0.3, 0.3]) bola(g, 0.035, ORO, x + d * Math.cos(ry), 0.25, z + 0.29 * Math.cos(ry) - d * Math.sin(ry), 0.006);
  sombra(g, x, z, 1.4, 1, 0.02);
}
export function lampara(g, x, z, col, luz = 0xffc070) {
  tubo(g, 0.18, 0.2, 0.05, ORO, x, 0.025, z, 0.008); tubo(g, 0.018, 0.018, 1.55, ORO, x, 0.8, z, 0.005);
  tubo(g, 0.14, 0.28, 0.32, col, x, 1.68, z, 0.014).material = brillo(col);
  for (let i = 0; i < 12; i++) { const a = i * 0.524; tubo(g, 0.006, 0.006, 0.09, HUESO, x + Math.cos(a) * 0.27, 1.48, z + Math.sin(a) * 0.27, 0); }
  halo(g, x, 1.65, z, 1.7, luz, 0.55); charco(g, x, z, 2, 2, luz, 0.025, 0.28);
}
export function perchaSombreros(g, x, z, col) {
  tubo(g, 0.03, 0.04, 1.85, NOGAL, x, 0.93, z, 0.008); for (let i = 0; i < 4; i++) tubo(g, 0.012, 0.012, 0.28, NOGAL, x + Math.cos(i * 1.57) * 0.12, 0.05, z + Math.sin(i * 1.57) * 0.12, 0).rotation.set(Math.sin(i * 1.57) * 1.2, 0, -Math.cos(i * 1.57) * 1.2);
  for (const [dx, y, c] of [[0.17, 1.66, col], [-0.17, 1.5, 0x17131e]]) { tubo(g, 0.17, 0.17, 0.025, c, x + dx, y, z, 0.008); tubo(g, 0.09, 0.11, 0.14, c, x + dx, y + 0.08, z, 0.008); tubo(g, 0.115, 0.115, 0.03, ORO, x + dx, y + 0.035, z, 0); }
  tubo(g, 0.07, 0.24, 0.8, col, x, 1.02, z + 0.08, 0.012).scale.z = 0.5;
}
// mesita con té, tarta a medias y cartas de admiradores
export function mesita(g, x, z, col) {
  tubo(g, 0.46, 0.46, 0.05, 0x6a3a1c, x, 0.58, z, 0.012); tubo(g, 0.04, 0.22, 0.56, NOGAL, x, 0.29, z, 0.008);
  tubo(g, 0.09, 0.07, 0.13, HUESO, x - 0.17, 0.67, z, 0.008); bola(g, 0.12, col, x + 0.04, 0.72, z - 0.16, 0.01); tubo(g, 0.015, 0.025, 0.14, col, x + 0.17, 0.75, z - 0.16, 0.005).rotation.z = -0.8;
  tubo(g, 0.17, 0.17, 0.018, HUESO, x + 0.14, 0.615, z + 0.15, 0.005); tubo(g, 0.1, 0.1, 0.09, 0xd8809a, x + 0.14, 0.67, z + 0.15, 0.008); bola(g, 0.028, 0xa8182c, x + 0.14, 0.74, z + 0.15, 0.004);
  for (let i = 0; i < 4; i++) caja(g, 0.2, 0.008, 0.13, i % 2 ? HUESO : 0xe8c878, x - 0.1 + i * 0.03, 0.62 + i * 0.01, z + 0.2, 0.003).rotation.y = i * 0.7;
  sombra(g, x, z, 1.2, 1.2, 0.02);
}
// papeles, bolas de guion arrugado, zapatos y discos por el suelo
export function desorden(g, x, z, col, radio = 1) {
  for (let i = 0; i < 12; i++) { const a = azar() * 6.28, r = azar() * radio, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    if (i % 4 === 0) bola(g, 0.07, HUESO, px, 0.07, pz, 0.008);
    else if (i % 4 === 1) { tubo(g, 0.16, 0.16, 0.012, 0x14101a, px, 0.022 + i * 0.001, pz, 0.005); tubo(g, 0.05, 0.05, 0.016, col, px, 0.024 + i * 0.001, pz, 0); }
    else caja(g, 0.24, 0.006, 0.32, HUESO, px, 0.018 + i * 0.002, pz, 0.003).rotation.y = a; }
  for (const d of [0, 0.22]) { caja(g, 0.14, 0.09, 0.3, col, x + radio * 0.6 + d, 0.06, z + radio * 0.4, 0.008).rotation.y = 0.3 + d; }
}

// todo junto: un camerino vivido. tonos: [color1, color2, color3]
export function vestir(grupo, sala, X, semilla, [c1, c2, c3]) {
  s = semilla * 131 + 7;
  const A = hex(c1), B = hex(c2);
  // cortinas de terciopelo en las esquinas, con su bambalina
  for (const k of [-1, 1]) {
    cortina(sala, 1.5, 4.1, A, X + k * 5.15, 2.1, -3.78); caja(grupo, 1.56, 0.09, 0.12, ORO, X + k * 5.15, 1.4, -3.66, 0.006);
    cortina(sala, 1.6, 4.1, A, X + k * 5.78, 2.1, -3.1, -k * Math.PI / 2);
  }
  cortina(sala, 11.4, 0.55, B, X, 4.06, -3.74); caja(grupo, 11.4, 0.05, 0.06, ORO, X, 3.78, -3.66, 0);
  // paredes de fotos
  for (const [x, y, z, ry, w, h, n] of [[X - 5.92, 2.4, 0.88, Math.PI / 2, 1.4, 0.9, 0], [X + 5.92, 2.5, -0.4, -Math.PI / 2, 2.1, 1.3, 1], [X - 4.1, 2.35, 5.9, Math.PI, 2, 1.25, 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: fotos(semilla * 3 + n, A), transparent: true, color: 0xd8d0d8 })); m.position.set(x, y, z); m.rotation.y = ry; sala.add(m);
  }
  // alfombras persas sobre las tablas
  for (const [x, z, w, d, y] of [[X - 2.9, 2.5, 3, 1.9, 0.02], [X + 2.7, -1.4, 2.8, 1.8, 0.022]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(0xffffff, persa(A, B, "#d8b45a"))); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); sala.add(m);
  }
  // aparador de madera con veta al fondo, con jarrones, marcos y candelabro
  const madera = liso(veta("#5a3018"), 2, 1);
  bloque(sala, 2.3, 0.85, 0.55, madera, X + 0.2, 0.43, -3.62); bloque(sala, 2.44, 0.07, 0.66, liso(veta("#8a5228"), 2, 1), X + 0.2, 0.9, -3.62);
  for (const dx of [-0.75, 0, 0.75]) { caja(grupo, 0.62, 0.6, 0.03, NOGAL, X + 0.2 + dx, 0.46, -3.33, 0.006); bola(grupo, 0.03, ORO, X + 0.45 + dx, 0.46, -3.3, 0.005); }
  for (let i = 0; i < 9; i++) { const x = X - 0.8 + i * 0.25;
    if (i % 3 === 0) { tubo(grupo, 0.06, 0.1, 0.3, [c1, c2, c3][(i / 3) % 3], x, 1.09, -3.64, 0.008); for (let k = 0; k < 3; k++) { tubo(grupo, 0.006, 0.006, 0.34, 0x2c5c42, x + (k - 1) * 0.05, 1.38, -3.64, 0).rotation.z = (1 - k) * 0.3; bola(grupo, 0.05, [c3, HUESO, 0xc8486a][k], x + (k - 1) * 0.11, 1.55, -3.64, 0.006); } }
    else if (i % 3 === 1) { caja(grupo, 0.17, 0.22, 0.03, ORO, x, 1.05, -3.66, 0.006); caja(grupo, 0.12, 0.17, 0.035, c2, x, 1.05, -3.655, 0); }
    else { tubo(grupo, 0.012, 0.05, 0.22, ORO, x, 1.05, -3.6, 0.004); tubo(grupo, 0.022, 0.022, 0.16, HUESO, x, 1.23, -3.6, 0.004); bola(grupo, 0.028, ORO, x, 1.35, -3.6, 0).material = brillo(0xffe0a0); halo(sala, x, 1.36, -3.57, 0.35, 0xffc060, 0.7); } }
  lampara(grupo, X - 4.5, -1.9, 0xe8c078); lampara(grupo, X + 4.7, 2.5, 0xd89ab0, 0xff9ac0);
  baules(sala, X - 5.15, 1.7, A, Math.PI / 2); baules(sala, X + 2.2, -3.4, B);
  perchaSombreros(grupo, X + 5.4, -0.9, c1);
  mesita(grupo, X + 3.4, 1.9, c2);
  desorden(grupo, X - 1.5, -2.3, c1, 1); desorden(grupo, X + 2.4, 3.4, c3, 0.9);
}

// el de ella: el mismo cariño, a la medida de su cuarto
export function vestirSuyo(g, X) {
  suyoExtra(g, X);
  s = 977;
  for (const k of [-1, 1]) { cortina(g, 1.3, 3.7, "#6a2450", X + k * 3.55, 1.9, -2.28); caja(g, 1.36, 0.08, 0.1, ORO, X + k * 3.55, 1.25, -2.18, 0.006); }
  cortina(g, 8.4, 0.5, "#3a1a48", X, 3.52, -2.24); caja(g, 8.4, 0.05, 0.06, ORO, X, 3.27, -2.16, 0);
  for (const [x, y, z, ry, n, e = 1] of [[X - 4.15, 2.15, -1.5, Math.PI / 2, 41, 0.7], [X + 4.15, 2.3, 2.84, -Math.PI / 2, 42, 0.5], [X - 4.15, 2.74, 2.1, Math.PI / 2, 43, 0.5]]) { // las fotos no pisan los carteles
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.3), new THREE.MeshBasicMaterial({ map: fotos(n, "#6a2450"), transparent: true, color: 0xd8d0d8 })); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(e); g.add(m);
  }
  const alfombra = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), toon(0xffffff, persa("#3a1a48", "#8a2c50", "#d8b45a"))); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(X + 2.4, 0.016, 0.3); g.add(alfombra);
  baules(g, X - 3.55, -0.5, "#6a2450", Math.PI / 2); baules(g, X + 1.55, 3.1, "#2e4a5a", 0);
  lampara(g, X - 3.65, -1.55, 0xe8c078); lampara(g, X + 3.75, -1.75, 0xd89ab0, 0xff9ac0);
  perchaSombreros(g, X - 3.75, 3.15, 0x8a2c50); // lejos de la pecera
  mesita(g, X + 2.75, -0.55, 0x2e5a56);
  desorden(g, X - 2.4, 0.9, 0x8a1c34, 0.9); desorden(g, X + 2.1, 2.4, 0x2e5a56, 0.8);
}
