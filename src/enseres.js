// Muebles con dibujo propio: relojes tallados, percheros con abrigos y vestidos de verdad, campana de mostrador.
import * as THREE from "three";
import { toon, brillo, pieza, caja, tubo, lienzo } from "./tinta.js";

const ORO = 0xc9a44c, LATON = 0x9a7430, NOGAL = 0x3a2010, CAOBA = 0x582c16, T = "#160a0e";
const lamina = (w, h, mapa, doble = true) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mapa, transparent: true, alphaTest: 0.4, side: doble ? THREE.DoubleSide : THREE.FrontSide, color: 0xd8ccd4 }));

/* ---------- carátula pintada: filete dorado, números romanos y agujas de lanza a las 22:10 ---------- */
let esfera = null;
export function caratula() {
  return esfera ??= lienzo(512, 512, (c) => {
    const disco = (r, col, g = 0) => { c.beginPath(); c.arc(256, 256, r, 0, 7); c.fillStyle = col; c.fill(); if (g) { c.lineWidth = g; c.strokeStyle = T; c.stroke(); } };
    disco(252, "#7a541c", 6); disco(236, "#e0b858", 5); for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; c.beginPath(); c.arc(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222, 7, 0, 7); c.fillStyle = i % 2 ? "#fff0b0" : "#8a6020"; c.fill(); }
    disco(205, "#f2e6c4", 7); const v = c.createRadialGradient(220, 200, 20, 256, 256, 205); v.addColorStop(0, "#ffffff00"); v.addColorStop(1, "#8a5a2a90"); disco(205, v);
    c.strokeStyle = T; c.lineWidth = 2; for (const r of [196, 168, 92]) { c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; c.lineWidth = i % 5 ? 2 : 6; c.beginPath(); c.moveTo(256 + Math.cos(a) * 184, 256 + Math.sin(a) * 184); c.lineTo(256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196); c.stroke(); }
    c.fillStyle = T; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '700 40px "Limelight", serif';
    ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = (i / 12) * 6.283; c.save(); c.translate(256 + Math.sin(a) * 138, 256 - Math.cos(a) * 138); c.rotate(a); c.fillText(n, 0, 0); c.restore(); });
    c.lineWidth = 2; c.strokeStyle = "#7a541c"; for (let i = 0; i < 8; i++) { c.save(); c.translate(256, 256); c.rotate((i * Math.PI) / 4); c.beginPath(); c.moveTo(0, -30); c.bezierCurveTo(30, -50, 30, -80, 0, -88); c.bezierCurveTo(-30, -80, -30, -50, 0, -30); c.stroke(); c.restore(); }
    c.font = '20px "Special Elite", monospace'; c.fillStyle = "#5a3418"; c.fillText("22.10 · MEDIANOCHE", 256, 322);
    const aguja = (a, largo, ancho) => { c.save(); c.translate(256, 256); c.rotate(a); c.fillStyle = T; c.beginPath(); c.moveTo(-ancho, 26); c.lineTo(-ancho / 2, -largo * 0.62); c.lineTo(-ancho * 1.9, -largo * 0.72); c.lineTo(0, -largo); c.lineTo(ancho * 1.9, -largo * 0.72); c.lineTo(ancho / 2, -largo * 0.62); c.lineTo(ancho, 26); c.closePath(); c.fill(); c.restore(); };
    aguja((10 + 10 / 60) / 12 * 6.283, 116, 8); aguja((10 / 60) * 6.283, 172, 6); disco(15, "#e0b858", 5);
  });
}
// reloj de pared con rayos de sol
export function relojPared(g, fijo, x, y, z, ry = 0, r = 0.22) {
  const m = new THREE.Group(); m.position.set(x, y, z); m.rotation.y = ry; fijo.add(m);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, L = r * (i % 2 ? 0.45 : 0.8); const p = caja(m, r * 0.09, L, 0.018, i % 2 ? LATON : ORO, Math.sin(a) * (r + L / 2 - 0.02), Math.cos(a) * (r + L / 2 - 0.02), -0.012, 0.005); p.rotation.z = -a; }
  pieza(new THREE.TorusGeometry(r, r * 0.11, 8, 28), toon(ORO), { borde: 0.008, padre: m });
  const cara = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: caratula(), color: 0xe8dcd0 })); cara.position.set(x, y, z); cara.rotation.y = ry; cara.translateZ(0.016); g.add(cara);
}
// reloj de pie: zócalo, columnas torneadas, caja del péndulo con cristal y pesas, y frontón partido
export function relojPie(g, fijo, x, z, ry = 0, suelo = 0) {
  const m = new THREE.Group(); m.position.set(x, suelo, z); m.rotation.y = ry; fijo.add(m);
  const vivo = new THREE.Group(); vivo.position.copy(m.position); vivo.rotation.copy(m.rotation); g.add(vivo);
  caja(m, 0.64, 0.12, 0.42, NOGAL, 0, 0.06, 0, 0.014); caja(m, 0.54, 0.4, 0.34, CAOBA, 0, 0.32, 0, 0.016); caja(m, 0.6, 0.06, 0.4, ORO, 0, 0.55, 0, 0.008);
  caja(m, 0.44, 0.96, 0.22, NOGAL, 0, 1.06, -0.04, 0.014); for (const k of [-1, 1]) { caja(m, 0.07, 0.96, 0.09, CAOBA, k * 0.2, 1.06, 0.11, 0.008); tubo(m, 0.022, 0.028, 0.96, ORO, k * 0.27, 1.06, 0.1, 0.005); }
  caja(m, 0.62, 0.07, 0.4, ORO, 0, 1.57, 0, 0.008); caja(m, 0.54, 0.56, 0.32, CAOBA, 0, 1.88, 0, 0.018);
  for (const k of [-1, 1]) { tubo(m, 0.024, 0.024, 0.52, ORO, k * 0.25, 1.88, 0.17, 0.005); pieza(new THREE.SphereGeometry(0.04, 8, 6), toon(ORO), { x: k * 0.27, y: 2.25, z: 0.05, borde: 0.007, padre: m });
    const f = caja(m, 0.34, 0.07, 0.34, NOGAL, k * 0.15, 2.24, 0, 0.01); f.rotation.z = -k * 0.42; }
  caja(m, 0.64, 0.07, 0.4, NOGAL, 0, 2.17, 0, 0.01); pieza(new THREE.ConeGeometry(0.06, 0.18, 6), toon(ORO), { y: 2.42, z: 0.05, borde: 0.007, padre: m });
  const cara = new THREE.Mesh(new THREE.CircleGeometry(0.21, 40), new THREE.MeshBasicMaterial({ map: caratula(), color: 0xe8dcd0 })); cara.position.set(0, 1.88, 0.167); vivo.add(cara);
  const pendulo = new THREE.Group(); pendulo.position.set(0, 1.5, 0.085); vivo.add(pendulo);
  caja(pendulo, 0.016, 0.62, 0.01, ORO, 0, -0.31, 0, 0); const disco = pieza(new THREE.CylinderGeometry(0.085, 0.085, 0.022, 18), toon(0xe8c050), { y: -0.66, borde: 0.008, padre: pendulo }); disco.rotation.x = Math.PI / 2;
  for (const k of [-1, 1]) { caja(vivo, 0.005, 0.5, 0.005, ORO, k * 0.11, 1.28, 0.08, 0); tubo(vivo, 0.028, 0.028, 0.2, LATON, k * 0.11, 0.94 + k * 0.08, 0.08, 0.005); }
  pendulo.traverse((o) => (o.userData.vivo = true));
  return pendulo;
}

