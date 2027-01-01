// El edificio del 22.10 en corte: la calle, el vestíbulo, el ascensor de jaula y el segundo piso.
// El tercero es el de siempre (pasillo, camerinos y plató): el ascensor llega directo a su pasillo.
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { halo, sombra, charco, reflector } from "./efectos.js";
import { cielo, torres } from "./ciudad.js";
import { colgarCartel } from "./posters.js";
import { empleado } from "./personal.js";
import { actor } from "./elenco.js";
import { fusionar } from "./fusionar.js";
import { PASILLO } from "./plato.js";

export const E = 80; // centro del ascensor en la planta baja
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

/* ---------- la calle ---------- */
function calle(g, fijo, vivos) {
  const F = E + 10; // el plano de la fachada
  const suelo = (w, d, color, x, z, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(color)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); };
  suelo(4.2, 50, 0x4a4458, F + 2.1, 0, 0.005); suelo(9, 50, 0x16131f, F + 8.7, 0, -0.01);
  for (let i = -12; i <= 12; i++) { caja(fijo, 4.2, 0.008, 0.03, 0x2a2638, F + 2.1, 0.012, i * 1.9, 0); caja(fijo, 0.14, 0.006, 1.1, 0xd8c890, F + 8.4, 0.002, i * 2.2, 0); }
  caja(fijo, 0.18, 0.12, 50, 0x6a6478, F + 4.25, 0.05, 0, 0);
  // fachada: ladrillo alrededor de la puerta, cornisas por piso y ventanas desiguales
  for (const k of [-1, 1]) muro(g, 6, 10, "#3a3a72", F, 5, k * 4.05, Math.PI / 2);
  muro(g, 2.1, 6.9, "#3a3a72", F, 6.55, 0, Math.PI / 2);
  for (const y of [3.55, 6.6, 9.95]) { caja(fijo, 0.3, 0.16, 14.2, 0x8a88c0, F + 0.1, y, 0, 0.012); caja(fijo, 0.36, 0.05, 14.3, ORO, F + 0.1, y + 0.11, 0, 0); }
  const LUCES = [1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1];
  let v = 0;
  for (const y of [5.05, 8.2]) for (const z of [-5.6, -3.9, -2.2, 0, 2.2, 3.9, 5.6]) {
    const prende = LUCES[v++];
    caja(fijo, 0.1, 1.46, 0.96, 0x14101e, F + 0.04, y, z, 0.014);
    plano(g, 0.8, 1.3, lienzo(64, 104, (c) => { const k = c.createLinearGradient(0, 0, 0, 104); k.addColorStop(0, prende ? "#ffe6a0" : "#20305a"); k.addColorStop(1, prende ? "#c86a30" : "#0c1230"); c.fillStyle = k; c.fillRect(0, 0, 64, 104); c.fillStyle = "#14101e"; c.fillRect(30, 0, 4, 104); c.fillRect(0, 50, 64, 4); }), F + 0.1, y, z, Math.PI / 2);
    caja(fijo, 0.2, 0.08, 1.08, 0x8a88c0, F + 0.12, y - 0.78, z, 0.008);
    if (prende) halo(g, F + 0.4, y, z, 1.6, 0xffb860, 0.22);
  }
  for (const z of [-5.5, -2.7, 2.7, 5.5]) { // ventanas de la planta baja, con reja y luz adentro
    caja(fijo, 0.12, 1.72, 1.2, 0xc8b898, F + 0.05, 1.6, z, 0.016);
    plano(g, 1, 1.5, lienzo(100, 150, (c) => { const k = c.createRadialGradient(50, 90, 10, 50, 80, 110); k.addColorStop(0, "#ffd890"); k.addColorStop(1, "#7a2a3a"); c.fillStyle = k; c.fillRect(0, 0, 100, 150); c.fillStyle = "#5a1428"; for (const x of [0, 72]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 28, 0); c.quadraticCurveTo(x + (x ? 22 : 6), 90, x + (x ? 28 : 0), 150); c.lineTo(x + (x ? 28 : 0), 0); c.fill(); } }), F + 0.12, 1.6, z, Math.PI / 2);
    for (let i = -2; i <= 2; i++) tubo(fijo, 0.012, 0.012, 1.5, HIERRO, F + 0.18, 1.6, z + i * 0.2, 0);
    caja(fijo, 0.22, 0.1, 1.34, 0xa89878, F + 0.14, 0.76, z, 0.01); charco(g, F + 0.9, z, 1.8, 1.6, 0xffb060, 0.025, 0.25);
  }
  for (const z of [-1.55, 1.55]) { caja(fijo, 0.14, 0.34, 0.18, HIERRO, F + 0.28, 2.35, z, 0.008); bola(fijo, 0.07, ORO, F + 0.4, 2.35, z, 0).material = brillo(0xffe2a0); halo(g, F + 0.42, 2.35, z, 0.9, 0xffb860, 0.6); }
  for (const z of [-3.9, 3.9]) { // escaleras de incendios
    for (const y of [4.2, 7.35]) { caja(fijo, 0.7, 0.05, 2.6, HIERRO, F + 0.45, y, z, 0.008); for (let i = 0; i <= 10; i++) tubo(fijo, 0.012, 0.012, 0.7, HIERRO, F + 0.78, y + 0.35, z - 1.25 + i * 0.25, 0); caja(fijo, 0.04, 0.04, 2.6, HIERRO, F + 0.78, y + 0.7, z, 0); }
    caja(fijo, 0.08, 3.2, 0.34, HIERRO, F + 0.5, 5.8, z, 0).rotation.x = 0.55;
  }
  // puerta principal: marco de cantera, dos hojas que abren y escalón
  for (const k of [-1, 1]) { caja(fijo, 0.4, 3, 0.28, 0xc8b898, F + 0.1, 1.5, k * 1.14, 0.02); caja(fijo, 0.5, 0.2, 0.4, 0xa89878, F + 0.15, 0.1, k * 1.14, 0.012); }
  caja(fijo, 0.44, 0.3, 2.66, 0xc8b898, F + 0.1, 3.05, 0, 0.02);
  const hojas = [-1, 1].map((k) => {
    const eje = new THREE.Group(); eje.position.set(F, 0, k); g.add(eje);
    caja(eje, 0.09, 2.86, 0.98, 0x5a2c1c, 0, 1.43, -k * 0.5, 0.014);
    caja(eje, 0.11, 1.4, 0.6, 0xffd890, 0, 1.85, -k * 0.5, 0.008).material = brillo(0xe8a858);
    for (const y of [1.5, 1.85, 2.2]) caja(eje, 0.13, 0.03, 0.62, 0x3a1c10, 0, y, -k * 0.5, 0);
    bola(eje, 0.05, ORO, 0.1, 1.1, -k * 0.86, 0.008);
    return { eje, k };
  });
  // marquesina con focos y letrero
  caja(fijo, 1.5, 0.24, 3.6, VINO, F + 0.8, 3.42, 0, 0.02); caja(fijo, 1.54, 0.05, 3.64, ORO, F + 0.8, 3.56, 0, 0);
  plano(g, 3.2, 0.72, rotulo("TEATRO 22.10", { w: 720, h: 160, px: 92, color: "#ffe6a8", fondo: "#3a0e22" }), F + 1.57, 4, 0, Math.PI / 2);
  const focos = [];
  for (let i = 0; i <= 14; i++) { const z = -1.75 + i * 0.25; bola(fijo, 0.04, ORO, F + 1.56, 3.42, z, 0).material = brillo(0xfff0c0); focos.push(halo(g, F + 1.6, 3.42, z, 0.24, 0xffc860, 0.7)); }
  plano(g, 1.5, 0.34, rotulo("ENTRADA DE ARTISTAS", { w: 620, h: 140, px: 44 }), F + 0.33, 3.05, 0, Math.PI / 2);
  charco(g, F + 1.2, 0, 2.8, 3.2, 0xffb860, 0.03, 0.45);
  // farolas con su cono de luz
  for (const z of [-4.4, 4.4]) {
    tubo(fijo, 0.05, 0.09, 3.6, HIERRO, F + 3.8, 1.8, z); caja(fijo, 0.7, 0.07, 0.07, HIERRO, F + 3.5, 3.6, z, 0.008); tubo(fijo, 0.22, 0.1, 0.22, HIERRO, F + 3.15, 3.52, z);
    bola(fijo, 0.09, ORO, F + 3.15, 3.38, z, 0).material = brillo(0xfff0c0); halo(g, F + 3.15, 3.38, z, 1.5, 0xffd890, 0.6);
    reflector(g, new THREE.Vector3(F + 3.15, 3.4, z), new THREE.Vector3(F + 3.15, 0, z), 1.3, 0xffd8a0, 0.13); charco(g, F + 3.15, z, 3, 3, 0xffd090, 0.02, 0.35);
  }
  for (let i = 0; i < 7; i++) bola(fijo, 0.3, 0x17141f, F + 0.6 + (i % 2) * 0.35, 0.22, 5.4 + i * 0.28, 0.018).scale.y = 0.8;
  // vecinos y cielo: a los lados, más edificios; detrás, la ciudad en dos distancias
  for (const [z, tono] of [[-12, "#4a2a3a"], [12, "#2a3a58"]]) {
    muro(g, 10, 8, tono, F - 0.4, 4, z, Math.PI / 2);
    for (let i = 0; i < 6; i++) { const on = (i * 5 + (z > 0)) % 3 === 0; plano(g, 0.8, 1.2, lienzo(8, 8, (c) => { c.fillStyle = on ? "#ffd27a" : "#121a3a"; c.fillRect(0, 0, 8, 8); }), F - 0.35, 2 + (i % 2) * 3, z + (Math.floor(i / 2) - 1) * 2.4, Math.PI / 2); }
  }
  plano(g, 90, 34, cielo(), E - 14, 13, 0, Math.PI / 2);
  plano(g, 70, 20, torres(9, 520, 0), E - 12, 9, 0, Math.PI / 2, { transparent: true });
  plano(g, 60, 18, torres(21, 560, 1), E - 9, 6, 0, Math.PI / 2, { transparent: true });
  // la acera de enfrente, que se ve pasar desde la limusina
  for (let i = -6; i <= 6; i++) {
    muro(g, 3.6, 3 + ((i * 7 + 42) % 4), ["#3a2440", "#243450", "#40283a"][(i + 6) % 3], F + 13.2, 1.5, i * 3.7, -Math.PI / 2);
    if (i % 2 === 0) { tubo(fijo, 0.05, 0.07, 2.8, HIERRO, F + 12.4, 1.4, i * 3.7); halo(g, F + 12.4, 2.9, i * 3.7, 1.4, 0xffd890, 0.55); }
  }
  // fotógrafos y curiosos, afuera: aquí sí es el público
  const gentio = [[1.4, -2.3, 6], [2.3, -3, 9], [1.5, 2.4, 12], [2.5, 3.1, 4]].map(([dx, z, i]) => { const m = actor(g, i, 1.25, F + dx, 0, z); m.rotation.y = Math.PI / 2; sombra(g, F + dx, z, 0.7, 0.5, 0.02); return m; });
  for (const z of [-1.5, 1.5]) for (const dx of [0.9, 2.2, 3.5]) { tubo(fijo, 0.03, 0.06, 0.8, ORO, F + dx, 0.4, z, 0.006); bola(fijo, 0.06, ORO, F + dx, 0.82, z, 0.008); }
  for (const z of [-1.5, 1.5]) caja(fijo, 2.6, 0.04, 0.04, VINO, F + 2.2, 0.72, z, 0.006);
  const alfombra = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), toon(0x8a1c34)); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(F + 2.2, 0.018, 0); g.add(alfombra);
  const chofer = empleado(g, "seguridad", 1.45, F + 3.6, 0, 1.25); chofer.rotation.y = Math.PI / 2;
  const destellos = [0, 1, 2, 3].map((i) => halo(g, F + 1.7, 1.2, i < 2 ? -2.4 : 2.5, 1.8, 0xffffff, 0));
  vivos.push((dt, t) => {
    focos.forEach((h, i) => (h.material.opacity = (i + Math.floor(t * 8)) % 3 ? 0.35 : 0.9));
    gentio.forEach((m, i) => (m.position.y = Math.max(0, Math.sin(t * 4.5 + i * 1.7)) * 0.07));
    destellos.forEach((h, i) => (h.material.opacity = (t * 1.7 + i * 0.41) % 1 < 0.07 ? 0.95 : 0));
  });
  return { abrir: (k) => hojas.forEach((h) => (h.eje.rotation.y = -h.k * k * 1.7)) };
}

