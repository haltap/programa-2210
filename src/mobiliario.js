// Muebles y utilería de las referencias: casilleros numerados, cielo pintado, escalera alfombrada,
// taquillas del personal y los rincones del camerino. Mismo trazo y sombreado que todo lo demás.
import { pecera } from "./ambiente.js";
import { crearTela } from "./tela.js";
import { espejar } from "./espejo.js";
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo } from "./tinta.js";
import { halo } from "./efectos.js";

const ORO = 0xc9a44c, NOGAL = 0x4a2a18, HIERRO = 0x2a2630, TINTA = "#17101c";
const lamina = (padre, w, h, mapa, x, y, z, rx = 0, ry = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, mapa)); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); padre.add(m); return m;
};
const aro = (padre, r, t, col, x, y, z, ry = 0) => { const m = pieza(new THREE.TorusGeometry(r, t, 8, 24), toon(col), { x, y, z, borde: 0.008, padre }); m.rotation.y = ry; return m; };

// casillero de correo: huecos numerados con llaves y cartas, y cajones debajo
const casillas = () => lienzo(512, 480, (c) => {
  c.fillStyle = "#5a2e18"; c.fillRect(0, 0, 512, 480);
  for (let f = 0; f < 5; f++) for (let i = 0; i < 6; i++) {
    const x = 14 + i * 81, y = 14 + f * 72, n = 101 + f * 100 + i;
    c.fillStyle = "#180a06"; c.fillRect(x, y, 72, 62); c.strokeStyle = TINTA; c.lineWidth = 4; c.strokeRect(x, y, 72, 62);
    if ((f * 5 + i * 3) % 4 === 1) { c.save(); c.translate(x + 36, y + 40); c.rotate(-0.2); c.fillStyle = "#e9dfc4"; c.fillRect(-24, -10, 48, 20); c.strokeRect(-24, -10, 48, 20); c.restore(); }
    if ((f + i) % 3 === 0) { c.strokeStyle = "#e8c050"; c.lineWidth = 4; c.beginPath(); c.arc(x + 24, y + 30, 7, 0, 7); c.moveTo(x + 31, y + 30); c.lineTo(x + 56, y + 30); c.lineTo(x + 56, y + 38); c.stroke(); }
    c.fillStyle = "#d8b45a"; c.fillRect(x + 18, y + 48, 36, 14); c.fillStyle = TINTA; c.font = "700 13px Georgia, serif"; c.textAlign = "center"; c.fillText(n, x + 36, y + 59);
  }
  for (let i = 0; i < 3; i++) { c.fillStyle = "#6a3a1e"; c.fillRect(16 + i * 162, 386, 154, 80); c.strokeStyle = TINTA; c.lineWidth = 5; c.strokeRect(16 + i * 162, 386, 154, 80); c.fillStyle = "#e8c050"; c.fillRect(78 + i * 162, 420, 30, 10); }
});
const cieloPintado = () => lienzo(1024, 1024, (c) => {
  c.fillStyle = "#1e4a52"; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const x = (i * 397) % 1024, y = (i * 211) % 1024; c.fillStyle = i % 2 ? "#2e6a6e3a" : "#0c24303a"; c.beginPath(); c.ellipse(x, y, 30 + (i % 7) * 14, 10 + (i % 5) * 8, i, 0, 7); c.fill(); }
  c.strokeStyle = "#0c202acc"; c.lineWidth = 2; for (let i = 0; i < 14; i++) { let x = (i * 281) % 1024, y = (i * 173) % 1024; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += ((k * 47 + i * 13) % 40) - 18; y += ((k * 31 + i) % 34); c.lineTo(x, y); } c.stroke(); }
  const medallon = (x, y, r) => { for (const [k, col] of [[1, "#c9a44c"], [0.78, "#6a3a1c"], [0.6, "#d8b45a"], [0.3, "#7a1c30"]]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.fillStyle = "#c9a44c"; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, r * 0.18, r * 0.07, a, 0, 7); c.fill(); } };
  medallon(512, 512, 110); for (const [x, y] of [[190, 190], [834, 190], [190, 834], [834, 834], [512, 130], [512, 894]]) medallon(x, y, 38);
  c.strokeStyle = "#c9a44c"; c.lineWidth = 16; c.strokeRect(34, 34, 956, 956); c.lineWidth = 5; c.strokeRect(64, 64, 896, 896);
});
const sello = () => lienzo(256, 256, (c) => {
  c.fillStyle = "#e9dfc4"; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fill(); c.strokeStyle = "#7a1c30"; c.lineWidth = 7; c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.stroke();
  c.fillStyle = "#7a1c30"; c.textAlign = "center"; c.font = '700 30px "Special Elite", monospace'; c.fillText("GRAN TEATRO", 128, 70); c.font = '700 62px "Special Elite", monospace'; c.fillText("22.10", 128, 152);
  c.font = '24px "Special Elite", monospace'; c.fillText("DESDE SIEMPRE", 128, 196);
});
const esfera = () => lienzo(256, 256, (c) => {
  c.fillStyle = "#f0e6c8"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 6; c.stroke();
  c.fillStyle = TINTA; c.font = "700 30px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; ["XII", "III", "VI", "IX"].forEach((n, i) => c.fillText(n, 128 + Math.sin(i * 1.5708) * 94, 128 - Math.cos(i * 1.5708) * 94));
  const aguja = (a, l, g) => { c.lineWidth = g; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); }; aguja(((10 + 10 / 60) / 12) * 6.283, 54, 9); aguja((10 / 60) * 6.283, 84, 5);
});
const avisos = () => lienzo(256, 192, (c) => {
  c.fillStyle = "#8a5a30"; c.fillRect(0, 0, 256, 192);
  for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? "#00000030" : "#ffd8a030"; c.fillRect((i * 97) % 256, (i * 53) % 192, 3, 3); }
  [["HOY 22:10", 14, 18, -0.07, "#f4ecdc"], ["SE BUSCA\npeluca", 132, 26, 0.06, "#f8d8a0"], ["NO alimentar\nal tramoya", 30, 106, 0.05, "#c8e0f0"], ["Llaves en\nrecepción", 140, 108, -0.08, "#f0c0c8"]].forEach(([t, x, y, a, col]) => {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(0, 0, 104, 70); c.strokeStyle = TINTA; c.lineWidth = 2; c.strokeRect(0, 0, 104, 70); c.fillStyle = "#c02840"; c.beginPath(); c.arc(52, 6, 5, 0, 7); c.fill();
    c.fillStyle = TINTA; c.font = '700 17px "Caveat", cursive'; c.textAlign = "center"; t.split("\n").forEach((l, i) => c.fillText(l, 52, 32 + i * 20)); c.restore(); });
});

