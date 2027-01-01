// La ciudad de noche, con volumen: edificios de ladrillo pintados a mano, ventanas hundidas, escaleras,
// tinacos, tiendas con toldo, autos estacionados, vapor y lluvia. Todo se junta por material.
import { cieloConNubes, neblina, calleMojada } from "./ambiente.js";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { toon, brillo, TINTA, lienzo, caja, tubo, bola } from "./tinta.js";
import { halo, charco, reflector } from "./efectos.js";

const azarDe = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// junta geometrías por material: una sola llamada de dibujo por cada uno
function lote() {
  const porMaterial = new Map();
  return {
    pon(material, geo, x, y, z, ry = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      if (ry) g.rotateY(ry);
      g.translate(x, y, z);
      if (!porMaterial.has(material)) porMaterial.set(material, []);
      porMaterial.get(material).push(g);
    },
    cerrar(padre) { for (const [m, gs] of porMaterial) { const malla = new THREE.Mesh(mergeGeometries(gs), m); malla.userData.sinChoque = true; padre.add(malla); } },
  };
}

// una caja cuyas texturas se repiten según su tamaño (un mosaico cada `paso` metros)
function bloque(w, h, d, paso = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, medidas = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < uv.count; i++) { const [a, b] = medidas[Math.floor(i / 4)]; uv.setXY(i, uv.getX(i) * a / paso, uv.getY(i) * b / paso); }
  return g;
}

const pintar = (w, h, f, repetir) => { const t = lienzo(w, h, f); if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ladrillo gastado: cada pieza con su tono, juntas oscuras, escurrimientos, grietas y tinta
const ladrillo = (base, semilla) => pintar(512, 512, (c) => {
  const azar = azarDe(semilla);
  c.fillStyle = "#0d0914"; c.fillRect(0, 0, 512, 512);
  for (let f = 0; f < 16; f++) for (let i = -1; i < 8; i++) {
    const x = i * 64 + (f % 2) * 32, y = f * 32;
    c.fillStyle = base; c.fillRect(x + 2, y + 2, 60, 28);
    c.fillStyle = azar() > 0.5 ? `rgba(255,214,180,${azar() * 0.16})` : `rgba(10,4,20,${azar() * 0.42})`; c.fillRect(x + 2, y + 2, 60, 28);
    c.strokeStyle = "#0a0610cc"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 3, y + 29 - azar() * 3); c.lineTo(x + 61, y + 28); c.lineTo(x + 61, y + 6); c.stroke();
    if (azar() > 0.9) for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x + 10 + k * 7, y + 8); c.lineTo(x + 2 + k * 7, y + 24); c.stroke(); }
  }
  for (let i = 0; i < 26; i++) { const x = azar() * 512, y = azar() * 420, g = c.createLinearGradient(0, y, 0, y + 150); g.addColorStop(0, "#05020c88"); g.addColorStop(1, "#05020c00"); c.fillStyle = g; c.fillRect(x, y, 4 + azar() * 16, 150); }
  c.strokeStyle = "#06030a"; c.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) { let x = azar() * 512, y = azar() * 512; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += azar() * 30 - 15; y += azar() * 26; c.lineTo(x, y); } c.stroke(); }
}, true);

// lo que se ve tras cada ventana
const ventana = (tipo) => pintar(96, 144, (c) => {
  const luz = [["#ffe2a0", "#c0662c"], ["#ffd880", "#8a3a34"], ["#bfe8ff", "#2a4a8a"], ["#ffc0d0", "#7a2a58"], ["#2a3466", "#0c1028"], ["#232a52", "#0a0c1e"]][tipo];
  const g = c.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, luz[0]); g.addColorStop(1, luz[1]); c.fillStyle = g; c.fillRect(0, 0, 96, 144);
  c.fillStyle = "#140a18";
  if (tipo === 0) { c.beginPath(); c.ellipse(52, 104, 18, 16, 0, 0, 7); c.fill(); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(52 + k * 16, 98); c.lineTo(52 + k * 14, 76); c.lineTo(52 + k * 4, 90); c.fill(); } c.fillRect(30, 116, 44, 28); }
  if (tipo === 1) for (const k of [0, 1]) { c.fillStyle = "#6a1c34"; c.beginPath(); c.moveTo(k * 96, 0); c.lineTo(k ? 66 : 30, 0); c.quadraticCurveTo(k ? 84 : 12, 70, k ? 90 : 6, 144); c.lineTo(k * 96, 144); c.fill(); }
  if (tipo === 3) { c.fillRect(0, 0, 96, 26); for (let y = 30; y < 92; y += 9) c.fillRect(0, y, 96, 3); }
  if (tipo >= 4) { c.fillStyle = "#8aa0ff2a"; c.beginPath(); c.moveTo(8, 144); c.lineTo(40, 0); c.lineTo(58, 0); c.lineTo(26, 144); c.fill(); if (tipo === 5) { c.fillStyle = "#06060f"; for (let y = 6; y < 70; y += 10) c.fillRect(0, y, 96, 5); } }
  c.strokeStyle = "#100a14"; c.lineWidth = 7; c.strokeRect(3, 3, 90, 138); c.lineWidth = 4; c.beginPath(); c.moveTo(48, 0); c.lineTo(48, 144); c.moveTo(0, 62); c.lineTo(96, 62); c.stroke();
});