/* ---------- la limusina, por fuera y por dentro ---------- */
function limusina(g) {
  const l = new THREE.Group(); l.position.set(E + 15.4, 0, 0); g.add(l);
  const N = 0x17131f, ciruela = 0x2a2038;
  // carrocería a lo largo de la calle, con el hueco de la puerta del lado de la acera
  caja(l, 1.9, 0.5, 5.6, N, 0, 0.55, 0.2, 0.03); caja(l, 1.9, 0.06, 5.6, 0xd8dce8, 0, 0.34, 0.2, 0);
  for (const [z, d] of [[-1.85, 1.9], [2.05, 2.3]]) caja(l, 1.86, 0.5, d, N, 0, 1.03, z, 0.02);
  caja(l, 0.1, 0.5, 1.7, N, 0.9, 1.03, 0, 0.012);
  caja(l, 1.84, 0.09, 4.6, N, 0, 2.06, -0.1, 0.02);
  plano(l, 1.7, 2.2, lienzo(170, 220, (c) => { c.fillStyle = "#3a1a34"; c.fillRect(0, 0, 170, 220); c.strokeStyle = "#5a2c4c"; c.lineWidth = 3; for (let i = -220; i < 220; i += 26) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 220, 220); c.moveTo(i + 220, 0); c.lineTo(i, 220); c.stroke(); } }), 0, 2.0, 0).rotation.x = Math.PI / 2;
  for (const y of [1.28, 1.99]) caja(l, 0.05, 0.035, 1.8, ORO, -0.9, y, 0, 0);
  for (const z of [-2.35, -0.9, 0.9, 2.15]) caja(l, 0.1, 0.76, 0.12, N, -0.88, 1.66, z, 0.008);
  for (const z of [-0.9, 0.9]) caja(l, 0.1, 0.76, 0.12, N, 0.88, 1.66, z, 0.008);
  for (const z of [-2.05, 2.25]) for (const x of [-0.95, 0.95]) { const r = tubo(l, 0.38, 0.38, 0.26, 0x0a080e, x, 0.38, z, 0.02); r.rotation.z = Math.PI / 2; tubo(l, 0.2, 0.2, 0.28, 0xc8ccd8, x, 0.38, z, 0).rotation.z = Math.PI / 2; }
  for (const x of [-0.6, 0.6]) { bola(l, 0.11, 0xfff4c0, x, 0.65, 3.02, 0.012).material = brillo(0xfff4c0); bola(l, 0.08, 0xff4a5a, x, 0.65, -2.62, 0.01).material = brillo(0xff4a5a); }
  halo(l, 0, 0.7, 3.3, 2, 0xfff0b0, 0.5);
  // interior: asiento de terciopelo, copas y una rosa
  caja(l, 0.5, 0.34, 1.7, 0x5a1c30, 0.6, 0.72, 0, 0.012); caja(l, 0.45, 0.06, 1.7, ciruela, -0.6, 0.86, 0, 0.008);
  for (const z of [-0.6, -0.45]) tubo(l, 0.04, 0.015, 0.12, 0xc8e0f0, -0.6, 0.96, z, 0.004);
  tubo(l, 0.008, 0.008, 0.22, 0x2c6a4a, -0.6, 1, 0.55, 0); bola(l, 0.05, 0xb8263c, -0.6, 1.13, 0.55, 0.006);
  for (let i = 0; i < 7; i++) halo(l, -0.84, 1.95, -0.8 + i * 0.27, 0.16, 0xff9ac0, 0.7);
  // la puerta: gira desde adelante
  const puerta = new THREE.Group(); puerta.position.set(-0.95, 0, 0.88); l.add(puerta);
  caja(puerta, 0.09, 0.95, 1.72, N, 0, 0.8, -0.86, 0.016); caja(puerta, 0.11, 0.05, 1.6, ORO, 0, 1.16, -0.86, 0); caja(puerta, 0.14, 0.05, 0.22, 0xd8dce8, 0, 0.98, -1.45, 0.006);
  return { grupo: l, abrir: (k) => (puerta.rotation.y = k * 1.25), pos: (z) => (l.position.z = z) };
}

