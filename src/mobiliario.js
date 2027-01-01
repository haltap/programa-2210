// Muebles y utilería de las referencias: casilleros numerados, tablero de avisos
// y los rincones del camerino. Mismo trazo y sombreado que todo lo demás.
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
export const casillas = () => lienzo(512, 480, (c) => {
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
export const avisos = () => lienzo(256, 192, (c) => {
  c.fillStyle = "#8a5a30"; c.fillRect(0, 0, 256, 192);
  for (let i = 0; i < 500; i++) { c.fillStyle = i % 2 ? "#00000030" : "#ffd8a030"; c.fillRect((i * 97) % 256, (i * 53) % 192, 3, 3); }
  [["HOY 22:10", 14, 18, -0.07, "#f4ecdc"], ["SE BUSCA\npeluca", 132, 26, 0.06, "#f8d8a0"], ["NO alimentar\nal tramoya", 30, 106, 0.05, "#c8e0f0"], ["Llaves en\nrecepción", 140, 108, -0.08, "#f0c0c8"]].forEach(([t, x, y, a, col]) => {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(0, 0, 104, 70); c.strokeStyle = TINTA; c.lineWidth = 2; c.strokeRect(0, 0, 104, 70); c.fillStyle = "#c02840"; c.beginPath(); c.arc(52, 6, 5, 0, 7); c.fill();
    c.fillStyle = TINTA; c.font = '700 17px "Caveat", cursive'; c.textAlign = "center"; t.split("\n").forEach((l, i) => c.fillText(l, 52, 32 + i * 20)); c.restore(); });
});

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