export function vestibuloExtra(g, fijo, E, Z, H, P2, PASOS) {
  const RX = E + 5.4, RZ = -2.35;
  { const cielo = cieloPintado(); lamina(g, 8.8, Z + 2.5, cielo, E + 5.45, H - 0.012, (Z - 2.9) / 2, Math.PI / 2); lamina(g, 5.55, Z - 2.9, cielo, E + 7.075, H - 0.012, -(Z + 2.5) / 2, Math.PI / 2); }
  // casillero numerado, reloj y tablero de avisos junto a recepción
  const cx = RX + 2.15;
  caja(fijo, 1.3, 1.34, 0.14, NOGAL, cx, 1.46, -3.74, 0.016); lamina(g, 1.2, 1.12, casillas(), cx, 1.5, -3.665);
  caja(fijo, 1.4, 0.07, 0.24, ORO, cx, 2.15, -3.72, 0.008);
  aro(fijo, 0.25, 0.035, ORO, cx, 2.52, -3.64); lamina(g, 0.48, 0.48, esfera(), cx, 2.52, -3.66).material = new THREE.MeshBasicMaterial({ map: esfera(), transparent: true, color: 0xe8e0d8 });
  caja(fijo, 0.9, 0.7, 0.05, NOGAL, E + 1.9, 1.95, -Z + 0.07, 0.012); lamina(g, 0.8, 0.6, avisos(), E + 1.9, 1.95, -Z + 0.105);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), new THREE.MeshBasicMaterial({ map: sello(), color: 0xe0d8d0 })); s.position.set(RX, 0.56, RZ + 0.385); g.add(s);
  aro(fijo, 0.28, 0.022, ORO, RX, 0.56, RZ + 0.38);
  // alfombra roja que sube por la escalera y volutas de hierro bajo el pasamanos
  for (let i = 0; i < PASOS; i++) { const x = E + 6.4 - i * 0.245, y = (i + 1) * (P2 / PASOS);
    caja(fijo, 0.285, 0.022, 0.78, 0x9a1c34, x, y + 0.056, -4.95, 0); for (const d of [-0.34, 0.34]) caja(fijo, 0.29, 0.006, 0.035, ORO, x, y + 0.07, -4.95 + d, 0);
    tubo(fijo, 0.012, 0.012, 1.0, HIERRO, x, y + 0.5, -4.4, 0);
    if (i % 2 === 0) { aro(fijo, 0.085, 0.012, HIERRO, x - 0.11, y + 0.62, -4.4); aro(fijo, 0.05, 0.01, ORO, x - 0.11, y + 0.62, -4.4); } }
  // librero con lomos, al fondo de la sala
  const bx = E + 2.5, bz = Z - 0.24;
  caja(fijo, 1.5, 1.6, 0.34, NOGAL, bx, 0.8, bz, 0.018); caja(fijo, 1.62, 0.08, 0.42, ORO, bx, 1.63, bz, 0.01);
  for (const y of [0.16, 0.62, 1.08]) { caja(fijo, 1.38, 0.04, 0.06, ORO, bx, y, bz - 0.19, 0);
    for (let x = -0.66, i = 0; x < 0.62; i++) { const w = 0.055 + ((i * 7) % 4) * 0.018, h = 0.27 + ((i * 5) % 4) * 0.035; caja(fijo, w, h, 0.05, [0x7a1c30, 0x1e4a3a, 0x2a3a6a, 0x8a6a24, 0x5a2a5a][(i + Math.round(y * 5)) % 5], bx + x + w / 2, y + h / 2 + 0.02, bz - 0.18, 0.006); x += w + 0.012; } }
  tubo(fijo, 0.1, 0.07, 0.26, 0x2c4a7a, bx - 0.4, 1.8, bz, 0.01); bola(fijo, 0.12, ORO, bx + 0.4, 1.79, bz, 0.01);
}