const NOMBRES = ["PESCADERÍA", "CAFÉ BIGOTE", "HOTEL 7 VIDAS", "CINE MIAU", "BAR LA CAJA", "LIBROS RAROS", "SASTRERÍA", "LICORES", "RELOJERÍA", "DINER 22"];
const NEONES = ["#ff6a9a", "#5ae8e0", "#ffc850", "#b890ff"];
const tienda = (i) => pintar(512, 320, (c) => {
  const col = NEONES[i % 4], azar = azarDe(31 + i * 17);
  const fondo = ["#1c3a44", "#4a2418", "#3a1a3c", "#101830", "#3c1420", "#2c2414", "#24303c", "#1c3424", "#34261a", "#183040"][i % 10];
  c.fillStyle = "#140d1a"; c.fillRect(0, 0, 512, 320);
  const g = c.createLinearGradient(0, 100, 0, 310); g.addColorStop(0, "#ffd890"); g.addColorStop(0.25, fondo); g.addColorStop(1, "#140a14"); c.fillStyle = g; c.fillRect(24, 104, 330, 200); c.fillRect(386, 104, 104, 216);
  const bola = (x, y, r, col2) => { c.fillStyle = col2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const caja = (x, y, w, h, col2) => { c.fillStyle = col2; c.fillRect(x, y, w, h); c.strokeStyle = "#0a0610"; c.lineWidth = 2; c.strokeRect(x, y, w, h); };
  switch (i % 10) {
    case 0: // pescadería: hielo y pescados
      caja(30, 238, 318, 60, "#bfe0f0"); for (let k = 0; k < 14; k++) { const x = 50 + (k % 7) * 44, y = 230 + (k > 6 ? 30 : 0); c.fillStyle = ["#7a9ac0", "#e8846a", "#c8d0e0"][k % 3]; c.beginPath(); c.ellipse(x, y, 20, 8, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 30, y - 9); c.lineTo(x + 30, y + 9); c.fill(); bola(x - 11, y - 2, 2, "#100a14"); }
      for (let x = 60; x < 340; x += 70) { c.strokeStyle = "#e8d8b0"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 104); c.lineTo(x, 150); c.stroke(); c.fillStyle = "#8ab0c8"; c.beginPath(); c.ellipse(x, 172, 9, 24, 0, 0, 7); c.fill(); }
      break;
    case 1: // café: barra, tazas humeantes y cafetera
      caja(30, 240, 318, 58, "#6a3418"); caja(250, 178, 66, 62, "#c8ccd8"); bola(283, 196, 9, "#a8182c");
      for (let x = 50; x < 230; x += 46) { caja(x, 220, 24, 20, "#f0e8d8"); c.strokeStyle = "#ffffff88"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 12, 214); c.bezierCurveTo(x, 196, x + 26, 190, x + 12, 170); c.stroke(); }
      break;
    case 2: // hotel: casilleros de llaves y un timbre
      for (let y = 140; y < 220; y += 30) for (let x = 60; x < 320; x += 34) { caja(x, y, 28, 24, "#5a3020"); if (azar() > 0.3) bola(x + 14, y + 14, 4, "#e8c050"); }
      caja(40, 246, 300, 52, "#4a1a28"); bola(190, 244, 15, "#e8c050"); bola(190, 228, 4, "#e8c050");
      break;
    case 3: // cine: carteles
      for (let k = 0; k < 3; k++) { const x = 44 + k * 104; caja(x, 128, 86, 150, ["#a8243c", "#2a5a8a", "#c89020"][k]); bola(x + 43, 190, 24, "#f0e4c8"); for (const d of [-1, 1]) { c.fillStyle = "#f0e4c8"; c.beginPath(); c.moveTo(x + 43 + d * 22, 182); c.lineTo(x + 43 + d * 20, 152); c.lineTo(x + 43 + d * 6, 170); c.fill(); bola(x + 43 + d * 9, 188, 4, "#140a14"); } caja(x + 10, 236, 66, 12, "#140a14"); }
      break;
    case 4: // bar: botellas alumbradas y banquitos
      for (const y of [158, 206]) { caja(36, y + 24, 306, 8, "#c9a44c"); for (let x = 46; x < 330; x += 22) { const h = 20 + azar() * 22, col2 = ["#3ac080", "#e08a3a", "#8a6ae0", "#5ac0e8"][(x / 22) & 3]; caja(x, y + 24 - h, 12, h, col2); caja(x + 3, y + 14 - h, 6, 10, col2); } }
      for (let x = 74; x < 320; x += 72) { caja(x - 4, 268, 8, 34, "#c8ccd8"); bola(x, 266, 17, "#a8182c"); }
      break;
    case 5: // libros: estantes hasta arriba
      for (let y = 134; y < 300; y += 42) { for (let x = 32; x < 340;) { const w = 7 + azar() * 12, h = 22 + azar() * 14; caja(x, y + 36 - h, w, h, ["#a83040", "#2a6a5a", "#c89830", "#3a4a8a", "#e0d4b8"][Math.floor(azar() * 5)]); x += w + 1; } caja(28, y + 36, 322, 6, "#5a3420"); }
      break;
    case 6: // sastrería: maniquíes con saco
      for (let k = 0; k < 3; k++) { const x = 82 + k * 108; c.fillStyle = ["#7a1e34", "#1e3a5a", "#3a2a1a"][k]; c.beginPath(); c.moveTo(x - 34, 190); c.quadraticCurveTo(x, 164, x + 34, 190); c.lineTo(x + 24, 268); c.lineTo(x - 24, 268); c.fill(); c.fillStyle = "#f0e8d8"; c.beginPath(); c.moveTo(x - 10, 176); c.lineTo(x, 214); c.lineTo(x + 10, 176); c.fill(); bola(x, 160, 12, "#d8c0a0"); caja(x - 3, 268, 6, 34, "#c9a44c"); }
      break;
    case 7: // licores: barriles y cajas
      for (let k = 0; k < 4; k++) { const x = 72 + k * 78, y = k % 2 ? 252 : 262; c.fillStyle = "#7a4a24"; c.beginPath(); c.ellipse(x, y, 34, 40, 0, 0, 7); c.fill(); c.strokeStyle = "#1a0c08"; c.lineWidth = 5; for (const d of [-22, 0, 22]) { c.beginPath(); c.moveTo(x - 30, y + d); c.lineTo(x + 30, y + d); c.stroke(); } }
      for (let x = 48; x < 320; x += 26) caja(x, 142 + ((x * 3) % 20), 14, 46, ["#5a1030", "#20503a"][(x >> 3) & 1]);
      break;
    case 8: // relojería: carátulas
      for (let k = 0; k < 12; k++) { const x = 66 + (k % 4) * 82, y = 142 + Math.floor(k / 4) * 58, r = 16 + ((k * 5) % 11); bola(x, y, r + 5, "#c9a44c"); bola(x, y, r, "#f4ecd8"); c.strokeStyle = "#140a14"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(k) * r * 0.75, y + Math.sin(k) * r * 0.75); c.moveTo(x, y); c.lineTo(x, y - r * 0.55); c.stroke(); }
      break;
    default: // cafetería de noche: mesas, cabinas rojas y piso de cuadros
      for (let y = 270; y < 304; y += 17) for (let x = 24; x < 354; x += 22) { c.fillStyle = ((x - 24) / 22 + (y - 270) / 17) % 2 ? "#e8e0d0" : "#1a1420"; c.fillRect(x, y, 22, 17); }
      for (const x of [70, 220]) { caja(x - 30, 190, 30, 80, "#b0243c"); caja(x + 60, 190, 30, 80, "#b0243c"); caja(x + 2, 232, 56, 8, "#c8ccd8"); caja(x + 27, 240, 6, 30, "#c8ccd8"); bola(x + 30, 160, 16, "#ffe8a0"); caja(x + 29, 104, 2, 42, "#c9a44c"); }
  }
  // cristal, marco y puerta
  c.fillStyle = "#c8dcff1c"; for (const [x, w] of [[60, 40], [120, 12], [260, 56]]) { c.beginPath(); c.moveTo(x, 304); c.lineTo(x + 70, 104); c.lineTo(x + 70 + w, 104); c.lineTo(x + w, 304); c.fill(); }
  c.strokeStyle = "#0a0610"; c.lineWidth = 10; c.strokeRect(24, 104, 330, 200); c.strokeRect(386, 104, 104, 216); c.lineWidth = 5; c.beginPath(); c.moveTo(24, 134); c.lineTo(354, 134); c.moveTo(134, 104); c.lineTo(134, 134); c.moveTo(244, 104); c.lineTo(244, 134); c.stroke(); c.strokeRect(400, 118, 76, 110); bola(402, 250, 6, "#e8c050");
  c.fillStyle = "#0e0814"; c.fillRect(20, 14, 472, 72); c.strokeStyle = col; c.lineWidth = 5; c.strokeRect(28, 22, 456, 56);
  c.font = '700 46px "Special Elite", monospace'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 24; c.fillText(NOMBRES[i % NOMBRES.length], 256, 52, 430); c.fillText(NOMBRES[i % NOMBRES.length], 256, 52, 430);
});

