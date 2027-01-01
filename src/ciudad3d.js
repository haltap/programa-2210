// La ciudad de noche, con volumen: edificios de ladrillo pintados a mano, ventanas hundidas, escaleras,
// tinacos, tiendas con toldo, autos estacionados, vapor y lluvia. Todo se junta por material.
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
  const col = NEONES[i % 4];
  c.fillStyle = "#140d1a"; c.fillRect(0, 0, 512, 320);
  const g = c.createRadialGradient(256, 220, 20, 256, 200, 300); g.addColorStop(0, "#ffd890"); g.addColorStop(0.6, "#a8543a"); g.addColorStop(1, "#2a1020");
  c.fillStyle = g; c.fillRect(24, 104, 330, 200); c.fillRect(386, 104, 104, 216);
  c.fillStyle = "#1a0c16"; for (let y = 150; y < 300; y += 62) { c.fillRect(30, y + 34, 318, 7); for (let x = 40; x < 340; x += 30) c.fillRect(x, y + ((x * 7) % 16), 18, 34 - ((x * 7) % 16)); }
  c.strokeStyle = "#0a0610"; c.lineWidth = 10; c.strokeRect(24, 104, 330, 200); c.strokeRect(386, 104, 104, 216); c.beginPath(); c.moveTo(189, 104); c.lineTo(189, 304); c.stroke();
  c.fillStyle = "#0e0814"; c.fillRect(20, 14, 472, 72); c.strokeStyle = col; c.lineWidth = 5; c.strokeRect(28, 22, 456, 56);
  c.font = '700 46px "Special Elite", monospace'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 24; c.fillText(NOMBRES[i % NOMBRES.length], 256, 52, 430); c.fillText(NOMBRES[i % NOMBRES.length], 256, 52, 430);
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
  const cubo = (mat, w, h, d, x, y, z, tinta = 0.03) => {
    l.pon(mat, new THREE.BoxGeometry(w, h, d), x, y, z);
    if (tinta) l.pon(TINTA, new THREE.BoxGeometry(w + tinta, h + tinta, d + tinta), x, y, z);
  };
  const cil = (mat, r1, r2, h, x, y, z, tinta = 0.03, lados = 10) => { l.pon(mat, new THREE.CylinderGeometry(r1, r2, h, lados), x, y, z); if (tinta) l.pon(TINTA, new THREE.CylinderGeometry(r1 + tinta / 2, r2 + tinta / 2, h + tinta, lados), x, y, z); };

  // frente: plano x donde da la cara; s = hacia dónde mira (+1 hacia +x)
  let cuenta = 0;
  const edificio = (frente, s, z, ancho, alto, fondo) => {
    const n = cuenta++, cx = frente - (s * fondo) / 2;
    l.pon(muros[n % 5], bloque(fondo, alto, ancho), cx, alto / 2, z);
    l.pon(TINTA, new THREE.BoxGeometry(fondo + 0.07, alto + 0.07, ancho + 0.07), cx, alto / 2, z);
    const sale = (d) => frente + s * d;
    // cornisas, pretil y esquinas
    cubo(PIEDRA, 0.4, 0.22, ancho + 0.25, sale(0.1), alto - 0.05, z); cubo(OSCURO, 0.24, 0.16, ancho + 0.1, sale(0.06), alto - 0.32, z);
    for (let k = -Math.floor(ancho / 0.9); k <= ancho / 0.9; k++) cubo(OSCURO, 0.16, 0.16, 0.14, sale(0.14), alto - 0.24, z + k * 0.45, 0);
    cubo(PIEDRA, 0.18, 0.16, ancho + 0.1, sale(0.05), 2.95, z);
    for (const k of [-1, 1]) cubo(OSCURO, 0.16, alto, 0.22, sale(0.04), alto / 2, z + (k * (ancho - 0.22)) / 2);
    // planta baja: escaparate, toldo y luz en la banqueta
    const local = tiendas[n % 10], w = ancho - 0.9;
    l.pon(local, new THREE.PlaneGeometry(w, 2.7), sale(0.03), 1.38, z, s * Math.PI / 2);
    cubo(PIEDRA, 0.3, 0.18, w + 0.2, sale(0.12), 0.09, z);
    const toldo = new THREE.BoxGeometry(0.8, 0.07, w * 0.72); toldo.rotateZ(-s * 0.36);
    l.pon(TOLDOS[n % 3], toldo, sale(0.36), 2.1, z - ancho * 0.08);
    for (let k = 0; k * 0.34 < w * 0.72; k++) l.pon(TOLDOS[n % 3], new THREE.SphereGeometry(0.11, 6, 4), sale(0.72), 1.93, z - ancho * 0.08 - w * 0.36 + 0.17 + k * 0.34);
    charco(g, sale(1), z, 1.8, w, [0xffb060, 0xff6a9a, 0x5ae8e0][n % 3], 0.012, 0.2);
    // ventanas hundidas, con dintel y repisa
    const columnas = Math.max(2, Math.floor((ancho - 0.6) / 1.35));
    for (let y = 3.9; y < alto - 0.9; y += 1.75) for (let i = 0; i < columnas; i++) {
      const vz = z + (i - (columnas - 1) / 2) * ((ancho - 0.7) / columnas), r = azar();
      l.pon(vidrios[r < 0.17 ? 0 : r < 0.3 ? 1 : r < 0.37 ? 2 : r < 0.43 ? 3 : r < 0.74 ? 4 : 5], new THREE.PlaneGeometry(0.72, 1.1), sale(0.02), y, vz, s * Math.PI / 2);
      cubo(PIEDRA, 0.24, 0.12, 0.94, sale(0.08), y - 0.62, vz); cubo(OSCURO, 0.18, 0.16, 0.9, sale(0.06), y + 0.66, vz, 0);
      for (const k of [-1, 1]) cubo(OSCURO, 0.12, 1.16, 0.09, sale(0.05), y, vz + k * 0.4, 0);
      if (r > 0.93) { cubo(FIERRO, 0.3, 0.26, 0.5, sale(0.17), y - 0.4, vz); cubo(OSCURO, 0.02, 0.18, 0.4, sale(0.33), y - 0.4, vz, 0); } // aire acondicionado
    }
    // escalera de incendios
    if (n % 3 === 1) {
      for (let y = 3.2; y < alto - 1.4; y += 1.75) {
        cubo(FIERRO, 0.72, 0.05, ancho * 0.62, sale(0.38), y, z);
        cubo(FIERRO, 0.03, 0.03, ancho * 0.62, sale(0.72), y + 0.55, z, 0);
        for (let k = 0; k <= 10; k++) cubo(FIERRO, 0.025, 0.55, 0.025, sale(0.72), y + 0.28, z - ancho * 0.31 + (k * ancho * 0.62) / 10, 0);
        const baja = new THREE.BoxGeometry(0.34, 0.05, 2.3); baja.rotateX(0.86); l.pon(FIERRO, baja, sale(0.4), y + 0.88, z);
      }
    }
    // azotea: tinaco de madera, antenas, chimeneas
    if (n % 2 === 0) {
      const tz = z + ancho * 0.18, tx = cx;
      for (const a of [-0.45, 0.45]) for (const b of [-0.45, 0.45]) cubo(FIERRO, 0.08, 1, 0.08, tx + a, alto + 0.5, tz + b, 0);
      cil(toon(0x5a3424), 0.7, 0.75, 1.2, tx, alto + 1.6, tz); cil(OSCURO, 0.05, 0.82, 0.55, tx, alto + 2.45, tz);
      for (const y of [1.25, 1.95]) cil(FIERRO, 0.76, 0.76, 0.05, tx, alto + y, tz, 0);
    }
    cubo(muros[(n + 2) % 5], 0.5, 0.9, 0.5, cx + s * 0.4, alto + 0.45, z - ancho * 0.25);
    cil(FIERRO, 0.02, 0.02, 1.4, cx, alto + 0.7, z - ancho * 0.4, 0, 5); cubo(FIERRO, 0.03, 0.03, 0.6, cx, alto + 1.25, z - ancho * 0.4, 0);
    // letrero vertical de neón, saliendo de la fachada
    if (n % 4 === 2) {
      const col = NEONES[n % 4], mapa = basico(vertical(["HOTEL", "BAR", "JAZZ", "CAFÉ"][(n >> 2) % 4], col), { side: THREE.DoubleSide });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.7), mapa); m.position.set(sale(0.5), 4.9, z + ancho * 0.42); g.add(m);
      cubo(FIERRO, 0.55, 0.05, 0.05, sale(0.28), 6.15, z + ancho * 0.42, 0);
      halo(g, sale(0.7), 4.9, z + ancho * 0.42, 2.6, col, 0.35);
    }
  };

  // la acera del teatro, antes y después de la fachada
  for (let z = -10.2, i = 0; z > -52; i++) { const a = [4.6, 5.6, 3.8][i % 3]; edificio(F - 0.35, 1, z - a / 2, a, [7.4, 10.2, 6.2, 8.8][i % 4], 2.4); z -= a + (i % 3 === 2 ? 1.1 : 0.06); }
  for (let z = 7.2, i = 0; z < 30; i++) { const a = [5, 4.2][i % 2]; edificio(F - 0.35, 1, z + a / 2, a, [8.2, 6.4, 10][i % 3], 2.4); z += a + 0.06; }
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
  [[F + 14.2, -34, 0x2a4a6a], [F + 14.2, -22, 0x6a2430], [F + 14.4, 16, 0xc89824], [F + 14.4, 22, 0x24503c], [F + 8.1, -15, 0x3a2a58], [F + 8.1, 15, 0x4a4a58]].forEach(([x, z, col]) => {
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
  const cielo = basico(pintar(1024, 512, (c) => {
    const k = c.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, "#080a22"); k.addColorStop(0.6, "#221e4c"); k.addColorStop(1, "#5a2e62"); c.fillStyle = k; c.fillRect(0, 0, 1024, 512);
    const a = azarDe(9);
    for (let i = 0; i < 260; i++) { c.fillStyle = "#e9e0ff" + (a() > 0.7 ? "bb" : "44"); c.fillRect(a() * 1024, a() * 260, 2, 2); }
    for (const [base, alto, col] of [[430, 210, "#2a2456"], [512, 170, "#140f2c"]]) for (let x = 0; x < 1024;) {
      const w = 40 + a() * 70, h = 60 + a() * alto; c.fillStyle = col; c.fillRect(x, base - h, w, h + 100);
      for (let y = base - h + 10; y < base; y += 18) for (let v = x + 7; v < x + w - 8; v += 14) if (a() > 0.78) { c.fillStyle = a() > 0.3 ? "#ffc86a" : "#7ad8e8"; c.fillRect(v, y, 5, 8); }
      x += w + a() * 14;
    }
  }), { fog: false });
  for (const [z, ry] of [[-60, 0], [38, Math.PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(75, 34), cielo); m.position.set(F + 8, 15, z); m.rotation.y = ry; g.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(110, 40), cielo); m.position.set(F + 32, 17, -12); m.rotation.y = -Math.PI / 2; g.add(m); }

  // la lluvia
  const GOTAS = 700, pos = new Float32Array(GOTAS * 6), gotas = [];
  for (let i = 0; i < GOTAS; i++) gotas.push([F + 0.9 + azar() * 15, azar() * 10, -40 + azar() * 52]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const lluvia = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xaab8ff, transparent: true, opacity: 0.34, depthWrite: false }));
  lluvia.frustumCulled = false; lluvia.userData.sinChoque = true; g.add(lluvia);
  vivos.push((dt, t) => {
    gotas.forEach((p, i) => { p[1] -= dt * (11 + (i % 5)); if (p[1] < 0) p[1] += 10; pos.set([p[0], p[1], p[2], p[0] + 0.03, p[1] + 0.34, p[2] + 0.02], i * 6); });
    geo.attributes.position.needsUpdate = true;
    for (const v of vapores) { const u = (t * 0.22 + v.fase) % 1; v.h.position.set(v.x + Math.sin(u * 5 + v.fase) * 0.25, 0.15 + u * 1.9, v.z); v.h.scale.setScalar(0.5 + u * 1.7); v.h.material.opacity = 0.24 * (1 - u); }
  });
}