/* ---------- el vestíbulo ---------- */
function vestibulo(g, fijo, vivos) {
  const x0 = E + 0.92, x1 = E + 9.98, largo = x1 - x0, cx = (x0 + x1) / 2;
  const piso = repetir(lienzo(256, 256, (c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#d8c890" : "#5a5236"; c.fillRect(i * 128, j * 128, 128, 128); } c.strokeStyle = "#1a140c"; c.lineWidth = 4; for (const v of [0, 128, 256]) { c.strokeRect(v, 0, 0, 256); c.strokeRect(0, v, 256, 0); } }), largo / 1.6, 7.6 / 1.6);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(largo, 7.6), toon(0xffffff, piso)); suelo.rotation.x = -Math.PI / 2; suelo.position.set(cx, 0.004, 0); g.add(suelo);
  for (const k of [-1, 1]) {
    const t = tapiz("#3a2614", "damasco", "#7a5a24", 10, 5); t.repeat.set(largo / 2.6, 1.4);
    const pared = new THREE.Mesh(new THREE.PlaneGeometry(largo, 3.5), toon(0xffffff, t)); pared.position.set(cx, 1.75, k * 3.8); pared.rotation.y = k > 0 ? Math.PI : 0; g.add(pared);
    caja(fijo, largo, 1.05, 0.07, NOGAL, cx, 0.52, k * 3.75, 0.008); caja(fijo, largo, 0.06, 0.1, ORO, cx, 1.08, k * 3.73, 0);
    for (let i = 0; i < 12; i++) caja(fijo, 0.5, 0.68, 0.03, 0x6a3a1c, x0 + 0.5 + i * 0.75, 0.52, k * 3.7, 0.008);
    caja(fijo, largo, 0.3, 0.16, NOGAL, cx, 3.38, k * 3.72, 0.012);
    muro(g, 2.9, 3.55, "#3a2614", x1 - 0.02, 1.77, k * 2.5, -Math.PI / 2);
  }
  plano(g, largo, 7.6, lienzo(8, 8, (c) => { c.fillStyle = "#1c120a"; c.fillRect(0, 0, 8, 8); }), cx, 3.52, 0).rotation.set(Math.PI / 2, 0, 0);
  for (let i = 0; i <= 5; i++) caja(fijo, 0.14, 0.12, 7.6, NOGAL, x0 + (i * largo) / 5, 3.46, 0, 0.006);
  for (const z of [-2.5, 0, 2.5]) caja(fijo, largo, 0.1, 0.12, NOGAL, cx, 3.45, z, 0.006);
  for (const [x, z] of [[E + 3.2, 0], [E + 7.4, 0], [E + 5.2, -2.6]]) { // lámparas de plato
    tubo(fijo, 0.012, 0.012, 0.3, ORO, x, 3.35, z, 0); tubo(fijo, 0.34, 0.18, 0.18, ORO, x, 3.14, z, 0.014);
    bola(fijo, 0.22, 0xffe6a0, x, 3.07, z, 0).material = brillo(0xffe6a0); fijo.children.at(-1).scale.y = 0.45;
    halo(g, x, 3.05, z, 2.1, 0xffc860, 0.55); charco(g, x, z, 3.2, 3.2, 0xffc060, 0.02, 0.22);
  }
  // recepción, con Doña Lila, libro, timbre y casillero
  const RX = E + 5.4, RZ = -2.35;
  caja(fijo, 2.4, 1.02, 0.62, 0x6a3a1c, RX, 0.51, RZ, 0.022); caja(fijo, 2.56, 0.09, 0.76, ORO, RX, 1.07, RZ, 0.012);
  for (let i = 0; i < 4; i++) caja(fijo, 0.42, 0.62, 0.03, NOGAL, RX - 0.84 + i * 0.56, 0.5, RZ + 0.33, 0.008);
  const lila = empleado(g, "recepcion", 1.55, RX, 0.48, RZ - 0.55);
  caja(fijo, 0.5, 0.04, 0.34, 0xf4ecdc, RX - 0.5, 1.14, RZ + 0.05, 0.008); caja(fijo, 0.02, 0.05, 0.34, 0x8a1c34, RX - 0.5, 1.15, RZ + 0.05, 0);
  bola(fijo, 0.08, ORO, RX + 0.5, 1.16, RZ + 0.15, 0.01).scale.y = 0.7; tubo(fijo, 0.012, 0.012, 0.06, ORO, RX + 0.5, 1.25, RZ + 0.15, 0);
  caja(fijo, 0.3, 0.14, 0.22, HIERRO, RX + 0.9, 1.18, RZ - 0.05, 0.012); tubo(fijo, 0.035, 0.035, 0.3, HIERRO, RX + 0.9, 1.29, RZ - 0.05, 0.008).rotation.z = Math.PI / 2;
  caja(fijo, 2, 1.1, 0.14, NOGAL, RX, 2.05, -3.68, 0.015);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { const x = RX - 0.75 + i * 0.3, y = 1.72 + f * 0.33; caja(fijo, 0.24, 0.26, 0.04, 0x1c0e08, x, y, -3.6, 0.006); if ((i * 3 + f) % 4) bola(fijo, 0.035, ORO, x, y, -3.56, 0.004); }
  plano(g, 1.5, 0.34, rotulo("RECEPCIÓN", { w: 520, h: 120, px: 68 }), RX, 2.85, -3.66);
  const llave = new THREE.Group(); llave.position.set(RX, 1.25, RZ + 0.42); g.add(llave);
  pieza(new THREE.TorusGeometry(0.06, 0.018, 8, 18), toon(0xe8c050), { x: -0.08, y: 0, z: 0, borde: 0.008, padre: llave });
  caja(llave, 0.14, 0.022, 0.022, 0xe8c050, 0.05, 0, 0, 0.006); caja(llave, 0.02, 0.05, 0.022, 0xe8c050, 0.1, -0.03, 0, 0.004);
  const brillito = halo(g, RX, 1.25, RZ + 0.45, 0.5, 0xffd860, 0);
  // sala de espera: dos sillones, mesa y lámpara
  for (const [x, z, ry] of [[E + 5.2, 2.9, 0], [E + 7.3, 1.9, -Math.PI / 2]]) {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; fijo.add(s);
    caja(s, 1.8, 0.36, 0.75, CUERO, 0, 0.32, 0, 0.022); caja(s, 1.8, 0.62, 0.2, CUERO, 0, 0.72, 0.34, 0.02);
    for (const k of [-1, 1]) caja(s, 0.22, 0.6, 0.8, 0x1c3c2c, k * 0.9, 0.42, 0, 0.016);
    for (const k of [-0.42, 0.42]) caja(s, 0.8, 0.14, 0.6, 0x2c604a, k, 0.54, -0.05, 0.01);
  }
  caja(fijo, 1.1, 0.06, 0.6, 0x6a3a1c, E + 5.3, 0.46, 1.8, 0.012); for (const [x, z] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]]) tubo(fijo, 0.025, 0.018, 0.44, NOGAL, E + 5.3 + x, 0.22, 1.8 + z, 0.006);
  for (let i = 0; i < 3; i++) caja(fijo, 0.22, 0.012, 0.3, 0xf4ecdc, E + 5.0 + i * 0.28, 0.5 + i * 0.004, 1.8, 0.004).rotation.y = i * 0.4;
  tubo(fijo, 0.02, 0.06, 1.1, ORO, E + 6.9, 0.55, 3.3); tubo(fijo, 0.16, 0.3, 0.26, 0xe8c878, E + 6.9, 1.2, 3.3).material = brillo(0xe8c878); halo(g, E + 6.9, 1.2, 3.25, 1.3, 0xffc060, 0.5);
  // armadura de guardia
  { const x = E + 3.5, z = 3.3, m = 0xb8903c;
    caja(fijo, 0.5, 0.12, 0.5, NOGAL, x, 0.06, z, 0.012); for (const k of [-0.11, 0.11]) tubo(fijo, 0.08, 0.07, 0.72, m, x + k, 0.48, z);
    tubo(fijo, 0.24, 0.17, 0.56, m, x, 1.12, z); for (const k of [-0.3, 0.3]) { bola(fijo, 0.11, m, x + k, 1.34, z); tubo(fijo, 0.05, 0.045, 0.52, m, x + k, 1.06, z); }
    bola(fijo, 0.16, m, x, 1.62, z); caja(fijo, 0.22, 0.03, 0.02, 0x100c08, x, 1.63, z - 0.16, 0); tubo(fijo, 0.01, 0.07, 0.28, VINO, x, 1.9, z);
    tubo(fijo, 0.015, 0.015, 1.9, NOGAL, x - 0.4, 0.98, z - 0.1, 0.006); tubo(fijo, 0.001, 0.07, 0.24, 0xd8dce8, x - 0.4, 2.02, z - 0.1, 0.008); }
  maceta(fijo, E + 9.4, 0, -3.2); maceta(fijo, E + 9.4, 0, 3.2); maceta(fijo, E + 1.4, 0, 3.3);
  // dos carteles de la colección
  colgarCartel(g, 3, 0.8, E + 8.2, 2.05, -3.72, 0);
  colgarCartel(g, 4, 0.8, E + 8.2, 2.05, 3.72, Math.PI);
  // la escalera que sube al segundo piso
  for (let i = 0; i < 13; i++) { const x = E + 3.9 - i * 0.22, y = (i + 1) * 0.255; caja(fijo, 0.26, 0.09, 1.25, 0x8a5a30, x, y, -3.1, 0.01); caja(fijo, 0.04, 0.25, 1.25, NOGAL, x + 0.11, y - 0.14, -3.1, 0); caja(fijo, 0.27, 0.012, 0.7, VINO, x, y + 0.052, -3.1, 0); if (i % 2 === 0) tubo(fijo, 0.018, 0.018, 0.85, ORO, x, y + 0.45, -2.48, 0.004); }
  caja(fijo, 4.3, 0.06, 0.07, NOGAL, E + 2.6, 2.6, -2.48, 0.008).rotation.z = -Math.atan2(3.06, 2.64);
  plano(g, 1.5, 0.3, rotulo("ESCALERA · PISOS 2 Y 3", { w: 640, h: 128, px: 44, color: "#f4ecdc" }), E + 2.9, 2.95, -2.44);
  plano(g, 1.6, 0.36, rotulo("PISO 1 · VESTÍBULO", { w: 640, h: 140, px: 54, color: "#f4ecdc", fondo: "#101826" }), E + 0.98, 3.05, 2.3, Math.PI / 2);
  const tapete = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.3), toon(0x7a1c30)); tapete.rotation.x = -Math.PI / 2; tapete.position.set(E + 5.1, 0.016, 0); g.add(tapete);
  for (const k of [-0.68, 0.68]) caja(fijo, 7.6, 0.006, 0.05, ORO, E + 5.1, 0.02, k, 0);
  // Pelusa espera junto al ascensor
  const pelusa = empleado(g, "botones", 1.35, E + 2.2, 0, 1.5);
  vivos.push((dt, t) => { lila.position.y = 0.48 + Math.sin(t * 2.2) * 0.012; llave.position.y = 1.27 + Math.sin(t * 3) * 0.03; llave.rotation.y = t * 1.4; pelusa.rotation.z = Math.sin(t * 2.6) * 0.03; });
  return { pelusa, llave, brillito };
}

