// Carteles del camerino: una parodia de las series de ponis, con potros propios de la casa.
import * as THREE from "three";
import { figura, ovalo, linea, envejecer, rayarBordes } from "./grabado.js";
import { materia } from "./materia.js";

const T = "#140c16";

// un potro de cómic: silueta angulosa y estilizada, celda de sombra, rayado a pluma y crin de llamas
function forma(c, d, col, sombra = null, g = 3) {
  const p = new Path2D(d);
  c.fillStyle = col; c.fill(p);
  if (sombra) { // media figura en sombra dura, con su rayado
    c.save(); c.clip(p);
    c.fillStyle = sombra; c.beginPath(); c.moveTo(-130, 16); c.lineTo(140, -34); c.lineTo(140, 130); c.lineTo(-130, 130); c.fill();
    c.strokeStyle = "#140c1670"; c.lineWidth = 1.1; for (let x = -160; x < 160; x += 6) { c.beginPath(); c.moveTo(x, 130); c.lineTo(x + 76, -4); c.stroke(); }
    c.strokeStyle = "#ffffff55"; c.lineWidth = 2.4; c.translate(-2.5, 3.5); c.stroke(p);
    c.restore();
  }
  c.strokeStyle = T; c.lineWidth = g; c.lineJoin = "miter"; c.miterLimit = 3; c.stroke(p);
}
const pelos = (c, trazos, col, g = 1.4) => { c.strokeStyle = col; c.lineWidth = g; for (const d of trazos) c.stroke(new Path2D(d)); };