/* ---------- ropa pintada, colgada de su gancho ---------- */
const PRENDAS = new Map();
function prenda(tipo, color) {
  const clave = tipo + color;
  if (PRENDAS.has(clave)) return PRENDAS.get(clave);
  const t = lienzo(256, 512, (c) => {
    const forma = (d, col, g = 6) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.lineWidth = g; c.strokeStyle = T; c.lineJoin = "round"; c.stroke(p); return p; };
    const trazo = (d, g = 3, col = T, a = 1) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = g; c.lineCap = "round"; c.stroke(new Path2D(d)); c.globalAlpha = 1; };
    trazo("M128 44Q128 22 142 20Q156 22 150 36", 6, "#c9a44c"); forma("M128 44L208 86L198 96L128 66L58 96L48 86Z", "#8a5a24", 4);
    let p;
    if (tipo === "vestido") {
      p = forma("M86 80Q128 108 170 80L178 120Q158 170 154 196Q200 330 222 480Q128 512 34 480Q56 330 102 196Q98 170 78 120Z", color);
      trazo("M100 196Q128 210 156 196", 12, "#c9a44c"); trazo("M112 220L72 478", 4, T, 0.6); trazo("M128 224L128 494", 4, T, 0.6); trazo("M144 220L186 478", 4, T, 0.6);
    } else if (tipo === "saco") {
      p = forma("M86 78L128 100L170 78L214 112L236 330L202 338L186 200L188 372L68 372L70 200L54 338L20 330L42 112Z", color);
      forma("M104 86L128 232L152 86L128 104Z", "#e8dcc0", 3); trazo("M86 80L112 190L128 232L144 190L170 80", 5); for (const y of [258, 292, 326]) { c.beginPath(); c.arc(128, y, 7, 0, 7); c.fillStyle = "#e0b858"; c.fill(); }
      trazo("M82 300H112M144 300H174", 4);
    } else { // gabardina
      p = forma("M84 76L128 104L172 76L216 114L238 360L204 368L188 220L204 462Q128 482 52 462L68 220L52 368L18 360L40 114Z", color);
      forma("M84 76L64 128L104 150L96 172L128 226L128 104Z", color, 4); forma("M172 76L192 128L152 150L160 172L128 226L128 104Z", color, 4);
      trazo("M68 280Q128 296 188 280", 16, "#2a1408"); forma("M114 274H142V302H114Z", "#c9a44c", 3); trazo("M128 300L120 360M134 300L148 352", 9, "#2a1408");
      for (const y of [238, 330, 372]) for (const x of [106, 150]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = "#1c0e10"; c.fill(); }
    }
    c.save(); c.clip(p); c.fillStyle = "#00000050"; c.beginPath(); c.moveTo(150, 0); c.lineTo(256, 0); c.lineTo(256, 512); c.lineTo(176, 512); c.closePath(); c.fill();
    c.strokeStyle = "#0000004a"; c.lineWidth = 2; for (let x = -300; x < 300; x += 12) { c.beginPath(); c.moveTo(x + 300, 130); c.lineTo(x + 140, 512); c.stroke(); }
    c.strokeStyle = "#ffffff45"; c.lineWidth = 5; c.beginPath(); c.moveTo(62, 130); c.quadraticCurveTo(84, 260, 66, 420); c.stroke(); c.restore();
  });
  PRENDAS.set(clave, t); return t;
}
// una prenda colgando a la altura «y» (el gancho); gira un poco para que se vea entre las demás
export function colgarPrenda(g, x, y, z, tipo, color, ry = 0, alto = 1.15) {
  const m = lamina(alto / 2, alto, prenda(tipo, color)); m.position.set(x, y - alto / 2 + 0.04, z); m.rotation.y = ry; g.add(m); return m;
}
const ROPA = [["vestido", "#a8244a"], ["saco", "#2a3a7a"], ["gabardina", "#b8863a"], ["vestido", "#1c6a5a"], ["saco", "#5a2a6a"], ["vestido", "#d89a30"], ["gabardina", "#6a4030"], ["saco", "#8a1c2c"]];
// perchero de barra: dos pies, travesaño y la ropa colgada a lo largo
export function percheroBarra(g, fijo, x, z, largo, ry = 0, suelo = 0, semilla = 0) {
  const m = new THREE.Group(); m.position.set(x, suelo, z); m.rotation.y = ry; fijo.add(m);
  const v = new THREE.Group(); v.position.copy(m.position); v.rotation.copy(m.rotation); g.add(v);
  for (const k of [-1, 1]) { tubo(m, 0.022, 0.022, 1.66, ORO, (k * largo) / 2, 0.85, 0, 0.005); caja(m, 0.06, 0.05, 0.52, LATON, (k * largo) / 2, 0.03, 0, 0.006); pieza(new THREE.SphereGeometry(0.045, 8, 6), toon(ORO), { x: (k * largo) / 2, y: 1.72, borde: 0.007, padre: m }); }
  tubo(m, 0.018, 0.018, largo, ORO, 0, 1.68, 0, 0.005).rotation.z = Math.PI / 2;
  const n = Math.max(3, Math.floor(largo / 0.2));
  for (let i = 0; i < n; i++) { const [tipo, col] = ROPA[(i + semilla) % ROPA.length]; colgarPrenda(v, -largo / 2 + (largo / n) * (i + 0.5), 1.7, ((i % 3) - 1) * 0.012, tipo, col, 1.05, 1.16 + (i % 2) * 0.08); }
}
// perchero de árbol con la gabardina, la bufanda y el sombrero olvidados
export function percheroArbol(g, fijo, x, z, ry = 0) {
  tubo(fijo, 0.032, 0.04, 1.86, NOGAL, x, 0.93, z, 0.007); pieza(new THREE.SphereGeometry(0.06, 8, 6), toon(ORO), { x, y: 1.9, z, borde: 0.008, padre: fijo });
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; const p = caja(fijo, 0.36, 0.04, 0.05, NOGAL, x + Math.cos(a) * 0.15, 0.1, z + Math.sin(a) * 0.15, 0.007); p.rotation.set(0, -a, -0.35, "YXZ"); }
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.5; const c = caja(fijo, 0.22, 0.028, 0.028, ORO, x + Math.cos(a) * 0.11, 1.73, z + Math.sin(a) * 0.11, 0.005); c.rotation.set(0, -a, 0.45, "YXZ"); }
  const dx = Math.sin(ry), dz = Math.cos(ry);
  colgarPrenda(g, x + dx * 0.09, 1.72, z + dz * 0.09, "gabardina", "#b8863a", ry, 1.24);
  pieza(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 18), toon(0x2a1c30), { x: x - dx * 0.02, y: 1.93, z: z - dz * 0.02, borde: 0.01, padre: fijo }); tubo(fijo, 0.1, 0.12, 0.15, 0x2a1c30, x - dx * 0.02, 2.0, z - dz * 0.02, 0.01); tubo(fijo, 0.123, 0.123, 0.035, 0x8a1c3c, x - dx * 0.02, 1.96, z - dz * 0.02, 0);
}
// campana de recepción
export function campanilla(fijo, x, y, z) {
  tubo(fijo, 0.085, 0.095, 0.022, NOGAL, x, y + 0.011, z, 0.006);
  pieza(new THREE.SphereGeometry(0.075, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xe8c050), { x, y: y + 0.022, z, borde: 0.007, padre: fijo });
  tubo(fijo, 0.008, 0.008, 0.03, LATON, x, y + 0.108, z, 0.003); pieza(new THREE.SphereGeometry(0.018, 8, 6), toon(0xe8c050), { x, y: y + 0.128, z, borde: 0.004, padre: fijo });
}
// armadura de utilería: recortada y pintada, sobre su peana
let coraza = null;
export function armadura(g, fijo, x, y, z, ry = 0) {
  coraza ??= lienzo(256, 512, (c) => {
    const forma = (d, col, w = 6) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.save(); c.clip(p); c.fillStyle = "#1a1c3a70"; c.fillRect(140, 0, 116, 512); c.strokeStyle = "#10122255"; c.lineWidth = 2; for (let i = -300; i < 300; i += 11) { c.beginPath(); c.moveTo(i + 300, 0); c.lineTo(i, 512); c.stroke(); } c.restore(); c.lineWidth = w; c.strokeStyle = T; c.lineJoin = "round"; c.stroke(p); };
    forma("M128 8Q186 34 150 66L134 40Z", "#b8283c"); // penacho
    forma("M88 66Q128 26 168 66L172 128Q150 148 128 150Q106 148 84 128Z", "#aab2c8");
    forma("M94 84H162L158 100H98Z", "#14101e", 4); for (const a of [106, 120, 134, 148]) { c.fillStyle = T; c.fillRect(a, 110, 4, 24); }
    forma("M60 156Q128 134 196 156L184 210L170 318H86L72 210Z", "#98a0b8"); forma("M128 162L150 196L128 300L106 196Z", "#c8a048", 4);
    for (const k of [0, 1]) { const m = (a) => (k ? 256 - a : a);
      forma(`M${m(64)} 154Q${m(24)} 156 ${m(28)} 208L${m(70)} 206Z`, "#c0c8da"); forma(`M${m(32)} 208L${m(66)} 210L${m(60)} 322L${m(34)} 322Z`, "#8890aa"); forma(`M${m(30)} 322H${m(64)}L${m(60)} 364Q${m(44)} 378 ${m(32)} 362Z`, "#c0c8da");
      forma(`M${m(90)} 336H${m(124)}L${m(120)} 476H${m(96)}Z`, "#8890aa"); forma(`M${m(84)} 408Q${m(106)} 386 ${m(128)} 408L${m(106)} 430Z`, "#c8a048", 4); forma(`M${m(78)} 476H${m(122)}V504H${m(70)}Q${m(68)} 484 ${m(78)} 476Z`, "#aab2c8"); }
    forma("M86 318H170L178 348H78Z", "#c8a048");
    c.strokeStyle = "#ffffff80"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(94, 170); c.quadraticCurveTo(84, 230, 96, 296); c.moveTo(100, 66); c.quadraticCurveTo(94, 90, 98, 120); c.stroke();
  });
  const m = lamina(0.76, 1.52, coraza); m.position.set(x, y + 0.84, z); m.rotation.y = ry; g.add(m);
  caja(fijo, 0.42, 0.09, 0.62, NOGAL, x, y + 0.045, z, 0.012); caja(fijo, 0.34, 0.03, 0.54, ORO, x, y + 0.1, z, 0.006);
}

