// El edificio del 22.10 en corte: la calle, el vestíbulo, el ascensor de jaula y el segundo piso.
// El tercero es el de siempre (pasillo, camerinos y plató): el ascensor llega directo a su pasillo.
import { espejar, cristal } from "./espejo.js";
import { descansillo } from "./ascensor.js";
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { halo, sombra, charco, reflector } from "./efectos.js";
import { cielo } from "./ciudad.js";
import { colgarCartel } from "./posters.js";
import { ciudadNocturna } from "./ciudad3d.js";
import { limusina } from "./limusina.js";
import { empleado } from "./personal.js";
import { extra, dibujarExtra } from "./extras.js";
import { fusionar } from "./fusionar.js";
import { vestibulo, segundo, E, P2, Z, ESC, OBSTACULOS } from "./vestibulo.js";
import { PASILLO } from "./plato.js";

export { E, P2, Z, ESC, OBSTACULOS };
export const LIMO = E + 18.4; // donde se detiene el auto
export const CAJA3 = PASILLO - 10.35; // y en el tercero, al final del pasillo
const ORO = 0xc9a44c, NOGAL = 0x4a2a18, CUERO = 0x24503c, HIERRO = 0x2a2630, VINO = 0x6c1e36;

const plano = (padre, w, h, mapa, x, y, z, ry = 0, o = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mapa, ...o }));
  m.position.set(x, y, z); m.rotation.y = ry; padre.add(m); return m;
};
const rotulo = (texto, { w = 512, h = 128, px = 56, color = "#ffd890", fondo = "#1a1020" } = {}) => lienzo(w, h, (c) => {
  c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9a44c"; c.lineWidth = 7; c.strokeRect(7, 7, w - 14, h - 14);
  c.fillStyle = color; c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = color; c.shadowBlur = 14; c.fillText(texto, w / 2, h / 2 + 3, w - 30);
});
const repetir = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const desgaste = (c, w, h, n, semilla = 7) => { // grietas, escurrimientos y raspones dibujados
  let a = semilla; const azar = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const x = azar() * w, y = azar() * h * 0.7, g = c.createLinearGradient(0, y, 0, y + h * 0.35); g.addColorStop(0, "#0a041066"); g.addColorStop(1, "#0a041000"); c.fillStyle = g; c.fillRect(x, y, 3 + azar() * 10, h * 0.35); }
  c.strokeStyle = "#0b0610aa"; c.lineWidth = 1.6;
  for (let i = 0; i < n / 3; i++) { let x = azar() * w, y = azar() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += azar() * 18 - 9; y += azar() * 16; c.lineTo(x, y); } c.stroke(); }
  for (let i = 0; i < n * 3; i++) { const x = azar() * w, y = azar() * h, l = 4 + azar() * 10; c.strokeStyle = azar() > 0.5 ? "#ffffff1c" : "#0000003a"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - l * 0.4); c.stroke(); }
};
const ladrillo = (base, junta) => lienzo(256, 256, (c) => {
  c.fillStyle = junta; c.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 8; f++) for (let i = -1; i < 4; i++) { const x = i * 64 + (f % 2) * 32 + 3, y = f * 32 + 3; c.fillStyle = base; c.globalAlpha = 0.72 + ((f * 7 + i * 3 + 9) % 5) / 14; c.fillRect(x, y, 58, 26); c.globalAlpha = 1;
    c.fillStyle = "#ffffff12"; c.fillRect(x + 2, y + 2, 52, 4); c.strokeStyle = "#0a0610bb"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 1, y + 26); c.lineTo(x + 57, y + 25); c.lineTo(x + 58, y + 4); c.stroke(); }
  desgaste(c, 256, 256, 14);
});
const muro = (padre, w, h, base, x, y, z, ry, junta = "#0c0814") => plano(padre, w, h, repetir(ladrillo(base, junta), w / 2, h / 2), x, y, z, ry);

/* ---------- materiales dibujados ---------- */
const piedra = (base, junta, w, h) => repetir(lienzo(256, 256, (c) => {
  c.fillStyle = junta; c.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 4; f++) for (let i = -1; i < 3; i++) { const x = i * 128 + (f % 2) * 64 + 3, y = f * 64 + 3; c.fillStyle = base; c.fillRect(x, y, 122, 58); c.fillStyle = "#ffffff14"; c.fillRect(x, y, 122, 4); c.fillStyle = "#00000030"; c.fillRect(x, y + 52, 122, 6);
    for (let k = 0; k < 14; k++) { c.fillStyle = "#00000022"; c.fillRect(x + ((k * 53 + i * 17 + 999) % 110), y + ((k * 29 + f * 13) % 50), 3, 3); } }
  desgaste(c, 256, 256, 18, 31);
}), w / 2, h / 2);
const poste = (fijo, x, z) => { tubo(fijo, 0.13, 0.15, 0.05, ORO, x, 0.04, z); tubo(fijo, 0.032, 0.032, 0.92, ORO, x, 0.5, z, 0.006); bola(fijo, 0.075, ORO, x, 1.01, z, 0.01); };
const cordon = (fijo, x0, x1, z) => { const largo = x1 - x0, m = pieza(new THREE.TorusGeometry(largo / 2, 0.028, 6, 20, Math.PI), toon(0x9a1c38), { x: (x0 + x1) / 2, y: 0.92, z, borde: 0.01, padre: fijo }); m.rotation.z = Math.PI; m.scale.y = 0.22 / (largo / 2); };

