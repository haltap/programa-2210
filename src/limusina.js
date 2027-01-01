// La limusina: líneas limpias de sedán de época, cromo, y una cabina forrada en piel y madera.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { toon, brillo, pieza, caja, bola, tubo, lienzo } from "./tinta.js";
import { halo, reflector } from "./efectos.js";
import { extra } from "./extras.js";
import { crearTela } from "./tela.js";
import { fusionar } from "./fusionar.js";

const ORO = 0xc9a44c, CROMO = 0xc2c8da, LACA = 0x271c4a, CREMA = 0xd8ccb0, CUERO = 0x7a1e38;

const pintar = (w, h, f, rx, ry) => { const t = lienzo(w, h, f); if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; };
const piel = () => pintar(256, 256, (c) => {
  c.fillStyle = "#7a1e38"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? "#ffffff10" : "#1a000c38"; c.beginPath(); c.arc((i * 97) % 256, (i * 61 + (i >> 3)) % 256, 0.6 + (i % 4) * 0.5, 0, 7); c.fill(); }
  c.strokeStyle = "#2a060e88"; c.lineWidth = 1.4; for (let i = 0; i < 24; i++) { const x = (i * 131) % 256, y = (i * 89) % 256; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + 4, x + 30, y - 3); c.stroke(); }
}, 2, 2);
const nogal = () => pintar(512, 256, (c) => {
  c.fillStyle = "#4a2412"; c.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 60; i++) { c.strokeStyle = i % 3 ? "#1a080466" : "#c8843a40"; c.lineWidth = 1 + (i % 4); const y = (i * 37) % 256; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(130, y + ((i * 13) % 30) - 15, 340, y - ((i * 7) % 26) + 13, 512, y); c.stroke(); }
  for (const [x, y] of [[120, 90], [380, 170]]) for (let r = 4; r < 22; r += 5) { c.beginPath(); c.ellipse(x, y, r * 2.6, r, 0, 0, 7); c.strokeStyle = "#1a080460"; c.lineWidth = 2; c.stroke(); }
  const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0.2, "#ffffff00"); g.addColorStop(0.35, "#ffe8c030"); g.addColorStop(0.5, "#ffffff00"); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
});
const alfombra = () => pintar(256, 256, (c) => {
  c.fillStyle = "#2a1038"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) { c.fillStyle = i % 2 ? "#ffffff0c" : "#00000040"; c.fillRect((i * 73) % 256, (i * 41 + (i >> 4)) % 256, 2, 3); }
  c.strokeStyle = "#c9a44c"; c.lineWidth = 3; for (let x = 32; x < 256; x += 64) for (let y = 32; y < 256; y += 64) { c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x + 18, y); c.lineTo(x, y + 18); c.lineTo(x - 18, y); c.closePath(); c.stroke(); c.fillStyle = "#8a2c50"; c.fill(); }
}, 2, 3);
const cortinaje = () => pintar(128, 256, (c) => {
  c.fillStyle = "#8a1c3c"; c.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 26) { const g = c.createLinearGradient(x, 0, x + 26, 0); g.addColorStop(0, "#00000090"); g.addColorStop(0.5, "#ffb0c030"); g.addColorStop(1, "#00000090"); c.fillStyle = g; c.fillRect(x, 0, 26, 256); }
  c.fillStyle = "#c9a44c"; c.fillRect(0, 236, 128, 7); for (let x = 3; x < 128; x += 8) c.fillRect(x, 243, 3, 13);
});