const anuncio = (k) => pintar(512, 256, (c) => {
  const [fondo, tinta2, a, b] = [["#c8384a", "#fff0d8", "LECHE 7 VIDAS", "tibia, como debe ser"], ["#1e5a6a", "#ffe0a0", "ATÚN EL FARO", "de anoche, fresquísimo"], ["#e0a030", "#2a1420", "22.10", "esta noche, en vivo"]][k];
  c.fillStyle = fondo; c.fillRect(0, 0, 512, 256); c.fillStyle = tinta2;
  for (let i = 0; i < 16; i++) { c.globalAlpha = 0.12; c.beginPath(); c.moveTo(110, 140); const t = i * 0.39; c.lineTo(110 + Math.cos(t) * 600, 140 + Math.sin(t) * 600); c.lineTo(110 + Math.cos(t + 0.18) * 600, 140 + Math.sin(t + 0.18) * 600); c.fill(); }
  c.globalAlpha = 1; c.beginPath(); c.ellipse(110, 160, 66, 56, 0, 0, 7); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(110 + d * 62, 138); c.lineTo(110 + d * 54, 62); c.lineTo(110 + d * 14, 112); c.fill(); }
  c.fillStyle = "#140a14"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(110 + d * 24, 150, 10, 15, 0, 0, 7); c.fill(); } c.beginPath(); c.moveTo(102, 176); c.lineTo(118, 176); c.lineTo(110, 186); c.fill();
  c.fillStyle = tinta2; c.textAlign = "center"; c.font = '900 52px "Playfair Display", serif'; c.fillText(a, 342, 120, 300); c.font = 'italic 500 32px "Playfair Display", serif'; c.fillText(b, 342, 180, 300);
  c.strokeStyle = tinta2; c.lineWidth = 10; c.strokeRect(10, 10, 492, 236);
});

const vertical = (texto, col) => pintar(112, 512, (c) => {
  c.fillStyle = "#120a1a"; c.fillRect(0, 0, 112, 512); c.strokeStyle = col; c.lineWidth = 7; c.strokeRect(8, 8, 96, 496);
  c.font = '700 74px "Special Elite", monospace'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff4e8"; c.shadowColor = col; c.shadowBlur = 26;
  [...texto].forEach((l, i) => c.fillText(l, 56, 60 + i * (400 / Math.max(1, texto.length - 1))));
});

