// El pasillo de los camerinos: arcos, candiles, puertas que se entreabren y cosas de teatro viejo.
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { halo, sombra, charco, polvo } from "./efectos.js";
import { colgarCartel } from "./posters.js";
import { espejar } from "./espejo.js";
import { pegarNotas } from "./notas.js";
import { empleado } from "./personal.js";
import { platica } from "./senas.js";
import { fusionar } from "./fusionar.js";

const ORO = 0xc9a44c, VINO = 0x6c1e36, CAOBA = 0x3a1a22, MADERA = 0x6a3420, HIERRO = 0x2a2630;

// de un extremo al otro: su camerino, cuatro de artistas, el equipo que chismea y el plató
export const puertasDe = (X) => [
  { id: "camerino", x: X - 7.2, z: 1.2, radio: 1.1, texto: "Camerino de Emilia · pasar" },
  { id: "miaurcury", x: X - 5.2, z: -1.2, radio: 1.1, texto: "Camerino Miaurcury: se ruega aplaudir" },
  { id: "gatlish", x: X - 2, z: 1.2, radio: 1.1, texto: "Camerino Gatlish: pase de puntitas" },
  { id: "equipo", x: X + 0.4, z: -0.9, radio: 0.9, texto: "Parar la oreja junto al equipo" },
  { id: "badgatito", x: X + 2.6, z: -1.2, radio: 1.1, texto: "Camerino Bad Gatito: entre bailando" },
  { id: "taller", x: X + 5.6, z: 1.2, radio: 1.1, texto: "Taller Gatlo y Van Gato: cuidado, pintura" },
  { id: "plato", x: X + 8.7, z: 0, radio: 1.4, texto: "Entrada restringida: pasar al plató" },
];

const letrero = (texto, w, h, color, fondo, px) => lienzo(w, h, (c) => {
  c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9a44c"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
  c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = color; c.shadowBlur = 22; c.fillStyle = color; c.fillText(texto, w / 2, h / 2 + 4, w - 30);
});
const dibujo = (w, h, f) => new THREE.MeshBasicMaterial({ map: lienzo(w, h, (c) => { c.lineCap = c.lineJoin = "round"; f(c); }), transparent: true, depthWrite: false });

const pintado = (f) => () => lienzo(256, 256, f);
const TRAMOS = [
  [-9.5, -6.05, pintado((c) => { c.fillStyle = "#1c0e10"; c.fillRect(0, 0, 256, 256); for (let f = 0; f < 10; f++) for (let i = -1; i < 5; i++) { c.fillStyle = ["#7a3a2c", "#6a2e26", "#84463a"][(f * 3 + i + 9) % 3]; c.fillRect(i * 56 + (f % 2) * 28 + 2, f * 25.6 + 2, 52, 21); } })],
  [-6.05, -0.1, () => tapiz("#3c2316", "damasco", "#7d4a31", 10, 5)],
  [-0.1, 4.75, pintado((c) => { c.fillStyle = "#1e3c36"; c.fillRect(0, 0, 256, 256); for (const x of [10, 138]) { c.strokeStyle = "#0c1e1a"; c.lineWidth = 12; c.strokeRect(x, 16, 108, 224); c.strokeStyle = "#c9a44c"; c.lineWidth = 3; c.strokeRect(x + 12, 28, 84, 200); } })],
  [4.75, 9.5, pintado((c) => { c.fillStyle = "#2d1f13"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.save(); c.translate(i * 64 + 32, j * 64 + 32); if ((i + j) % 2) c.rotate(Math.PI / 2); for (let k = -24; k <= 24; k += 12) { c.fillStyle = "#4f3823"; c.fillRect(-28, k - 4, 56, 7); c.fillStyle = "#1d1209"; c.fillRect(-28, k + 3, 56, 3); } c.restore(); } })],
];

