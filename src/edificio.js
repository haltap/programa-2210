// El edificio del 22.10 en corte: la calle, el vestíbulo, el ascensor de jaula y el segundo piso.
// El tercero es el de siempre (pasillo, camerinos y plató): el ascensor llega directo a su pasillo.
import { platica } from "./senas.js";
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { halo, sombra, charco, reflector } from "./efectos.js";
import { cielo, torres } from "./ciudad.js";
import { colgarCartel } from "./posters.js";
import { empleado } from "./personal.js";
import { extra, dibujarExtra } from "./extras.js";
import { fusionar } from "./fusionar.js";
import { PASILLO } from "./plato.js";

export const E = 80; // centro del ascensor en la planta baja
export const LIMO = E + 18.4, P2 = 6; // donde se detiene el auto y la altura del segundo piso
const ALTO = 5.9;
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
const ladrillo = (base, junta) => lienzo(256, 256, (c) => {
  c.fillStyle = junta; c.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 8; f++) for (let i = -1; i < 4; i++) { c.fillStyle = base; c.globalAlpha = 0.75 + ((f * 7 + i * 3 + 9) % 5) / 16; c.fillRect(i * 64 + (f % 2) * 32 + 3, f * 32 + 3, 58, 26); }
  c.globalAlpha = 1;
});
const muro = (padre, w, h, base, x, y, z, ry, junta = "#0c0814") => plano(padre, w, h, repetir(ladrillo(base, junta), w / 2, h / 2), x, y, z, ry);
const maceta = (g, x, y, z) => { tubo(g, 0.2, 0.14, 0.4, 0x8a4430, x, y + 0.2, z); for (let i = 0; i < 10; i++) bola(g, 0.16, i % 2 ? 0x2c6a4a : 0x1e4a38, x + Math.sin(i * 2.3) * 0.15, y + 0.5 + (i % 4) * 0.13, z + Math.cos(i * 1.7) * 0.13, 0.014).scale.set(0.6, 1.5, 0.6); };

/* ---------- materiales dibujados ---------- */
const piedra = (base, junta, w, h) => repetir(lienzo(256, 256, (c) => {
  c.fillStyle = junta; c.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 4; f++) for (let i = -1; i < 3; i++) { const x = i * 128 + (f % 2) * 64 + 3, y = f * 64 + 3; c.fillStyle = base; c.fillRect(x, y, 122, 58); c.fillStyle = "#ffffff14"; c.fillRect(x, y, 122, 4); c.fillStyle = "#00000030"; c.fillRect(x, y + 52, 122, 6);
    for (let k = 0; k < 14; k++) { c.fillStyle = "#00000022"; c.fillRect(x + ((k * 53 + i * 17 + 999) % 110), y + ((k * 29 + f * 13) % 50), 3, 3); } }
}), w / 2, h / 2);
const veta = (base, luz) => lienzo(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256); c.strokeStyle = luz; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(0, i * 11); c.bezierCurveTo(70, i * 11 + ((i * 7) % 13) - 6, 170, i * 11 - ((i * 5) % 11) + 5, 256, i * 11); c.stroke(); }
});
const capitone = (base, sombraC) => repetir(lienzo(128, 128, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 128, 128); c.strokeStyle = sombraC; c.lineWidth = 5;
  for (let i = -128; i <= 128; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke(); }
  c.fillStyle = "#e8c878"; for (const [x, y] of [[0, 0], [64, 64], [128, 0], [0, 128], [128, 128]]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
}), 3, 2);
const poste = (fijo, x, z) => { tubo(fijo, 0.13, 0.15, 0.05, ORO, x, 0.04, z); tubo(fijo, 0.032, 0.032, 0.92, ORO, x, 0.5, z, 0.006); bola(fijo, 0.075, ORO, x, 1.01, z, 0.01); };
const cordon = (fijo, x0, x1, z) => { const largo = x1 - x0, m = pieza(new THREE.TorusGeometry(largo / 2, 0.028, 6, 20, Math.PI), toon(0x9a1c38), { x: (x0 + x1) / 2, y: 0.92, z, borde: 0.01, padre: fijo }); m.rotation.z = Math.PI; m.scale.y = 0.22 / (largo / 2); };