export function ciudadNocturna(g, F, vivos) {
  const l = lote(), azar = azarDe(77);
  const basico = (map, o = {}) => new THREE.MeshBasicMaterial({ map, ...o });
  const muros = ["#6a2e3a", "#37406e", "#52386a", "#6a4430", "#2e5058"].map((c, i) => toon(0xd8d0e8, ladrillo(c, 11 + i * 5)));
  const vidrios = [0, 1, 2, 3, 4, 5].map((i) => basico(ventana(i)));
  const tiendas = [...Array(10).keys()].map((i) => basico(tienda(i)));
  const PIEDRA = toon(0x8a80a8), OSCURO = toon(0x2a2238), FIERRO = toon(0x17141f), TOLDOS = [toon(0x8a1e38), toon(0x1e5a52), toon(0x8a6a24)];
  const ORO_N = toon(0xc9a44c), humos = [];
  const cubo = (mat, w, h, d, x, y, z, tinta = 0.03) => {
    l.pon(mat, new THREE.BoxGeometry(w, h, d), x, y, z);
    if (tinta) l.pon(TINTA, new THREE.BoxGeometry(w + tinta, h + tinta, d + tinta), x, y, z);
  };
  const cil = (mat, r1, r2, h, x, y, z, tinta = 0.03, lados = 10) => { l.pon(mat, new THREE.CylinderGeometry(r1, r2, h, lados), x, y, z); if (tinta) l.pon(TINTA, new THREE.CylinderGeometry(r1 + tinta / 2, r2 + tinta / 2, h + tinta, lados), x, y, z); };

  // frente: plano x donde da la cara; s = hacia dónde mira (+1 hacia +x)
  const MARCOS = [toon(0xd8ccb4), toon(0x6a7a8a), toon(0x2e6a58), toon(0x3a2a30), toon(0xb86a4a)], PUERTAS = [toon(0x2a5a4a), toon(0x8a2c3a)], HOJA = toon(0x2e6a3c), FLOR = [toon(0xe85a78), toon(0xf0c040)];
  const anuncios = [0, 1, 2].map((k) => basico(anuncio(k)));
  const barra = (mat, w, h, d, x, y, z, rx) => { const g2 = new THREE.BoxGeometry(w, h, d); g2.rotateX(rx); l.pon(mat, g2, x, y, z); };
  let cuenta = 0;
  const edificio = (frente, s, z, ancho, alto, fondo) => {
    const n = cuenta++, estilo = n % 5, cx = frente - (s * fondo) / 2;
    l.pon(muros[(n * 3) % 5], bloque(fondo, alto, ancho), cx, alto / 2, z);
    l.pon(TINTA, new THREE.BoxGeometry(fondo + 0.07, alto + 0.07, ancho + 0.07), cx, alto / 2, z);
    const sale = (d) => frente + s * d;
    const marco = MARCOS[estilo];
    // remate de arriba, distinto en cada estilo
    if (estilo === 0) { cubo(PIEDRA, 0.44, 0.2, ancho + 0.3, sale(0.12), alto - 0.05, z); cubo(OSCURO, 0.26, 0.18, ancho + 0.1, sale(0.07), alto - 0.34, z); for (let k = -Math.floor(ancho / 1.1); k <= ancho / 1.1; k++) { cubo(PIEDRA, 0.3, 0.34, 0.12, sale(0.15), alto - 0.4, z + k * 0.52, 0.02); } }
    else if (estilo === 1) { for (const [w, y] of [[ancho * 0.86, 0.16], [ancho * 0.56, 0.5], [ancho * 0.26, 0.86]]) { cubo(marco, 0.24, 0.34, w, sale(0.06), alto + y, z); cubo(ORO_N, 0.28, 0.05, w + 0.06, sale(0.07), alto + y + 0.19, z, 0); } }
    else if (estilo === 2) { const t = new THREE.CylinderGeometry(0.5, 0.5, ancho + 0.2, 10, 1, false, 0, Math.PI); t.rotateX(Math.PI / 2); t.rotateZ(Math.PI / 2); l.pon(OSCURO, t, sale(-0.25), alto, z); for (let k = -ancho / 2 + 0.4; k < ancho / 2; k += 0.9) { cubo(marco, 0.5, 0.42, 0.44, sale(0.02), alto + 0.34, z + k); cubo(vidrios[k > 0 ? 0 : 4], 0.52, 0.22, 0.24, sale(0.02), alto + 0.34, z + k, 0); } }
    else if (estilo === 3) { cubo(FIERRO, 0.3, 0.14, ancho + 0.2, sale(0.08), alto, z); for (let k = -ancho / 2 + 0.3; k <= ancho / 2 - 0.2; k += 0.5) cubo(FIERRO, 0.04, 0.5, 0.04, sale(0.18), alto + 0.3, z + k, 0); cubo(FIERRO, 0.05, 0.05, ancho - 0.4, sale(0.18), alto + 0.56, z, 0); }
    else { cubo(PIEDRA, 0.34, 0.16, ancho + 0.2, sale(0.08), alto, z); const t = new THREE.CylinderGeometry(ancho * 0.22, ancho * 0.22, 0.24, 3); t.rotateZ(Math.PI / 2); t.rotateX(-Math.PI / 2); l.pon(marco, t, sale(0.02), alto + ancho * 0.11, z); bola(g, 0.2, 0xe8e0c8, sale(0.17), alto + ancho * 0.1, z, 0.02); }
    cubo(PIEDRA, 0.22, 0.18, ancho + 0.1, sale(0.07), 2.95, z);
    for (const k of [-1, 1]) {
      const pz = z + (k * (ancho - 0.24)) / 2;
      if (estilo === 0 || estilo === 4) for (let y = 3.2, q = 0; y < alto - 0.5; y += 0.34, q++) cubo(PIEDRA, 0.14, 0.28, q % 2 ? 0.24 : 0.4, sale(0.05), y, pz - k * (q % 2 ? 0 : 0.08), 0.02); // sillares de esquina
      else cubo(estilo === 1 ? marco : OSCURO, 0.18, alto - 3, 0.24, sale(0.06), 3 + (alto - 3) / 2, pz);
      cubo(OSCURO, 0.2, 2.9, 0.24, sale(0.05), 1.45, pz);
    }
    // planta baja: escaparate hundido entre pilares, puerta y toldo
    const local = tiendas[(n * 7) % 10], w = ancho - 0.9;
    l.pon(local, new THREE.PlaneGeometry(w, 2.7), sale(0.03), 1.38, z, s * Math.PI / 2);
    for (const k of [-0.5, 0.2, 0.5]) cubo(FIERRO, 0.2, 2.72, 0.07, sale(0.1), 1.38, z + k * w, 0.015);
    cubo(FIERRO, 0.22, 0.09, w, sale(0.11), 2.76, z, 0.015); cubo(PIEDRA, 0.34, 0.2, w + 0.2, sale(0.15), 0.1, z);
    const tz = z - ancho * 0.08, tw = w * 0.72, tol = TOLDOS[n % 3];
    if (estilo === 2) { const t = new THREE.CylinderGeometry(0.55, 0.55, tw, 14, 1, true, 0, Math.PI / 2); t.rotateX(Math.PI / 2); if (s < 0) t.scale(-1, 1, 1); const m = tol.clone(); m.side = THREE.DoubleSide; const malla = new THREE.Mesh(t, m); malla.position.set(sale(0.08), 1.75, tz); malla.userData.sinChoque = true; g.add(malla); }
    else if (estilo !== 1) {
      for (let k = 0; k * 0.3 < tw - 0.05; k++) { const franja = k % 2 ? MARCOS[0] : tol, fz = tz - tw / 2 + 0.15 + k * 0.3; const t = new THREE.BoxGeometry(0.82, 0.05, 0.3); t.rotateZ(-s * 0.38); l.pon(franja, t, sale(0.4), 2.22, fz); cubo(franja, 0.03, 0.2, 0.28, sale(0.8), 1.97, fz, 0.01); }
    } else { cubo(marco, 0.7, 0.14, tw, sale(0.38), 2.22, tz); for (let k = 0; k < 8; k++) bola(g, 0.035, 0xffe8a0, sale(0.74), 2.14, tz - tw / 2 + 0.1 + k * (tw - 0.2) / 7, 0).material = brillo(0xffe8a0); }
    charco(g, sale(1), z, 1.8, w, [0xffb060, 0xff6a9a, 0x5ae8e0][n % 3], 0.012, 0.2);
    // ventanas con jambas salientes: el vidrio queda hundido y se ve el grueso del muro
    const ancha = estilo === 3, columnas = Math.max(2, Math.floor((ancho - 0.6) / (ancha ? 1.6 : 1.35))), paso = (ancho - 0.7) / columnas;
    const vw = ancha ? Math.min(1.1, paso - 0.28) : 0.7, escalera = n % 4 === 1 && columnas >= 2;
    for (let y = 3.9, piso = 0; y < alto - 0.9; y += 1.75, piso++) for (let i = 0; i < columnas; i++) {
      const vz = z + (i - (columnas - 1) / 2) * paso, r = azar();
      l.pon(vidrios[r < 0.17 ? 0 : r < 0.3 ? 1 : r < 0.37 ? 2 : r < 0.43 ? 3 : r < 0.74 ? 4 : 5], new THREE.PlaneGeometry(vw, 1.1), sale(0.02), y, vz, s * Math.PI / 2);
      for (const k of [-1, 1]) cubo(marco, 0.22, 1.16, 0.09, sale(0.11), y, vz + k * (vw / 2 + 0.045), 0.018);
      cubo(marco, 0.22, 0.1, vw + 0.2, sale(0.11), y + 0.6, vz, 0.018);
      cubo(PIEDRA, 0.34, 0.1, vw + 0.3, sale(0.16), y - 0.62, vz, 0.022); cubo(OSCURO, 0.2, 0.09, vw + 0.16, sale(0.09), y - 0.71, vz, 0);
      cubo(marco, 0.06, 1.1, 0.035, sale(0.06), y, vz, 0); cubo(marco, 0.06, 0.035, vw, sale(0.06), y + 0.12, vz, 0); // travesaños
      if (ancha) for (const k of [-1, 1]) cubo(marco, 0.05, 1.1, 0.025, sale(0.055), y, vz + k * vw / 4, 0);
      if (estilo === 0) { const arco = new THREE.TorusGeometry(vw / 2 + 0.05, 0.065, 5, 10, Math.PI); arco.rotateY(Math.PI / 2); arco.scale(1, 0.55, 1); l.pon(PIEDRA, arco, sale(0.13), y + 0.65, vz); cubo(PIEDRA, 0.26, 0.24, 0.14, sale(0.15), y + 0.89, vz, 0.018); }
      else if (estilo === 1) { cubo(ORO_N, 0.26, 0.04, vw + 0.24, sale(0.13), y + 0.67, vz, 0); cubo(marco, 0.2, 0.14, vw * 0.5, sale(0.1), y + 0.74, vz, 0.014); }
      else cubo(PIEDRA, 0.3, 0.12, vw + 0.32, sale(0.14), y + 0.71, vz, 0.018);
      if (estilo === 2) for (const k of [-1, 1]) { const hz = vz + k * (vw / 2 + 0.25); cubo(MARCOS[2], 0.06, 1.08, 0.26, sale(0.07), y, hz, 0.018); for (let q = -0.42; q < 0.45; q += 0.14) cubo(OSCURO, 0.02, 0.03, 0.2, sale(0.11), y + q, hz, 0); }
      const conEscalera = escalera && i < 2;
      if (conEscalera) continue;
      if ((estilo === 2 || estilo === 0) && r > 0.55) { cubo(MARCOS[4], 0.24, 0.16, vw + 0.1, sale(0.3), y - 0.52, vz, 0.018); for (let q = 0; q < 7; q++) { const bz = vz - vw / 2 + 0.05 + q * vw / 6; l.pon(HOJA, new THREE.SphereGeometry(0.085, 6, 4), sale(0.3 + (q % 2) * 0.05), y - 0.41, bz); l.pon(FLOR[q % 2], new THREE.SphereGeometry(0.035, 6, 4), sale(0.38), y - 0.36 + (q % 3) * 0.03, bz); } }
      else if (r > 0.9) { cubo(FIERRO, 0.34, 0.28, 0.5, sale(0.22), y - 0.4, vz); for (let q = -0.09; q < 0.1; q += 0.045) cubo(PIEDRA, 0.02, 0.012, 0.4, sale(0.4), y - 0.4 + q, vz, 0); }
      if (estilo === 4 && piso % 2 === 0 && i % 2 === n % 2) { // balcón de herrería
        cubo(PIEDRA, 0.6, 0.09, vw + 0.5, sale(0.3), y - 0.64, vz); cubo(FIERRO, 0.035, 0.04, vw + 0.46, sale(0.57), y - 0.12, vz, 0);
        for (let q = 0; q <= 7; q++) cubo(FIERRO, 0.022, 0.52, 0.022, sale(0.57), y - 0.38, vz - (vw + 0.44) / 2 + q * (vw + 0.44) / 7, 0);
        for (const k of [-1, 1]) { cubo(FIERRO, 0.56, 0.035, 0.035, sale(0.3), y - 0.12, vz + k * (vw + 0.44) / 2, 0); barra(FIERRO, 0.06, 0.06, 0.5, sale(0.2), y - 0.86, vz + k * 0.3, -0.8); }
      }
    }
    // escalera de incendios: un descanso con barandal por piso, tramos con peldaños entre ellos y la de mano al final
    if (escalera) {
      const ez = z + (0.5 - (columnas - 1) / 2) * paso, largo = paso + 1.05, pisos = [];
      for (let y = 3.9; y < alto - 0.9; y += 1.75) pisos.push(y - 0.74);
      pisos.forEach((y, p) => {
        cubo(FIERRO, 0.82, 0.05, largo, sale(0.5), y, ez, 0.015);
        for (let q = -largo / 2 + 0.06; q < largo / 2; q += 0.11) cubo(PIEDRA, 0.8, 0.008, 0.035, sale(0.5), y + 0.03, ez + q, 0); // rejilla
        for (const h of [0.34, 0.68]) { cubo(FIERRO, 0.03, 0.03, largo, sale(0.9), y + h, ez, 0); for (const k of [-1, 1]) cubo(FIERRO, 0.8, 0.03, 0.03, sale(0.5), y + h, ez + k * largo / 2, 0); }
        for (let q = 0; q <= 12; q++) cubo(FIERRO, 0.022, 0.68, 0.022, sale(0.9), y + 0.34, ez - largo / 2 + q * largo / 12, 0);
        for (const k of [-1, 1]) barra(FIERRO, 0.05, 0.05, 0.9, sale(0.34), y - 0.3, ez + k * (largo / 2 - 0.1), 0);
        if (p === pisos.length - 1) return;
        const dir = p % 2 ? -1 : 1, corre = largo * 0.62, ang = Math.atan2(1.75, corre), tramo = Math.hypot(1.75, corre);
        for (const x of [0.5, 0.82]) { barra(FIERRO, 0.04, 0.09, tramo, sale(x), y + 0.875, ez, -dir * ang); }
        barra(FIERRO, 0.028, 0.028, tramo, sale(0.86), y + 1.42, ez, -dir * ang);
        for (let q = 1; q < 9; q++) cubo(FIERRO, 0.34, 0.028, 0.13, sale(0.66), y + (q / 9) * 1.75, ez + dir * (q / 9 - 0.5) * corre, 0);
      });
      if (pisos.length) { for (const k of [-0.17, 0.17]) cubo(FIERRO, 0.035, 1.35, 0.035, sale(0.92), pisos[0] - 0.62, ez + k, 0); for (let q = 0; q < 6; q++) cubo(FIERRO, 0.03, 0.025, 0.34, sale(0.92), pisos[0] - 0.08 - q * 0.22, ez, 0); }
    }
    // azotea: cada una con lo suyo
    const az = z + ancho * 0.14;
    if (n % 5 === 0) {
      for (const a of [-0.45, 0.45]) for (const b of [-0.45, 0.45]) cubo(FIERRO, 0.08, 1, 0.08, cx + a, alto + 0.5, az + b, 0);
      cil(toon(0x5a3424), 0.7, 0.75, 1.2, cx, alto + 1.6, az); cil(OSCURO, 0.05, 0.82, 0.55, cx, alto + 2.45, az);
      for (const y of [1.25, 1.95]) cil(FIERRO, 0.76, 0.76, 0.05, cx, alto + y, az, 0);
    } else if (n % 5 === 2 && ancho > 4) {
      const ax = sale(-0.35);
      for (const k of [-1.2, 1.2]) cubo(FIERRO, 0.08, 1.5, 0.08, ax, alto + 0.75, z + k, 0);
      cubo(FIERRO, 0.12, 1.62, 3.22, ax - s * 0.02, alto + 2.2, z);
      l.pon(anuncios[(n >> 2) % 3], new THREE.PlaneGeometry(3.1, 1.5), ax + s * 0.05, alto + 2.2, z, s * Math.PI / 2);
      for (const k of [-1, 0, 1]) { cubo(FIERRO, 0.4, 0.04, 0.04, ax + s * 0.22, alto + 3.08, z + k, 0); halo(g, ax + s * 0.42, alto + 3.02, z + k, 0.5, 0xffe0a0, 0.8); }
    } else if (n % 5 === 3) {
      cil(muros[(n + 1) % 5], 0.16, 0.2, 1.3, cx, alto + 0.65, az, 0.03, 8); cil(OSCURO, 0.24, 0.24, 0.1, cx, alto + 1.34, az);
      for (let k = 0; k < 4; k++) { const h = halo(g, cx, alto + 1.5, az, 0.6, 0x9aa4d8, 0.18); humos.push({ h, x: cx, y: alto + 1.4, z: az, fase: k / 4 + n }); }
    } else { cil(FIERRO, 0.02, 0.02, 1.6, cx, alto + 0.8, az, 0, 5); for (const [y, w2] of [[1.1, 0.7], [1.35, 0.5], [1.6, 0.3]]) cubo(FIERRO, 0.03, 0.03, w2, cx, alto + y, az, 0); cubo(muros[(n + 2) % 5], 0.6, 0.8, 0.9, cx + s * 0.3, alto + 0.4, z - ancho * 0.24); }
    // letrero vertical de neón, saliendo de la fachada
    if (n % 4 === 2) {
      const col = NEONES[n % 4], mapa = basico(vertical(["HOTEL", "BAR", "JAZZ", "CAFÉ"][(n >> 2) % 4], col), { side: THREE.DoubleSide });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.7), mapa); m.position.set(sale(0.62), 4.9, z + ancho * 0.44); g.add(m);
      for (const y of [6.2, 3.6]) cubo(FIERRO, 0.66, 0.05, 0.05, sale(0.34), y, z + ancho * 0.44, 0);
      halo(g, sale(0.82), 4.9, z + ancho * 0.44, 2.6, col, 0.35);
    }
  };

  // la acera del teatro, antes y después de la fachada
  for (let z = -10.2, i = 0; z > -52; i++) { const a = [4.6, 5.6, 3.8][i % 3]; edificio(F - 0.35, 1, z - a / 2, a, [7.4, 10.2, 6.2, 8.8][i % 4], 2.4); z -= a + (i % 3 === 2 ? 1.1 : 0.06); }
  for (let z = 9.4, i = 0; z < 30; i++) { const a = [5, 4.2][i % 2]; edificio(F - 0.35, 1, z + a / 2, a, [8.2, 6.4, 10][i % 3], 2.4); z += a + 0.06; }
  // la de enfrente, y detrás otra hilera más alta: así la ciudad tiene fondo
  for (let z = -52, i = 0; z < 28; i++) { const a = [4.4, 5.8, 3.6, 5][i % 4]; edificio(F + 17, -1, z + a / 2, a, [5.4, 7.6, 4.8, 6.6, 8.4][i % 5], 2.6); z += a + (i % 4 === 3 ? 1.3 : 0.08); }
  for (let z = -56, i = 0; z < 34; i += 1, z += 7.5) {
    for (const [x, s] of [[F + 24, -1], [F - 14, 1]]) {
      const alto = 10 + ((i * 7 + (s > 0 ? 3 : 0)) % 9), a = 5 + (i % 3);
      l.pon(muros[(i + 1) % 5], bloque(3, alto, a, 3), x, alto / 2, z); l.pon(TINTA, new THREE.BoxGeometry(3.08, alto + 0.08, a + 0.08), x, alto / 2, z);
      cubo(OSCURO, 3.2, 0.25, a + 0.2, x, alto + 0.1, z);
      for (let y = 5; y < alto - 0.8; y += 1.9) for (let k = -1; k <= 1; k++) { const r = azar(); l.pon(vidrios[r < 0.18 ? 0 : r < 0.25 ? 2 : r < 0.6 ? 4 : 5], new THREE.PlaneGeometry(0.62, 0.95), x + s * 1.52, y, z + k * (a / 3.4), s * Math.PI / 2); }
    }
  }

  // banqueta de enfrente, cruce peatonal, bocas de alcantarilla y su vapor
  cubo(PIEDRA, 1.9, 0.12, 82, F + 16.1, 0.05, -12, 0); cubo(OSCURO, 0.14, 0.14, 82, F + 15.1, 0.06, -12);
  for (let x = F + 7.7; x < F + 15; x += 0.75) cubo(toon(0xc8c0d8), 0.42, 0.008, 2.2, x, 0.008, -9.5, 0);
  const vapores = [];
  for (const [x, z] of [[F + 9.6, -6], [F + 13.8, -17], [F + 8.6, -27], [F + 12.4, 8]]) {
    cil(FIERRO, 0.42, 0.42, 0.02, x, 0.012, z, 0.02, 20);
    for (let k = 0; k < 5; k++) { const h = halo(g, x, 0.2, z, 0.6, 0x9aa4d8, 0.2); vapores.push({ h, x, z, fase: k / 5 + x }); }
  }
  // basura, cajas, hidrantes y buzón
  for (let i = 0; i < 16; i++) {
    const enfrente = i % 2, x = enfrente ? F + 15.9 : F + 0.55, z = enfrente ? -42 + i * 3.9 : -12 - i * 2.4;
    if (i % 3 === 0) { cil(toon(0x3a4458), 0.28, 0.25, 0.72, x, 0.36, z); cil(toon(0x566078), 0.31, 0.31, 0.07, x, 0.76, z); }
    else if (i % 3 === 1) for (let k = 0; k < 3; k++) l.pon(toon(0x15121f), new THREE.SphereGeometry(0.24 - k * 0.04, 8, 6), x, 0.2 + (k === 2 ? 0.24 : 0), z + k * 0.28 - (k === 2 ? 0.4 : 0));
    else { cubo(toon(0x7a5a38), 0.5, 0.42, 0.55, x, 0.21, z); cubo(toon(0x8a6a44), 0.4, 0.32, 0.42, x + 0.04, 0.58, z + 0.05); }
  }
  for (const [x, z] of [[F + 6.9, -8], [F + 15.4, 2]]) { cil(toon(0xb02838), 0.15, 0.18, 0.55, x, 0.28, z); l.pon(toon(0xc83848), new THREE.SphereGeometry(0.17, 10, 6), x, 0.6, z); cil(toon(0xc83848), 0.07, 0.07, 0.5, x, 0.34, z, 0, 8); }
  // autos estacionados, de lomo redondo
  const perfil = (pts, ancho) => { const f = new THREE.Shape(); pts.forEach((p, i) => (p.length === 2 ? f[i ? "lineTo" : "moveTo"](...p) : f.quadraticCurveTo(...p))); const geo = new THREE.ExtrudeGeometry(f, { depth: ancho, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.16, bevelSegments: 4, curveSegments: 12 }); geo.translate(0, 0, -ancho / 2); geo.rotateY(-Math.PI / 2); return geo; };
  const casco = (geo) => { const h = geo.clone(); h.computeBoundingBox(); const c = h.boundingBox.getCenter(new THREE.Vector3()), t = h.boundingBox.getSize(new THREE.Vector3()); h.translate(-c.x, -c.y, -c.z); h.scale(1 + 0.05 / t.x, 1 + 0.05 / t.y, 1 + 0.05 / t.z); h.translate(c.x, c.y, c.z); return h; };
  [[F + 14.2, -34, 0x2a4a6a], [F + 14.2, -22, 0x6a2430], [F + 14.4, 16, 0xc89824], [F + 14.4, 22, 0x24503c], [F + 14.4, -9, 0x3a2a58], [F + 14.4, 8, 0x4a4a58]].forEach(([x, z, col]) => {
    const bajo = perfil([[-1.7, 0.36], [1.7, 0.36], [1.98, 0.42, 1.94, 0.66], [1.86, 0.9, 1.1, 0.96], [-0.9, 1.0], [-1.9, 0.98, -1.94, 0.62], [-1.96, 0.38, -1.7, 0.36]], 1.3);
    const alto = perfil([[-1.15, 0.96], [0.75, 0.96], [0.55, 1.52, 0.05, 1.56], [-0.85, 1.6, -1.15, 0.96]], 1.16);
    for (const [geo, mat] of [[bajo, toon(col)], [alto, toon(col)]]) { l.pon(TINTA, casco(geo), x, 0, z); l.pon(mat, geo, x, 0, z); }
    for (const s of [-1, 1]) {
      for (const [d, w] of [[-0.62, 0.62], [0.14, 0.5]]) l.pon(vidrios[5], new THREE.PlaneGeometry(w, 0.34), x + s * 0.745, 1.22, z + d, s * Math.PI / 2);
      for (const d of [-1.25, 1.25]) { const rueda = new THREE.TorusGeometry(0.26, 0.11, 8, 20); rueda.rotateY(Math.PI / 2); l.pon(toon(0x0c0a12), rueda, x + s * 0.72, 0.36, z + d); const tapa = new THREE.CylinderGeometry(0.17, 0.17, 0.08, 14); tapa.rotateZ(Math.PI / 2); l.pon(toon(0xc8ccd8), tapa, x + s * 0.74, 0.36, z + d); }
    }
    charco(g, x, z, 2.4, 4.6, 0x04020a, 0.014, 0.6);
  });
  // faroles de la otra banqueta, con su cono
  for (let z = -40; z <= 24; z += 12.8) {
    const x = F + 15.5; cil(FIERRO, 0.05, 0.09, 3.9, x, 1.95, z); cubo(FIERRO, 0.9, 0.06, 0.06, x - 0.42, 3.86, z, 0.02); cil(FIERRO, 0.08, 0.2, 0.2, x - 0.85, 3.78, z);
    bola(g, 0.11, 0xd8a840, x - 0.85, 3.66, z, 0).material = brillo(0xfff0c0); halo(g, x - 0.85, 3.64, z, 1.7, 0xffd890, 0.65);
    reflector(g, new THREE.Vector3(x - 0.85, 3.62, z), new THREE.Vector3(x - 0.85, 0, z), 1.5, 0xffd8a0, 0.14); charco(g, x - 0.85, z, 3.4, 3.4, 0xffd090, 0.018, 0.34);
  }
  // charcos que copian los neones
  for (let i = 0; i < 22; i++) charco(g, F + 8 + ((i * 37) % 70) / 10, -44 + i * 3.2, 0.7 + (i % 3) * 0.4, 1.6 + (i % 4) * 0.7, [0xff5a96, 0x5ae8e0, 0xffb060, 0x8a70ff][i % 4], 0.01 + (i % 3) * 0.001, 0.22);
  l.cerrar(g);
  // el fondo de la calle, hacia los dos lados
  const pintado = pintar(1024, 512, (c) => {
    const k = c.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, "#080a22"); k.addColorStop(0.6, "#221e4c"); k.addColorStop(1, "#5a2e62"); c.fillStyle = k; c.fillRect(0, 0, 1024, 512);
    const a = azarDe(9);
    for (let i = 0; i < 260; i++) { c.fillStyle = "#e9e0ff" + (a() > 0.7 ? "bb" : "44"); c.fillRect(a() * 1024, a() * 260, 2, 2); }
    for (const [base, alto, col] of [[430, 210, "#2a2456"], [512, 170, "#140f2c"]]) for (let x = 0; x < 1024;) {
      const w = 40 + a() * 70, h = 60 + a() * alto; c.fillStyle = col; c.fillRect(x, base - h, w, h + 100);
      for (let y = base - h + 10; y < base; y += 18) for (let v = x + 7; v < x + w - 8; v += 14) if (a() > 0.78) { c.fillStyle = a() > 0.3 ? "#ffc86a" : "#7ad8e8"; c.fillRect(v, y, 5, 8); }
      x += w + a() * 14;
    }
  });
  for (const [z, ry] of [[-60, 0], [38, Math.PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(75, 34), cieloConNubes(pintado, 75)); m.position.set(F + 8, 15, z); m.rotation.y = ry; g.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(110, 40), cieloConNubes(pintado, 110)); m.position.set(F + 32, 17, -12); m.rotation.y = -Math.PI / 2; g.add(m); }

  calleMojada(g, F + 11, -12, 8.4, 76);
  neblina(g, F + 11, 0.22, -12, 11, 76, 0x8a8ad0, 0.2); neblina(g, F + 11, 0.7, -12, 11, 76, 0x6a70b8, 0.09);

  // la lluvia
  const GOTAS = 700, pos = new Float32Array(GOTAS * 6), gotas = [];
  for (let i = 0; i < GOTAS; i++) gotas.push([F + 0.9 + azar() * 15, azar() * 10, -40 + azar() * 52]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const lluvia = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xaab8ff, transparent: true, opacity: 0.34, depthWrite: false }));
  lluvia.frustumCulled = false; lluvia.userData.sinChoque = true; g.add(lluvia);
  vivos.push((dt, t) => {
    gotas.forEach((p, i) => { p[1] -= dt * (11 + (i % 5)); if (p[1] < 0) p[1] += 10; pos.set([p[0], p[1], p[2], p[0] + 0.03, p[1] + 0.34, p[2] + 0.02], i * 6); });
    geo.attributes.position.needsUpdate = true;
    for (const v of humos) { const u = (t * 0.16 + v.fase) % 1; v.h.position.set(v.x + u * 0.7, v.y + u * 1.8, v.z); v.h.scale.setScalar(0.4 + u * 1.4); v.h.material.opacity = 0.22 * (1 - u); }
    for (const v of vapores) { const u = (t * 0.22 + v.fase) % 1; v.h.position.set(v.x + Math.sin(u * 5 + v.fase) * 0.25, 0.15 + u * 1.9, v.z); v.h.scale.setScalar(0.5 + u * 1.7); v.h.material.opacity = 0.24 * (1 - u); }
  });
}
