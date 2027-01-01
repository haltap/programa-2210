// El pasillo de los camerinos: arcos, candiles, puertas que se entreabren y cosas de teatro viejo.
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { halo, sombra, charco, polvo } from "./efectos.js";
import { colgarCartel } from "./posters.js";
import { empleado } from "./personal.js";
import { fusionar } from "./fusionar.js";

const ORO = 0xc9a44c, VINO = 0x6c1e36, CAOBA = 0x3a1a22, MADERA = 0x6a3420;

// de un extremo al otro: su camerino, cuatro de artistas, el equipo que chismea y el plató
export const puertasDe = (X) => [
  { id: "camerino", x: X - 7.2, z: 1.2, radio: 1.1, texto: "Entrar a su camerino" },
  { id: "miaurcury", x: X - 5.2, z: -1.2, radio: 1.1, texto: "Entrar: F. Miaurcury" },
  { id: "gatlish", x: X - 2, z: 1.2, radio: 1.1, texto: "Entrar: Billie Gatlish" },
  { id: "equipo", x: X + 0.4, z: -0.9, radio: 0.9, texto: "Oír al equipo" },
  { id: "badgatito", x: X + 2.6, z: -1.2, radio: 1.1, texto: "Entrar: Bad Gatito" },
  { id: "taller", x: X + 5.6, z: 1.2, radio: 1.1, texto: "Entrar: Taller Frida y Van Gato" },
  { id: "plato", x: X + 8.7, z: 0, radio: 1.4, texto: "Salir al plató" },
];

const letrero = (texto, w, h, color, fondo, px) => lienzo(w, h, (c) => {
  c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9a44c"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
  c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = color; c.shadowBlur = 22; c.fillStyle = color; c.fillText(texto, w / 2, h / 2 + 4, w - 30);
});
const dibujo = (w, h, f) => new THREE.MeshBasicMaterial({ map: lienzo(w, h, (c) => { c.lineCap = c.lineJoin = "round"; f(c); }), transparent: true, depthWrite: false });