/* ---------- la calle ---------- */
function calle(g, fijo, vivos) {
  const F = E + 10; // el plano de la fachada
  const suelo = (w, d, mat, x, z, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); };
  suelo(7.2, 110, toon(0xffffff, piedra("#5a546a", "#2a2636", 7.2, 110)), F + 3.6, -30, 0.005); suelo(10, 110, toon(0x14111d), F + 12.2, -30, -0.01);
  for (let i = -38; i <= 10; i++) caja(fijo, 0.14, 0.006, 1.1, 0xd8c890, F + 11.8, 0.002, i * 2.2, 0);
  // la carretera por la que llega: más cuadras, faroles y neones
  for (let n = 0; n < 5; n++) { const z = -22 - n * 10.4;
    muro(g, 10, 7 + (n % 3) * 1.6, ["#4a2a3a", "#2a3a58", "#3a2a52"][n % 3], F - 0.4, 3.5 + (n % 3) * 0.8, z, Math.PI / 2);
    for (let i = 0; i < 6; i++) plano(g, 0.8, 1.2, lienzo(8, 8, (c) => { c.fillStyle = (i * 3 + n) % 4 ? "#121a3a" : "#ffd27a"; c.fillRect(0, 0, 8, 8); }), F - 0.31, 2 + (i % 2) * 2.8, z + (Math.floor(i / 2) - 1) * 2.6, Math.PI / 2);
    plano(g, 2.6, 0.6, rotulo(["CAFÉ DEL BIGOTE", "HOTEL 7 VIDAS", "PESCADERÍA", "CINE MIAU", "BAR LA CAJA"][n], { w: 520, h: 120, px: 54, color: ["#ff8ab0", "#7ae8d8", "#ffd060"][n % 3], fondo: "#120c1c" }), F - 0.28, 4.2, z, Math.PI / 2); halo(g, F, 4.2, z, 2.6, [0xff5a96, 0x40e0d0, 0xffd040][n % 3], 0.35);
    for (const x of [F + 0.7, F + 7]) { tubo(fijo, 0.05, 0.08, 3.2, HIERRO, x, 1.6, z + 4); bola(fijo, 0.13, ORO, x, 3.24, z + 4, 0).material = brillo(0xfff0c0); halo(g, x, 3.24, z + 4, 1.5, 0xffd890, 0.65); charco(g, x, z + 4, 2.6, 2.6, 0xffd090, 0.02, 0.35); }
  }
  caja(fijo, 0.18, 0.12, 50, 0x6a6478, F + 7.25, 0.05, 0, 0);
  for (const [z, col] of [[-3.2, 0xff5a96], [2.4, 0x6a8aff], [-6, 0xffb060], [5.5, 0xff5a96]]) { charco(g, F + 8.4, z, 1.2, 3.4, col, 0.004, 0.16); charco(g, F + 10, z + 0.6, 0.6, 2.2, col, 0.005, 0.2); } // el asfalto mojado

  // fachada de piedra y ladrillo, con pilastras, molduras y relieves
  for (const k of [-1, 1]) { plano(g, 6, 3.5, piedra("#6a6488", "#221e34", 6, 3.5), F, 1.75, k * 4.05, Math.PI / 2); muro(g, 6, 7.5, "#3a3470", F, 7.25, k * 4.05, Math.PI / 2); }
  muro(g, 2.1, 7.9, "#3a3470", F, 7.05, 0, Math.PI / 2);
  for (const z of [-7, -4.15, -1.62, 1.62, 4.15, 7]) { caja(fijo, 0.22, 10.4, 0.34, 0x8a84b0, F + 0.08, 5.2, z, 0.014); caja(fijo, 0.34, 0.34, 0.48, 0xb8a888, F + 0.1, 0.17, z, 0.012); caja(fijo, 0.34, 0.2, 0.46, ORO, F + 0.12, 3.4, z, 0.01);
    for (let i = 0; i < 3; i++) caja(fijo, 0.26, 0.5 - i * 0.1, 0.05, ORO, F + 0.14, 10.1 + i * 0.16, z + (i - 1) * 0.09, 0.006); }
  for (const y of [3.55, 6.6, 9.95]) { caja(fijo, 0.34, 0.18, 14.4, 0x9a94c0, F + 0.12, y, 0, 0.012); caja(fijo, 0.4, 0.05, 14.5, ORO, F + 0.12, y + 0.12, 0, 0);
    for (let i = -28; i <= 28; i++) caja(fijo, 0.14, 0.1, 0.12, 0x6a6490, F + 0.2, y - 0.14, i * 0.25, 0); }
  const LUCES = [1, 0, 0, 1, 0, 1, 1, 0, 0, 1];
  let v = 0;
  for (const y of [5.05, 8.2]) for (const z of [-5.55, -2.9, 0, 2.9, 5.55]) {
    const prende = LUCES[v++];
    caja(fijo, 0.16, 1.62, 1.14, 0x14101e, F + 0.02, y, z, 0.014);
    plano(g, 0.9, 1.4, lienzo(90, 140, (c) => { const k = c.createLinearGradient(0, 0, 0, 140); k.addColorStop(0, prende ? "#ffe6a0" : "#2a3a6a"); k.addColorStop(1, prende ? "#c86a30" : "#0c1230"); c.fillStyle = k; c.fillRect(0, 0, 90, 140);
      if (prende) { c.fillStyle = "#6a1c30"; c.beginPath(); c.moveTo(0, 0); c.lineTo(28, 0); c.quadraticCurveTo(12, 80, 4, 140); c.lineTo(0, 140); c.fill(); }
      c.strokeStyle = "#ffffff30"; c.lineWidth = 7; c.beginPath(); c.moveTo(14, 120); c.lineTo(60, 14); c.stroke(); c.fillStyle = "#14101e"; c.fillRect(43, 0, 4, 140); c.fillRect(0, 60, 90, 4); }), F + 0.11, y, z, Math.PI / 2);
    for (const d of [-0.57, 0.57]) caja(fijo, 0.22, 1.66, 0.09, 0x9a94c0, F + 0.12, y, z + d, 0.008);
    pieza(new THREE.TorusGeometry(0.5, 0.06, 6, 20, Math.PI), toon(ORO), { x: F + 0.16, y: y + 0.76, z, borde: 0.01, padre: fijo }).rotation.y = Math.PI / 2; fijo.children.at(-1).scale.y = 0.6;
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
  const hojas = [-1, 1].map((k) => {
    const eje = new THREE.Group(); eje.position.set(F, 0, k); g.add(eje);
    caja(eje, 0.09, 2.86, 0.98, 0x5a2c1c, 0, 1.43, -k * 0.5, 0.014);
    caja(eje, 0.11, 1.5, 0.6, 0xffd890, 0, 1.85, -k * 0.5, 0.008).material = brillo(0xe8a858);
    for (let i = -3; i <= 3; i++) caja(eje, 0.13, 0.9, 0.018, ORO, 0, 2.1, -k * 0.5 + i * 0.06, 0).rotation.x = i * 0.18;
    for (const y of [1.2, 1.65]) caja(eje, 0.13, 0.04, 0.66, ORO, 0, y, -k * 0.5, 0);
    tubo(eje, 0.025, 0.025, 0.8, ORO, 0.1, 1.25, -k * 0.88, 0.006);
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
    plano(g, 0.55, 2.6, lienzo(110, 520, (c) => { c.fillStyle = "#2a0a1c"; c.fillRect(0, 0, 110, 520); c.strokeStyle = "#c9a44c"; c.lineWidth = 8; c.strokeRect(6, 6, 98, 508); c.font = '700 86px "Special Elite", monospace'; c.textAlign = "center"; c.fillStyle = "#ffb0d0"; c.shadowColor = "#ff5a96"; c.shadowBlur = 24; [..."22·10"].forEach((l, i) => c.fillText(l, 55, 112 + i * 90)); }), F + 0.5, 5.4, k * 3.5, Math.PI / 2);
    halo(g, F + 0.9, 5.4, k * 3.5, 2.2, 0xff5a96, 0.28); }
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
  for (const z of [-5.55, 5.55]) { for (const y of [4.2, 7.35]) { caja(fijo, 0.7, 0.05, 1.9, HIERRO, F + 0.55, y, z, 0.008); for (let i = 0; i <= 7; i++) tubo(fijo, 0.012, 0.012, 0.7, HIERRO, F + 0.88, y + 0.35, z - 0.9 + i * 0.257, 0); caja(fijo, 0.04, 0.04, 1.9, HIERRO, F + 0.88, y + 0.7, z, 0); } caja(fijo, 0.08, 3.2, 0.34, HIERRO, F + 0.6, 5.8, z, 0).rotation.x = 0.55; }
  // vecinos y cielo: a los lados, más edificios; detrás, la ciudad en dos distancias
  for (const [z, tono] of [[-12, "#4a2a3a"], [12, "#2a3a58"]]) {
    muro(g, 10, 8, tono, F - 0.4, 4, z, Math.PI / 2);
    for (let i = 0; i < 6; i++) { const on = (i * 5 + (z > 0)) % 3 === 0; caja(fijo, 0.06, 1.34, 0.94, 0x14101e, F - 0.36, 2 + (i % 2) * 3, z + (Math.floor(i / 2) - 1) * 2.4, 0.01); plano(g, 0.8, 1.2, lienzo(8, 8, (c) => { c.fillStyle = on ? "#ffd27a" : "#121a3a"; c.fillRect(0, 0, 8, 8); }), F - 0.31, 2 + (i % 2) * 3, z + (Math.floor(i / 2) - 1) * 2.4, Math.PI / 2); }
  }
  plano(g, 90, 34, cielo(), E - 14, 13, 0, Math.PI / 2);
  plano(g, 70, 20, torres(9, 520, 0), E - 12, 9, 0, Math.PI / 2, { transparent: true });
  plano(g, 60, 18, torres(21, 560, 1), E - 9, 6, 0, Math.PI / 2, { transparent: true });
  // la acera de enfrente, que se ve pasar desde la limusina
  for (let i = -18; i <= 6; i++) {
    muro(g, 3.6, 3 + ((i * 7 + 140) % 4), ["#3a2440", "#243450", "#40283a"][(i + 18) % 3], F + 17, 1.5, i * 3.7, -Math.PI / 2);
    if (i % 2 === 0) { tubo(fijo, 0.05, 0.07, 2.8, HIERRO, F + 16.2, 1.4, i * 3.7); halo(g, F + 16.2, 2.9, i * 3.7, 1.4, 0xffd890, 0.55); }
  }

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
  [[0.75, -1.05], [0.75, 1.05], [5.6, -1.45], [5.6, 1.45]].forEach(([dx, z], i) => pon("guardia", i, 1.62, F + dx, z));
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

/* ---------- la limusina, por fuera y por dentro ---------- */
function limusina(g) {
  const l = new THREE.Group(); l.position.set(LIMO, 0, 0); g.add(l);
  const LACA = 0x14111e, CROMO = 0x8c90a4;
  // el perfil de la carrocería, extruido a lo ancho: dos tramos que dejan el hueco de la puerta
  const tramo = (puntos) => {
    const s2 = new THREE.Shape(); puntos.forEach((p, i) => (p.length === 2 ? s2[i ? "lineTo" : "moveTo"](...p) : s2.quadraticCurveTo(...p)));
    const geo = new THREE.ExtrudeGeometry(s2, { depth: 1.78, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 16 });
    geo.translate(0, 0, -0.89); geo.rotateY(-Math.PI / 2); // la x del dibujo pasa a ser el largo del auto
    return pieza(geo, toon(LACA), { x: 0, y: 0, z: 0, borde: 0.03, padre: l });
  };
  tramo([[-3.05, 0.4], [-2.46, 0.4], [-2.46, 1.24], [-2.7, 1.24], [-3.1, 1.22, -3.14, 0.82], [-3.18, 0.5, -3.05, 0.4]]); // cola
  for (const x of [-0.92, 0.92]) caja(l, 0.07, 0.84, 1.54, LACA, x, 0.82, -1.68, 0.012); // los costados de atrás: la cabina queda hueca
  tramo([[0.9, 0.4], [3.45, 0.4], [3.62, 0.5, 3.6, 0.78], [3.52, 1.04, 2.9, 1.1], [1.9, 1.16], [1.55, 1.26, 0.9, 1.26]]); // trompa
  caja(l, 1.8, 0.16, 3.36, LACA, 0, 0.44, -0.78, 0.012);
  caja(l, 0.16, 0.86, 1.8, LACA, 0.86, 0.86, 0, 0.012);
  // reflejos de la noche sobre la laca y molduras cromadas
  for (const x of [-0.975, 0.975]) { for (const [y, z, d] of [[0.62, 0.35, 5.6], [1.0, -2.0, 1.9], [1.0, 2.25, 1.9]]) caja(l, 0.012, 0.035, d, CROMO, x, y, z, 0);
    for (const [y, z, d, col] of [[0.86, -1.9, 1.3, 0x4a3a7a], [0.78, 2.3, 1.5, 0x8a3a6a]]) caja(l, 0.008, 0.012, d, col, x, y, z, 0).material = brillo(col); }
  const ruedas = [];
  for (const z of [-2.15, 2.5]) for (const x of [-0.95, 0.95]) {
    const eje = new THREE.Group(); eje.position.set(x, 0.4, z); l.add(eje); ruedas.push(eje);
    const aro = (r, h, col) => { const m = tubo(eje, r, r, h, col, 0, 0, 0, 0.012); m.rotation.z = Math.PI / 2; return m; };
    aro(0.4, 0.24, 0x08070c); aro(0.29, 0.26, 0xeae4d4); aro(0.2, 0.28, 0x1c1828); aro(0.07, 0.34, CROMO);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; caja(eje, 0.31, 0.38, 0.04, CROMO, 0, 0, 0, 0).rotation.x = a; bola(eje, 0.035, CROMO, Math.sign(x) * 0.15, Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0); }
    pieza(new THREE.TorusGeometry(0.47, 0.085, 8, 24, Math.PI), toon(LACA), { x, y: 0.4, z, borde: 0.016, padre: l }).rotation.y = Math.PI / 2; // salpicadera
  }
  for (const x of [-0.98, 0.98]) caja(l, 0.22, 0.07, 3.6, 0x2a2638, x, 0.33, 0.18, 0.012); // estribos
  for (let i = -5; i <= 5; i++) caja(l, 0.045, 0.5, 0.03, CROMO, i * 0.085, 0.74, 3.62, 0.004); // parrilla
  caja(l, 1.06, 0.07, 0.09, CROMO, 0, 1.01, 3.6, 0.008); for (const z of [-3.2, 3.62]) tubo(l, 0.08, 0.08, 1.9, CROMO, 0, 0.42, z, 0.012).rotation.z = Math.PI / 2;
  bola(l, 0.07, CROMO, 0, 1.16, 3.35, 0.008);
  for (const x of [-0.66, 0.66]) {
    const cuenco = tubo(l, 0.2, 0.13, 0.22, CROMO, x, 0.82, 3.52, 0.012); cuenco.rotation.x = Math.PI / 2;
    bola(l, 0.14, 0xfff4c0, x, 0.82, 3.62, 0).material = brillo(0xfff8d8); halo(l, x, 0.82, 3.72, 1.3, 0xfff0b0, 0.75);
    reflector(l, new THREE.Vector3(x, 0.82, 3.65), new THREE.Vector3(x * 1.6, 0.25, 7.6), 0.85, 0xfff0c0, 0.16); // haz en la bruma
    bola(l, 0.08, 0xff4a5a, x, 0.86, -3.2, 0.01).material = brillo(0xff4a5a); halo(l, x, 0.86, -3.28, 0.7, 0xff3048, 0.7);
  }
  // cabina: postes, techo redondeado y cristales tintados
  const techo = pieza(new THREE.CapsuleGeometry(0.16, 4.1, 4, 10), toon(LACA), { x: 0, y: 2.06, z: -0.15, borde: 0.02, padre: l }); techo.rotation.x = Math.PI / 2; techo.scale.set(5.9, 1, 0.55);
  for (const x of [-0.9, 0.9]) for (const z of [-2.42, -0.93, 0.93, 1.75]) caja(l, 0.08, 0.82, 0.11, LACA, x, 1.65, z, 0.008);
  const vidrio = new THREE.MeshBasicMaterial({ color: 0x1a1c3a, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  for (const x of [-0.9, 0.9]) for (const [z, d] of [[-1.68, 1.4], [1.34, 0.74]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(d, 0.74), vidrio); m.rotation.y = Math.PI / 2; m.position.set(x, 1.64, z); l.add(m); }
  const parabrisas = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.94), vidrio); parabrisas.position.set(0, 1.64, 1.86); parabrisas.rotation.x = -0.45; l.add(parabrisas);
  for (const x of [-0.905, 0.905]) for (const y of [1.27, 2.02]) caja(l, 0.03, 0.03, 4.2, ORO, x, y, -0.33, 0);

  // ---------- por dentro ----------
  const cuero = capitone("#6a1e34", "#3a0e1e"), madera = veta("#3a1c10", "#7a4424");
  const forro = (w, h, mapa, x, y, z, rx = 0, ry = 0) => { const m = plano(l, w, h, mapa, x, y, z, ry, { side: THREE.DoubleSide }); m.rotation.x = rx; return m; };
  forro(1.74, 3.2, capitone("#3a1a34", "#24101f"), 0, 1.99, -0.7, Math.PI / 2); // cielo acolchado
  forro(1.74, 3.2, veta("#241009", "#4a2814"), 0, 0.53, -0.7, -Math.PI / 2);     // piso de madera
  for (const x of [-0.885, 0.885]) for (const [z, d] of [[-1.65, 1.5], [1.34, 0.74]]) { forro(d, 0.4, madera, x, 1.06, z, 0, Math.PI / 2); forro(d, 0.34, cuero, x, 0.7, z, 0, Math.PI / 2); }
  forro(1.74, 0.62, madera, 0.875 - 0.875, 0.86, -2.42); forro(1.74, 0.78, cuero, 0, 1.55, -2.42);
  caja(l, 1.5, 0.3, 0.6, 0x6a1e34, 0.1, 0.72, -1.95, 0.016); caja(l, 1.5, 0.66, 0.18, 0x7a2440, 0.1, 1.2, -2.28, 0.016); // asiento trasero
  for (let i = -2; i <= 2; i++) caja(l, 0.02, 0.6, 0.02, 0x3a0e1e, 0.1 + i * 0.28, 1.2, -2.18, 0);
  caja(l, 0.62, 0.32, 1.7, 0x6a1e34, 0.5, 0.74, -0.1, 0.014); caja(l, 0.16, 0.7, 1.7, 0x7a2440, 0.76, 1.18, -0.1, 0.014); // el suyo
  // mampara hacia el chofer: madera, ventanilla y su gorra al fondo
  forro(1.74, 0.72, madera, 0, 0.9, 1.06); for (const x of [-0.66, 0.66]) forro(0.42, 0.72, madera, x, 1.62, 1.06);
  forro(1.74, 0.04, veta("#c9a44c", "#e8c878"), 0, 1.27, 1.05); for (const x of [-0.45, 0.45]) caja(l, 0.035, 0.72, 0.04, ORO, x, 1.62, 1.05, 0);
  const chofer = extra(l, "guardia", 7, 0.64, 0.3, 1.04, 1.5); chofer.rotation.y = Math.PI;
  // minibar: repisa de madera, botellas, copas y hielera; una rosa
  caja(l, 0.34, 0.06, 1.1, 0x4a2412, -0.66, 0.96, -1.45, 0.01); caja(l, 0.3, 0.4, 1.06, 0x2a1208, -0.68, 0.73, -1.45, 0.008);
  for (const [z, col, h] of [[-1.85, 0x2c6a4a, 0.28], [-1.7, 0x8a4a1c, 0.22], [-1.55, 0x3a2a6a, 0.25]]) { tubo(l, 0.045, 0.05, h, col, -0.66, 0.99 + h / 2, z, 0.006); tubo(l, 0.016, 0.02, 0.08, col, -0.66, 1.03 + h, z, 0.004); bola(l, 0.02, ORO, -0.66, 1.08 + h, z, 0.003); }
  for (const z of [-1.3, -1.17]) { tubo(l, 0.04, 0.012, 0.08, 0xc8e0f0, -0.64, 1.1, z, 0.004); tubo(l, 0.006, 0.006, 0.07, 0xc8e0f0, -0.64, 1.03, z, 0); }
  tubo(l, 0.09, 0.075, 0.14, CROMO, -0.66, 1.06, -1.02, 0.008); for (let i = 0; i < 4; i++) caja(l, 0.04, 0.04, 0.04, 0xd8f0ff, -0.68 + (i % 2) * 0.05, 1.14, -1.05 + i * 0.025, 0.003);
  tubo(l, 0.008, 0.008, 0.24, 0x2c6a4a, -0.62, 1.12, -0.96, 0); bola(l, 0.045, 0xb8263c, -0.62, 1.26, -0.96, 0.006);
  for (const x of [-0.84, 0.84]) for (let i = 0; i < 12; i++) halo(l, x, 1.96, -2.25 + i * 0.28, 0.12, 0xffa0c8, 0.75); // luz ambiental
  const luz = new THREE.PointLight(0xffb880, 1.6, 3.2, 1.6); luz.position.set(0.1, 1.85, -0.5); l.add(luz);
  // la puerta: gira desde adelante
  const puerta = new THREE.Group(); puerta.position.set(-0.94, 0, 0.9); l.add(puerta);
  caja(puerta, 0.11, 0.86, 1.78, LACA, 0, 0.83, -0.9, 0.016); caja(puerta, 0.125, 0.03, 1.7, CROMO, 0, 0.62, -0.9, 0); caja(puerta, 0.13, 0.04, 1.74, ORO, 0, 1.25, -0.9, 0); caja(puerta, 0.15, 0.05, 0.22, CROMO, -0.02, 1.08, -1.5, 0.006);
  const dentro = plano(puerta, 1.6, 0.6, cuero, 0.06, 0.86, -0.9, Math.PI / 2); dentro.material.side = THREE.DoubleSide;
  return { grupo: l, abrir: (k) => (puerta.rotation.y = k * 1.3), pos: (z) => { l.position.z = z; for (const r of ruedas) r.rotation.x = z / 0.4; } };
}

/* ---------- el vestíbulo ---------- */
function vestibulo(g, fijo, vivos) {
  const x0 = E + 0.92, x1 = E + 9.98, largo = x1 - x0, cx = (x0 + x1) / 2, Z = 6.5, H = ALTO;
  const marmol = repetir(lienzo(256, 256, (c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#d8ccb0" : "#2c3a38"; c.fillRect(i * 128, j * 128, 128, 128); }
    c.lineWidth = 2; for (let k = 0; k < 16; k++) { c.strokeStyle = k % 2 ? "#ffffff30" : "#00000030"; c.beginPath(); c.moveTo((k * 61) % 256, (k * 37) % 256); c.bezierCurveTo((k * 97) % 256, (k * 53) % 256, (k * 29) % 256, (k * 83) % 256, (k * 113) % 256, (k * 71) % 256); c.stroke(); }
    c.strokeStyle = "#c9a44c"; c.lineWidth = 3; for (const v of [0, 128, 256]) { c.strokeRect(v, 0, 0, 256); c.strokeRect(0, v, 256, 0); } }), largo / 1.8, (Z * 2) / 1.8);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(largo, Z * 2), toon(0xffffff, marmol)); suelo.rotation.x = -Math.PI / 2; suelo.position.set(cx, 0.004, 0); g.add(suelo);
  for (const k of [-1, 1]) {
    const bajo = tapiz("#1e3430", "abanicos", "#4a6a54", 10, 5); bajo.repeat.set(largo / 2.6, 1.3);
    const alto = tapiz("#3a1a24", "damasco", "#7a3a34", 10, 5); alto.repeat.set(largo / 2.6, 1.1);
    for (const [y, h, mapa] of [[1.75, 3.5, bajo], [(3.5 + H) / 2, H - 3.5, alto]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(largo, h), toon(0xffffff, mapa)); p.position.set(cx, y, k * Z); p.rotation.y = k > 0 ? Math.PI : 0; g.add(p); }
    caja(fijo, largo, 1.1, 0.08, NOGAL, cx, 0.55, k * (Z - 0.05), 0.008); caja(fijo, largo, 0.07, 0.12, ORO, cx, 1.14, k * (Z - 0.08), 0);
    for (let i = 0; i < 12; i++) { const x = x0 + 0.4 + i * 0.75; caja(fijo, 0.5, 0.72, 0.035, 0x6a3a1c, x, 0.55, k * (Z - 0.11), 0.008); caja(fijo, 0.28, 0.46, 0.02, NOGAL, x, 0.55, k * (Z - 0.14), 0.005); }
    // galería a media altura, con balaustrada dorada
    caja(fijo, largo, 0.16, 0.9, NOGAL, cx, 3.5, k * (Z - 0.45), 0.014); caja(fijo, largo, 0.05, 0.94, ORO, cx, 3.4, k * (Z - 0.45), 0);
    for (let i = 0; i <= 44; i++) tubo(fijo, 0.018, 0.018, 0.62, ORO, x0 + (i * largo) / 44, 3.9, k * (Z - 0.86), 0);
    caja(fijo, largo, 0.07, 0.09, NOGAL, cx, 4.22, k * (Z - 0.86), 0.008);
    caja(fijo, largo, 0.34, 0.2, NOGAL, cx, H - 0.2, k * (Z - 0.1), 0.012); caja(fijo, largo, 0.06, 0.24, ORO, cx, H - 0.42, k * (Z - 0.12), 0);
    plano(g, Z - 0.9, H, repetir(ladrillo("#3a2614", "#0c0814"), (Z - 0.9) / 2, H / 2), x1 - 0.02, H / 2, k * ((Z + 0.9) / 2), -Math.PI / 2);
    // columnas con basa y capitel
    for (const x of [E + 3.4, E + 7.9]) {
      const z = k * 3.55;
      caja(fijo, 0.62, 0.3, 0.62, 0x2c3a38, x, 0.15, z, 0.018); tubo(fijo, 0.21, 0.25, H - 0.9, 0xd8ccb0, x, H / 2, z, 0.02);
      for (let i = 0; i < 8; i++) { const a = i * 0.785; tubo(fijo, 0.018, 0.022, H - 1.3, 0xa89878, x + Math.cos(a) * 0.225, H / 2, z + Math.sin(a) * 0.225, 0); }
      for (const y of [0.42, H - 0.55]) tubo(fijo, 0.3, 0.3, 0.1, ORO, x, y, z, 0.012); caja(fijo, 0.6, 0.24, 0.6, ORO, x, H - 0.34, z, 0.014);
      bola(fijo, 0.09, ORO, x, 2.35, z - k * 0.34, 0.008).material = brillo(0xffe0a0); halo(g, x, 2.35, z - k * 0.44, 1.3, 0xffb860, 0.55); charco(g, x, z - k * 0.5, 1.6, 1.4, 0xffb060, 0.02, 0.3);
    }
  }
  plano(g, largo, Z * 2, lienzo(8, 8, (c) => { c.fillStyle = "#1c120a"; c.fillRect(0, 0, 8, 8); }), cx, H, 0).rotation.set(Math.PI / 2, 0, 0);
  for (let i = 0; i <= 5; i++) caja(fijo, 0.18, 0.2, Z * 2, NOGAL, x0 + (i * largo) / 5, H - 0.1, 0, 0.006);
  for (const z of [-4.6, -2.2, 0, 2.2, 4.6]) { caja(fijo, largo, 0.16, 0.16, NOGAL, cx, H - 0.09, z, 0.006); caja(fijo, largo, 0.02, 0.06, ORO, cx, H - 0.19, z, 0); }
  // la gran araña, en dos aros con lágrimas
  const arana = new THREE.Group(); arana.position.set(E + 5.6, 4.35, 0); g.add(arana);
  tubo(arana, 0.025, 0.025, H - 4.35, ORO, 0, (H - 4.35) / 2, 0, 0);
  const velas = [];
  for (const [r, y, n] of [[1.05, 0, 14], [0.6, 0.42, 9]]) {
    pieza(new THREE.TorusGeometry(r, 0.035, 8, 40), toon(ORO), { x: 0, y, z: 0, borde: 0.012, padre: arana }).rotation.x = Math.PI / 2;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r;
      tubo(arana, 0.022, 0.022, 0.16, 0xf4ecdc, x, y + 0.1, z, 0.005); bola(arana, 0.035, ORO, x, y + 0.22, z, 0).material = brillo(0xfff0c0); velas.push(halo(arana, x, y + 0.22, z, 0.3, 0xffc860, 0.85));
      bola(arana, 0.032, 0xd8ecff, x, y - 0.16, z, 0.004).scale.y = 2.2; }
  }
  halo(arana, 0, 0.15, 0, 3.4, 0xffc860, 0.3); charco(g, E + 5.6, 0, 5, 5, 0xffc060, 0.014, 0.24);
  // apliques Art Déco en los muros
  for (const k of [-1, 1]) for (const x of [E + 2.2, E + 5.6, E + 9]) {
    for (let i = -2; i <= 2; i++) { const a = caja(fijo, 0.045, 0.42 - Math.abs(i) * 0.08, 0.03, ORO, x + i * 0.085, 2.5 - Math.abs(i) * 0.03, k * (Z - 0.05), 0.005); a.rotation.z = -i * 0.24; }
    bola(fijo, 0.07, ORO, x, 2.24, k * (Z - 0.12), 0.008).material = brillo(0xffe0a0); halo(g, x, 2.55, k * (Z - 0.25), 1.2, 0xffb860, 0.5);
  }
  // recepción, con Doña Lila, libro, timbre y casillero bajo un arco
  const RX = E + 5.4, RZ = -2.35;
  caja(fijo, 2.5, 1.02, 0.64, 0x6a3a1c, RX, 0.51, RZ, 0.022); caja(fijo, 2.68, 0.09, 0.8, 0xd8ccb0, RX, 1.07, RZ, 0.012); caja(fijo, 2.54, 0.05, 0.68, ORO, RX, 0.08, RZ, 0);
  for (let i = 0; i < 4; i++) { const x = RX - 0.9 + i * 0.6; caja(fijo, 0.46, 0.66, 0.035, NOGAL, x, 0.54, RZ + 0.34, 0.008); for (let k = -2; k <= 2; k++) caja(fijo, 0.018, 0.38 - Math.abs(k) * 0.06, 0.012, ORO, x + k * 0.055, 0.54, RZ + 0.365, 0).rotation.z = -k * 0.2; }
  const lila = empleado(g, "recepcion", 1.55, RX, 0.48, RZ - 0.55);
  caja(fijo, 0.5, 0.04, 0.34, 0xf4ecdc, RX - 0.5, 1.14, RZ + 0.05, 0.008); caja(fijo, 0.02, 0.05, 0.34, 0x8a1c34, RX - 0.5, 1.15, RZ + 0.05, 0);
  bola(fijo, 0.08, ORO, RX + 0.5, 1.16, RZ + 0.15, 0.01).scale.y = 0.7; tubo(fijo, 0.012, 0.012, 0.06, ORO, RX + 0.5, 1.25, RZ + 0.15, 0);
  caja(fijo, 0.3, 0.14, 0.22, HIERRO, RX + 0.95, 1.18, RZ - 0.05, 0.012); tubo(fijo, 0.035, 0.035, 0.3, HIERRO, RX + 0.95, 1.29, RZ - 0.05, 0.008).rotation.z = Math.PI / 2;
  { const x = RX - 1.05; tubo(fijo, 0.07, 0.09, 0.04, ORO, x, 1.14, RZ, 0.008); tubo(fijo, 0.012, 0.012, 0.3, ORO, x, 1.3, RZ, 0); tubo(fijo, 0.07, 0.13, 0.12, 0x2c6a4a, x, 1.46, RZ, 0.01); halo(g, x, 1.38, RZ, 0.6, 0xffe0a0, 0.7); }
  caja(fijo, 2.9, 3.1, 0.16, 0x4a2818, RX, 1.55, -3.72, 0.018); caja(fijo, 3.04, 0.12, 0.24, ORO, RX, 3.14, -3.7, 0.012);
  pieza(new THREE.TorusGeometry(1.2, 0.09, 8, 30, Math.PI), toon(ORO), { x: RX, y: 3.2, z: -3.68, borde: 0.014, padre: fijo }).scale.y = 0.45;
  for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) { const x = RX - 0.9 + i * 0.3, y = 1.72 + f * 0.33; caja(fijo, 0.24, 0.26, 0.05, 0x1c0e08, x, y, -3.62, 0.006); if ((i * 3 + f) % 4) bola(fijo, 0.035, ORO, x, y, -3.57, 0.004); }
  plano(g, 1.6, 0.36, rotulo("RECEPCIÓN", { w: 520, h: 120, px: 68 }), RX, 2.82, -3.62);
  const llave = new THREE.Group(); llave.position.set(RX, 1.25, RZ + 0.44); g.add(llave);
  pieza(new THREE.TorusGeometry(0.06, 0.018, 8, 18), toon(0xe8c050), { x: -0.08, y: 0, z: 0, borde: 0.008, padre: llave });
  caja(llave, 0.14, 0.022, 0.022, 0xe8c050, 0.05, 0, 0, 0.006); caja(llave, 0.02, 0.05, 0.022, 0xe8c050, 0.1, -0.03, 0, 0.004);
  const brillito = halo(g, RX, 1.25, RZ + 0.47, 0.5, 0xffd860, 0);
  // dos salas de terciopelo, con alfombra, mesa de mármol y lámpara
  const sillon = (x, z, ry, col, claro) => {
    const s2 = new THREE.Group(); s2.position.set(x, 0, z); s2.rotation.y = ry; fijo.add(s2);
    caja(s2, 1.8, 0.34, 0.78, col, 0, 0.32, 0, 0.022); caja(s2, 1.8, 0.66, 0.22, col, 0, 0.75, 0.33, 0.02);
    for (const k of [-1, 1]) { caja(s2, 0.2, 0.5, 0.82, col, k * 0.9, 0.42, 0, 0.016); tubo(s2, 0.13, 0.13, 0.84, claro, k * 0.9, 0.7, 0, 0.012).rotation.x = Math.PI / 2; for (const d of [-0.28, 0.28]) tubo(s2, 0.035, 0.02, 0.15, ORO, k * 0.82, 0.08, d, 0.004); }
    for (const k of [-0.42, 0.42]) { caja(s2, 0.8, 0.15, 0.62, claro, k, 0.55, -0.05, 0.012); for (const d of [-0.2, 0.2]) bola(s2, 0.022, ORO, k + d, 0.86, 0.2, 0); }
  };
  for (const [k, col, claro] of [[1, 0x5a1c34, 0x7a2848], [-1, 0x1e4a3a, 0x2c6a52]]) {
    const tapete = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.4), toon(0xffffff, lienzo(300, 240, (c) => { c.fillStyle = "#6a1c2c"; c.fillRect(0, 0, 300, 240); c.strokeStyle = "#c9a44c"; c.lineWidth = 6; c.strokeRect(8, 8, 284, 224); c.lineWidth = 2; c.strokeRect(22, 22, 256, 196); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(150, 120, 20 + i * 24, 14 + i * 17, 0, 0, 7); c.stroke(); } for (let x = 40; x < 280; x += 30) { c.fillStyle = "#c9a44c"; c.fillRect(x, 32, 6, 6); c.fillRect(x, 202, 6, 6); } })));
    tapete.rotation.x = -Math.PI / 2; tapete.position.set(E + 5.9, 0.012, k * 4.7); g.add(tapete);
    sillon(E + 5.9, k * 5.6, k > 0 ? 0 : Math.PI, col, claro); sillon(E + 7.5, k * 4.4, k > 0 ? -Math.PI / 2 : -Math.PI / 2, col, claro);
    tubo(fijo, 0.46, 0.46, 0.06, 0xd8ccb0, E + 5.8, 0.48, k * 4.4, 0.012); tubo(fijo, 0.05, 0.2, 0.44, ORO, E + 5.8, 0.23, k * 4.4, 0.006);
    for (let i = 0; i < 3; i++) caja(fijo, 0.2, 0.012, 0.28, 0xf4ecdc, E + 5.66 + i * 0.07, 0.52 + i * 0.013, k * 4.4, 0.004).rotation.y = i * 0.5;
    tubo(fijo, 0.02, 0.1, 1.2, ORO, E + 4.4, 0.6, k * 5.4); tubo(fijo, 0.16, 0.32, 0.28, 0xe8c878, E + 4.4, 1.32, k * 5.4).material = brillo(0xe8c878); halo(g, E + 4.4, 1.32, k * 5.4, 1.5, 0xffc060, 0.5); charco(g, E + 4.6, k * 5.1, 2, 2, 0xffc060, 0.022, 0.35);
    maceta(fijo, E + 9.3, 0, k * 5.9); maceta(fijo, E + 4.2, 0, k * 3.9); maceta(fijo, E + 9.35, 0, k * 1.9);
  }
  // vitrinas con recuerdos del programa
  [[E + 8.9, "corona"], [E + 8.9, "micro"]].forEach(([x, que], i) => {
    const z = i ? -3.4 : 3.4 + 1.4, vx = x - (i ? 0 : 0.1), vz = i ? -5.9 : 5.9;
    caja(fijo, 0.9, 0.8, 0.5, NOGAL, vx - 0.9, 0.4, vz, 0.016); caja(fijo, 0.96, 0.05, 0.56, ORO, vx - 0.9, 0.82, vz, 0.008);
    const vidrio = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.46), new THREE.MeshBasicMaterial({ color: 0x9ac8e0, transparent: true, opacity: 0.14, depthWrite: false })); vidrio.position.set(vx - 0.9, 1.22, vz); g.add(vidrio);
    for (const [dx, dz] of [[-0.43, -0.23], [0.43, -0.23], [-0.43, 0.23], [0.43, 0.23]]) tubo(fijo, 0.012, 0.012, 0.74, ORO, vx - 0.9 + dx, 1.22, vz + dz, 0);
    if (que === "corona") { tubo(fijo, 0.16, 0.14, 0.12, 0xe8c050, vx - 0.9, 0.98, vz, 0.01); for (let k = 0; k < 6; k++) { const a = k * 1.047; tubo(fijo, 0.001, 0.035, 0.14, 0xe8c050, vx - 0.9 + Math.cos(a) * 0.14, 1.1, vz + Math.sin(a) * 0.14, 0.004); } }
    else { tubo(fijo, 0.1, 0.12, 0.04, ORO, vx - 0.9, 0.87, vz, 0.008); tubo(fijo, 0.02, 0.02, 0.34, ORO, vx - 0.9, 1.05, vz, 0.004); bola(fijo, 0.1, 0xe8c050, vx - 0.9, 1.3, vz, 0.01).scale.y = 1.3; }
    halo(g, vx - 0.9, 1.5, vz, 0.8, 0xfff0c0, 0.5);
    plano(g, 0.7, 0.18, rotulo(i ? "PRIMER MICRÓFONO · 22:10" : "CORONA DE UTILERÍA", { w: 520, h: 130, px: 38 }), vx - 0.9, 0.55, vz + (i ? 0.26 : -0.26), i ? 0 : Math.PI);
  });
  // retratos ovalados de la gente de la casa (cada uno distinto) y el gran retrato del anfitrión
  const marcoOval = (x, y, z, ry, lamina, w = 0.6, h = 0.76) => {
    const grupo = new THREE.Group(); grupo.position.set(x, y, z); grupo.rotation.y = ry; g.add(grupo);
    pieza(new THREE.TorusGeometry(0.5, 0.055, 10, 40), toon(ORO), { x: 0, y: 0, z: 0.02, borde: 0.012, padre: grupo }); grupo.children[0].scale.set(w * 1.04, h * 1.04, 1);
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), new THREE.MeshBasicMaterial({ map: lamina, color: 0xe0d4d8 })); m.scale.set(w, h, 1); grupo.add(m);
  };
  const retrato = (tipo, i, fondo) => lienzo(256, 320, (c) => { const r = c.createRadialGradient(128, 120, 20, 128, 150, 210); r.addColorStop(0, fondo); r.addColorStop(1, "#140c14"); c.fillStyle = r; c.fillRect(0, 0, 256, 320); c.drawImage(dibujarExtra(tipo, i), 30, 20, 324, 400, -38, -4, 332, 410); });
  [[E + 1.9, "fan", 31, "#7a4a2a"], [E + 3.4, "fan", 36, "#2a5a5a"], [E + 5.6, "prensa", 9, "#5a2a5a"], [E + 7.9, "fan", 40, "#3a4a7a"]].forEach(([x, tipo, i, f], n) => {
    marcoOval(x, 2.15 + (n % 2) * 0.12, Z - 0.06, Math.PI, retrato(tipo, i, f));
    if (n > 0) marcoOval(x, 2.1 + ((n + 1) % 2) * 0.12, -(Z - 0.06), 0, retrato("fan", 44 + n, f));
  });
  // dos carteles de la colección, en las columnas del fondo
  colgarCartel(g, 3, 0.82, E + 8.75, 2.2, -Z + 0.08, 0);
  colgarCartel(g, 4, 0.82, E + 8.75, 2.2, Z - 0.08, Math.PI);
  // la escalera que sube al segundo piso
  const PASOS = 22;
  for (let i = 0; i < PASOS; i++) { const x = E + 6.4 - i * 0.245, y = (i + 1) * (P2 / PASOS); caja(fijo, 0.28, 0.09, 1.3, 0x8a5a30, x, y, -5.2, 0.01); caja(fijo, 0.04, 0.27, 1.3, NOGAL, x + 0.12, y - 0.15, -5.2, 0); caja(fijo, 0.29, 0.012, 0.72, VINO, x, y + 0.052, -5.2, 0); if (i % 2 === 0) { tubo(fijo, 0.018, 0.018, 0.9, ORO, x, y + 0.48, -4.56, 0.004); bola(fijo, 0.035, ORO, x, y + 0.95, -4.56, 0.004); } }
  caja(fijo, Math.hypot(PASOS * 0.245, P2), 0.07, 0.08, NOGAL, E + 6.4 - (PASOS - 1) * 0.1225, P2 / 2 + 1.06, -4.56, 0.008).rotation.z = -Math.atan2(P2, PASOS * 0.245);
  plano(g, 1.7, 0.34, rotulo("ESCALERA · PISOS 2 Y 3", { w: 640, h: 128, px: 44, color: "#f4ecdc" }), E + 6.5, 2.5, -4.5);
  // el muro del ascensor, vestido: tapiz, zoclo, pilastras y espejos Art Déco
  for (const k of [-1, 1]) {
    const t = tapiz("#1e3430", "abanicos", "#4a6a54", 10, 5); t.repeat.set(2.2, 2.2);
    const pared = new THREE.Mesh(new THREE.PlaneGeometry(Z - 1.04, H), toon(0xffffff, t)); pared.position.set(x0 + 0.02, H / 2, k * ((Z + 1.04) / 2)); pared.rotation.y = Math.PI / 2; g.add(pared);
    caja(fijo, 0.08, 1.1, Z - 1.04, NOGAL, x0 + 0.05, 0.55, k * ((Z + 1.04) / 2), 0.008); caja(fijo, 0.1, 0.07, Z - 1.04, ORO, x0 + 0.08, 1.14, k * ((Z + 1.04) / 2), 0);
    for (const z of [1.18, 3.5, 5.2]) { caja(fijo, 0.12, H, 0.22, 0xd8ccb0, x0 + 0.06, H / 2, k * z, 0.014); for (const y of [0.2, 3.6, H - 0.2]) caja(fijo, 0.18, 0.2, 0.32, ORO, x0 + 0.08, y, k * z, 0.01); }
    const ez = k * 2.35;
    pieza(new THREE.TorusGeometry(0.62, 0.06, 10, 36), toon(ORO), { x: x0 + 0.09, y: 2.15, z: ez, borde: 0.012, padre: fijo }).rotation.y = Math.PI / 2; fijo.children.at(-1).scale.set(0.9, 1.25, 1);
    plano(g, 1.08, 1.5, lienzo(128, 180, (c) => { const v = c.createLinearGradient(0, 0, 128, 180); v.addColorStop(0, "#7a6a8a"); v.addColorStop(0.5, "#3a3450"); v.addColorStop(1, "#1c1a2c"); c.fillStyle = v; c.beginPath(); c.ellipse(64, 90, 62, 88, 0, 0, 7); c.fill(); c.strokeStyle = "#ffffff38"; c.lineWidth = 8; c.beginPath(); c.moveTo(26, 140); c.lineTo(86, 24); c.stroke(); }), x0 + 0.07, 2.15, ez, Math.PI / 2, { transparent: true });
    tubo(fijo, 0.3, 0.06, 0.06, NOGAL, x0 + 0.28, 1.0, ez, 0.01); tubo(fijo, 0.09, 0.13, 0.28, 0x2c4a7a, x0 + 0.28, 1.17, ez, 0.01);
    for (let i = 0; i < 7; i++) bola(fijo, 0.06, i % 2 ? 0xc8486a : 0xe9dfc4, x0 + 0.28 + Math.sin(i * 2.4) * 0.09, 1.42 + (i % 3) * 0.07, ez + Math.cos(i * 2.4) * 0.09, 0.006);
    bola(fijo, 0.08, ORO, x0 + 0.14, 3.15, ez, 0.008).material = brillo(0xffe0a0); halo(g, x0 + 0.24, 3.15, ez, 1.1, 0xffb860, 0.5);
  }
  // abanico dorado sobre el ascensor
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; const r = caja(fijo, 0.03, 1.15, 0.07, i % 2 ? ORO : 0xa8843c, E + 1.02, 3.3 + Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0.006); r.rotation.x = Math.PI / 2 - a; }
  plano(g, 2, 0.42, rotulo("PISO 1 · VESTÍBULO", { w: 640, h: 140, px: 54, color: "#f4ecdc", fondo: "#101826" }), E + 0.98, 3.2, 2.9, Math.PI / 2);
  plano(g, 1.8, 0.42, rotulo("SOLO PERSONAL ↗", { w: 560, h: 130, px: 50, color: "#ff8a96", fondo: "#2a0e16" }), E + 0.98, 3.2, -2.9, Math.PI / 2);
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.4), toon(0x7a1c30)); camino.rotation.x = -Math.PI / 2; camino.position.set(E + 5.4, 0.018, 0); g.add(camino);
  for (const k of [-0.73, 0.73]) caja(fijo, 8.8, 0.008, 0.06, ORO, E + 5.4, 0.022, k, 0);
  // Pelusa espera junto al ascensor, y alguien de seguridad cuida la escalera
  const pelusa = empleado(g, "botones", 1.35, E + 2.2, 0, 1.35);
  pelusa.rotation.y = Math.PI / 2; // de frente a quien viene por la alfombra
  empleado(g, "seguridad", 1.5, E + 6.9, 0, -4.4).rotation.y = 0.5;
  const charla = platica(g, [[RX, 2.25, RZ - 0.5], [E + 2.2, 1.75, 1.5], [E + 6.9, 1.9, -4.4]], [[0, "Ese libro pesa…"], [1, "¡Ya llegó la invitada!"], [2, "Despejado."], [0, "Siete vidas y ni un café."]], 3.6);
  vivos.push((dt, t) => {
    charla(t);
    lila.position.y = 0.48 + Math.sin(t * 2.2) * 0.012; llave.position.y = 1.27 + Math.sin(t * 3) * 0.03; llave.rotation.y = t * 1.4; pelusa.rotation.z = Math.sin(t * 2.6) * 0.03;
    arana.rotation.y = Math.sin(t * 0.5) * 0.08; velas.forEach((v, i) => (v.material.opacity = 0.7 + Math.sin(t * 9 + i * 2.1) * 0.16));
  });
  return { pelusa, llave, brillito };
}