export function limusina(g, LIMO) {
  const l = new THREE.Group(); l.position.set(LIMO, 0, 0); g.add(l);
  const forma = (puntos, ancho, canto, color, x = 0, borde = 0.025, padre = l) => {
    const s = new THREE.Shape(); puntos.forEach((p, i) => (p.length === 2 ? s[i ? "lineTo" : "moveTo"](...p) : p.length === 4 ? s.quadraticCurveTo(...p) : s.bezierCurveTo(...p)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: ancho - canto * 2, bevelEnabled: true, bevelSize: canto * 0.6, bevelThickness: canto, bevelSegments: 2, curveSegments: 18 });
    geo.translate(0, 0, -(ancho - canto * 2) / 2); geo.rotateY(-Math.PI / 2);
    return pieza(geo, toon(color), { x, y: 0, z: 0, borde, padre });
  };
  const suave = (w, h, d, r, mat, x, y, z, padre = l, borde = 0.012) => pieza(new RoundedBoxGeometry(w, h, d, 2, r), mat, { x, y, z, borde, padre });
  const luzPlana = (w, h, d, col, x, y, z) => (caja(l, w, h, d, col, x, y, z, 0).material = brillo(col));

  /* ---------- carrocería ---------- */
  // cajuela escalonada y cofre largo, de perfil recto con apenas curva
  forma([[-3.2, 0.44], [-2.62, 0.44], [-2.62, 1.2], [-3.02, 1.2], [-3.24, 1.16, -3.28, 0.98], [-3.3, 0.52], [-3.28, 0.44, -3.2, 0.44]], 1.86, 0.055, LACA);
  forma([[1.22, 0.44], [3.5, 0.44], [3.6, 0.5], [3.58, 0.98], [3.54, 1.08, 3.4, 1.09], [1.9, 1.19], [1.22, 1.23]], 1.8, 0.06, LACA);
  for (const x of [-0.9, 0.9]) forma([[-2.64, 0.44], [-0.9, 0.44], [-0.9, 1.22], [-2.64, 1.22]], 0.14, 0.03, LACA, x, 0.014);
  for (const x of [-0.88, 0.88]) caja(l, 0.1, 0.8, 0.32, LACA, x, 0.84, 1.07, 0.006);
  caja(l, 1.8, 0.14, 3.4, LACA, 0, 0.45, -0.75, 0.012);
  caja(l, 0.14, 0.72, 1.8, LACA, 0.87, 0.86, 0, 0.01);
  // arcos de rueda con filo, estribos y ruedas de cara blanca
  const ruedas = [];
  for (const z of [-2.18, 2.5]) for (const x of [-0.93, 0.93]) {
    const s = Math.sign(x);
    forma([[z - 0.6, 0.38], [z - 0.56, 0.86, z - 0.3, 0.9, z, 0.9], [z + 0.34, 0.9, z + 0.58, 0.8, z + 0.66, 0.38], [z + 0.48, 0.38], [z + 0.44, 0.88, z - 0.44, 0.88, z - 0.48, 0.38]], 0.18, 0.03, LACA, x * 1.03, 0.02);
    const filo = pieza(new THREE.TorusGeometry(0.49, 0.014, 6, 28, Math.PI), toon(CROMO), { x: x * 1.13, y: 0.39, z, borde: 0.004, padre: l }); filo.rotation.y = Math.PI / 2;
    const eje = new THREE.Group(); eje.position.set(x * 1.02, 0.39, z); l.add(eje); ruedas.push(eje);
    const toro = (r, t, col, dx) => { const m = pieza(new THREE.TorusGeometry(r, t, 10, 32), toon(col), { x: dx, y: 0, z: 0, borde: 0.01, padre: eje }); m.rotation.y = Math.PI / 2; return m; };
    const disco = (r, h, col, dx, borde = 0.006) => { const m = tubo(eje, r, r, h, col, dx, 0, 0, borde); m.rotation.z = Math.PI / 2; return m; };
    toro(0.305, 0.085, 0x0b0912, 0); toro(0.22, 0.022, CREMA, s * 0.07); disco(0.2, 0.12, 0x1c1828, 0); disco(0.15, 0.03, CROMO, s * 0.08); disco(0.06, 0.05, CROMO, s * 0.11); bola(eje, 0.035, ORO, s * 0.14, 0, 0, 0.004);
    for (let i = 0; i < 12; i++) { const a = i * 0.5236; bola(eje, 0.017, 0x4a4660, s * 0.1, Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0); }
  }
  for (const x of [-1.0, 1.0]) { caja(l, 0.22, 0.07, 3.55, 0x1a1430, x, 0.33, 0.16, 0.01); caja(l, 0.012, 0.022, 3.5, CROMO, x * 1.112, 0.34, 0.16, 0); }
  // costados: doble filete crema, molduras, manijas, respiraderos y espejos
  for (const s of [-1, 1]) {
    const x = s * 0.975;
    for (const [y, z, d] of [[1.075, -2.0, 2.1], [1.04, 2.3, 2.1]]) { caja(l, 0.008, 0.012, d, CREMA, x, y, z, 0); caja(l, 0.008, 0.006, d, CREMA, x, y - 0.035, z, 0); }
    for (const [z, d] of [[-1.95, 1.9], [2.3, 1.9]]) caja(l, 0.018, 0.045, d, CROMO, x, 0.66, z, 0.004);
    caja(l, 0.03, 0.03, 0.16, CROMO, x * 1.01, 1.0, -1.15, 0.006);
    for (let i = 0; i < 4; i++) caja(l, 0.012, 0.2, 0.035, CROMO, x, 0.86, 1.55 + i * 0.09, 0.003);
    tubo(l, 0.012, 0.012, 0.16, CROMO, s * 1.04, 1.27, 1.74, 0.004).rotation.z = s * 0.9; bola(l, 0.07, CROMO, s * 1.11, 1.34, 1.74, 0.008).scale.set(0.8, 1, 0.55);
    // reflejos de neón sobre la laca
    for (const [y, z, d, col] of [[0.88, -1.9, 1.5, 0x5a4aa8], [0.82, 2.25, 1.1, 0xb0407a], [0.55, 0.4, 1.4, 0x2a7a9a]]) if (s > 0 || Math.abs(z) > 1.2) luzPlana(0.004, 0.012, d, col, s * 0.968, y, z);
  }
  // frente: parrilla de barrotes con marco, faros, defensa y mascota; atrás: aletas y calaveras
  caja(l, 1.0, 0.54, 0.05, 0x120c20, 0, 0.74, 3.6, 0.008);
  for (let i = -8; i <= 8; i++) caja(l, 0.018, 0.5, 0.03, CROMO, i * 0.056, 0.74, 3.635, 0);
  for (const y of [0.48, 1.01]) caja(l, 1.08, 0.045, 0.07, CROMO, 0, y, 3.63, 0.006);
  for (const x of [-0.54, 0.54]) caja(l, 0.045, 0.58, 0.07, CROMO, x, 0.74, 3.63, 0.006);
  for (const z of [-3.36, 3.68]) { suave(2.02, 0.1, 0.14, 0.04, toon(CROMO), 0, 0.4, z); for (const x of [-0.45, 0.45]) suave(0.08, 0.22, 0.17, 0.03, toon(CROMO), x, 0.42, z); }
  tubo(l, 0.035, 0.045, 0.04, CROMO, 0, 1.12, 3.42, 0.004); bola(l, 0.035, ORO, 0, 1.17, 3.42, 0.004); for (const s of [-1, 1]) caja(l, 0.13, 0.012, 0.05, CROMO, s * 0.07, 1.18, 3.4, 0.003).rotation.z = s * 0.4;
  for (const x of [-0.72, 0.72]) {
    const aro = pieza(new THREE.TorusGeometry(0.13, 0.028, 8, 24), toon(CROMO), { x, y: 0.86, z: 3.63, borde: 0.008, padre: l });
    aro.castShadow = false; bola(l, 0.105, 0xfff4c0, x, 0.86, 3.61, 0).material = brillo(0xfff8d8); halo(l, x, 0.86, 3.74, 1.1, 0xfff0b0, 0.7);
    reflector(l, new THREE.Vector3(x, 0.86, 3.66), new THREE.Vector3(x * 1.8, 0.2, 7.6), 0.8, 0xfff0c0, 0.14);
    forma([[-3.34, 1.16], [-2.66, 1.2], [-3.38, 1.4]], 0.08, 0.02, LACA, x * 1.2, 0.012);
    luzPlana(0.09, 0.26, 0.04, 0xff3a50, x * 1.15, 0.9, -3.33); halo(l, x * 1.15, 0.9, -3.42, 0.6, 0xff3048, 0.65);
  }
  caja(l, 0.44, 0.16, 0.02, CREMA, 0, 0.72, -3.34, 0.006);
  // cabina: techo plano de canto curvo, postes y cristales
  forma([[-2.62, 2.0], [-2.52, 2.16, -2.2, 2.18], [1.4, 2.18], [1.7, 2.16, 1.8, 2.02], [1.4, 2.06, 1.0, 2.06], [-2.0, 2.06], [-2.4, 2.05, -2.62, 2.0]], 1.92, 0.05, LACA, 0, 0.02);
  for (const s of [-1, 1]) {
    const x = s * 0.9;
    forma([[-2.62, 1.21], [-2.24, 1.21], [-2.14, 1.75, -1.9, 2.08], [-2.46, 2.08], [-2.64, 1.95, -2.62, 1.21]], 0.1, 0.022, LACA, x, 0.01);
    forma([[1.68, 1.21], [1.82, 1.21], [1.58, 2.08], [1.46, 2.08]], 0.08, 0.018, LACA, x, 0.008);
    for (const z of [-0.93, 0.93]) caja(l, 0.07, 0.86, 0.09, LACA, x, 1.65, z, 0.006);
    // marcos cromados de cada ventana (la puerta queda libre)
    for (const [z, d] of [[-1.62, 1.28], [1.3, 0.66]]) for (const y of [1.25, 2.04]) caja(l, 0.026, 0.026, d, CROMO, s * 0.945, y, z, 0);
    for (let i = 0; i < 3; i++) halo(l, s * 0.99, 2.15, -2 + i * 1.5, 0.1, 0xffb060, 0.9);
  }
  const vidrio = new THREE.MeshBasicMaterial({ color: 0x9ab8ff, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const destello = new THREE.MeshBasicMaterial({ map: pintar(128, 128, (c) => { c.fillStyle = "#ffffff"; for (const [x, w] of [[20, 10], [36, 4], [84, 16]]) { c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x, 128); c.lineTo(x + 40, 0); c.lineTo(x + 40 + w, 0); c.lineTo(x + w, 128); c.fill(); } }), transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const cristal = (w, h, x, y, z, ry, rx = 0) => { for (const mat of [vidrio, destello]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.order = "YXZ"; m.rotation.set(rx, ry, 0); l.add(m); } };
  for (const x of [-0.9, 0.9]) { cristal(1.34, 0.8, x, 1.65, -1.64, Math.PI / 2); cristal(0.66, 0.8, x, 1.65, 1.28, Math.PI / 2); }
  cristal(1.72, 0.88, 0, 1.65, 1.66, 0, -0.27); cristal(1.5, 0.62, 0, 1.68, -2.36, 0);

  /* ---------- por dentro ---------- */
  const PIEL = toon(0xffffff, piel()), MADERA = toon(0xffffff, nogal()), PIEL_CLARA = toon(0xd8a0a8, piel());
  const forro = (w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.order = "YXZ"; m.rotation.set(rx, ry, 0); m.material.side = THREE.DoubleSide; l.add(m); return m; };
  forro(1.72, 3.5, toon(0xffffff, alfombra()), 0, 0.53, -0.7, -Math.PI / 2);
  forro(1.72, 3.5, toon(0x2a1a3a), 0, 2.055, -0.7, Math.PI / 2);
  for (const x of [-0.55, 0, 0.55]) caja(l, 0.025, 0.02, 3.2, ORO, x, 2.04, -0.75, 0); // nervaduras de latón
  for (const z of [-2.1, -1.2, -0.3, 0.6]) caja(l, 1.72, 0.018, 0.025, ORO, 0, 2.042, z, 0);
  tubo(l, 0.17, 0.17, 0.035, ORO, 0, 2.03, -0.75, 0.006); const foco = tubo(l, 0.12, 0.09, 0.04, 0xfff0d0, 0, 2.0, -0.75, 0.004); foco.material = brillo(0xfff0d0); halo(l, 0, 1.96, -0.75, 0.7, 0xffd890, 0.45);
  // paneles de nogal con marco dorado bajo las ventanas
  for (const s of [-1, 1]) for (const [z, d] of [[-1.66, 1.5], [1.28, 0.64]]) {
    const x = s * 0.82;
    forro(d, 0.44, MADERA, x, 1.03, z, 0, Math.PI / 2); forro(d, 0.32, PIEL, x, 0.68, z, 0, Math.PI / 2);
    for (const y of [1.27, 0.84]) caja(l, 0.03, 0.022, d, ORO, x - s * 0.012, y, z, 0);
    suave(0.07, 0.07, d, 0.03, PIEL_CLARA, x - s * 0.03, 1.3, z);
  }
  // asiento trasero: cojines mullidos y respaldo de gajos
  suave(1.62, 0.26, 0.66, 0.1, PIEL, 0, 0.72, -1.98);
  for (let i = -3; i <= 3; i++) suave(0.222, 0.74, 0.2, 0.09, i % 2 ? PIEL : PIEL_CLARA, i * 0.23, 1.22, -2.3);
  for (let i = -3; i <= 3; i++) bola(l, 0.018, ORO, i * 0.23 + 0.115, 1.2, -2.19, 0.003);
  suave(0.3, 0.17, 0.5, 0.07, PIEL_CLARA, 0, 0.93, -1.98); // descansabrazos
  forro(1.72, 0.4, MADERA, 0, 1.0, -2.42);
  // su asiento, a lo largo
  suave(0.52, 0.24, 1.64, 0.1, PIEL, 0.55, 0.72, -0.12);
  for (let i = -3; i <= 3; i++) suave(0.16, 0.62, 0.225, 0.07, i % 2 ? PIEL : PIEL_CLARA, 0.75, 1.14, -0.12 + i * 0.235);
  suave(0.22, 0.28, 0.28, 0.09, toon(0xd8a840), 0.6, 0.98, -0.75).rotation.set(0.1, 0.3, 0.3);
  caja(l, 0.3, 0.012, 0.42, CREMA, 0.5, 0.85, 0.36, 0.004).rotation.y = 0.35; for (let i = 0; i < 5; i++) caja(l, 0.22, 0.004, 0.022, 0x2a2430, 0.5 + i * 0.002, 0.859, 0.26 + i * 0.055, 0).rotation.y = 0.35; // el periódico
  // mampara: madera, marco dorado, ventanilla y sus cortinillas
  forro(1.72, 0.74, MADERA, 0, 0.9, 1.06); for (const x of [-0.68, 0.68]) forro(0.38, 0.76, MADERA, x, 1.65, 1.06);
  caja(l, 1.72, 0.05, 0.08, ORO, 0, 1.275, 1.04, 0.004); caja(l, 1.04, 0.035, 0.05, ORO, 0, 2.0, 1.045, 0); for (const x of [-0.5, 0.5]) caja(l, 0.035, 0.72, 0.05, ORO, x, 1.65, 1.045, 0);
  for (const x of [-0.62, 0, 0.62]) { caja(l, 0.44, 0.46, 0.012, ORO, x, 0.86, 1.05, 0); forro(0.4, 0.42, MADERA, x, 0.86, 1.04); bola(l, 0.022, ORO, x, 0.86, 1.02, 0.004); }
  const chofer = extra(l, "guardia", 7, 0.96, 0.06, 0.74, 1.42); chofer.rotation.y = Math.PI;
  const volante = pieza(new THREE.TorusGeometry(0.22, 0.026, 8, 24), toon(0x2a1a14), { x: 0.06, y: 1.27, z: 1.72, borde: 0.008, padre: l }); volante.rotation.x = -0.5;
  // minibar: mueble con puertas, copas, botellas de cristal y champaña en hielo
  caja(l, 0.34, 0.05, 1.12, 0x5a2c14, -0.64, 0.98, -1.5, 0.01); suave(0.3, 0.42, 1.08, 0.04, MADERA, -0.66, 0.74, -1.5);
  for (const z of [-1.77, -1.23]) { caja(l, 0.012, 0.3, 0.44, ORO, -0.505, 0.74, z, 0); forro(0.4, 0.27, MADERA, -0.497, 0.74, z, 0, Math.PI / 2); bola(l, 0.018, ORO, -0.49, 0.74, z + 0.15, 0.003); }
  const vitreo = (col) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, depthWrite: false });
  for (const [z, col, h] of [[-1.94, 0x3ac080, 0.26], [-1.8, 0xe08a3a, 0.2], [-1.67, 0x8a6ae0, 0.23]]) { const b = tubo(l, 0.045, 0.052, h, col, -0.66, 1.0 + h / 2, z, 0.005); b.material = vitreo(col); tubo(l, 0.016, 0.02, 0.08, col, -0.66, 1.04 + h, z, 0.003).material = vitreo(col); bola(l, 0.022, ORO, -0.66, 1.1 + h, z, 0.003); luzPlana(0.004, h * 0.7, 0.012, 0xffffff, -0.61, 1.0 + h / 2, z + 0.02); }
  for (const z of [-1.46, -1.34]) { tubo(l, 0.038, 0.01, 0.075, 0xd8f0ff, -0.62, 1.11, z, 0.003).material = vitreo(0xd8f0ff); tubo(l, 0.005, 0.005, 0.07, 0xd8f0ff, -0.62, 1.04, z, 0); tubo(l, 0.028, 0.028, 0.006, 0xd8f0ff, -0.62, 1.008, z, 0.002); }
  tubo(l, 0.1, 0.075, 0.15, CROMO, -0.64, 1.08, -1.12, 0.008); const champ = tubo(l, 0.035, 0.045, 0.24, 0x1e5a3a, -0.6, 1.2, -1.12, 0.005); champ.rotation.z = -0.35; tubo(l, 0.018, 0.018, 0.08, ORO, -0.545, 1.34, -1.12, 0.003).rotation.z = -0.35;
  for (let i = 0; i < 6; i++) caja(l, 0.036, 0.036, 0.036, 0xd8f0ff, -0.68 + (i % 3) * 0.035, 1.16, -1.14 + (i % 2) * 0.05, 0.002).rotation.set(i, i * 2, 0);
  // cortinas recogidas que se mecen con el camino
  const paño = cortinaje();
  for (const s of [-1, 1]) for (const z of [-2.16, -1.1]) { crearTela(l, { ancho: 0.34, alto: 0.78, mapa: paño, x: s * 0.84, y: 2.03, z, ry: Math.PI / 2, nx: 6, ny: 10, viento: 0.6, recogida: 0.55 }); caja(l, 0.05, 0.035, 0.36, ORO, s * 0.83, 2.04, z, 0.004); caja(l, 0.06, 0.04, 0.16, ORO, s * 0.82, 1.55, z, 0.003); }
  for (const x of [-0.8, 0.8]) for (let i = 0; i < 9; i++) halo(l, x, 2.0, -2.2 + i * 0.36, 0.09, 0xffa0c8, 0.7);
  const luz = new THREE.PointLight(0xffc090, 1.8, 3.2, 1.6); luz.position.set(-0.1, 1.85, -0.6); l.add(luz);
  /* ---------- la puerta: abre del todo hacia el frente, para bajar sin atravesarla ---------- */
  const puerta = new THREE.Group(); puerta.position.set(-0.96, 0, 0.9); l.add(puerta);
  suave(0.09, 0.78, 1.76, 0.03, toon(LACA), 0, 0.84, -0.9, puerta);
  for (const [y, h, col] of [[0.66, 0.045, CROMO], [1.075, 0.012, CREMA], [1.04, 0.006, CREMA], [1.25, 0.03, CROMO]]) caja(puerta, 0.105, h, 1.72, col, 0, y, -0.9, 0);
  caja(puerta, 0.14, 0.035, 0.2, CROMO, -0.02, 0.99, -1.55, 0.005);
  for (const z of [-0.05, -1.75]) caja(puerta, 0.05, 0.8, 0.05, LACA, 0, 1.64, z, 0.005); caja(puerta, 0.05, 0.05, 1.76, LACA, 0, 2.02, -0.9, 0.005);
  for (const [w, h, y, mat] of [[1.6, 0.36, 1.02, MADERA], [1.6, 0.3, 0.66, PIEL]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(0.052, y, -0.9); m.rotation.y = Math.PI / 2; puerta.add(m); }
  for (const mat of [vidrio, destello]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.74), mat); m.position.set(0, 1.64, -0.9); m.rotation.y = Math.PI / 2; puerta.add(m); }
  // lo quieto se junta en pocas mallas; ruedas y puerta siguen sueltas
  for (const movil of [puerta, ...ruedas]) movil.traverse((o) => (o.userData.vivo = true));
  fusionar(l);
  return {
    grupo: l, abrir: (k) => (puerta.rotation.y = k * 2.55),
    pos: (z) => { l.position.z = z; for (const r of ruedas) r.rotation.x = z / 0.39; },
  };
}