/* ---------- la calle ---------- */
function calle(g, fijo, vivos) {
  const F = E + 10; // el plano de la fachada
  const suelo = (w, d, mat, x, z, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); };
  suelo(7.2, 110, toon(0xffffff, piedra("#5a546a", "#2a2636", 7.2, 110)), F + 3.6, -30, 0.005); suelo(10, 110, toon(0x14111d), F + 12.2, -30, -0.01);
  for (let i = -38; i <= 10; i++) caja(fijo, 0.14, 0.006, 1.1, 0xd8c890, F + 11.8, 0.002, i * 2.2, 0);
  caja(fijo, 0.18, 0.12, 50, 0x6a6478, F + 7.25, 0.05, 0, 0);
  for (const [z, col] of [[-3.2, 0xff5a96], [2.4, 0x6a8aff], [-6, 0xffb060], [5.5, 0xff5a96]]) { charco(g, F + 8.4, z, 1.2, 3.4, col, 0.004, 0.16); charco(g, F + 10, z + 0.6, 0.6, 2.2, col, 0.005, 0.2); } // el asfalto mojado

  // fachada de piedra y ladrillo, con pilastras, molduras y relieves
  for (const k of [-1, 1]) { plano(g, 6, 3.5, piedra("#6a6488", "#221e34", 6, 3.5), F, 1.75, k * 4.05, Math.PI / 2); muro(g, 6, 7.5, "#3a3470", F, 7.25, k * 4.05, Math.PI / 2); }
  muro(g, 2.1, P2 - 3.1, "#3a3470", F, (P2 + 3.1) / 2, 0, Math.PI / 2); muro(g, 2.1, 11 - P2 - 2.6, "#3a3470", F, (11 + P2 + 2.6) / 2, 0, Math.PI / 2); // queda libre la puerta del balcón
  for (const k of [-1, 1]) muro(g, Z - 6.9, 11, "#3a3470", F + 0.005, 5.5, k * (6.9 + (Z - 6.9) / 2), Math.PI / 2);
  for (const z of [-7, -4.15, -1.62, 1.62, 4.15, 7]) { caja(fijo, 0.22, 10.4, 0.34, 0x8a84b0, F + 0.08, 5.2, z, 0.014); caja(fijo, 0.34, 0.34, 0.48, 0xb8a888, F + 0.1, 0.17, z, 0.012); caja(fijo, 0.34, 0.2, 0.46, ORO, F + 0.12, 3.4, z, 0.01);
    for (let i = 0; i < 3; i++) caja(fijo, 0.26, 0.5 - i * 0.1, 0.05, ORO, F + 0.14, 10.1 + i * 0.16, z + (i - 1) * 0.09, 0.006); }
  for (const y of [3.55, 6.6, 9.95]) for (const [z, largo] of y === 6.6 ? [[-4.2, 6], [4.2, 6]] : [[0, 14.4]]) { // a la altura del balcón se corta en la puerta
    caja(fijo, 0.34, 0.18, largo, 0x9a94c0, F + 0.12, y, z, 0.012); caja(fijo, 0.4, 0.05, largo + 0.1, ORO, F + 0.12, y + 0.12, z, 0);
    for (let d = -largo / 2 + 0.2; d < largo / 2; d += 0.25) caja(fijo, 0.14, 0.1, 0.12, 0x6a6490, F + 0.2, y - 0.14, z + d, 0); }
  const LUCES = [1, 0, 0, 1, 0, 1, 1, 0, 0, 1];
  let v = 0;
  for (const y of [5.05, 8.2]) for (const z of [-5.55, -2.9, 0, 2.9, 5.55]) { if (y > 8 && z === 0) { v++; continue; } // ahí va la puerta del balcón
    const prende = LUCES[v++];
    caja(fijo, 0.16, 1.62, 1.14, 0x14101e, F + 0.02, y, z, 0.014);
    plano(g, 0.9, 1.4, lienzo(90, 140, (c) => { const k = c.createLinearGradient(0, 0, 0, 140); k.addColorStop(0, prende ? "#ffe6a0" : "#2a3a6a"); k.addColorStop(1, prende ? "#c86a30" : "#0c1230"); c.fillStyle = k; c.fillRect(0, 0, 90, 140);
      if (prende) { c.fillStyle = "#6a1c30"; c.beginPath(); c.moveTo(0, 0); c.lineTo(28, 0); c.quadraticCurveTo(12, 80, 4, 140); c.lineTo(0, 140); c.fill(); }
      c.strokeStyle = "#ffffff30"; c.lineWidth = 7; c.beginPath(); c.moveTo(14, 120); c.lineTo(60, 14); c.stroke(); c.fillStyle = "#14101e"; c.fillRect(43, 0, 4, 140); c.fillRect(0, 60, 90, 4); }), F + 0.11, y, z, Math.PI / 2);
    for (const d of [-0.57, 0.57]) caja(fijo, 0.22, 1.66, 0.09, 0x9a94c0, F + 0.12, y, z + d, 0.008);
    if (y > P2) { const arco = pieza(new THREE.TorusGeometry(0.5, 0.06, 6, 20, Math.PI), toon(ORO), { x: F + 0.16, y: y + 0.76, z, borde: 0.01, padre: fijo }); arco.rotation.y = Math.PI / 2; arco.scale.y = 0.6; } // bajo el balcón no: asomaría por su piso
    else caja(fijo, 0.3, 0.08, 1.24, ORO, F + 0.16, y + 0.72, z, 0.008);
    caja(fijo, 0.34, 0.1, 1.3, 0xb8a888, F + 0.18, y - 0.86, z, 0.008);
    if (prende) halo(g, F + 0.45, y, z, 1.7, 0xffb860, 0.22);
  }
  for (const z of [-5.5, -2.9, 2.9, 5.55]) { // ventanas de la planta baja, con reja y luz adentro
    caja(fijo, 0.18, 1.86, 1.34, 0xc8b898, F + 0.06, 1.6, z, 0.016);
    plano(g, 1.08, 1.58, lienzo(108, 158, (c) => { const k = c.createRadialGradient(54, 100, 10, 54, 80, 120); k.addColorStop(0, "#ffd890"); k.addColorStop(1, "#7a2a3a"); c.fillStyle = k; c.fillRect(0, 0, 108, 158); c.fillStyle = "#5a1428"; for (const x of [0, 80]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 28, 0); c.quadraticCurveTo(x + (x ? 22 : 6), 90, x + (x ? 28 : 0), 158); c.lineTo(x + (x ? 28 : 0), 0); c.fill(); } }), F + 0.16, 1.6, z, Math.PI / 2);
    for (let i = -2; i <= 2; i++) tubo(fijo, 0.012, 0.012, 1.58, HIERRO, F + 0.24, 1.6, z + i * 0.22, 0);
    caja(fijo, 0.3, 0.12, 1.5, 0xa89878, F + 0.18, 0.7, z, 0.01); charco(g, F + 0.9, z, 1.8, 1.6, 0xffb060, 0.025, 0.25);
    const toldo = caja(fijo, 0.66, 0.06, 1.5, VINO, F + 0.4, 2.66, z, 0.012); toldo.rotation.z = -0.35;
    for (let i = -3; i <= 3; i++) bola(fijo, 0.07, i % 2 ? ORO : VINO, F + 0.7, 2.5, z + i * 0.21, 0.006).scale.y = 0.7;
  }
  // puerta principal: portal escalonado Art Déco, dos hojas que abren y escalón
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) caja(fijo, 0.42 - i * 0.1, 3 + i * 0.16, 0.13, i % 2 ? ORO : 0xc8b898, F + 0.22 - i * 0.05, (3 + i * 0.16) / 2, k * (1.06 + i * 0.13), 0.012);
  for (let i = 0; i < 3; i++) caja(fijo, 0.46 - i * 0.1, 0.13, 2.4 + i * 0.26, i % 2 ? ORO : 0xc8b898, F + 0.22 - i * 0.05, 3.02 + i * 0.13, 0, 0.012);
  const LATON_P = 0x9a7430;
  for (const k of [-1, 1]) { // pilastras acanaladas con capitel, a los lados de la puerta
    caja(fijo, 0.2, 0.3, 0.34, 0x6a3a1c, F + 0.34, 0.15, k * 1.52, 0.016); caja(fijo, 0.12, 2.6, 0.26, 0xc8b898, F + 0.31, 1.6, k * 1.52, 0.014);
    for (const d of [-0.07, 0, 0.07]) caja(fijo, 0.03, 2.3, 0.025, LATON_P, F + 0.38, 1.55, k * 1.52 + d, 0);
    for (const [y, w] of [[2.93, 0.3], [3.03, 0.38]]) caja(fijo, 0.22, 0.1, w, ORO, F + 0.34, y, k * 1.52, 0.012);
  }
  const hojas = [-1, 1].map((k) => {
    const eje = new THREE.Group(); eje.position.set(F, 0, k); g.add(eje);
    // de cristal, con marco de latón y abanico Art Déco grabado
    const m = -k * 0.5;
    for (const y of [0.07, 2.83]) caja(eje, 0.08, 0.14, 0.98, ORO, 0, y, m, 0.01);
    for (const d of [-0.46, 0.46]) caja(eje, 0.08, 2.86, 0.07, ORO, 0, 1.43, m + d, 0.008);
    caja(eje, 0.06, 0.05, 0.9, ORO, 0, 0.62, m, 0.004);
    for (let i = -3; i <= 3; i++) { const r = caja(eje, 0.02, 0.42, 0.012, ORO, 0, 2.5 + Math.abs(i) * 0.012, m + i * 0.085, 0); r.rotation.x = i * 0.24; }
    cristal(eje, 0.86, 2.62, 0, 1.45, m, Math.PI / 2, 0xbfe0ff);
    for (const lado of [1, -1]) { // relieve a las dos caras: zócalo con rombo, molduras escalonadas y tirador de latón
      const x = lado * 0.055;
      caja(eje, 0.04, 0.44, 0.8, 0x6a3a1c, x * 0.7, 0.34, m, 0.012); caja(eje, 0.03, 0.3, 0.6, LATON_P, x * 1.15, 0.34, m, 0.008);
      caja(eje, 0.03, 0.17, 0.17, ORO, x * 1.5, 0.34, m, 0.008).rotation.x = Math.PI / 4;
      for (const y of [0.64, 2.24]) caja(eje, 0.035, 0.055, 0.86, ORO, x, y, m, 0.006);
      for (const d of [-0.36, 0.36]) { caja(eje, 0.03, 1.56, 0.03, ORO, x, 1.44, m + d, 0.005); for (const y of [0.74, 2.14]) caja(eje, 0.05, 0.09, 0.09, ORO, x * 1.1, y, m + d, 0.008).rotation.x = Math.PI / 4; }
      const tirador = pieza(new THREE.TorusGeometry(0.17, 0.022, 6, 14, Math.PI), toon(ORO), { x: lado * 0.1, y: 1.3, z: -k * 0.84, borde: 0.008, padre: eje });
      tirador.rotation.set(0, Math.PI / 2, k * Math.PI / 2, "YXZ");
      for (const y of [1.13, 1.47]) tubo(eje, 0.045, 0.045, 0.05, ORO, lado * 0.06, y, -k * 0.84, 0.006).rotation.z = Math.PI / 2;
    }
    return { eje, k };
  });
  // marquesina clásica con abanico dorado, letrero vertical y focos que persiguen
  caja(fijo, 1.9, 0.3, 4.2, VINO, F + 1, 3.46, 0, 0.022); for (const y of [3.28, 3.64]) caja(fijo, 1.96, 0.05, 4.26, ORO, F + 1, y, 0, 0);
  plano(g, 3.6, 0.8, rotulo("TEATRO 22.10", { w: 720, h: 160, px: 96, color: "#ffe6a8", fondo: "#3a0e22" }), F + 1.97, 4.1, 0, Math.PI / 2);
  plano(g, 2.8, 0.38, rotulo("★ GRAN ESTRENO ★", { w: 720, h: 100, px: 60, color: "#ff8ab0", fondo: "#16101e" }), F + 1.98, 4.74, 0, Math.PI / 2);
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; const r = caja(fijo, 0.05, 0.62, 0.07, ORO, F + 1.9, 5 + Math.sin(a) * 0.42, Math.cos(a) * 0.9, 0.006); r.rotation.x = Math.PI / 2 - a; }
  const focos = [];
  for (let i = 0; i <= 20; i++) { const z = -2 + i * 0.2; bola(fijo, 0.04, ORO, F + 1.98, 3.46, z, 0).material = brillo(0xfff0c0); focos.push(halo(g, F + 2.02, 3.46, z, 0.22, 0xffc860, 0.7)); }
  for (let i = 0; i < 7; i++) for (const z of [-1.5, 0, 1.5]) bola(fijo, 0.035, ORO, F + 0.3 + i * 0.25, 3.3, z, 0).material = brillo(0xfff0c0);
  for (const k of [-1, 1]) { tubo(fijo, 0.03, 0.03, 2.3, ORO, F + 1.6, 4.5, k * 1.9, 0).rotation.z = 0.75;
    plano(g, 0.55, 2.6, lienzo(110, 520, (c) => { c.fillStyle = "#2a0a1c"; c.fillRect(0, 0, 110, 520); c.strokeStyle = "#c9a44c"; c.lineWidth = 8; c.strokeRect(6, 6, 98, 508); c.font = '700 86px "Special Elite", monospace'; c.textAlign = "center"; c.fillStyle = "#ffb0d0"; c.shadowColor = "#ff5a96"; c.shadowBlur = 24; [..."22·10"].forEach((l, i) => c.fillText(l, 55, 112 + i * 90)); }), F + 0.5, 5.4, k * 4.16, Math.PI / 2);
    halo(g, F + 0.9, 5.4, k * 4.16, 2.2, 0xff5a96, 0.28); }
  plano(g, 1.5, 0.34, rotulo("ENTRADA DE ARTISTAS", { w: 620, h: 140, px: 44 }), F + 0.5, 2.9, 0, Math.PI / 2);
  charco(g, F + 1.4, 0, 3.4, 3.6, 0xffb860, 0.03, 0.45);
  for (const z of [-1.7, 1.7]) { caja(fijo, 0.14, 0.4, 0.2, HIERRO, F + 0.4, 2.35, z, 0.008); bola(fijo, 0.08, ORO, F + 0.52, 2.35, z, 0).material = brillo(0xffe2a0); halo(g, F + 0.54, 2.35, z, 1, 0xffb860, 0.6); }
  // farolas con su cono de luz
  for (const z of [-5.2, 5.2]) for (const x of [F + 2.4, F + 6.6]) {
    tubo(fijo, 0.05, 0.1, 3.4, HIERRO, x, 1.7, z); tubo(fijo, 0.18, 0.08, 0.24, HIERRO, x, 3.5, z); for (const y of [0.4, 3.1]) tubo(fijo, 0.09, 0.09, 0.06, ORO, x, y, z, 0.006);
    bola(fijo, 0.13, ORO, x, 3.34, z, 0).material = brillo(0xfff0c0); halo(g, x, 3.34, z, 1.6, 0xffd890, 0.6);
    reflector(g, new THREE.Vector3(x, 3.3, z), new THREE.Vector3(x, 0, z), 1.2, 0xffd8a0, 0.12); charco(g, x, z, 2.8, 2.8, 0xffd090, 0.02, 0.35);
  }
  // escaleras de incendios
  for (const z of [-5.55, 5.55]) { for (const y of [4.2, 7.35]) { caja(fijo, 0.7, 0.05, 1.9, HIERRO, F + 0.55, y, z, 0.008); for (let i = 0; i <= 7; i++) tubo(fijo, 0.012, 0.012, 0.7, HIERRO, F + 0.88, y + 0.35, z - 0.9 + i * 0.257, 0); caja(fijo, 0.04, 0.04, 1.9, HIERRO, F + 0.88, y + 0.7, z, 0);
    for (const d of [-0.62, 0, 0.62]) { tubo(fijo, 0.09, 0.07, 0.16, 0x9a4a2a, F + 0.68, y + 0.11, z + d, 0.006); for (let q = 0; q < 5; q++) bola(fijo, 0.055, q % 2 ? 0x2a6a3a : 0xe85a78, F + 0.68 + Math.cos(q * 2.4) * 0.07, y + 0.25 + (q % 3) * 0.03, z + d + Math.sin(q * 2.4) * 0.07, 0.004); } } } // balcones de geranios, sin travesaños sobre las ventanas
  ciudadNocturna(g, F, vivos);
  plano(g, 90, 34, cielo(), E - 14, 13, 0, Math.PI / 2);

  // la alfombra: larga, con ribete, cordones de terciopelo en postes dorados y vallas detrás
  const roja = repetir(lienzo(256, 128, (c) => { c.fillStyle = "#8a1430"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#c9a44c"; c.fillRect(0, 6, 256, 5); c.fillRect(0, 117, 256, 5); c.fillStyle = "#a81c3c"; for (let i = 0; i < 90; i++) c.fillRect((i * 97) % 256, 16 + ((i * 41) % 96), 5, 3); }), 4, 1);
  suelo(7.4, 2.3, toon(0xffffff, roja), F + 3.8, 0, 0.022);
  for (const z of [-1.28, 1.28]) { for (let i = 0; i < 5; i++) poste(fijo, F + 1 + i * 1.5, z); for (let i = 0; i < 4; i++) cordon(fijo, F + 1 + i * 1.5, F + 2.5 + i * 1.5, z); }
  for (const z of [-1.62, 1.62]) { caja(fijo, 6, 0.04, 0.04, 0x8a8494, F + 4, 0.62, z, 0.006); for (let i = 0; i <= 12; i++) tubo(fijo, 0.012, 0.012, 0.6, 0x6a647a, F + 1 + i * 0.5, 0.32, z, 0); }

  // el público: tres filas por lado, cada gato distinto; delante, la prensa
  const gentio = [], lentes = [];
  const pon = (tipo, i, alto, x, z, y = 0) => { const m = extra(g, tipo, i, alto, x, y, z); m.rotation.y = Math.PI / 2 - Math.sign(z) * 0.72; sombra(g, x, z, 0.6, 0.42, 0.03); return m; };
  let fan = 0, foto = 0;
  for (const k of [-1, 1]) {
    for (let fila = 0; fila < 3; fila++) for (let i = 0; i < (fila ? 5 : 3); i++) {
      const x = F + 0.9 + i * (fila ? 1.25 : 2.1) + fila * 0.25, z = k * (1.95 + fila * 0.65);
      const m = pon("fan", fan++, 1.12 + ((fan * 7) % 5) * 0.05, x, z, fila * 0.16);
      gentio.push({ m, y: fila * 0.16, fase: fan * 1.31 });
    }
    for (let i = 0; i < 3; i++) { const x = F + 2 + i * 1.9, z = k * 1.86; const m = pon("prensa", foto++, 1.18, x, z); gentio.push({ m, y: 0, fase: foto * 2.3 }); lentes.push([x, 0.9, z - k * 0.16]); }
  }
  // el gentío: cuatro filas a cada lado, hasta la orilla de la acera
  for (const k of [-1, 1]) for (let fila = 0; fila < 4; fila++) for (let i = 0; i < 10; i++) {
    const n = fan++, x = F + 0.55 + i * 0.7 + (fila % 2) * 0.33, z = k * (3.15 + fila * 0.56 + ((i * 7) % 3) * 0.07);
    const m = pon("fan", n % 24, 1.06 + ((n * 7) % 6) * 0.05, x, z, fila * 0.11);
    gentio.push({ m, y: fila * 0.11, fase: n * 0.77 });
  }
  // guardaespaldas: firmes, a la puerta y junto al auto
  [[0.95, -1.78], [0.95, 1.78], [5.6, -1.6], [5.6, 1.6]] /* fuera del barrido de las puertas */.forEach(([dx, z], i) => pon("guardia", i, 1.62, F + dx, z));
  const destellos = lentes.map(([x, y, z]) => halo(g, x, y, z, 1.5, 0xffffff, 0));
  const relampago = new THREE.PointLight(0xffffff, 0, 7, 1.5); relampago.position.set(F + 3.2, 1.8, 0); g.add(relampago);
  vivos.push((dt, t) => {
    focos.forEach((h, i) => (h.material.opacity = (i + Math.floor(t * 9)) % 3 ? 0.35 : 0.95));
    gentio.forEach((p) => { p.m.position.y = p.y + Math.max(0, Math.sin(t * 4.2 + p.fase)) * 0.09; p.m.rotation.z = Math.sin(t * 2.1 + p.fase) * 0.045; });
    let suma = 0;
    destellos.forEach((h, i) => { const u = (t * (0.9 + (i % 3) * 0.23) + i * 0.37) % 1, f = u < 0.09 ? 1 - u / 0.09 : 0; h.material.opacity = f; h.scale.setScalar(0.7 + f * 1.3); suma += f; });
    relampago.intensity = Math.min(9, suma * 5);
  });
  return { abrir: (k) => hojas.forEach((h) => (h.eje.rotation.y = -h.k * k * 1.7)) };
}

/* ---------- el hueco del ascensor ---------- */
function hueco(g, fijo) {
  const frente = (padre, x, desde, hasta, ancho = 5.6) => { // muro con el vano del ascensor
    for (const k of [-1, 1]) muro(padre, (ancho - 1.8) / 2, hasta - desde, "#4a2c24", x, (desde + hasta) / 2, k * (0.9 + (ancho - 1.8) / 4), Math.PI / 2);
  };
  frente(g, E + 0.92, 0, 13, Z * 2);
  for (const [y, h] of [[(2.7 + P2) / 2, P2 - 2.7], [(P2 + 2.36 + 13) / 2, 13 - P2 - 2.36]]) {
    muro(g, 1.8, h, "#4a2c24", E + 0.92, y, 0, Math.PI / 2); muro(g, 1.8, h, "#3a2430", E + 0.915, y, 0, -Math.PI / 2); // por fuera y por dentro del hueco
  }
  for (const k of [-1, 1]) for (const y of [0, P2]) caja(fijo, 0.12, 2.7, 0.14, ORO, E + 1.04, y + 1.35, k * 0.99, 0.012);
  for (const y of [2.74, P2 + 2.36]) caja(fijo, 0.12, 0.18, 2.12, ORO, E + 1.04, y, 0, 0.012);
  for (const k of [-1, 1]) muro(g, 1.9, 13, "#2a1a24", E, 6.5, k * 0.96, k > 0 ? Math.PI : 0);
  muro(g, 1.9, 13, "#2a1a24", E - 0.96, 6.5, 0, Math.PI / 2);
  plano(g, 1.2, 0.34, rotulo("ASCENSOR", { w: 420, h: 120, px: 66 }), E + 1.06, 2.98, 0, Math.PI / 2);
}

/* ---------- la caja de reja: una sola, que viaja ---------- */
function cabina() {
  const estado = { k: 0, piso: 1, flecha: "" };
  const c = new THREE.Group(), fijo = new THREE.Group(); c.add(fijo);
  // de los noventa: laminado con rayones, pasamanos, botonera, espejo y puertas con mirilla
  const gastada = (base, luz, metal) => lienzo(256, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < (metal ? 240 : 90); i++) { const x = (i * 97) % 256; g.strokeStyle = i % 3 ? "#00000026" : luz; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (i % 9) - 4, 170, x - (i % 7) + 3, 340, x + (i % 5) - 2, 512); g.stroke(); }
    for (let i = 0; i < 70; i++) { const x = (i * 149) % 256, y = 200 + ((i * 83) % 312); g.strokeStyle = i % 2 ? "#ffffff30" : "#00000055"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + (i % 13), y - (i % 7)); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = "#1a0c0a2e"; g.beginPath(); g.ellipse((i * 71) % 256, 420 + ((i * 37) % 90), 14 + (i % 4) * 6, 8, i, 0, 7); g.fill(); }
    g.strokeStyle = "#100a10"; g.lineWidth = 8; g.strokeRect(6, 6, 244, 500); g.strokeStyle = "#ffffff30"; g.lineWidth = 2; g.strokeRect(14, 14, 228, 484);
  });
  const laminado = toon(0xffffff, gastada("#8a5a3a", "#d8a06a40")), acero = toon(0xffffff, gastada("#a87a2c", "#ffe8a860", true)), CROMADO = 0xd8b060;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), toon(0xffffff, tablas("#3a3444", [4, 4]))); suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0.012; c.add(suelo);
  caja(fijo, 1.8, 0.1, 1.8, 0x4a4454, 0, 2.68, 0, 0.012);
  for (const [x, z] of [[-0.86, -0.86], [0.86, -0.86], [-0.86, 0.86], [0.86, 0.86]]) caja(fijo, 0.1, 2.7, 0.1, CROMADO, x, 1.35, z, 0.01);
  for (const k of [-1, 1]) {
    for (const x of [-0.56, 0, 0.56]) caja(c, 0.54, 2.56, 0.05, laminado, x, 1.3, k * 0.88, 0.01);
    tubo(fijo, 0.028, 0.028, 1.6, CROMADO, -0.02, 1.0, k * 0.79, 0.008).rotation.z = Math.PI / 2; // pasamanos
    for (const x of [-0.7, 0.66]) tubo(fijo, 0.016, 0.016, 0.08, CROMADO, x, 1.0, k * 0.83, 0.004).rotation.x = Math.PI / 2;
    caja(fijo, 1.7, 0.16, 0.06, HIERRO, 0, 0.08, k * 0.85, 0.006);
  }
  caja(c, 0.05, 2.6, 1.7, acero, -0.88, 1.3, 0, 0.008);
  // terciopelo capitoné, cenefa dorada, alfombra, rosetón y un cartel enmarcado
  for (const k of [-1, 1]) {
    caja(fijo, 1.68, 0.62, 0.02, 0x6a1430, -0.02, 2.14, k * 0.842, 0.005);
    for (let i = 0; i < 9; i++) caja(fijo, 0.012, 0.6, 0.012, ORO, -0.74 + i * 0.18, 2.14, k * 0.828, 0);
    for (const y of [1.8, 2.48]) caja(fijo, 1.72, 0.035, 0.03, ORO, -0.02, y, k * 0.834, 0);
    for (let i = 0; i < 17; i++) caja(fijo, 0.05, 0.08, 0.012, ORO, -0.8 + i * 0.1, 2.57, k * 0.846, 0);
  }
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; const r = caja(fijo, 0.012, 0.3, 0.022, ORO, -0.845, 2.3 + Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0); r.rotation.x = Math.PI / 2 - a; }
  const pisoRojo = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), toon(0xffffff, lienzo(260, 220, (p) => { p.fillStyle = "#6a1028"; p.fillRect(0, 0, 260, 220); p.strokeStyle = "#c9a44c"; p.lineWidth = 7; p.strokeRect(8, 8, 244, 204); p.lineWidth = 3; for (let i = 1; i < 5; i++) { p.beginPath(); p.moveTo(130, 110 - i * 22); p.lineTo(130 + i * 28, 110); p.lineTo(130, 110 + i * 22); p.lineTo(130 - i * 28, 110); p.closePath(); p.stroke(); } })));
  pisoRojo.rotation.x = -Math.PI / 2; pisoRojo.position.y = 0.02; c.add(pisoRojo);
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { caja(fijo, 0.08, 0.04, 0.08, ORO, x, 2.62, z, 0).material = brillo(0xfff0c0); halo(c, x, 2.56, z, 0.4, 0xffc060, 0.5); }
  colgarCartel(c, 2, 0.42, -0.35, 1.38, -0.835, 0);
  // taracea de madera con sol naciente, banqueta de terciopelo, lámpara de lágrimas, bocina y planta
  for (const k of [-1, 1]) {
    for (let i = -4; i <= 4; i++) { const a = i * 0.27, L = 0.56 - Math.abs(i) * 0.025; caja(fijo, 0.022, L, 0.01, i % 2 ? ORO : 0x8a5a24, 0.02 + Math.sin(a) * (0.09 + L / 2), 1.12 + Math.cos(a) * (0.09 + L / 2), k * 0.85, 0).rotation.z = -a; }
    caja(fijo, 0.11, 0.11, 0.014, ORO, 0.02, 1.12, k * 0.85, 0.006).rotation.z = Math.PI / 4;
    for (const x of [-0.72, 0.68]) { caja(fijo, 0.1, 0.24, 0.05, ORO, x, 1.52, k * 0.83, 0.008); caja(fijo, 0.07, 0.13, 0.06, 0xffd890, x, 1.6, k * 0.8, 0.006).material = brillo(0xffd890); halo(c, x, 1.6, k * 0.74, 0.5, 0xffb050, 0.5); }
  }
  caja(fijo, 0.9, 0.09, 0.2, 0x8a1c3c, -0.2, 0.5, -0.74, 0.012); for (const x of [-0.6, 0.2]) caja(fijo, 0.05, 0.46, 0.05, CROMADO, x, 0.23, -0.74, 0.006);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 0.17 : 0.27; const gota = caja(fijo, 0.028, 0.1 + (i % 3) * 0.03, 0.028, 0xfff0d0, Math.cos(a) * r, 2.48 - (i % 2) * 0.06, Math.sin(a) * r, 0.005); gota.material = brillo(i % 4 ? 0xfff0d0 : 0xffb0d8); }
  plano(c, 0.34, 0.24, lienzo(170, 120, (p) => { p.fillStyle = "#2a1408"; p.fillRect(0, 0, 170, 120); p.strokeStyle = "#c9a44c"; p.lineWidth = 6; p.strokeRect(5, 5, 160, 110); p.lineWidth = 5; for (let y = 24; y < 104; y += 13) { p.beginPath(); p.moveTo(22, y); p.lineTo(148, y); p.stroke(); } }), -0.86, 2.3, -0.48, Math.PI / 2);
  caja(fijo, 0.17, 0.24, 0.17, 0x9a7430, -0.72, 0.13, 0.7, 0.012); for (let i = 0; i < 9; i++) { const h = caja(fijo, 0.035, 0.42, 0.012, i % 2 ? 0x2a6a3a : 0x1c4a2c, -0.72 + Math.sin(i * 2.4) * 0.07, 0.44, 0.7 + Math.cos(i * 2.4) * 0.07, 0.004); h.rotation.set(Math.cos(i * 2.4) * 0.4, 0, -Math.sin(i * 2.4) * 0.4); }
  // botonera junto a la puerta
  caja(fijo, 0.28, 0.66, 0.05, CROMADO, 0.56, 1.3, 0.83, 0.01);
  plano(c, 0.24, 0.6, lienzo(96, 240, (g) => { g.fillStyle = "#9aa0b0"; g.fillRect(0, 0, 96, 240); g.strokeStyle = "#17101c"; g.lineWidth = 4; g.strokeRect(2, 2, 92, 236);
    g.fillStyle = "#17101c"; g.fillRect(14, 12, 68, 34); g.fillStyle = "#ff9a40"; g.font = '700 26px "Special Elite", monospace'; g.textAlign = "center"; g.fillText("1·2·3", 48, 38);
    ["3", "2", "1", "◀▶"].forEach((t, i) => { const y = 78 + i * 44; g.fillStyle = i === 0 ? "#ffd860" : "#d8d4cc"; g.fillRect(29, y - 17, 38, 34); g.strokeRect(29, y - 17, 38, 34); g.fillStyle = "#17101c"; g.font = "700 18px Georgia, serif"; g.fillText(t, 48, y + 6); }); }), 0.56, 1.3, 0.8, Math.PI);
  espejar(plano(c, 1.2, 1.3, lienzo(128, 140, (g) => { const k = g.createLinearGradient(0, 0, 128, 140); k.addColorStop(0, "#b89458"); k.addColorStop(0.5, "#5a3a20"); k.addColorStop(1, "#241408"); g.fillStyle = k; g.fillRect(0, 0, 128, 140); g.fillStyle = "#ffffff2a"; g.beginPath(); g.moveTo(16, 140); g.lineTo(70, 0); g.lineTo(94, 0); g.lineTo(40, 140); g.fill(); g.strokeStyle = "#c8ccd8"; g.lineWidth = 7; g.strokeRect(3, 3, 122, 134); }), -0.84, 1.62, 0, Math.PI / 2));
  caja(c, 1.1, 0.04, 0.7, 0xfff4d8, 0, 2.62, 0, 0.008).material = brillo(0xfff0d0); halo(c, 0, 2.5, 0, 1.4, 0xffd890, 0.45);
  // indicador de piso, encima de la reja
  const lamina = document.createElement("canvas"); lamina.width = 384; lamina.height = 96;
  const tex = new THREE.CanvasTexture(lamina); tex.colorSpace = THREE.SRGBColorSpace;
  const tablero = plano(c, 0.84, 0.21, tex, 0.8, 2.48, 0, -Math.PI / 2);
  let puesto = "";
  const marcar = (piso, flecha = "") => {
    estado.piso = piso; estado.flecha = flecha;
    if (puesto === piso + flecha) return; puesto = piso + flecha;
    const g = lamina.getContext("2d");
    g.fillStyle = "#100a14"; g.fillRect(0, 0, 384, 96); g.strokeStyle = "#c9a44c"; g.lineWidth = 6; g.strokeRect(4, 4, 376, 88);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = '700 54px "Special Elite", monospace';
    for (let i = 1; i <= 3; i++) { g.fillStyle = i === piso ? "#ffd860" : "#5a4a50"; g.shadowColor = "#ffb030"; g.shadowBlur = i === piso ? 22 : 0; g.fillText(i, 60 + i * 66, 52); }
    g.fillStyle = "#ff8a60"; g.fillText(flecha, 60, 50); tex.needsUpdate = true;
  };
  marcar(1);
  // dos puertas corredizas de acero, con mirilla
  const hojas = [-1, 1].map((k) => {
    const h = new THREE.Group(); h.position.x = 0.855; c.add(h);
    const mz = -k * 0.2; // la hoja se arma alrededor de la mirilla, para que se vea a través
    for (const [alto, y] of [[1.28, 0.64], [0.42, 2.13]]) caja(h, 0.05, alto, 0.84, acero, 0, y, 0, 0.012);
    for (const [a, b] of [[-0.42, mz - 0.08], [mz + 0.08, 0.42]]) caja(h, 0.05, 0.64, b - a, acero, 0, 1.6, (a + b) / 2, 0.008);
    for (const y of [1.27, 1.93]) caja(h, 0.075, 0.035, 0.22, CROMADO, 0, y, mz, 0.005);
    for (const d of [-0.095, 0.095]) caja(h, 0.075, 0.69, 0.03, CROMADO, 0, 1.6, mz + d, 0.005);
    cristal(h, 0.16, 0.64, 0, 1.6, mz, Math.PI / 2);
    return { h, k };
  });
  const abrir = (k) => {
    estado.k = k;
    const s2 = 1 - k * 0.84;
    for (const p of hojas) { p.h.scale.z = s2; p.h.position.z = p.k * (0.85 - 0.425 * s2); }
  };
  abrir(0);
  fusionar(fijo);
  return { grupo: c, abrir, marcar, tablero, estado };
}