function potro(c, x, y, s, { pelo, sombra, crin, crin2, ojo, cuerno, alas, camaron }, mira = 1) {
  c.save(); c.translate(x, y); c.scale(s * mira, s); c.lineCap = "round";
  const oscuro = sombra + "d0";
  // cola de latigazos
  forma(c, "M-40 -10L-66 -30L-92 -22L-76 -14L-104 2L-80 4L-110 34L-82 24L-92 62L-70 40L-66 72L-56 36L-44 48L-48 18L-34 8Z", crin, oscuro);
  forma(c, "M-46 -4L-70 -8L-64 2L-86 18L-66 16L-76 40L-58 24L-54 40L-46 14Z", crin2);
  if (alas) forma(c, "M-8 -14L-46 -74L-18 -62L-22 -92L0 -66L10 -96L18 -62L38 -80L28 -48L46 -52L22 -12Z", "#f4ecff", "#b8a0e0c0");
  // patas largas con corvejón y casco partido; primero las de atrás
  for (const [d, col] of [["M-30 4L-44 30L-34 44L-40 66L-28 68L-22 44L-28 32L-14 12Z", sombra], ["M22 6L30 34L26 66L38 68L42 34L40 8Z", sombra],
    ["M-42 -2L-52 26L-38 44L-46 70L-32 72L-24 44L-32 30L-16 14Z", pelo], ["M30 2L46 28L46 46L58 68L70 64L58 42L60 24L46 -4Z", pelo]]) forma(c, d, col, col === pelo ? oscuro : null, 2.6);
  for (const d of ["M-42 64L-49 78L-28 78L-30 66Z", "M-48 68L-54 82L-32 82L-33 70Z", "M25 64L22 78L42 78L38 66Z", "M56 66L60 80L78 74L70 62Z"]) forma(c, d, "#2a1830", null, 2.4);
  // tronco: pecho alto, vientre recogido y grupa en punta
  forma(c, "M-46 -8Q-38 -26 -12 -18Q8 -10 30 -22L52 -14Q62 2 48 16Q30 24 14 14Q-4 6 -22 20Q-42 24 -50 8Z", pelo, oscuro);
  if (camaron) for (let i = 0; i < 5; i++) forma(c, `M${-34 + i * 15} -20L${-24 + i * 15} 0L${-36 + i * 15} 20L${-30 + i * 15} 0Z`, sombra, null, 1.5);
  pelos(c, ["M-40 -2l8 10", "M-34 -8l9 12", "M36 -8l8 12", "M30 -4l6 10", "M44 -8l6 9", "M-4 6l10 6"], "#140c16aa");
  // cuello arqueado y cabeza de perfil: frente recta, quijada marcada y hocico fino
  forma(c, "M24 -18Q30 -46 44 -66L66 -62Q54 -38 54 -10Z", pelo, oscuro);
  forma(c, "M40 -70L48 -88L68 -86L84 -70L104 -54L108 -44L100 -36L86 -40L72 -40L58 -46L44 -54Z", pelo, oscuro);
  forma(c, "M48 -82L42 -116L60 -90Z", pelo, null, 2.4); forma(c, "M49 -88L47 -104L55 -92Z", "#e0608a", null, 1);
  if (cuerno) { forma(c, "M66 -86L92 -128L76 -82Z", "#ffe08a", "#c89030c0", 2.4); pelos(c, ["M69 -92l9 3", "M74 -101l7 3", "M80 -110l5 2"], "#7a5010", 1.8); }
  if (camaron) pelos(c, ["M70 -82Q104 -140 44 -132", "M76 -78Q128 -118 96 -140"], "#ff9a70", 2.4);
  // ojo rasgado, con iris partido y párpado pesado
  forma(c, "M60 -72Q72 -80 84 -66Q74 -58 62 -62Z", "#fff8ee", null, 2);
  c.save(); c.clip(new Path2D("M60 -72Q72 -80 84 -66Q74 -58 62 -62Z"));
  forma(c, "M70 -80L80 -68L74 -58L67 -68Z", ojo, null, 1); forma(c, "M73 -74L76 -68L73 -62L71 -68Z", T, null, 0.5); c.restore();
  pelos(c, ["M58 -72Q72 -82 86 -66", "M62 -76l-6 -7", "M68 -79l-3 -8", "M75 -78l0 -8"], T, 2.8);
  c.fillStyle = "#fff"; c.fillRect(74.5, -73, 3, 3);
  forma(c, "M99 -50l5 2l-3 5z", T, null, 0.5); pelos(c, ["M84 -42Q96 -38 104 -43"], T, 1.8); pelos(c, ["M62 -52l14 4", "M60 -57l10 3"], "#140c1690");
  // crin en llamaradas y flequillo sobre la frente
  forma(c, "M56 -90L30 -104L34 -90L6 -88L24 -76L-6 -58L20 -58L-4 -32L22 -40L8 -10L30 -30L28 -12Q40 -40 42 -54Q44 -72 62 -82Z", crin, oscuro);
  forma(c, "M54 -84L30 -86L40 -78L16 -62L34 -64L20 -40L36 -50L34 -34Q40 -62 56 -78Z", crin2);
  forma(c, "M54 -90Q74 -102 86 -86L96 -66L80 -80L82 -68L68 -84Z", crin, null, 2.4);
  pelos(c, ["M44 -88Q26 -80 14 -68", "M40 -70Q26 -58 12 -42", "M62 -92Q76 -92 84 -80", "M-62 6Q-78 22 -82 44"], "#ffffff77", 1.6);
  c.restore();
}

const LILA = { pelo: "#b48ae0", sombra: "#7a54a8", crin: "#2a1e5a", crin2: "#e85aa0", ojo: "#7a3ab0", cuerno: true };
const ROSA = { pelo: "#f48ab4", sombra: "#b8507c", crin: "#ffd060", crin2: "#fff0b0", ojo: "#2a8ac0", alas: true };
const GAMBA = { pelo: "#ff8a5a", sombra: "#c8502c", crin: "#3ac0b0", crin2: "#a8f0e0", ojo: "#2a2a6a", camaron: true };