/* ---------- segundo piso, visto al pasar ---------- */
function segundo(g, fijo, vivos) {
  const Y = P2;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(6, 5.4), toon(0xffffff, tablas("#4a2c20", [8, 7]))); suelo.rotation.x = -Math.PI / 2; suelo.position.set(E + 3.95, Y, 0); g.add(suelo);
  muro(g, 5.4, 2.9, "#5a3a2a", E + 6.9, Y + 1.45, 0, -Math.PI / 2);
  for (const k of [-1, 1]) muro(g, 6, 2.9, "#4a2c24", E + 3.95, Y + 1.45, k * 2.7, k > 0 ? Math.PI : 0);
  plano(g, 6, 5.4, lienzo(8, 8, (c) => { c.fillStyle = "#14101c"; c.fillRect(0, 0, 8, 8); }), E + 3.95, Y + 2.9, 0).rotation.set(Math.PI / 2, 0, 0);
  for (const [z, nombre] of [[-1.7, "VESTUARIO"], [1.7, "UTILERÍA"]]) {
    caja(fijo, 0.08, 2.15, 0.92, 0x7a2438, E + 6.84, Y + 1.08, z, 0.014); bola(fijo, 0.04, ORO, E + 6.76, Y + 1.05, z + 0.3, 0.006);
    plano(g, 0.9, 0.22, rotulo(nombre, { w: 400, h: 100, px: 52 }), E + 6.79, Y + 2.32, z, -Math.PI / 2);
  }
  plano(g, 1.9, 0.4, rotulo("PISO 2 · PRODUCCIÓN", { w: 680, h: 140, px: 56, color: "#f4ecdc", fondo: "#101826" }), E + 6.82, Y + 2.62, 0, -Math.PI / 2);
  plano(g, 1.2, 0.3, rotulo("SOLO PERSONAL", { w: 480, h: 120, px: 54, color: "#ff8a96", fondo: "#2a0e16" }), E + 4, Y + 2.2, -2.66);
  colgarCartel(g, 5, 0.66, E + 6.8, Y + 1.5, 0, -Math.PI / 2);
  for (let i = 0; i < 8; i++) tubo(fijo, 0.06, 0.18, 0.9, [0xc8486a, 0x2e5a56, 0xd8a840, 0x74629f][i % 4], E + 3 + i * 0.16, Y + 1.05, 2.2, 0.012).scale.z = 0.5;
  caja(fijo, 1.5, 0.04, 0.04, ORO, E + 3.55, Y + 1.52, 2.2, 0.006);
  for (const [x, h, col] of [[2.6, 0.5, 0x2a3a5a], [3.3, 0.38, 0x6a3420], [4, 0.62, 0x3a2438]]) caja(fijo, 0.6, h, 0.45, col, E + x, Y + h / 2, -2.3, 0.016);
  // barandal de la galería
  for (let i = 0; i <= 22; i++) tubo(fijo, 0.018, 0.018, 0.9, ORO, E + 1.5, Y + 0.45, -2.6 + i * 0.236, 0);
  caja(fijo, 0.08, 0.07, 5.4, NOGAL, E + 1.5, Y + 0.92, 0, 0.008);
  for (const z of [-1.4, 1.4]) { halo(g, E + 5.6, Y + 2.6, z, 1.9, 0xffc878, 0.5); charco(g, E + 4.5, z, 2.4, 2.4, 0xffb870, Y + 0.02, 0.22); }
  const gente = [["tecnica", 2.6, 0.5, 1], ["limpieza", 3.6, -1.3, -1], ["vestuario", 4.6, 1.2, 1]].map(([rol, x, z, dir]) => ({ m: empleado(g, rol, 1.3, E + x, Y, z), z, dir }));
  for (const p of gente) p.m.rotation.y = -Math.PI / 2;
  vivos.push((dt, t) => gente.forEach((p, i) => { p.m.position.z = p.z + Math.sin(t * 0.6 * p.dir + i * 2) * 0.55; p.m.position.y = Y + Math.abs(Math.sin(t * 5 + i)) * 0.04; }));
}