export function crearEdificio(escena) {
  const g = new THREE.Group(); g.visible = false; escena.add(g);
  const fijo = new THREE.Group(); g.add(fijo);
  const vivos = [];
  const puertas = calle(g, fijo, vivos), auto = limusina(g, LIMO), lobby = vestibulo(g, fijo, vivos);
  Object.assign(lobby, segundo(g, fijo, vivos)); hueco(g, fijo);
  fusionar(fijo);
  // también lo liso que quedó suelto (nada de eso se mueve)
  const sueltas = new THREE.Group();
  for (const o of [...g.children]) if (o.isMesh && o.material.isMeshToonMaterial && !o.material.map && !o.userData.vivo) sueltas.add(o);
  g.add(sueltas); fusionar(sueltas);
  const luces = [[E + 5.4, 3.6, -0.4, 0xffb458, 15], [E + 4.4, 3, 5.6, 0xffa848, 11], [E + 5.4, 3, -6, 0xffa848, 9], [E + 5.4, 1.4, 7.6, 0xff8a30, 7], [E + 12.4, 3, 0, 0xffc480, 11], [E + 15, 4.6, -5, 0x9a7a50, 8],
    [E + 4, P2 + 2.4, 3, 0xffb050, 11], [E + 7, P2 + 2.4, -4.5, 0xffb050, 9], [E + 2, 3.4, -4, 0x5a3aff, 14], [E + 8.5, 3.4, 4.5, 0x7a40e0, 11]]
    .map(([x, y, z, col, f]) => { const l = new THREE.PointLight(col, f, 11, 1.5); l.position.set(x, y, z); l.visible = false; escena.add(l); return l; });
  const caja3 = cabina(); escena.add(caja3.grupo);
  // lo que rodea al ascensor en el tercer piso: el muro del final del pasillo y el hueco por debajo
  const tercero = new THREE.Group(), fijo3 = new THREE.Group(); tercero.add(fijo3); escena.add(tercero);
  const X = CAJA3 + 0.92;
  for (const k of [-1, 1]) muro(tercero, 0.76, 7.5, "#4a2c3c", X, -0.25, k * 1.28, Math.PI / 2);
  muro(tercero, 1.8, 0.8, "#4a2c3c", X, 3.1, 0, Math.PI / 2);
  muro(tercero, 1.8, 4, "#3a2430", X - 0.005, -2.02, 0, -Math.PI / 2);
  for (const k of [-1, 1]) { muro(tercero, 1.9, 4, "#2a1a24", CAJA3, -2, k * 0.96, k > 0 ? Math.PI : 0); caja(fijo3, 0.12, 2.7, 0.14, ORO, X + 0.12, 1.35, k * 0.99, 0.012); }
  muro(tercero, 1.9, 4, "#2a1a24", CAJA3 - 0.96, -2, 0, Math.PI / 2);
  caja(fijo3, 0.12, 0.18, 2.12, ORO, X + 0.12, 2.74, 0, 0.012);
  plano(tercero, 1.1, 0.3, rotulo("ASCENSOR · PISO 3", { w: 520, h: 140, px: 48 }), X + 0.08, 3.06, 0, Math.PI / 2);
  fusionar(fijo3);
  const descansa = () => { caja3.grupo.position.set(CAJA3, 0, 0); caja3.abrir(0); caja3.marcar(3); };
  descansa();
  const plantas = [descansillo(g, E, 0, 2.66), descansillo(g, E, P2, 2.36), descansillo(tercero, CAJA3, 0, 2.66)];
  let llamado = null;

  return {
    // cada puerta solo se abre si la cabina está parada detrás
    puertasAscensor(quien) {
      if (quien !== undefined) llamado = quien;
      const c = caja3.grupo.position;
      plantas.forEach((d, i) => {
        d.abrir(Math.abs(c.x - d.X) < 0.3 && Math.abs(c.y - d.y) < 0.03 ? caja3.estado.k : 0);
        d.indicar(caja3.estado.piso, caja3.estado.flecha, llamado === i + 1);
      });
    },
    grupo: g, tercero, caja: caja3, puertas, auto, lobby, descansa,
    encender(si) { g.visible = si; for (const l of luces) l.visible = si; },
    animar(dt, t) { for (const f of vivos) f(dt, t); },
    parpadeo(v) { for (const l of luces) { l.userData.fuerza ??= l.intensity; l.intensity = l.userData.fuerza * v; } },
  };
}
