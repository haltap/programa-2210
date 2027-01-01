// Carteles del camerino: una parodia de las series de ponis, con potros propios de la casa.
import * as THREE from "three";
import { figura, ovalo, linea, envejecer } from "./grabado.js";

const T = "#140c16";

// un potro de dibujos: patas con casco, crin y cola en mechones que terminan en punta
function potro(c, x, y, s, { pelo, sombra, crin, crin2, ojo, cuerno, alas, camaron }, mira = 1) {
  c.save(); c.translate(x, y); c.scale(s * mira, s);
  const mechon = (d, col) => figura(c, d, col, 2.6);
  mechon("M-46 -6C-92 -22 -96 30 -74 58C-82 40 -66 36 -62 50C-62 24 -44 26 -38 10Z", crin); // cola
  mechon("M-50 2C-80 0 -84 34 -66 44C-70 26 -54 24 -42 12Z", crin2);
  for (const [px, col] of [[-30, sombra], [18, sombra], [-14, pelo], [36, pelo]]) { figura(c, `M${px - 8} 12L${px - 9} 58L${px + 9} 58L${px + 10} 10Z`, col, 2.6); figura(c, `M${px - 10} 56L${px - 12} 68L${px + 12} 68L${px + 10} 56Z`, T, 1.5); }
  if (alas) mechon("M-14 -12C-40 -70 -2 -78 6 -46C12 -66 30 -56 22 -34C36 -42 36 -20 20 -8Z", "#f4ecff");
  ovalo(c, 0, 8, 48, 28, pelo, 3);
  if (camaron) for (let i = 0; i < 5; i++) linea(c, `M${-30 + i * 13} -15Q${-22 + i * 13} 8 ${-30 + i * 13} 32`, sombra, 3); // los anillos del camarón
  figura(c, "M22 -4Q26 -44 44 -50L64 -38Q54 -12 46 12Z", pelo, 2.6); // cuello
  figura(c, "M30 -66Q52 -86 72 -66Q82 -56 96 -52Q102 -38 88 -32Q70 -28 58 -34Q30 -34 30 -66Z", pelo, 3); // cabeza y hocico
  figura(c, "M38 -72L36 -100L56 -80Z", pelo, 2.6); figura(c, "M42 -78L41 -91L51 -81Z", "#ff8ab0", 1);
  if (cuerno) { figura(c, "M58 -78L74 -116L70 -74Z", "#ffe08a", 2.4); for (let i = 0; i < 3; i++) linea(c, `M${61 + i * 3} ${-86 - i * 9}l9 3`, "#b8862e", 1.6); }
  if (camaron) for (const k of [0, 1]) linea(c, `M${56 + k * 6} -78Q${90 + k * 14} -130 ${40 - k * 30} -${118 + k * 10}`, "#ff9a70", 2.2); // antenas
  ovalo(c, 60, -56, 11, 14, "#fff8ee", 2.4); ovalo(c, 63, -55, 7, 10, ojo); ovalo(c, 64, -54, 4, 6, T); ovalo(c, 60, -60, 3, 3.5, "#ffffff");
  for (const k of [0, 1, 2]) linea(c, `M${54 + k * 6} -69l${-2 + k * 3} -7`, T, 2); // pestañas
  ovalo(c, 90, -46, 2, 3, T); linea(c, "M76 -38Q84 -34 92 -39", T, 2); ovalo(c, 72, -42, 6, 3.4, "#ff6a9088");
  mechon("M52 -80C20 -96 -6 -62 8 -30C2 -26 -6 -14 -14 -4C14 -8 28 -20 30 -40C36 -52 36 -70 62 -72Z", crin); // crin
  mechon("M46 -76C28 -74 16 -54 18 -34C28 -40 32 -52 34 -60C40 -68 46 -70 54 -72Z", crin2);
  mechon("M52 -80C64 -90 80 -82 80 -68C72 -76 64 -74 56 -72Z", crin); // flequillo
  c.restore();
}

const LILA = { pelo: "#b48ae0", sombra: "#7a54a8", crin: "#2a1e5a", crin2: "#e85aa0", ojo: "#7a3ab0", cuerno: true };
const ROSA = { pelo: "#f48ab4", sombra: "#b8507c", crin: "#ffd060", crin2: "#fff0b0", ojo: "#2a8ac0", alas: true };
const GAMBA = { pelo: "#ff8a5a", sombra: "#c8502c", crin: "#3ac0b0", crin2: "#a8f0e0", ojo: "#2a2a6a", camaron: true };

const CARTELES = [
  { arriba: "MI PEQUEÑO", titulo: "MAULLIPONY", lema: "La amistad es sospechosa", fondo: ["#3a1670", "#c8508a"], letra: "#ffe08a", escena(c) { potro(c, 78, 282, 0.9, ROSA); potro(c, 226, 290, 0.86, GAMBA, -1); potro(c, 140, 318, 1.12, LILA); } },
  { arriba: "LA GALOPADA DEL", titulo: "CAMARÓN", lema: "Corre de lado y llega primero", fondo: ["#06283a", "#1c7a80"], letra: "#ffb088", escena(c) { potro(c, 130, 292, 1.7, GAMBA); for (let i = 0; i < 6; i++) linea(c, `M12 ${210 + i * 26}h${34 + (i % 3) * 16}`, "#a8f0e0", 3); } },
  { arriba: "NOCHE DE", titulo: "CRINES", lema: "Dos potras y ningún sueño", fondo: ["#0c0828", "#5a2478"], letra: "#f4d8ff", escena(c) { ovalo(c, 150, 190, 62, 62, "#fff0c0"); potro(c, 82, 296, 1.05, LILA); potro(c, 222, 296, 1.05, ROSA, -1); } },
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
  envejecer(c, 300, 440, i + 31);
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