/* ---------- segundo piso, visto al pasar ---------- */
function segundo(g, fijo, vivos) {
  const Y = 3.62;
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
  frente(g, E + 0.92, 0, 10, 7.6);
  muro(g, 1.8, 0.92, "#4a2c24", E + 0.92, 3.16, 0, Math.PI / 2);
  muro(g, 1.8, 4.1, "#4a2c24", E + 0.92, 7.95, 0, Math.PI / 2);
  // por dentro del hueco, los mismos ladrillos miran hacia la caja
  muro(g, 1.8, 0.92, "#3a2430", E + 0.915, 3.16, 0, -Math.PI / 2); muro(g, 1.8, 4.1, "#3a2430", E + 0.915, 7.95, 0, -Math.PI / 2);
  for (const k of [-1, 1]) for (const y of [0, 3.62]) caja(fijo, 0.16, 2.7, 0.16, ORO, E + 0.96, y + 1.35, k * 0.94, 0.012);
  for (const y of [2.74, 5.98]) caja(fijo, 0.18, 0.18, 2.06, ORO, E + 0.96, y, 0, 0.012);
  for (const k of [-1, 1]) muro(g, 1.9, 10, "#2a1a24", E, 5, k * 0.96, k > 0 ? Math.PI : 0);
  muro(g, 1.9, 10, "#2a1a24", E - 0.96, 5, 0, Math.PI / 2);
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
  const luces = [[E + 5.4, 2.7, -0.6, 0xffc070, 9], [E + 3, 2.6, 1.8, 0xffb060, 6], [E + 12.6, 3, 0, 0xffd0a0, 10], [E + 14, 4.5, -5, 0x6a7cff, 8], [E + 4, 5.8, 0, 0xffc080, 6]]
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