/* ---------- el hueco del ascensor ---------- */
function hueco(g, fijo) {
  const frente = (padre, x, desde, hasta, ancho = 5.6) => { // muro con el vano del ascensor
    for (const k of [-1, 1]) muro(padre, (ancho - 1.8) / 2, hasta - desde, "#4a2c24", x, (desde + hasta) / 2, k * (0.9 + (ancho - 1.8) / 4), Math.PI / 2);
  };
  frente(g, E + 0.92, 0, 13, 13);
  for (const [y, h] of [[(2.7 + P2) / 2, P2 - 2.7], [(P2 + 2.36 + 13) / 2, 13 - P2 - 2.36]]) {
    muro(g, 1.8, h, "#4a2c24", E + 0.92, y, 0, Math.PI / 2); muro(g, 1.8, h, "#3a2430", E + 0.915, y, 0, -Math.PI / 2); // por fuera y por dentro del hueco
  }
  for (const k of [-1, 1]) for (const y of [0, P2]) caja(fijo, 0.16, 2.7, 0.16, ORO, E + 0.96, y + 1.35, k * 0.94, 0.012);
  for (const y of [2.74, P2 + 2.36]) caja(fijo, 0.18, 0.18, 2.06, ORO, E + 0.96, y, 0, 0.012);
  for (const k of [-1, 1]) muro(g, 1.9, 13, "#2a1a24", E, 6.5, k * 0.96, k > 0 ? Math.PI : 0);
  muro(g, 1.9, 13, "#2a1a24", E - 0.96, 6.5, 0, Math.PI / 2);
  plano(g, 1.2, 0.34, rotulo("ASCENSOR", { w: 420, h: 120, px: 66 }), E + 1.06, 2.98, 0, Math.PI / 2);
}

