// El decorado del plató: arcos en capas, cortinajes, candiles, piano, vitrina, equipo de filmación y un cielo vivo.
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo } from "./tinta.js";
import { halo, sombra, charco, reflector } from "./efectos.js";
import { actor } from "./elenco.js";
import { empleado } from "./personal.js";
import { fusionar } from "./fusionar.js";

const ORO = 0xb79a5b, ORO2 = 0x8a6a34, VINO = 0x6c1e36, VINO2 = 0x4a1228, NOGAL = 0x4a2418, PIEDRA = 0x2a2242, NEGRO = 0x17131e, CREMA = 0xe4dcc4;

// lo que estorba al caminar con la cámara libre: [x0, x1, z0, z1]
export const ESTORBOS = [[-2.85, -0.65, -0.4, 1.0], [-0.9, 2.5, -2.4, 0.1], [4.0, 8.8, -4.2, -0.5], [7.8, 9.3, 1.2, 4.3], [-7.9, -5.5, -3.9, -1.6], [-5.4, -3.6, -4.2, -2.8]];

export function decorar(plato) {
  const fijo = new THREE.Group(); plato.add(fijo);
  const vivos = [], brillan = [];
  const foco = (padre, x, y, z, r, color = 0xffe6a8) => { const m = bola(padre, r, ORO, x, y, z, 0); m.material = brillo(color); return m; };
  const toro = (padre, r, g, color, x, y, z, arco = Math.PI * 2, borde = 0.015) => pieza(new THREE.TorusGeometry(r, g, 8, 36, arco), toon(color), { x, y, z, borde, padre });

  /* columnas estriadas con basa y capitel */
  const columna = (x, z, alto, r = 0.22) => {
    caja(fijo, r * 2.9, 0.22, r * 2.9, ORO2, x, 0.11, z, 0.015); caja(fijo, r * 2.5, 0.16, r * 2.5, PIEDRA, x, 0.3, z, 0.012);
    tubo(fijo, r * 0.82, r, alto, PIEDRA, x, 0.38 + alto / 2, z, 0.02);
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; tubo(fijo, 0.018, 0.022, alto - 0.2, ORO2, x + Math.sin(a) * r * 0.93, 0.38 + alto / 2, z + Math.cos(a) * r * 0.93, 0); }
    toro(fijo, r * 0.95, 0.045, ORO, x, 0.44, z).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) caja(fijo, r * (2.2 + i * 0.4), 0.09, r * (2.2 + i * 0.4), i % 2 ? PIEDRA : ORO, x, 0.42 + alto + i * 0.09, z, 0.01);
  };
  for (const k of [-1, 1]) { columna(k * 5.1, -4.75, 4.6, 0.26); columna(k * 7.5, -4.65, 4.0, 0.22); columna(k * 9.5, -4.5, 3.4, 0.19); }

  /* arcos escalonados que enmarcan la ciudad: cada uno a distinta profundidad */
  for (const [r, z, y, color, g] of [[5.1, -4.78, 5.1, ORO, 0.09], [5.5, -4.95, 5.1, VINO, 0.2], [6.0, -5.1, 5.1, PIEDRA, 0.24], [6.45, -5.18, 5.1, ORO2, 0.07]]) {
    const a = toro(fijo, r, g, color, 0, y, z, Math.PI, 0.02); a.scale.y = 0.5;
  }
  /* sol de rayos detrás del letrero */
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI, largo = i % 2 ? 1.5 : 2.25;
    const m = caja(fijo, largo, i % 2 ? 0.05 : 0.11, 0.03, i % 2 ? ORO2 : ORO, -1.4 + Math.cos(a) * (1.75 + largo / 2), 4.1 + Math.sin(a) * (0.9 + largo * 0.32), -5.12, 0.008); m.rotation.z = Math.atan2(Math.sin(a) * 0.65, Math.cos(a));
  }
  for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI; foco(fijo, -1.4 + Math.cos(a) * 1.95, 4.1 + Math.sin(a) * 1.15, -5.08, 0.045); }

  /* cortinajes recogidos con cordón dorado */
  for (const k of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = k * (9.95 + i * 0.22), z = -4.9 + (i % 2) * 0.16;
      tubo(fijo, 0.13, 0.22, 3.6, i % 2 ? VINO : VINO2, x - k * (6 - i) * 0.05, 5.2, z, 0.012);
      tubo(fijo, 0.22, 0.12, 2.4, i % 2 ? VINO : VINO2, x - k * (6 - i) * 0.05, 2.2, z, 0.012);
      tubo(fijo, 0.12, 0.24, 1.0, i % 2 ? VINO : VINO2, x - k * (6 - i) * 0.05, 0.5, z, 0.012);
    }
    toro(fijo, 0.72, 0.06, ORO, k * 10.55, 3.4, -4.82).scale.y = 0.2;
    tubo(fijo, 0.03, 0.13, 0.42, ORO, k * 9.9, 3.1, -4.55, 0.01);
  }
  /* galería alta: repisa, balaustres y bustos gatunos */
  for (const k of [-1, 1]) {
    const x0 = k * 6.3;
    caja(fijo, 2.1, 0.14, 0.5, NOGAL, x0, 2.55, -4.75, 0.015); caja(fijo, 2.1, 0.05, 0.54, ORO, x0, 2.65, -4.75, 0);
    for (const dx of [-0.6, 0, 0.6]) { // estatuillas doradas: gato sentado
      const x = x0 + dx, y = 2.68, s = dx ? 0.8 : 1.1;
      tubo(fijo, 0.08 * s, 0.17 * s, 0.34 * s, ORO, x, y + 0.17 * s, -4.75, 0.012);
      bola(fijo, 0.12 * s, ORO, x, y + 0.43 * s, -4.75, 0.012);
      for (const o of [-1, 1]) tubo(fijo, 0.001, 0.045 * s, 0.11 * s, ORO, x + o * 0.07 * s, y + 0.56 * s, -4.75, 0.008);
      toro(fijo, 0.14 * s, 0.022, ORO, x + 0.14 * s, y + 0.1 * s, -4.75, Math.PI * 1.4, 0.006);
    }
    toro(fijo, 0.42, 0.05, ORO, x0, 4.05, -4.85, Math.PI * 2, 0.012);
    for (let i = 0; i < 12; i++) bola(fijo, 0.04, ORO, x0 + Math.cos(i * 0.524) * 0.56, 4.05 + Math.sin(i * 0.524) * 0.56, -4.85, 0.006);
    halo(plato, x0, 4.05, -4.75, 1.3, 0xffb860, 0.3);
  }

  /* candiles con lágrimas */
  for (const [x, z] of [[-3.9, -0.6], [3.4, -0.6], [0, 6.4], [-5.5, 6.8], [5.5, 6.8]]) {
    const y = z > 3 ? 5.6 : 5.3;
    tubo(fijo, 0.012, 0.012, 2.2, ORO2, x, y + 1.1, z, 0);
    for (const [r, dy, n] of [[0.52, 0, 12], [0.3, 0.26, 8]]) {
      toro(fijo, r, 0.025, ORO, x, y + dy, z, Math.PI * 2, 0.006).rotation.x = Math.PI / 2;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; foco(fijo, px, y + dy + 0.08, pz, 0.035); tubo(fijo, 0.018, 0.002, 0.14, 0xcfe0f0, px, y + dy - 0.11, pz, 0); }
    }
    brillan.push(halo(plato, x, y + 0.1, z, 2.2, 0xffd08a, 0.32));
  }

  /* tarima y alfombra bajo el escritorio y el sofá */
  for (const [r, y, color] of [[3.5, 0.02, VINO2], [3.25, 0.035, VINO], [2.5, 0.046, 0x2a1a40], [2.35, 0.055, VINO]]) {
    const m = pieza(new THREE.CylinderGeometry(r, r, 0.012, 56), toon(color), { x: -0.35, y, z: -0.25, borde: 0, padre: fijo }); m.scale.z = 0.62;
  }
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; foco(fijo, -0.35 + Math.cos(a) * 3.42, 0.07, -0.25 + Math.sin(a) * 3.42 * 0.62, 0.022, 0xffd890); }

  /* piano de cola con pianista */
  const PX = -6.7, PZ = -2.8;
  caja(fijo, 1.9, 0.3, 1.2, NEGRO, PX, 0.95, PZ, 0.025); tubo(fijo, 0.6, 0.6, 0.3, NEGRO, PX - 0.95, 0.95, PZ, 0.025);
  for (const [dx, dz] of [[-1.2, 0], [0.75, -0.45], [0.75, 0.45]]) tubo(fijo, 0.07, 0.04, 0.8, NEGRO, PX + dx, 0.4, PZ + dz, 0.012);
  const tapa = caja(fijo, 1.8, 0.05, 1.1, NEGRO, PX - 0.1, 1.55, PZ - 0.35, 0.02); tapa.rotation.x = -0.7;
  caja(fijo, 0.16, 0.06, 1.1, CREMA, PX + 1.0, 1.04, PZ, 0.008);
  for (let i = 0; i < 15; i++) if (i % 7 !== 2 && i % 7 !== 6) caja(fijo, 0.1, 0.03, 0.035, NEGRO, PX + 0.97, 1.085, PZ - 0.5 + i * 0.07, 0);
  tubo(fijo, 0.22, 0.22, 0.1, VINO, PX + 1.5, 0.55, PZ); tubo(fijo, 0.03, 0.14, 0.5, ORO, PX + 1.5, 0.26, PZ);
  const pianista = actor(plato, 8, 0.95, PX + 1.5, 0.55, PZ); pianista.rotation.y = -0.4;
  tubo(fijo, 0.06, 0.04, 0.26, 0x3a5a8a, PX - 0.7, 1.24, PZ + 0.25); for (let i = 0; i < 5; i++) bola(fijo, 0.055, [0xc8486a, CREMA, 0xd8a840][i % 3], PX - 0.7 + Math.sin(i * 2.4) * 0.09, 1.43 + (i % 3) * 0.05, PZ + 0.25, 0.008);
  sombra(plato, PX, PZ, 3, 2, 0.08);

  /* vitrina de trofeos, libros y discos */
  const VX = -4.5, VZ = -3.5;
  caja(fijo, 1.7, 2.6, 0.12, NOGAL, VX, 1.3, VZ - 0.22, 0.02);
  for (const k of [-1, 1]) caja(fijo, 0.1, 2.6, 0.5, NOGAL, VX + k * 0.85, 1.3, VZ, 0.015);
  for (let n = 0; n < 4; n++) {
    const y = 0.1 + n * 0.68; caja(fijo, 1.8, 0.08, 0.52, ORO2, VX, y, VZ, 0.012);
    if (n === 3) continue;
    let x = VX - 0.74;
    for (let i = 0; x < VX + (n === 1 ? 0.1 : 0.72); i++) { const w = 0.07 + ((i * 7 + n) % 4) * 0.018, h = 0.34 + ((i * 5 + n) % 5) * 0.04; caja(fijo, w, h, 0.26, [VINO, 0x2a4a6a, 0x2c5440, 0xb8862c, CREMA][(i + n) % 5], x + w / 2, y + 0.04 + h / 2, VZ, 0.008); x += w + 0.012; }
    if (n === 1) { tubo(fijo, 0.04, 0.11, 0.18, ORO, VX + 0.5, y + 0.26, VZ); bola(fijo, 0.08, ORO, VX + 0.5, y + 0.42, VZ, 0.01); tubo(fijo, 0.09, 0.11, 0.08, NEGRO, VX + 0.5, y + 0.08, VZ); }
  }
  toro(fijo, 0.2, 0.06, NEGRO, VX - 0.4, 2.35, VZ).scale.y = 1; bola(fijo, 0.07, 0xc8486a, VX - 0.4, 2.35, VZ, 0.006); bola(fijo, 0.17, 0x2a5a8a, VX + 0.4, 2.37, VZ, 0.014); toro(fijo, 0.21, 0.015, ORO, VX + 0.4, 2.37, VZ, Math.PI * 2, 0.004).rotation.z = 0.4;

  /* lámparas de pie, jarrones y monitores de piso */
  const pie = (x, z) => { tubo(fijo, 0.2, 0.24, 0.07, ORO2, x, 0.04, z); tubo(fijo, 0.022, 0.022, 1.9, ORO, x, 1.0, z, 0.006); tubo(fijo, 0.14, 0.34, 0.36, VINO, x, 2.05, z, 0.015); foco(fijo, x, 1.88, z, 0.07); brillan.push(halo(plato, x, 1.95, z, 1.5, 0xffb060, 0.4)); charco(plato, x, z, 1.8, 1.4, 0xffb060, 0.088, 0.22); };
  pie(-3.55, -2.2); pie(3.35, -2.3); pie(-8.6, -2.2);
  for (const [x, z] of [[-3.7, 3.7], [3.4, 3.7]]) {
    tubo(fijo, 0.16, 0.1, 0.2, ORO, x, 0.1, z); tubo(fijo, 0.26, 0.14, 0.42, 0x1f4a5a, x, 0.4, z); toro(fijo, 0.26, 0.025, ORO, x, 0.6, z, Math.PI * 2, 0.006).rotation.x = Math.PI / 2;
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.06, y = 0.78 + (i % 5) * 0.07; tubo(fijo, 0.008, 0.008, y - 0.55, 0x2c543e, x + Math.sin(a) * r * 0.6, (y + 0.55) / 2, z + Math.cos(a) * r * 0.6, 0); bola(fijo, 0.075, [0xc8486a, CREMA, 0xd8a840, VINO][i % 4], x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0.01); }
  }
  for (const x of [-1.9, 0.4, 2.4]) { const m = caja(fijo, 0.6, 0.22, 0.36, NEGRO, x, 0.14, 2.55, 0.018); m.rotation.x = -0.45; for (const k of [-1, 1]) toro(fijo, 0.07, 0.015, 0x5a5468, x + k * 0.14, 0.23, 2.7, Math.PI * 2, 0).rotation.x = -0.45; }
  /* cables por el suelo */
  for (const puntos of [[[4.5, 4.7], [3.6, 5.2], [1.6, 4.6], [-0.4, 5.3], [-3, 4.9]], [[2.4, 2.6], [3.6, 2.4], [4.6, 3.4], [4.5, 4.6]], [[6.4, -0.4], [5.2, 0.6], [4.2, 2.4], [4.5, 4.4]]]) {
    const curva = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0.035, z)));
    pieza(new THREE.TubeGeometry(curva, 40, 0.022, 5), toon(NEGRO), { borde: 0, padre: fijo });
  }
  /* segunda cámara, silla de director y el gato que pide aplausos */
  const camaraTV = (x, z, ry) => {
    for (const k of [-1, 0, 1]) tubo(fijo, 0.018, 0.018, 1.05, 0x4a4454, x + k * 0.18, 0.5, z + (k ? 0 : 0.18), 0.006).rotation.z = k * 0.2;
    const g = new THREE.Group(); g.position.set(x, 1.12, z); g.rotation.y = ry; fijo.add(g);
    caja(g, 0.32, 0.26, 0.48, NEGRO, 0, 0, 0); tubo(g, 0.1, 0.08, 0.18, NEGRO, 0, 0, 0.32).rotation.x = Math.PI / 2;
    for (const dz of [-0.08, 0.14]) tubo(g, 0.11, 0.11, 0.07, 0x3a3644, 0, 0.23, dz).rotation.z = Math.PI / 2;
    foco(g, 0.1, 0.16, 0.22, 0.028, 0xff3050);
  };
  camaraTV(-6.1, 4.3, 2.0);
  empleado(plato, "tecnica", 1.15, -7.0, 0, 4.5);
  const pide = empleado(plato, "produccion", 1.15, 2.9, 0, 4.5); pide.rotation.y = Math.PI;
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.42), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: lienzo(256, 134, (c) => { c.fillStyle = "#e9dfc4"; c.fillRect(0, 0, 256, 134); c.strokeStyle = "#14101a"; c.lineWidth = 9; c.strokeRect(5, 5, 246, 124); c.fillStyle = "#7c2238"; c.font = '700 52px "Special Elite", monospace'; c.textAlign = "center"; c.fillText("APLAUDA", 128, 84, 226); }) }));
  cartel.position.set(2.9, 1.35, 4.44); cartel.rotation.y = Math.PI; plato.add(cartel);

  /* muros laterales: zócalo, pilastras y la galería de cuadros */
  for (const k of [-1, 1]) {
    caja(fijo, 0.08, 0.9, 16, NOGAL, k * 11.33, 0.45, 4, 0.01); caja(fijo, 0.1, 0.07, 16, ORO, k * 11.31, 0.93, 4, 0);
    for (let i = 0; i < 22; i++) caja(fijo, 0.1, 0.62, 0.48, i % 2 ? 0x5a2c1c : NOGAL, k * 11.31, 0.45, -3.7 + i * 0.72, 0.008);
  }
  for (const [k, z, y] of [[-1, -2.5, 2], [-1, 4.5, 2], [-1, 7.6, 2.8], [1, -2.4, 2], [1, 5.9, 2.5], [1, 8.8, 3.2]]) {
    caja(fijo, 0.1, 0.5, 0.14, ORO, k * 11.3, y, z, 0.012);
    for (const d of [-0.22, 0.22]) { bola(plato, 0.07, ORO, k * 11.15, y + 0.34, z + d, 0.006).material = brillo(0xffe2a0); halo(plato, k * 11.1, y + 0.34, z + d, 0.7, 0xffb860, 0.5); }
  }

  /* ---------- el cielo vivo ---------- */
  const globo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1), new THREE.MeshBasicMaterial({ transparent: true, map: lienzo(480, 200, (c) => {
    c.fillStyle = "#8a2a44"; c.strokeStyle = "#08070e"; c.lineWidth = 7; c.beginPath(); c.ellipse(230, 86, 190, 70, 0, 0, 7); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(410, 86); c.lineTo(470, 86 + s * 60); c.lineTo(440, 86); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = "#2a1a30"; c.fillRect(190, 152, 90, 30); c.strokeRect(190, 152, 90, 30);
    c.fillStyle = "#ffe6a8"; c.font = '700 74px "Special Elite", monospace'; c.textAlign = "center"; c.fillText("22.10", 226, 112);
  }) }));
  globo.position.set(-6, 5.6, -6.5); plato.add(globo);
  const tren = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.34), new THREE.MeshBasicMaterial({ map: lienzo(840, 68, (c) => { for (let v = 0; v < 4; v++) { c.fillStyle = "#1a1426"; c.fillRect(v * 212, 8, 200, 54); c.fillStyle = "#ffd890"; for (let i = 0; i < 5; i++) c.fillRect(v * 212 + 14 + i * 37, 20, 26, 22); } }), transparent: true }));
  tren.position.set(0, 1.45, -5.45); plato.add(tren);
  caja(fijo, 20, 0.07, 0.07, 0x14101c, 0, 1.25, -5.46, 0);
  const haces = [[-7.5, 0xa8c0ff], [6.8, 0xffc0d8]].map(([x, col]) => reflector(plato, new THREE.Vector3(x, 7.4, -6.6), new THREE.Vector3(x, 0.5, -6.6), 0.75, col, 0.11));
  const antenas = [[-4.2, 3.9], [2.6, 4.4], [7.4, 3.6]].map(([x, y]) => halo(plato, x, y, -5.5, 0.5, 0xff3048, 0.9));

  fusionar(fijo);
  vivos.push((dt, t) => {
    globo.position.x = ((t * 0.28 + 6) % 22) - 11; globo.position.y = 5.5 + Math.sin(t * 0.7) * 0.15;
    tren.position.x = ((t * 2.2) % 40) - 20;
    haces.forEach((h, i) => { h.rotation.z = Math.PI + Math.sin(t * 0.35 + i * 2) * 0.5; });
    antenas.forEach((a, i) => (a.material.opacity = Math.sin(t * 2.4 + i * 2) > 0 ? 0.95 : 0.1));
    brillan.forEach((h, i) => (h.material.opacity = 0.32 + Math.sin(t * 2 + i * 1.7) * 0.05));
    pianista.rotation.z = Math.sin(t * 3.1) * 0.06; pianista.scale.y = 1 + Math.sin(t * 6.2) * 0.015;
    cartel.position.y = 1.35 + Math.max(0, Math.sin(t * 1.3)) * 0.18; pide.scale.y = 1 + Math.sin(t * 2.6) * 0.012;
  });
  return (dt, t) => vivos.forEach((f) => f(dt, t));
}