// piso de producción: taquillas, banca, repisas con repuestos y cajas
export function personalExtra(g, fijo, E, Y) {
  for (let i = 0; i < 5; i++) { const x = E + 4.45 + i * 0.44, col = [0x3a6a70, 0x7a3a44, 0x6a6a44][i % 3];
    caja(fijo, 0.42, 1.9, 0.34, col, x, Y + 0.97, 2.5, 0.014);
    for (let k = 0; k < 4; k++) caja(fijo, 0.22, 0.018, 0.012, HIERRO, x, Y + 1.62 + k * 0.05, 2.325, 0);
    bola(fijo, 0.025, ORO, x + 0.13, Y + 1.05, 2.32, 0.005); caja(fijo, 0.14, 0.09, 0.012, 0xe9dfc4, x, Y + 1.4, 2.325, 0.004); }
  caja(fijo, 1.5, 0.07, 0.34, 0x8a5a30, E + 5.3, Y + 0.46, 1.95, 0.012); for (const d of [-0.65, 0.65]) caja(fijo, 0.08, 0.44, 0.3, HIERRO, E + 5.3 + d, Y + 0.22, 1.95, 0.008);
  for (const y of [0.35, 0.95, 1.55]) { caja(fijo, 1.7, 0.05, 0.36, NOGAL, E + 5.5, Y + y, -2.48, 0.01);
    for (let i = 0; i < 4; i++) { const x = E + 4.85 + i * 0.43, h = 0.22 + ((i + Math.round(y * 2)) % 3) * 0.08; caja(fijo, 0.34, h, 0.28, [0x8a6a44, 0x7a5a38, 0x5a6a70][(i + Math.round(y)) % 3], x, Y + y + h / 2 + 0.03, -2.48, 0.01); caja(fijo, 0.18, 0.07, 0.012, 0xe9dfc4, x, Y + y + h / 2, -2.33, 0); } }
  for (const x of [4.65, 6.35]) caja(fijo, 0.05, 1.9, 0.36, HIERRO, E + x, Y + 0.95, -2.48, 0.008);
}