export function crearPasillo(grupo, X, animables) {
  const fijo = new THREE.Group(); grupo.add(fijo);
  const pega = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; grupo.add(m); return m; };
  const L = 19;

  /* piso de duela con alfombra larga y huellas */
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.3), toon(0xffffff, tablas("#4a2a34", [14, 3]))); suelo.rotation.x = -Math.PI / 2; suelo.position.set(X, 0.004, 0); grupo.add(suelo);
  const alfombra = lienzo(1024, 128, (c) => {
    c.fillStyle = "#5a1830"; c.fillRect(0, 0, 1024, 128); c.strokeStyle = "#c9a44c"; c.lineWidth = 5; c.strokeRect(4, 10, 1016, 108); c.lineWidth = 2; c.strokeRect(12, 20, 1000, 88);
    for (let x = 60; x < 1024; x += 112) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x + 30, 64); c.lineTo(x, 94); c.lineTo(x - 30, 64); c.closePath(); c.stroke(); c.fillStyle = "#c9a44c55"; c.fill(); }
  });
  pega(L - 0.6, 1.15, new THREE.MeshBasicMaterial({ map: alfombra, color: 0xcfc0c8 }), X, 0.012, 0).rotation.x = -Math.PI / 2;

  /* muros: tapiz, zoclo de madera con tableros y cornisa */
  for (const k of [-1, 1]) {
    const t = tapiz("#2c2048", "damasco", "#4e3a74", 10, 5); t.repeat.set(7, 1.5);
    pega(L, 3.5, toon(0xffffff, t), X, 1.75, k * 1.66, k > 0 ? Math.PI : 0);
    caja(fijo, L, 0.95, 0.05, CAOBA, X, 0.47, k * 1.63, 0.006);
    for (let i = 0; i < 24; i++) caja(fijo, 0.6, 0.62, 0.02, 0x4e2430, X - 9.1 + i * 0.79, 0.47, k * 1.6, 0.008);
    caja(fijo, L, 0.07, 0.09, ORO, X, 0.97, k * 1.6, 0.008);
    caja(fijo, L, 0.16, 0.12, CAOBA, X, 3.14, k * 1.6, 0.01); caja(fijo, L, 0.03, 0.14, ORO, X, 3.05, k * 1.59, 0);
  }

  /* arcos que marcan la profundidad */
  for (const dx of [-8.5, -3.6, 0.9, 4.1, 7.3]) {
    for (const k of [-1, 1]) {
      caja(fijo, 0.22, 3.1, 0.2, 0x4a2a3e, X + dx, 1.55, k * 1.56, 0.02);
      caja(fijo, 0.3, 0.14, 0.26, ORO, X + dx, 0.07, k * 1.55, 0.012); caja(fijo, 0.3, 0.1, 0.26, ORO, X + dx, 2.5, k * 1.55, 0.012);
      bola(fijo, 0.07, ORO, X + dx, 1.85, k * 1.42, 0.01).material = brillo(0xffd890);
      halo(grupo, X + dx, 1.85, k * 1.36, 0.75, 0xffb860, 0.5); charco(grupo, X + dx, k * 0.7, 1.7, 1.3, 0xffb870, 0.03, 0.2);
    }
    const arco = pieza(new THREE.TorusGeometry(1.56, 0.1, 8, 30, Math.PI), toon(0x4a2a3e), { x: X + dx, y: 2.52, z: 0, borde: 0.018, padre: fijo });
    arco.rotation.y = Math.PI / 2; arco.scale.y = 0.55;
    bola(fijo, 0.1, ORO, X + dx, 3.36, 0, 0.012);
  }

  /* puertas de camerino: marco, montante encendido, estrella y nombre */
  const hojas = [];
  const puerta = (x, k, nombre, color) => {
    const z = k * 1.62;
    caja(fijo, 1.24, 2.5, 0.06, ORO, x, 1.25, z, 0.012);
    caja(fijo, 1.06, 2.34, 0.05, 0x0d0812, x, 1.18, z - k * 0.02, 0);
    pega(1.0, 2.3, new THREE.MeshBasicMaterial({ color: 0x4a2810 }), x, 1.16, z - k * 0.055, k > 0 ? Math.PI : 0); // la luz de adentro
    const eje = new THREE.Group(); eje.position.set(x - 0.5, 1.16, z - k * 0.09); grupo.add(eje);
    const hoja = new THREE.Group(); hoja.position.x = 0.5; eje.add(hoja);
    caja(hoja, 0.99, 2.28, 0.05, color, 0, 0, 0, 0.012);
    for (const y of [0.55, -0.15, -0.8]) caja(hoja, 0.7, y > 0 ? 0.62 : 0.5, 0.02, 0x2a1018, 0, y, -k * 0.035, 0.008);
    bola(hoja, 0.045, ORO, 0.36, -0.12, -k * 0.07, 0.008);
    const estrella = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.055 : 0.13; estrella[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    const e = new THREE.Mesh(new THREE.ShapeGeometry(estrella), brillo(0xe8c050)); e.position.set(0, 0.62, -k * 0.065); e.rotation.y = k > 0 ? Math.PI : 0; hoja.add(e);
    pega(1.12, 0.3, new THREE.MeshBasicMaterial({ map: letrero(nombre, 520, 140, "#ffd890", "#1a1020", 56) }), x, 2.72, z - k * 0.07, k > 0 ? Math.PI : 0);
    halo(grupo, x, 2.72, z - k * 0.2, 1.3, 0xff9ac0, 0.2); charco(grupo, x, k * 0.9, 1.2, 1.1, 0xffb060, 0.03, 0.3);
    hojas.push({ eje, x, k, abierta: 0 });
  };
  const lista = puertasDe(X);
  const NOMBRES = { camerino: "★ EMILIA ★", miaurcury: "F. MIAURCURY", gatlish: "BILLIE GATLISH", badgatito: "BAD GATITO", taller: "FRIDA & VAN" };
  lista.filter((p) => NOMBRES[p.id]).forEach((p, i) => puerta(p.x, Math.sign(p.z), NOMBRES[p.id], [0x9a2c58, 0x6a2438, 0x2e5a56, 0x4a3a7a, 0x7a4a24][i]));

  // los dos extremos: su camerino a un lado y el plató al otro
  for (const [x, k, texto, color] of [[X + 9.4, -1, "AL PLATÓ", "#ffd890"]]) {
    const ry = k > 0 ? Math.PI / 2 : -Math.PI / 2;
    pega(3.4, 3.6, toon(0xffffff, tapiz("#3a1c3e", "rayas", "#5a2c5c", 10, 5)), x, 1.8, 0, ry);
    caja(fijo, 0.08, 2.5, 1.5, ORO, x + k * 0.05, 1.25, 0, 0.012);
    for (const d of [-0.36, 0.36]) { caja(fijo, 0.07, 2.34, 0.68, 0x6a2438, x + k * 0.1, 1.19, d, 0.012); caja(fijo, 0.02, 1.5, 0.46, 0x4a1628, x + k * 0.15, 1.3, d, 0.008); bola(fijo, 0.045, ORO, x + k * 0.17, 1.1, d * 0.22, 0.008); }
    pega(1.4, 0.38, new THREE.MeshBasicMaterial({ map: letrero(texto, 600, 164, color, "#1a0c18", 66) }), x + k * 0.12, 2.78, 0, ry);
    halo(grupo, x + k * 0.3, 2.78, 0, 2, k > 0 ? 0xff5a96 : 0xffc860, 0.35); charco(grupo, x + k * 0.9, 0, 1.8, 2, 0xffb860, 0.03, 0.35);
  }
  // señalización de la casa
  const aviso = (texto, x, k, y, w = 0.9, color = "#ffd890", fondo = "#2a0e16") => pega(w, w * 0.27, new THREE.MeshBasicMaterial({ map: letrero(texto, 520, 140, color, fondo, 58) }), X + x, y, k * 1.55, k > 0 ? Math.PI : 0);
  aviso("SOLO PERSONAL", -8.5, -1, 2.1); aviso("PISO 3 · CAMERINOS", -8.5, 1, 2.45, 1.25, "#f4ecdc", "#101826"); aviso("SILENCIO · AL AIRE", 7.6, 1, 2.45, 1.15, "#ff6a7a");
  aviso("UTILERÍA →", 2.4, -1, 2.62, 0.8, "#c8e0ff", "#101826");

  // foco rojo de «al aire»
  const alAire = bola(grupo, 0.09, 0xff3a4a, X + 9.15, 3.08, 0, 0.012); alAire.material = brillo(0xff3a4a);
  const haloAire = halo(grupo, X + 9.05, 3.08, 0, 1.1, 0xff3a4a, 0.6);

  /* solo dos carteles de la colección; entre puertas, espejos de paso */
  colgarCartel(grupo, 9, 0.62, X - 2.9, 1.9, -1.58, 0);
  colgarCartel(grupo, 10, 0.62, X + 2.9, 1.9, 1.58, Math.PI);
  for (const [dx, k] of [[-0.6, 1], [4.6, -1]]) {
    caja(fijo, 0.62, 1.1, 0.04, ORO, X + dx, 1.85, k * 1.6, 0.01);
    pega(0.52, 1.0, new THREE.MeshBasicMaterial({ color: 0x3a3a6a }), X + dx, 1.85, k * 1.575, k > 0 ? Math.PI : 0);
    halo(grupo, X + dx, 2.5, k * 1.45, 0.7, 0xffd890, 0.4);
  }

  /* trastos de teatro */
  // reloj de pie detenido a las 22:10
  { const x = X - 0.6, z = -1.42;
    caja(fijo, 0.52, 2.1, 0.3, MADERA, x, 1.05, z, 0.022); caja(fijo, 0.64, 0.12, 0.36, ORO, x, 2.16, z, 0.012);
    pega(0.42, 0.42, dibujo(128, 128, (c) => { c.fillStyle = "#f2e8d0"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = "#17101c"; c.lineWidth = 6; c.stroke(); c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.beginPath(); c.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.lineTo(64 + Math.cos(a) * 55, 64 + Math.sin(a) * 55); c.stroke(); } c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(40, 48); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(103, 40); c.stroke(); }), x, 1.75, z + 0.165);
    caja(fijo, 0.24, 0.9, 0.02, 0x17101c, x, 0.9, z + 0.16, 0.006);
  }
  const pendulo = new THREE.Group(); pendulo.position.set(X - 0.6, 1.3, -1.24); grupo.add(pendulo);
  tubo(pendulo, 0.008, 0.008, 0.6, ORO, 0, -0.3, 0, 0); bola(pendulo, 0.07, ORO, 0, -0.62, 0, 0.008).scale.z = 0.4;
  // perchero de vestuario
  { const x = X + 4.3, z = 1.32;
    for (const d of [-0.55, 0.55]) tubo(fijo, 0.02, 0.02, 1.5, 0x8a8494, x + d, 0.75, z, 0.006);
    tubo(fijo, 0.018, 0.018, 1.2, 0x8a8494, x, 1.5, z, 0.006).rotation.z = Math.PI / 2;
    [0xc8486a, 0xd8a840, 0x2e5a56, 0x74629f, 0xe9dfc4, 0x8a1c34].forEach((col, i) => { tubo(fijo, 0.05, 0.17 + (i % 2) * 0.05, 0.8 + (i % 3) * 0.12, col, x - 0.45 + i * 0.18, 1.06 - (i % 3) * 0.05, z, 0.012).scale.x = 0.5; bola(fijo, 0.028, ORO, x - 0.45 + i * 0.18, 1.49, z, 0.005); });
  }
  // baúles de gira apilados
  for (const [dx, y, w, h, z, col] of [[-6.6, 0.21, 0.7, 0.42, 1.3, 0x2e3a5a], [-6.55, 0.57, 0.52, 0.3, 1.3, 0x6a3420], [7.9, 0.24, 0.78, 0.48, -1.28, 0x3a2438], [7.95, 0.62, 0.5, 0.28, -1.28, 0x2e5a56], [1.5, 0.18, 0.56, 0.36, -1.34, 0x5a2a3a]]) {
    caja(fijo, w, h, 0.4, col, X + dx, y, z, 0.018);
    for (const d of [-1, 1]) caja(fijo, 0.05, h + 0.02, 0.42, ORO, X + dx + d * (w / 2 - 0.08), y, z, 0.006);
  }
  // teléfono de pared, banca, plantas y escalera
  caja(fijo, 0.3, 0.46, 0.14, 0x17131e, X + 1.9, 1.45, 1.52, 0.014); tubo(fijo, 0.05, 0.05, 0.34, 0x17131e, X + 1.9, 1.74, 1.46, 0.012).rotation.z = Math.PI / 2; bola(fijo, 0.08, ORO, X + 1.9, 1.48, 1.43, 0.008).scale.z = 0.3;
  caja(fijo, 1.1, 0.09, 0.34, MADERA, X - 3.6, 0.44, 1.38, 0.014); for (const d of [-0.45, 0.45]) caja(fijo, 0.08, 0.4, 0.28, CAOBA, X - 3.6 + d, 0.2, 1.38, 0.008); caja(fijo, 0.4, 0.12, 0.28, VINO, X - 3.75, 0.55, 1.38, 0.012);
  for (const [dx, z] of [[-8.4, 1.25], [-8.4, -1.25], [8.4, 1.25], [4.1, -1.35]]) { tubo(fijo, 0.16, 0.11, 0.34, 0x8a4430, X + dx, 0.17, z); for (let i = 0; i < 8; i++) bola(fijo, 0.14, i % 2 ? 0x2c543e : 0x24463a, X + dx + Math.sin(i * 2.3) * 0.13, 0.45 + (i % 4) * 0.14, z + Math.cos(i * 1.7) * 0.08, 0.014).scale.set(0.5, 1.5, 0.45); }
  for (const d of [-0.22, 0.22]) tubo(fijo, 0.025, 0.025, 2.3, MADERA, X + 6.9 + d, 1.12, 1.42, 0.008).rotation.x = 0.16;
  for (let i = 0; i < 6; i++) caja(fijo, 0.44, 0.035, 0.07, MADERA, X + 6.9, 0.28 + i * 0.34, 1.24 + i * 0.055, 0.006);
  // reflectores de pie
  for (const [dx, z] of [[-1.1, 1.3], [7, -1.3]]) { for (const a of [0, 2.1, 4.2]) tubo(fijo, 0.012, 0.012, 0.9, 0x17131e, X + dx + Math.cos(a) * 0.14, 0.4, z + Math.sin(a) * 0.14, 0.004).rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); tubo(fijo, 0.015, 0.015, 0.9, 0x8a8494, X + dx, 1.2, z, 0.004); tubo(fijo, 0.16, 0.1, 0.22, 0x17131e, X + dx, 1.74, z, 0.014).rotation.x = z > 0 ? -1.2 : 1.2; halo(grupo, X + dx, 1.72, z - Math.sign(z) * 0.16, 0.8, 0xfff0c0, 0.45); }

  /* un toque tétrico: telarañas, papeles tirados, una mirada en lo oscuro */
  const tela = dibujo(128, 128, (c) => { c.strokeStyle = "#d8d0e4aa"; c.lineWidth = 1.5; for (let i = 0; i <= 5; i++) { const a = (i / 5) * 1.571; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 124, Math.sin(a) * 124); c.stroke(); } for (let r = 22; r < 120; r += 19) { c.beginPath(); for (let i = 0; i <= 5; i++) { const a = (i / 5) * 1.571; c[i ? "quadraticCurveTo" : "moveTo"](...(i ? [Math.cos(a - 0.16) * r * 0.84, Math.sin(a - 0.16) * r * 0.84] : []), Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } });
  for (const [dx, k] of [[-6.86, -1], [-3.46, 1], [1.04, -1], [4.24, 1], [7.44, -1]]) pega(0.75, 0.75, tela, X + dx + 0.35, 2.68, k * 1.55, k < 0 ? 0 : Math.PI);
  const papel = dibujo(64, 64, (c) => { c.fillStyle = "#e8dcc0"; c.fillRect(10, 6, 44, 52); c.strokeStyle = "#6a5a66"; c.lineWidth = 3; for (let y = 16; y < 52; y += 9) { c.beginPath(); c.moveTo(16, y); c.lineTo(48, y); c.stroke(); } });
  for (let i = 0; i < 12; i++) { const m = pega(0.16, 0.16, papel, X - 7.5 + i * 1.33, 0.02 + i * 0.0004, ((i * 37) % 17) / 10 - 0.8); m.rotation.set(-Math.PI / 2, 0, i * 1.9); }
  const ojos = pega(0.34, 0.12, dibujo(96, 32, (c) => { for (const x of [22, 74]) { c.fillStyle = "#ffd040"; c.beginPath(); c.ellipse(x, 16, 16, 11, 0, 0, 7); c.fill(); c.fillStyle = "#17101c"; c.fillRect(x - 2, 7, 4, 18); } }), X + 7.9, 0.93, -1.08);

  /* el equipo: unos chismean, otros cargan cosas */
  const turno = [["botones", -6.15, 1.12, 1.0], ["produccion", 0.15, -1.15, 1.0], ["seguridad", 7.9, 0.95, 1.08], ["vestuario", -2.9, -1.2, 1.0], ["tecnica", 5, -1.22, 1.02], ["limpieza", 1.2, 1.15, 0.98]]
    .map(([rol, dx, z, alto]) => { const m = empleado(grupo, rol, alto, X + dx, 0, z); m.userData.sombra = sombra(grupo, X + dx, z, 0.62, 0.4, 0.03); return m; });
  const globo = pega(0.5, 0.34, dibujo(160, 110, (c) => { c.fillStyle = "#f2e8d0"; c.strokeStyle = "#17101c"; c.lineWidth = 5; c.beginPath(); c.ellipse(80, 48, 72, 40, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(60, 84); c.lineTo(44, 106); c.lineTo(88, 87); c.fill(); c.stroke(); c.fillStyle = "#17101c"; for (const x of [52, 80, 108]) { c.beginPath(); c.arc(x, 48, 6, 0, 7); c.fill(); } }), X + 0.45, 1.32, -1.1);

  /* candiles que se mecen y vigas */
  const candiles = [-5.3, -0.9, 2.5, 5.7].map((dx, i) => {
    const g = new THREE.Group(); g.position.set(X + dx, 3.5, 0); grupo.add(g);
    tubo(g, 0.008, 0.008, 0.5, 0x17131e, 0, -0.25, 0, 0); tubo(g, 0.05, 0.22, 0.18, VINO, 0, -0.58, 0, 0.014); bola(g, 0.07, ORO, 0, -0.69, 0, 0.006).material = brillo(0xffe8b0);
    const h = halo(g, 0, -0.72, 0, 1.1, 0xffc878, 0.42);
    return { g, h, fase: i * 1.7 };
  });
  for (let i = 0; i < 11; i++) caja(fijo, 0.12, 0.12, 3.3, 0x1c1228, X - 9 + i * 1.8, 3.56, 0, 0);

  fusionar(fijo);
  const motas = polvo(grupo, 130, { x: X, z: 0, w: 17, h: 3.2, d: 2.9 });
  animables.push((dt, t) => {
    motas(t);
    pendulo.rotation.z = Math.sin(t * 2.6) * 0.25;
    for (const c of candiles) { c.g.rotation.x = Math.sin(t * 1.1 + c.fase) * 0.07; c.g.rotation.z = Math.sin(t * 0.8 + c.fase) * 0.05; }
    const titila = Math.sin(t * 23) > 0.93 || (Math.sin(t * 3.1) > 0.985); // uno de los candiles falla
    candiles[2].h.visible = !titila;
    const late = 0.6 + Math.sin(t * 4) * 0.4; haloAire.scale.setScalar(0.8 + late * 0.5); alAire.scale.setScalar(0.9 + late * 0.2);
    turno.forEach((m, i) => { m.position.y = Math.abs(Math.sin(t * 2.1 + i * 1.9)) * 0.018; m.rotation.z = Math.sin(t * 1.4 + i) * 0.02; });
    ojos.visible = (t % 6) > 0.18 && (t % 11) < 7.5; globo.position.y = 1.32 + Math.sin(t * 2.2) * 0.02; globo.visible = (t % 7) < 5;
  });

  // las puertas se entreabren cuando ella se acerca
  return { puertas: lista, acercar(x, dt) { for (const h of hojas) { h.abierta += ((Math.abs(x - h.x) < 1.1 ? 1 : 0.06) - h.abierta) * Math.min(1, dt * 4); h.eje.rotation.y = -h.k * h.abierta * 1.1; } } };
}