/* ---------- puerta de camerino pintada: medio punto, sol art decó, tableros y zócalo de latón ---------- */
const PUERTAS = new Map();
export function hojaPuerta(color, dentro = false) {
  const clave = color + "-" + dentro;
  if (PUERTAS.has(clave)) return PUERTAS.get(clave);
  const base = new THREE.Color(color), tono = (k) => "#" + base.clone().multiplyScalar(k).getHexString();
  const t = lienzo(388, 912, (c, W, H) => {
    const forma = (d, col, w = 6) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.lineWidth = w; c.strokeStyle = T; c.lineJoin = "round"; c.stroke(p); return p; };
    const linea = (d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke(new Path2D(d)); };
    c.fillStyle = tono(1); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = (i * 83) % W; linea(`M${x} 0C${x + 14} 260 ${x - 14} 600 ${x + (i % 7) * 3} ${H}`, i % 3 ? "#00000026" : "#ffffff14", 2 + (i % 3)); }
    linea(`M6 6H${W - 6}V${H - 6}H6Z`, T, 12); linea(`M24 24H${W - 24}V${H - 24}H24Z`, "#d8ac4c", 6);
    // tablero de arriba, en medio punto, con su sol
    const arco = forma("M52 390V190C52 30 336 30 336 190V390Z", tono(0.62), 9); linea("M68 374V192C68 54 320 54 320 192V374Z", "#d8ac4c", 5);
    c.save(); c.clip(arco); for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; linea(`M194 262L${194 + Math.cos(a) * 190} ${262 + Math.sin(a) * 190}`, i % 2 ? "#e8c05070" : "#fff0c040", i % 2 ? 9 : 4); } c.restore();
    if (!dentro) { let d = ""; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - Math.PI / 2, r = i % 2 ? 30 : 74; d += `${i ? "L" : "M"}${194 + Math.cos(a) * r} ${262 + Math.sin(a) * r}`; } forma(d + "Z", "#f0c850", 7); linea("M178 236L192 214", "#fff8d8", 7); }
    else { // por dentro: tarjetas de admiradores clavadas y un «mucha suerte»
      for (const [x, y, a, col] of [[112, 178, -0.14, "#f4ecdc"], [200, 158, 0.1, "#f0c0c8"], [150, 268, 0.05, "#c8e0f0"], [230, 270, -0.12, "#f8d8a0"]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.fillRect(0, 0, 66, 78); c.lineWidth = 4; c.strokeStyle = T; c.strokeRect(0, 0, 66, 78); c.fillStyle = "#b8283c"; c.beginPath(); c.arc(33, 8, 6, 0, 7); c.fill(); for (let k = 0; k < 3; k++) linea(`M10 ${30 + k * 15}h${46 - k * 8}`, "#3a2430", 3); c.restore(); }
      c.fillStyle = "#ffe6a0"; c.textAlign = "center"; c.font = '700 46px "Caveat", cursive'; c.fillText("¡mucha suerte!", 194, 130, 240); }
    // cinturón y rombos
    forma("M44 414H344V474H44Z", tono(0.5), 6); for (const x of [104, 194, 284]) forma(`M${x} 422L${x + 22} 444L${x} 466L${x - 22} 444Z`, "#d8ac4c", 4);
    for (const x of [52, 204]) { forma(`M${x} 498H${x + 132}V770H${x}Z`, tono(0.66), 8); linea(`M${x + 16} 514H${x + 116}V754H${x + 16}Z`, "#d8ac4c", 4); linea(`M${x + 66} 540L${x + 96} 634L${x + 66} 728L${x + 36} 634Z`, "#e8c05090", 5); }
    forma("M40 796H348V876H40Z", "#b8904a", 7); for (const x of [56, 332]) for (const y of [812, 860]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = T; c.fill(); }
    linea("M60 818L150 812M78 850L120 848", "#fff0c090", 5);
    forma("M316 420H356V520H316Z", "#c9a44c", 5); c.beginPath(); c.arc(336, 494, 7, 0, 7); c.fillStyle = T; c.fill();
    // sombra de tinta y tramado hacia el canto de las bisagras
    const s = c.createLinearGradient(0, 0, W, 0); s.addColorStop(0, "#0000007a"); s.addColorStop(0.35, "#00000000"); c.fillStyle = s; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#00000055"; c.lineWidth = 2; for (let y = -80; y < H; y += 13) { c.beginPath(); c.moveTo(8, y + 70); c.lineTo(62, y); c.stroke(); }
  });
  PUERTAS.set(clave, t); return t;
}