const CARTELES = [
  { arriba: "MI PEQUEÑO", titulo: "MAULLIPONY", lema: "La amistad es sospechosa", fondo: ["#3a1670", "#c8508a"], letra: "#ffe08a", escena(c) { potro(c, 66, 260, 0.78, ROSA); potro(c, 240, 268, 0.74, GAMBA, -1); potro(c, 138, 300, 1.12, LILA); } },
  { arriba: "LA GALOPADA DEL", titulo: "CAMARÓN", lema: "Corre de lado y llega primero", fondo: ["#06283a", "#1c7a80"], letra: "#ffb088", escena(c) { potro(c, 140, 286, 1.38, GAMBA); for (let i = 0; i < 6; i++) linea(c, `M12 ${210 + i * 26}h${34 + (i % 3) * 16}`, "#a8f0e0", 3); } },
  { arriba: "NOCHE DE", titulo: "CRINES", lema: "Dos potras y ningún sueño", fondo: ["#0c0828", "#5a2478"], letra: "#f4d8ff", escena(c) { figura(c, "M150 128L170 168L212 178L178 204L186 250L150 226L114 250L122 204L88 178L130 168Z", "#fff0c0", 3); potro(c, 72, 292, 0.98, LILA); potro(c, 228, 292, 0.98, ROSA, -1); } },
];

const hechos = new Map();
function textura(i) {
  if (hechos.has(i)) return hechos.get(i);
  const p = CARTELES[i], l = document.createElement("canvas"); l.width = 540; l.height = 792;
  const c = l.getContext("2d"); c.scale(1.8, 1.8); c.lineJoin = c.lineCap = "round";
  const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, p.fondo[0]); g.addColorStop(1, p.fondo[1]); c.fillStyle = g; c.fillRect(0, 0, 300, 440);
  c.fillStyle = "#ffffff12"; for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.283; c.beginPath(); c.moveTo(150, 240); c.arc(150, 240, 420, a, a + 0.17); c.fill(); }
  for (let k = 0; k < 40; k++) { const x = (k * 89) % 290 + 5, y = (k * 53) % 300 + 20; linea(c, `M${x - 4} ${y}h8M${x} ${y - 4}v8`, "#fff4d0", 1.2); }
  figura(c, "M-6 346Q70 300 150 338Q226 300 306 340V446H-6Z", "#1a0e2a", 3);
  p.escena(c);
  c.textAlign = "center";
  const letrero = (t, y, px, col) => { c.font = `${px}px "Bangers", sans-serif`; c.lineWidth = px * 0.22; c.strokeStyle = T; c.strokeText(t, 150, y, 268); c.fillStyle = col; c.fillText(t, 150, y, 268); };
  letrero(p.arriba, 40, 28, "#fff4e0"); letrero(p.titulo, 100, 60, p.letra);
  figura(c, "M14 390Q150 378 286 390L284 416Q150 405 16 416Z", "#f0e0bc", 2.4);
  c.fillStyle = "#2a1208"; c.font = 'italic 700 15px "Playfair Display", serif'; c.fillText(p.lema, 150, 404, 256);
  rayarBordes(c, 300, 440, 0.5);
  envejecer(c, 300, 440, i + 31);
  materia(c, { tela: 0.022, pincel: 0.18, mancha: 0.24 });
  linea(c, "M9 10Q150 7 291 9Q293 220 290 431Q150 434 10 430Q7 220 9 10Z", "#f0d890", 2.4);
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  hechos.set(i, t); return t;
}
export function colgarPotro(padre, i, ancho, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; padre.add(g);
  const alto = ancho * (440 / 300);
  for (const [m, d, col] of [[0.1, 0.03, 0x8a3a7a], [0.05, 0.045, 0xe0bc6a]]) g.add(new THREE.Mesh(new THREE.BoxGeometry(ancho + m, alto + m, d), new THREE.MeshBasicMaterial({ color: col })));
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: textura(i), color: 0xe8e0e4 })); hoja.position.z = 0.027; g.add(hoja);
  return g;
}