/* ---------- la caja de reja: una sola, que viaja ---------- */
function cabina() {
  const c = new THREE.Group(), fijo = new THREE.Group(); c.add(fijo);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), toon(0xffffff, tablas("#5a3420", [4, 4]))); suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0.012; c.add(suelo);
  caja(fijo, 1.8, 0.1, 1.8, NOGAL, 0, 2.68, 0, 0.012);
  for (const [x, z] of [[-0.86, -0.86], [0.86, -0.86], [-0.86, 0.86], [0.86, 0.86]]) caja(fijo, 0.1, 2.7, 0.1, ORO, x, 1.35, z, 0.01);
  for (const k of [-1, 1]) {
    caja(fijo, 1.7, 1, 0.05, 0x6a3a1c, 0, 0.5, k * 0.87, 0.008); caja(fijo, 1.72, 0.06, 0.08, ORO, 0, 1.02, k * 0.85, 0);
    for (let i = 0; i < 9; i++) tubo(fijo, 0.01, 0.01, 1.6, ORO, -0.72 + i * 0.18, 1.85, k * 0.87, 0);
  }
  caja(fijo, 0.05, 2.6, 1.7, 0x4a2818, -0.87, 1.3, 0, 0.008);
  plano(c, 1.2, 1.3, lienzo(128, 140, (g) => { const k = g.createLinearGradient(0, 0, 128, 140); k.addColorStop(0, "#6a6a9a"); k.addColorStop(0.5, "#30305a"); k.addColorStop(1, "#14142e"); g.fillStyle = k; g.fillRect(0, 0, 128, 140); g.strokeStyle = "#ffffff30"; g.lineWidth = 7; g.beginPath(); g.moveTo(16, 110); g.lineTo(76, 14); g.stroke(); }), -0.835, 1.5, 0, Math.PI / 2);
  bola(c, 0.1, 0xffe6a8, 0, 2.58, 0, 0).material = brillo(0xffe6a8); halo(c, 0, 2.5, 0, 1.4, 0xffc870, 0.55);
  // indicador de piso, encima de la reja
  const lamina = document.createElement("canvas"); lamina.width = 384; lamina.height = 96;
  const tex = new THREE.CanvasTexture(lamina); tex.colorSpace = THREE.SRGBColorSpace;
  const tablero = plano(c, 0.84, 0.21, tex, 0.8, 2.48, 0, -Math.PI / 2);
  let puesto = "";
  const marcar = (piso, flecha = "") => {
    if (puesto === piso + flecha) return; puesto = piso + flecha;
    const g = lamina.getContext("2d");
    g.fillStyle = "#100a14"; g.fillRect(0, 0, 384, 96); g.strokeStyle = "#c9a44c"; g.lineWidth = 6; g.strokeRect(4, 4, 376, 88);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = '700 54px "Special Elite", monospace';
    for (let i = 1; i <= 3; i++) { g.fillStyle = i === piso ? "#ffd860" : "#5a4a50"; g.shadowColor = "#ffb030"; g.shadowBlur = i === piso ? 22 : 0; g.fillText(i, 60 + i * 66, 52); }
    g.fillStyle = "#ff8a60"; g.fillText(flecha, 60, 50); tex.needsUpdate = true;
  };
  marcar(1);
  // reja plegadiza: barrotes que se juntan hacia un lado
  const reja = Array.from({ length: 12 }, (_, i) => { const b = tubo(c, 0.012, 0.012, 2.3, ORO, 0.87, 1.17, 0, 0); return b; });
  const rombos = [0.5, 1.2, 1.9].map((y) => caja(c, 0.02, 0.03, 1.66, ORO, 0.87, y, 0, 0));
  const abrir = (k) => {
    const ancho = 1.62 * (1 - k * 0.88);
    reja.forEach((b, i) => (b.position.z = -0.81 + (ancho * i) / 11));
    rombos.forEach((r) => { r.scale.z = 1 - k * 0.88; r.position.z = -0.81 + ancho / 2; });
  };
  abrir(0);
  fusionar(fijo);
  return { grupo: c, abrir, marcar, tablero };
}