export function crearPasillo(grupo, X, animables) {
  const fijo = new THREE.Group(); grupo.add(fijo);
  const pega = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; grupo.add(m); return m; };
  const L = 19;
  const LATON_M = 0x9a7430;

  // los huecos de las puertas: el muro se corta ahí para que el cuarto se vea desde fuera
  const vanos = (k) => puertasDe(0).filter((p) => p.id !== "equipo" && p.id !== "plato" && Math.sign(p.z) === k).map((p) => p.x);
  const partes = (a, b, k) => {
    const lista = []; let desde = a;
    for (const v of vanos(k).sort((m, n) => m - n)) {
      const i = Math.max(a, v - 0.5), j = Math.min(b, v + 0.5);
      if (j <= i) continue;
      if (i > desde) lista.push([desde, i, 0]);
      lista.push([i, j, 2.32]); desde = j;
    }
    if (desde < b) lista.push([desde, b, 0]);
    return lista;
  };

  /* piso de duela con alfombra larga y huellas */
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.3), toon(0xffffff, tablas("#4d2f27", [14, 3]))); suelo.rotation.x = -Math.PI / 2; suelo.position.set(X, 0.004, 0); grupo.add(suelo);
  const alfombra = lienzo(1024, 128, (c) => {
    c.fillStyle = "#5b2417"; c.fillRect(0, 0, 1024, 128); c.strokeStyle = "#c9a44c"; c.lineWidth = 5; c.strokeRect(4, 10, 1016, 108); c.lineWidth = 2; c.strokeRect(12, 20, 1000, 88);
    for (let x = 60; x < 1024; x += 112) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x + 30, 64); c.lineTo(x, 94); c.lineTo(x - 30, 64); c.closePath(); c.stroke(); c.fillStyle = "#c9a44c55"; c.fill(); }
  });
  pega(L - 0.6, 1.15, new THREE.MeshBasicMaterial({ map: alfombra, color: 0xcfc0c8 }), X, 0.012, 0).rotation.x = -Math.PI / 2;

  /* muros: tapiz, zoclo de madera con tableros y cornisa */
  for (const k of [-1, 1]) {
    // cuatro tramos, cada uno con su piel: ladrillo, damasco, boiserie y cabina insonorizada
    for (const [a, b, mapa] of TRAMOS) {
      for (const [c, d, y0] of partes(a, b, k)) {
        const t = mapa(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((d - c) / 2.4, (1.5 * (3.5 - y0)) / 3.5);
        pega(d - c, 3.5 - y0, toon(0xffffff, t), X + (c + d) / 2, (3.5 + y0) / 2, k * 1.66, k > 0 ? Math.PI : 0);
      }
    }
    for (const [c, d, y0] of partes(-L / 2, L / 2, k)) if (!y0) caja(fijo, d - c, 0.95, 0.05, CAOBA, X + (c + d) / 2, 0.47, k * 1.63, 0.006);
    for (let i = 0; i < 24; i++) { const dx = -9.1 + i * 0.79; if (!vanos(k).some((v) => Math.abs(dx - v) < 0.86)) caja(fijo, 0.6, 0.62, 0.02, 0x4e2430, X + dx, 0.47, k * 1.6, 0.008); }
    for (const [c, d, y0] of partes(-L / 2, L / 2, k)) if (!y0) caja(fijo, d - c, 0.07, 0.09, ORO, X + (c + d) / 2, 0.97, k * 1.6, 0.008); // se corta en cada puerta
    caja(fijo, L, 0.16, 0.12, CAOBA, X, 3.14, k * 1.6, 0.01); caja(fijo, L, 0.03, 0.14, ORO, X, 3.05, k * 1.59, 0);
  }

  /* arcos que marcan la profundidad */
  for (const dx of [-8.5, -3.6, 0.9, 4.1, 7.3]) {
    for (const k of [-1, 1]) {
      caja(fijo, 0.22, 3.1, 0.2, 0x4a2a3e, X + dx, 1.55, k * 1.56, 0.02);
      caja(fijo, 0.3, 0.14, 0.26, ORO, X + dx, 0.07, k * 1.55, 0.012); caja(fijo, 0.3, 0.1, 0.26, ORO, X + dx, 2.5, k * 1.55, 0.012);
      caja(fijo, 0.16, 0.26, 0.12, ORO, X + dx, 1.85, k * 1.4, 0.012).material = brillo(0xffd488); // farolito de vidrio
      caja(fijo, 0.22, 0.05, 0.18, 0x241c18, X + dx, 2.01, k * 1.4, 0.006); caja(fijo, 0.18, 0.05, 0.14, 0x241c18, X + dx, 1.69, k * 1.4, 0.006);
      for (const d of [-0.07, 0, 0.07]) { pieza(new THREE.OctahedronGeometry(0.028), brillo(d ? 0xff9ac8 : 0xffe2a8), { x: X + dx + d, y: d ? 1.61 : 1.57, z: k * 1.38, borde: 0.008, padre: fijo }).scale.y = 1.8; }
      pieza(new THREE.ConeGeometry(0.11, 0.14, 4), toon(ORO), { x: X + dx, y: 2.1, z: k * 1.4, borde: 0.01, padre: fijo });
      halo(grupo, X + dx, 1.85, k * 1.36, 0.75, 0xffb860, 0.5); charco(grupo, X + dx, k * 0.7, 1.7, 1.3, 0xffb870, 0.03, 0.2);
    }
    const arco = pieza(new THREE.TorusGeometry(1.56, 0.1, 8, 30, Math.PI), toon(0x4a2a3e), { x: X + dx, y: 2.52, z: 0, borde: 0.018, padre: fijo });
    arco.rotation.y = Math.PI / 2; arco.scale.y = 0.55;
    caja(fijo, 0.16, 0.16, 0.16, ORO, X + dx, 3.36, 0, 0.012).rotation.x = Math.PI / 4;
  }

  /* puertas de camerino: marco, montante encendido, estrella y nombre */
  const hojas = [];
  const puerta = (x, k, nombre, color) => {
    const z = k * 1.62;
    for (const d of [-0.57, 0.57]) caja(fijo, 0.12, 2.42, 0.16, ORO, x + d, 1.21, z + k * 0.04, 0.012);
    caja(fijo, 1.28, 0.12, 0.18, ORO, x, 2.38, z + k * 0.04, 0.012);
    const eje = new THREE.Group(); eje.position.set(x - 0.49, 1.16, z + k * 0.03); grupo.add(eje);
    const hoja = new THREE.Group(); hoja.position.x = 0.49; eje.add(hoja);
    caja(hoja, 0.97, 2.28, 0.05, color, 0, 0, 0, 0.012);
    for (const y of [0.55, -0.15, -0.8]) caja(hoja, 0.7, y > 0 ? 0.62 : 0.5, 0.02, 0x2a1018, 0, y, -k * 0.035, 0.008);
    bola(hoja, 0.045, ORO, 0.36, -0.12, -k * 0.07, 0.008);
    for (const [y, h] of [[0.55, 0.62], [-0.15, 0.5], [-0.8, 0.5]]) { // molduras en relieve alrededor de cada tablero
      for (const d of [-1, 1]) { caja(hoja, 0.74, 0.035, 0.05, LATON_M, 0, y + d * h / 2, -k * 0.045, 0.006); caja(hoja, 0.035, h, 0.05, LATON_M, d * 0.36, y, -k * 0.045, 0.006); }
    }
    caja(hoja, 0.9, 0.16, 0.03, LATON_M, 0, -1.04, -k * 0.045, 0.006); caja(hoja, 0.09, 0.22, 0.02, ORO, 0.36, -0.14, -k * 0.045, 0.005);
    for (const y of [-0.85, 0, 0.85]) caja(hoja, 0.05, 0.14, 0.04, ORO, -0.47, y, -k * 0.04, 0.005);
    for (const [y, w] of [[2.48, 1.4], [2.55, 1.52]]) caja(fijo, w, 0.07, 0.22, y > 2.5 ? ORO : CAOBA, x, y, z + k * 0.02, 0.01);
    for (const d of [-0.57, 0.57]) caja(fijo, 0.18, 0.2, 0.2, CAOBA, x + d, 0.1, z + k * 0.02, 0.012);
    const estrella = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.055 : 0.13; estrella[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    const e = new THREE.Mesh(new THREE.ShapeGeometry(estrella), brillo(0xe8c050)); e.position.set(0, 0.62, -k * 0.065); e.rotation.y = k > 0 ? Math.PI : 0; hoja.add(e);
    pega(1.12, 0.3, new THREE.MeshBasicMaterial({ map: letrero(nombre, 520, 140, "#ffd890", "#21170f", 56) }), x, 2.72, z - k * 0.07, k > 0 ? Math.PI : 0);
    halo(grupo, x, 2.72, z - k * 0.2, 1.3, 0xffb060, 0.25); charco(grupo, x, k * 0.9, 1.2, 1.1, 0xffb060, 0.03, 0.3);
    const id = puertasDe(X).find((p) => p.x === x).id; hojas.push({ eje, id, k, abierta: 0 });
  };
  const lista = puertasDe(X);
  const NOMBRES = { camerino: "★ EMILIA ★", miaurcury: "F. MIAURCURY", gatlish: "BILLIE GATLISH", badgatito: "BAD GATITO", taller: "FRIDA & VAN" };
  lista.filter((p) => NOMBRES[p.id]).forEach((p, i) => puerta(p.x, Math.sign(p.z), NOMBRES[p.id], [0x9a2c58, 0x6a2438, 0x2e5a56, 0x4a3a7a, 0x7a4a24][i]));

  // los dos extremos: su camerino a un lado y el plató al otro
  for (const [x, k, texto, color] of [[X + 9.4, -1, "AL PLATÓ", "#ffd890"]]) {
    const ry = k > 0 ? Math.PI / 2 : -Math.PI / 2;
    pega(3.4, 3.6, toon(0xffffff, tapiz("#40271a", "rayas", "#5f3b29", 10, 5)), x, 1.8, 0, ry);
    caja(fijo, 0.08, 2.5, 1.5, ORO, x + k * 0.05, 1.25, 0, 0.012);
    for (const d of [-0.36, 0.36]) { caja(fijo, 0.07, 2.34, 0.68, 0x6a2438, x + k * 0.1, 1.19, d, 0.012); caja(fijo, 0.02, 1.5, 0.46, 0x4a1628, x + k * 0.15, 1.3, d, 0.008); bola(fijo, 0.045, ORO, x + k * 0.17, 1.1, d * 0.22, 0.008); }
    pega(1.4, 0.38, new THREE.MeshBasicMaterial({ map: letrero(texto, 600, 164, color, "#1b100b", 66) }), x + k * 0.12, 2.78, 0, ry);
    halo(grupo, x + k * 0.3, 2.78, 0, 2, k > 0 ? 0xff5a96 : 0xffc860, 0.35); charco(grupo, x + k * 0.9, 0, 1.8, 2, 0xffb860, 0.03, 0.35);
  }
  // señalización de la casa
  const aviso = (texto, x, k, y, w = 0.9, color = "#ffd890", fondo = "#2b130d") => pega(w, w * 0.27, new THREE.MeshBasicMaterial({ map: letrero(texto, 520, 140, color, fondo, 58) }), X + x, y, k * 1.55, k > 0 ? Math.PI : 0);
  aviso("SOLO PERSONAL AUTORIZADO", -8.5, -1, 2.1); aviso("PISO 3 · CAMERINOS", -8.5, 1, 2.45, 1.25, "#f4ecdc", "#271a0f"); aviso("SILENCIO · AL AIRE", 7.6, 1, 2.45, 1.15, "#ff6a7a");
  aviso("UTILERÍA →", 2.4, -1, 2.62, 0.8, "#f7e2d0", "#271a0f");

  // foco rojo de «al aire»
  const alAire = bola(grupo, 0.09, 0xff3a4a, X + 9.15, 3.08, 0, 0.012); alAire.material = brillo(0xff3a4a);
  const haloAire = halo(grupo, X + 9.05, 3.08, 0, 1.1, 0xff3a4a, 0.6);

  /* solo dos carteles de la colección; entre puertas, espejos de paso */
  colgarCartel(grupo, 9, 0.62, X - 2.9, 1.9, -1.58, 0);
  colgarCartel(grupo, 10, 0.62, X + 2.9, 1.9, 1.58, Math.PI);
  colgarCartel(grupo, 16, 0.56, X - 4.0, 1.9, 1.58, Math.PI);
  colgarCartel(grupo, 17, 0.56, X + 6.6, 1.95, -1.58, 0);
  for (const [dx, k] of [[-0.6, 1], [4.6, -1]]) {
    caja(fijo, 0.62, 1.1, 0.04, ORO, X + dx, 1.85, k * 1.6, 0.01);
    espejar(pega(0.52, 1.0, new THREE.MeshBasicMaterial({ color: 0xb8a8d0 }), X + dx, 1.85, k * 1.575, k > 0 ? Math.PI : 0));
    halo(grupo, X + dx, 2.5, k * 1.45, 0.7, 0xffd890, 0.4);
  }

  pegarNotas(grupo, 17, [[X - 7.35, 1.55, -1.575, 0], [X - 4.7, 1.38, 1.575, Math.PI], [X + 0.35, 1.72, -1.575, 0], [X + 3.25, 1.34, 1.575, Math.PI], [X + 5.9, 1.62, -1.575, 0]]);

  /* portales entre tramo y tramo */
  for (const dx of [-6.05, -0.1, 4.75]) {
    for (const k of [-1, 1]) { caja(fijo, 0.18, 3.5, 0.16, CAOBA, X + dx, 1.75, k * 1.6, 0.016); caja(fijo, 0.24, 0.24, 0.2, ORO, X + dx, 2.72, k * 1.58, 0.012);
      const riostra = caja(fijo, 0.1, 0.72, 0.1, CAOBA, X + dx, 2.98, k * 1.33, 0.012); riostra.rotation.x = -k * 0.75; }
    caja(fijo, 0.2, 0.26, 3.3, CAOBA, X + dx, 3.34, 0, 0.012); caja(fijo, 0.22, 0.04, 3.3, ORO, X + dx, 3.19, 0, 0);
  }
  const cartela = (texto, w, h, x, y, z, ry, fondo = "#e8dcc0", tinta = "#2b1813") => pega(w, h, new THREE.MeshBasicMaterial({ map: lienzo(Math.round(w * 300), Math.round(h * 300), (c) => {
    const W = w * 300, H = h * 300; c.fillStyle = fondo; c.fillRect(0, 0, W, H); c.strokeStyle = tinta; c.lineWidth = 5; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = tinta; c.textAlign = "center"; c.textBaseline = "middle";
    texto.forEach((l, i) => { c.font = `${i ? 22 : 30}px "Special Elite", monospace`; c.fillText(l, W / 2, (H / (texto.length + 1)) * (i + 1), W - 24); }); }) }), x, y, z, ry);
  // tramo de servicio: tuberías, llave de paso, extintor y caja de fusibles
  for (const [y, k, r, col] of [[2.9, -1, 0.06, 0x8a5a34], [3.06, -1, 0.04, 0x5a6a70], [2.98, 1, 0.05, 0x6a4a44]]) { tubo(fijo, r, r, 3.4, col, X - 7.8, y, k * 1.55, 0.008).rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) caja(fijo, 0.07, r * 2.6, r * 2.6, HIERRO, X - 9.2 + i * 0.95, y, k * 1.55, 0.005); }
  tubo(fijo, 0.045, 0.045, 1.9, 0x8a5a34, X - 8.6, 2.0, -1.57, 0.008); pieza(new THREE.TorusGeometry(0.13, 0.022, 6, 18), toon(0xb8263c), { x: X - 8.6, y: 1.5, z: -1.46, borde: 0.008, padre: fijo });
  caja(fijo, 0.42, 0.56, 0.12, 0x5a6a70, X - 6.6, 1.75, -1.58, 0.012); caja(fijo, 0.05, 0.16, 0.04, 0xe8c050, X - 6.5, 1.75, -1.5, 0.004);
  tubo(fijo, 0.09, 0.09, 0.44, 0xc82838, X - 8.75, 0.55, 1.5, 0.012); tubo(fijo, 0.03, 0.05, 0.1, HIERRO, X - 8.75, 0.83, 1.5, 0.006);
  cartela(["ESCALERA DE SERVICIO", "no dejar pelucas"], 0.7, 0.34, X - 8.6, 1.9, 1.64, Math.PI);
  // tramo de las estrellas: mesitas con lámpara y flores, y sillas de espera
  for (const [dx, k] of [[-3.6, -1], [-0.75, -1]]) {
    const x = X + dx, z = k * 1.36;
    caja(fijo, 0.5, 0.05, 0.34, 0x8a5a30, x, 0.72, z, 0.01); for (const d of [-0.2, 0.2]) tubo(fijo, 0.022, 0.014, 0.7, CAOBA, x + d, 0.36, z, 0.004);
    tubo(fijo, 0.05, 0.07, 0.03, ORO, x - 0.12, 0.76, z, 0.006); tubo(fijo, 0.012, 0.012, 0.24, ORO, x - 0.12, 0.88, z, 0); tubo(fijo, 0.07, 0.13, 0.13, 0xe8c878, x - 0.12, 1.04, z, 0.01).material = brillo(0xe8c878); halo(grupo, x - 0.12, 1.04, z - k * 0.1, 0.9, 0xffb860, 0.6);
    tubo(fijo, 0.05, 0.035, 0.16, 0x2c4a7a, x + 0.13, 0.83, z, 0.008); for (let i = 0; i < 6; i++) bola(fijo, 0.035, i % 2 ? 0xc8486a : 0xe9dfc4, x + 0.13 + Math.sin(i * 2.4) * 0.05, 0.96 + (i % 3) * 0.04, z + Math.cos(i * 2.4) * 0.05, 0.004);
  }
  // tramo de producción: casilleros, tablero de escaleta, carrito de café y guiones
  for (let i = 0; i < 3; i++) { const x = X + 0.95 + i * 0.36; caja(fijo, 0.34, 1.7, 0.28, [0x3a6a70, 0x7a3a44, 0x6a6a44][i], x, 0.87, 1.47, 0.014); for (const y of [1.45, 1.53, 1.61]) caja(fijo, 0.2, 0.02, 0.02, HIERRO, x, y, 1.32, 0); bola(fijo, 0.022, ORO, x + 0.1, 0.95, 1.31, 0.004); cartela([["PELUSA", "VINILO", "CURITA"][i]], 0.24, 0.08, x, 1.25, 1.322, Math.PI); }
  caja(fijo, 1.16, 0.82, 0.04, 0x8a5a30, X + 3.6, 1.75, -1.62, 0.012);
  cartela(["ESCALETA DE HOY", "22:10  bienvenida", "22:25  ruleta", "22:40  llamada en vivo", "NO comerse el atrezo"], 1.04, 0.72, X + 3.6, 1.75, -1.595, 0);
  { const x = X + 3.9, z = 1.38; caja(fijo, 0.7, 0.05, 0.38, 0x8a8494, x, 0.78, z, 0.01); caja(fijo, 0.66, 0.04, 0.34, 0x8a8494, x, 0.34, z, 0.006); for (const d of [-0.32, 0.32]) { tubo(fijo, 0.015, 0.015, 0.76, 0x8a8494, x + d, 0.4, z, 0.004); bola(fijo, 0.04, HIERRO, x + d, 0.04, z, 0.004); }
    tubo(fijo, 0.1, 0.11, 0.26, 0xd8dce8, x - 0.18, 0.94, z, 0.01); for (let i = 0; i < 4; i++) tubo(fijo, 0.04, 0.032, 0.09, i % 2 ? 0xf4ecdc : 0xc8486a, x + 0.03 + i * 0.09, 0.85, z - 0.06, 0.005); for (let i = 0; i < 4; i++) caja(fijo, 0.24, 0.012, 0.3, 0xf4ecdc, x + 0.1, 0.37 + i * 0.013, z, 0.004).rotation.y = i * 0.2; }
  // tramo del estudio: estuches de gira, cables enrollados, bandeja de cables y micrófonos
  for (const [dx, y, w, h, col] of [[7.0, 0.22, 0.62, 0.44, 0x17131e], [7.05, 0.6, 0.48, 0.3, 0x2a2638], [8.5, 0.28, 0.5, 0.56, 0x17131e]]) { caja(fijo, w, h, 0.36, col, X + dx, y, -1.42, 0.012); for (const d of [-1, 1]) { caja(fijo, 0.035, h + 0.02, 0.38, 0xc8ccd8, X + dx + d * (w / 2 - 0.02), y, -1.42, 0); } caja(fijo, w, 0.025, 0.38, 0xc8ccd8, X + dx, y + h / 2 - 0.03, -1.42, 0); }
  for (const [dx, y] of [[7.7, 1.7], [8.15, 1.55]]) { for (const r of [0.19, 0.14]) pieza(new THREE.TorusGeometry(r, 0.022, 6, 22), toon(HIERRO), { x: X + dx, y, z: 1.56, borde: 0.006, padre: fijo }); caja(fijo, 0.05, 0.1, 0.1, 0xe8c050, X + dx, y + 0.2, 1.58, 0.004); }
  for (const k of [-1, 1]) { caja(fijo, 4.4, 0.04, 0.22, HIERRO, X + 7.1, 2.98, k * 1.52, 0.006); for (const [d, col] of [[-0.05, 0x8a1c34], [0.02, 0x1e4a8a], [0.08, 0x17131e]]) tubo(fijo, 0.018, 0.018, 4.4, col, X + 7.1, 3.02, k * 1.52 + d, 0).rotation.z = Math.PI / 2; }
  cartela(["SILENCIO", "estudio en vivo"], 0.66, 0.34, X + 6.9, 2.05, -1.64, 0, "#2a100a", "#ff8a96");
  // cada tramo con su temperatura, y cada puerta con su seña
  for (const [dx, col, f] of [[-8, 0xffa850, 0.34], [-3.2, 0xffb860, 0.28], [2.3, 0xe89030, 0.26], [7.2, 0xffc070, 0.32]]) { charco(grupo, X + dx, 0, 2.8, 3, col, 0.035, f); for (const k of [-1, 1]) halo(grupo, X + dx, 2.9, k * 1.4, 1.5, col, f); }
  tubo(fijo, 0.17, 0.15, 0.1, 0xe8c050, X - 5.2, 3.02, -1.5, 0.01); for (let i = 0; i < 5; i++) tubo(fijo, 0.001, 0.035, 0.12, 0xe8c050, X - 5.34 + i * 0.07, 3.12, -1.44, 0.004);
  
  for (let i = 0; i <= 8; i++) { const x = X + 1.92 + i * 0.17; bola(grupo, 0.035, [0xe89030, 0xfff0c0, 0xffc050][i % 3], x, 3.0 - Math.abs(Math.sin(i * 0.8)) * 0.1, -1.54, 0.004).material = brillo([0xe89030, 0xfff0c0, 0xffc050][i % 3]); }
  for (let i = 0; i < 12; i++) bola(fijo, 0.03 + (i % 3) * 0.015, [0xe8c050, 0x2a6ac8, 0xc82848, 0x2c9a6a][i % 4], X + 5.0 + ((i * 37) % 13) * 0.1, 0.1 + ((i * 53) % 25) * 0.11, 1.59, 0).scale.z = 0.25;

  /* trastos de teatro */
  // reloj de pie detenido a las 22:10
  { const x = X - 0.6, z = -1.42;
    caja(fijo, 0.52, 2.1, 0.3, MADERA, x, 1.05, z, 0.022); caja(fijo, 0.64, 0.12, 0.36, ORO, x, 2.16, z, 0.012);
    pega(0.42, 0.42, dibujo(128, 128, (c) => { c.fillStyle = "#f2e8d0"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = "#1d160f"; c.lineWidth = 6; c.stroke(); c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.beginPath(); c.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.lineTo(64 + Math.cos(a) * 55, 64 + Math.sin(a) * 55); c.stroke(); } c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(40, 48); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(103, 40); c.stroke(); }), x, 1.75, z + 0.165);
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
  for (const [dx, y, w, h, z, col] of [[-6.2, 0.21, 0.6, 0.42, 1.36, 0x2e3a5a], [-6.18, 0.57, 0.46, 0.3, 1.36, 0x6a3420], [7.9, 0.24, 0.78, 0.48, -1.28, 0x3a2438], [7.95, 0.62, 0.5, 0.28, -1.28, 0x2e5a56], [1.5, 0.18, 0.56, 0.36, -1.34, 0x5a2a3a]]) {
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
  const tela = dibujo(128, 128, (c) => { c.strokeStyle = "#e6d9ceaa"; c.lineWidth = 1.5; for (let i = 0; i <= 5; i++) { const a = (i / 5) * 1.571; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 124, Math.sin(a) * 124); c.stroke(); } for (let r = 22; r < 120; r += 19) { c.beginPath(); for (let i = 0; i <= 5; i++) { const a = (i / 5) * 1.571; c[i ? "quadraticCurveTo" : "moveTo"](...(i ? [Math.cos(a - 0.16) * r * 0.84, Math.sin(a - 0.16) * r * 0.84] : []), Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } });
  for (const [dx, k] of [[-6.86, -1], [-3.46, 1], [1.04, -1], [4.24, 1], [7.44, -1]]) pega(0.75, 0.75, tela, X + dx + 0.35, 2.68, k * 1.55, k < 0 ? 0 : Math.PI);
  const papel = dibujo(64, 64, (c) => { c.fillStyle = "#e8dcc0"; c.fillRect(10, 6, 44, 52); c.strokeStyle = "#715d53"; c.lineWidth = 3; for (let y = 16; y < 52; y += 9) { c.beginPath(); c.moveTo(16, y); c.lineTo(48, y); c.stroke(); } });
  for (let i = 0; i < 12; i++) { const m = pega(0.16, 0.16, papel, X - 7.5 + i * 1.33, 0.02 + i * 0.0004, ((i * 37) % 17) / 10 - 0.8); m.rotation.set(-Math.PI / 2, 0, i * 1.9); }
  const ojos = pega(0.34, 0.12, dibujo(96, 32, (c) => { for (const x of [22, 74]) { c.fillStyle = "#ffd040"; c.beginPath(); c.ellipse(x, 16, 16, 11, 0, 0, 7); c.fill(); c.fillStyle = "#1d160f"; c.fillRect(x - 2, 7, 4, 18); } }), X + 7.9, 0.93, -1.08);

  /* el equipo: unos chismean, otros cargan cosas */
  const turno = [["limpieza", -6.15, 1.12, 1.0], ["produccion", 0.15, -1.15, 1.0], ["seguridad", 7.9, 0.95, 1.08], ["vestuario", -2.9, -1.2, 1.0], ["tecnica", 5, -1.22, 1.02], ["limpieza", 1.2, 1.15, 0.98]]
    .map(([rol, dx, z, alto]) => { const m = empleado(grupo, rol, alto, X + dx, 0, z); m.userData.sombra = sombra(grupo, X + dx, z, 0.62, 0.4, 0.03); return m; });
  const charlas = [
    platica(grupo, [[X - 6.15, 1.42, 1.12], [X - 2.9, 1.42, -1.2]], [[0, "¿Ya llegó?"], [1, "Ya. Y viene guapa."], [0, "Aviso al jefe."]], 3.2),
    platica(grupo, [[X + 0.15, 1.42, -1.15], [X + 1.2, 1.4, 1.14]], [[0, "¿Y el guion?"], [1, "Lo barrí."], [0, "¡¿Qué?!"]], 3.4, 1.7),
    platica(grupo, [[X + 5, 1.45, -1.22], [X + 7.9, 1.5, 0.95]], [[0, "Probando…"], [1, "Shhh."], [0, "…probando."]], 3, 0.8),
  ];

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
    ojos.visible = (t % 6) > 0.18 && (t % 11) < 7.5; for (const c of charlas) c(t);
  });

  // solo gira la puerta que ella tiene delante, hacia dentro del cuarto
  return { puertas: lista, hoja: (id) => hojas.find((h) => h.id === id), apagon(si) { for (const c of candiles) c.g.scale.setScalar(si ? 0.999 : 1), (c.h.material.opacity = si ? 0.02 : 0.42); }, abrir(id, cuanto) { for (const h of hojas) { h.abierta = h.id === id ? cuanto : h.abierta * 0.85; h.eje.rotation.y = -h.k * h.abierta * 1.72; } } };
}