/* ---------- adornos: banderines y florero sobre su pedestal ---------- */
let tiras = null;
export function banderines(g, x, y, z, ry, largo) {
  tiras ??= lienzo(1024, 160, (c) => {
    const alto = (u) => 14 + Math.sin(u * Math.PI) * 44;
    c.strokeStyle = T; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 64; i++) c.lineTo(i * 16, alto((i % 32) / 32)); c.stroke();
    ["#b8283c", "#e8c050", "#2a7a78", "#e9dfc4", "#7a3a8a", "#d86a8a"].concat(["#b8283c", "#e8c050", "#2a7a78", "#e9dfc4", "#7a3a8a", "#d86a8a"]).forEach((col, i) => {
      const px = 8 + i * 85, py = alto(((px + 32) % 512) / 512);
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + 66, py); c.lineTo(px + 33, py + 84); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.stroke();
      c.fillStyle = "#00000035"; c.beginPath(); c.moveTo(px + 33, py); c.lineTo(px + 66, py); c.lineTo(px + 33, py + 84); c.fill();
    });
  });
  const n = Math.max(1, Math.round(largo / 2.6));
  for (let i = 0; i < n; i++) { const m = lamina(largo / n, (largo / n) * 0.156, tiras); const u = -largo / 2 + (largo / n) * (i + 0.5); m.position.set(x + Math.cos(ry) * u, y, z - Math.sin(ry) * u); m.rotation.y = ry; g.add(m); }
}
let ramo = null;
export function florero(g, fijo, x, y, z) {
  ramo ??= lienzo(256, 256, (c) => {
    c.lineCap = "round";
    for (let i = 0; i < 16; i++) { const a = -1.25 + (i / 15) * 2.5; c.strokeStyle = "#1c4a32"; c.lineWidth = 7; c.beginPath(); c.moveTo(128, 250); c.quadraticCurveTo(128 + Math.sin(a) * 40, 170, 128 + Math.sin(a) * (70 + (i % 3) * 20), 150 - Math.cos(a) * (50 + (i % 4) * 18)); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = -1.2 + (i / 11) * 2.4, fx = 128 + Math.sin(a) * (62 + (i % 3) * 24), fy = 142 - Math.cos(a) * (46 + (i % 4) * 20), col = ["#c8304c", "#e9dfc4", "#e8a030", "#d86a9a"][i % 4];
      for (let p = 0; p < 6; p++) { c.beginPath(); c.arc(fx + Math.cos(p * 1.047) * 14, fy + Math.sin(p * 1.047) * 14, 12, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = T; c.lineWidth = 4; c.stroke(); }
      c.beginPath(); c.arc(fx, fy, 10, 0, 7); c.fillStyle = "#4a2410"; c.fill(); c.stroke(); }
  });
  caja(fijo, 0.34, 0.06, 0.34, NOGAL, x, y + 0.03, z, 0.008); tubo(fijo, 0.07, 0.11, 0.72, CAOBA, x, y + 0.42, z, 0.008); caja(fijo, 0.32, 0.05, 0.32, ORO, x, y + 0.8, z, 0.008);
  tubo(fijo, 0.13, 0.07, 0.24, 0x2a6a78, x, y + 0.945, z, 0.01); tubo(fijo, 0.135, 0.135, 0.025, ORO, x, y + 1.07, z, 0.004);
  for (const a of [0, Math.PI / 2]) { const m = lamina(0.62, 0.62, ramo); m.position.set(x, y + 1.33, z); m.rotation.y = a + 0.4; g.add(m); }
}

/* ---------- puertas con cuerpo: largueros, tableros biselados, arco moldurado, estrella y herrajes de bulto ---------- */
let veta = null;
const vetaPuerta = () => {
  if (veta) return veta;
  veta = lienzo(256, 512, (c, W, H) => {
    c.fillStyle = "#e6e0dc"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) { const x = (i * 53) % W; c.strokeStyle = i % 4 ? "#3a1c1038" : "#ffffff70"; c.lineWidth = 1 + (i % 3); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 12, H * 0.3, x - 14, H * 0.65, x + (i % 9) - 4, H); c.stroke(); }
    for (const [x, y] of [[60, 120], [190, 330], [110, 430]]) for (let r = 4; r < 22; r += 5) { c.strokeStyle = "#3a1c1048"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r * 0.6, r * 1.7, 0, 0, 7); c.stroke(); }
  });
  veta.wrapS = veta.wrapT = THREE.RepeatWrapping;
  return veta;
};
const bisel = (forma, fondo = 0.018) => new THREE.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.022, bevelSegments: 1, curveSegments: 14 });
const rect = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; };
const maderas = new Map();
export function puertaRelieve(hoja, color) {
  if (!maderas.has(color)) { const base = new THREE.Color(color); maderas.set(color, [1.12, 0.62].map((k) => toon("#" + base.clone().multiplyScalar(k).getHexString(), vetaPuerta()))); }
  const [clara, honda] = maderas.get(color), oro = toon(ORO), laton = toon(LATON), sombra = toon(0x160a0e);
  const pon = (geo, mat, x, y, z, lado, borde = 0.005) => { const m = pieza(geo, mat, { x, y, z: lado * z, borde, padre: hoja }); if (lado < 0) m.rotation.y = Math.PI; return m; };
  pieza(new THREE.BoxGeometry(0.97, 2.28, 0.05), honda, { borde: 0.012, padre: hoja });
  for (const lado of [-1, 1]) {
    // el marco de la hoja sobresale; los tableros quedan hundidos y biselados
    for (const x of [-0.425, 0.425]) pon(new THREE.BoxGeometry(0.12, 2.28, 0.034), clara, x, 0, 0.04, lado);
    for (const [y, h] of [[1.085, 0.11], [-0.04, 0.17], [-1.04, 0.2]]) pon(new THREE.BoxGeometry(0.73, h, 0.032), clara, 0, y, 0.039, lado);
    pon(new THREE.BoxGeometry(0.09, 0.89, 0.03), clara, 0, -0.52, 0.038, lado);
    for (const x of [-0.205, 0.205]) { pon(bisel(rect(0.23, 0.72)), clara, x, -0.53, 0.026, lado);
      const rombo = new THREE.Shape(); rombo.moveTo(0, 0.2); rombo.lineTo(0.065, 0); rombo.lineTo(0, -0.2); rombo.lineTo(-0.065, 0); rombo.closePath(); pon(bisel(rombo, 0.008), laton, x, -0.53, 0.05, lado, 0.003); }
    // tablero de arriba en medio punto, con moldura dorada
    const arco = new THREE.Shape(); arco.moveTo(-0.27, 0); arco.lineTo(0.27, 0); arco.lineTo(0.27, 0.6); arco.absarc(0, 0.6, 0.27, 0, Math.PI, false); arco.closePath();
    pon(bisel(arco), clara, 0, 0.1, 0.026, lado);
    pon(new THREE.TorusGeometry(0.325, 0.02, 8, 28, Math.PI), oro, 0, 0.7, 0.05, lado);
    for (const x of [-0.325, 0.325]) pon(new THREE.BoxGeometry(0.04, 0.62, 0.032), oro, x, 0.39, 0.048, lado);
    pon(new THREE.BoxGeometry(0.69, 0.04, 0.036), oro, 0, 0.07, 0.05, lado);
    for (const x of [-0.39, 0.39]) for (const y of [1.085, -0.04, -1.04]) pon(new THREE.SphereGeometry(0.022, 8, 6), oro, x, y, 0.062, lado, 0.003);
    // placa de latón abajo y pomo torneado con su escudo
    pon(new THREE.BoxGeometry(0.7, 0.13, 0.014), laton, 0, -1.04, 0.062, lado);
    pon(new THREE.BoxGeometry(0.075, 0.2, 0.014), oro, 0.4, -0.08, 0.064, lado);
    pon(new THREE.CylinderGeometry(0.018, 0.022, 0.06, 10).rotateX(Math.PI / 2), laton, 0.4, -0.05, 0.095, lado);
    pon(new THREE.SphereGeometry(0.052, 14, 10), oro, 0.4, -0.05, 0.135, lado, 0.007);
    pon(new THREE.CircleGeometry(0.013, 10), sombra, 0.4, -0.15, 0.073, lado, 0);
  }
  return { oro, laton };
}
export function estrellaPuerta(hoja, lado, y = 0.64) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + Math.PI / 2, r = i % 2 ? 0.065 : 0.16; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
  const m = pieza(bisel(s, 0.022), toon(0xf0c850), { y, z: lado * 0.056, borde: 0.005, padre: hoja }); if (lado < 0) m.rotation.y = Math.PI;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r = 0.205; pieza(new THREE.BoxGeometry(0.012, i % 2 ? 0.05 : 0.08, 0.008), toon(ORO), { x: Math.cos(a) * r, y: y + Math.sin(a) * r, z: lado * 0.062, borde: 0, padre: hoja }).rotation.z = a - Math.PI / 2; }
}