export function crearEdificio(escena) {
  const g = new THREE.Group(); g.visible = false; escena.add(g);
  const fijo = new THREE.Group(); g.add(fijo);
  const vivos = [];
  const puertas = calle(g, fijo, vivos), auto = limusina(g), lobby = vestibulo(g, fijo, vivos);
  segundo(g, fijo, vivos); hueco(g, fijo);
  fusionar(fijo);
  const luces = [[E + 5.4, 3.6, -0.4, 0xffc070, 13], [E + 3, 2.6, 2.6, 0xffb060, 7], [E + 7, 2.4, -4, 0xffa860, 6], [E + 12.4, 3, 0, 0xffd0a0, 11], [E + 15, 4.6, -5, 0x6a7cff, 10], [E + 4, P2 + 2.2, 0, 0xffc080, 7]]
    .map(([x, y, z, col, f]) => { const l = new THREE.PointLight(col, f, 11, 1.5); l.position.set(x, y, z); l.visible = false; escena.add(l); return l; });
  const caja3 = cabina(); escena.add(caja3.grupo);
  // lo que rodea al ascensor en el tercer piso: el muro del final del pasillo y el hueco por debajo
  const tercero = new THREE.Group(), fijo3 = new THREE.Group(); tercero.add(fijo3); escena.add(tercero);
  const X = CAJA3 + 0.92;
  for (const k of [-1, 1]) muro(tercero, 0.76, 7.5, "#4a2c3c", X, -0.25, k * 1.28, Math.PI / 2);
  muro(tercero, 1.8, 0.8, "#4a2c3c", X, 3.1, 0, Math.PI / 2);
  muro(tercero, 1.8, 4, "#3a2430", X - 0.005, -2.02, 0, -Math.PI / 2);
  for (const k of [-1, 1]) { muro(tercero, 1.9, 4, "#2a1a24", CAJA3, -2, k * 0.96, k > 0 ? Math.PI : 0); caja(fijo3, 0.16, 2.7, 0.16, ORO, X + 0.04, 1.35, k * 0.94, 0.012); }
  muro(tercero, 1.9, 4, "#2a1a24", CAJA3 - 0.96, -2, 0, Math.PI / 2);
  caja(fijo3, 0.18, 0.18, 2.06, ORO, X + 0.04, 2.74, 0, 0.012);
  plano(tercero, 1.1, 0.3, rotulo("ASCENSOR · PISO 3", { w: 520, h: 140, px: 48 }), X + 0.08, 3.06, 0, Math.PI / 2);
  fusionar(fijo3);
  const descansa = () => { caja3.grupo.position.set(CAJA3, 0, 0); caja3.abrir(0); caja3.marcar(3); };
  descansa();

  return {
    grupo: g, tercero, caja: caja3, puertas, auto, lobby, descansa,
    encender(si) { g.visible = si; for (const l of luces) l.visible = si; },
    animar(dt, t) { for (const f of vivos) f(dt, t); },
  };
}