// los rincones del camerino de la invitada: peluca, gramófono, espejo ovalado con apliques
export function suyoExtra(g, X) {
  pecera(g, X - 4.08, 1.7, 2.1, Math.PI / 2, { caja, bola });
  const paño = lienzo(128, 256, (c) => { c.fillStyle = "#7a1e46"; c.fillRect(0, 0, 128, 256); for (let x = 0; x < 128; x += 24) { const k = c.createLinearGradient(x, 0, x + 24, 0); k.addColorStop(0, "#00000080"); k.addColorStop(0.5, "#ff9ac040"); k.addColorStop(1, "#00000080"); c.fillStyle = k; c.fillRect(x, 0, 24, 256); } c.fillStyle = "#c9a44c"; c.fillRect(0, 238, 128, 8); });
  for (const k of [-1, 1]) crearTela(g, { ancho: 0.46, alto: 1.5, mapa: paño, x: X + 3.1 + k * 0.86, y: 2.72, z: -2.26, viento: 0.45, recogida: 0.5 });
  caja(g, 2.3, 0.05, 0.06, ORO, X + 3.1, 2.74, -2.26, 0.006);
  const px = X - 3.75, pz = 0.65;
  tubo(g, 0.2, 0.24, 0.05, NOGAL, px, 0.03, pz); tubo(g, 0.03, 0.04, 0.9, ORO, px, 0.5, pz, 0.006); tubo(g, 0.22, 0.22, 0.04, NOGAL, px, 0.96, pz);
  bola(g, 0.14, 0xe8d8c8, px, 1.2, pz, 0.01).scale.y = 1.2;
  for (let i = 0; i < 16; i++) { const a = 1.2 + (i / 15) * 3.9; bola(g, 0.085, 0xe8d090, px + Math.sin(a) * 0.14, 1.34 - (i % 4) * 0.09, pz + Math.cos(a) * 0.14, 0.008); }
  const gx = X + 3.75, gz = 1.7;
  caja(g, 0.52, 0.6, 0.52, NOGAL, gx, 0.3, gz, 0.016); caja(g, 0.46, 0.14, 0.46, 0x6a3a1c, gx, 0.67, gz, 0.012); tubo(g, 0.18, 0.18, 0.02, 0x120c14, gx, 0.75, gz, 0.006);
  tubo(g, 0.018, 0.018, 0.34, ORO, gx + 0.15, 0.92, gz + 0.14, 0.005);
  const bocina = pieza(new THREE.CylinderGeometry(0.34, 0.03, 0.5, 20, 1, true), toon(0xd8a840), { x: gx - 0.02, y: 1.28, z: gz + 0.06, borde: 0.016, padre: g }); bocina.material = toon(0xd8a840).clone(); bocina.material.side = THREE.DoubleSide; bocina.rotation.z = 0.95;
  const ex = X + 4.08, ez = 2.25;
  aro(g, 0.34, 0.05, ORO, ex, 1.85, ez, Math.PI / 2).scale.y = 1.3;
  const v = new THREE.Mesh(new THREE.CircleGeometry(0.33, 28), new THREE.MeshBasicMaterial({ map: lienzo(128, 128, (c) => { const k = c.createLinearGradient(0, 0, 128, 128); k.addColorStop(0, "#8a80b0"); k.addColorStop(0.5, "#3a3458"); k.addColorStop(1, "#1c182c"); c.fillStyle = k; c.fillRect(0, 0, 128, 128); c.fillStyle = "#ffffff30"; c.beginPath(); c.moveTo(20, 128); c.lineTo(70, 0); c.lineTo(92, 0); c.lineTo(42, 128); c.fill(); }) }));
  v.scale.y = 1.3; v.position.set(ex - 0.01, 1.85, ez); v.rotation.y = -Math.PI / 2; g.add(v); espejar(v);
  for (const d of [-0.62, 0.62]) { tubo(g, 0.015, 0.015, 0.22, ORO, ex - 0.08, 1.9, ez + d, 0.004); for (const e of [-0.08, 0.08]) { tubo(g, 0.018, 0.018, 0.13, 0xf4ecdc, ex - 0.12, 2.08, ez + d + e, 0.004); bola(g, 0.03, ORO, ex - 0.12, 2.18, ez + d + e, 0).material = brillo(0xfff0c0); halo(g, ex - 0.18, 2.18, ez + d + e, 0.34, 0xffc860, 0.75); } }
}
