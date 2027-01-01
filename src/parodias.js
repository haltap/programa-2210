// La galería del 22.10: cuadros famosos, versión gato.
import * as THREE from "three";
import { dibujarMiembro } from "./elenco.js";

const T = "#14101a";
const gato = (i, pose = "quieto") => { const l = document.createElement("canvas"); l.width = 384; l.height = 512; dibujarMiembro(l.getContext("2d"), i, pose); return l; };
const poner = (c, i, x, y, alto, { pose, giro = 0, espejo = false } = {}) => { c.save(); c.translate(x, y); c.rotate(giro); if (espejo) c.scale(-1, 1); c.drawImage(gato(i, pose), -alto * 0.375, -alto, alto * 0.75, alto); c.restore(); };
const forma = (c, d, relleno, borde = 4) => { const p = new Path2D(d); if (relleno) { c.fillStyle = relleno; c.fill(p); } if (borde) { c.strokeStyle = T; c.lineWidth = borde; c.stroke(p); } };
const disco = (c, x, y, r, relleno, borde = 4) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = relleno; c.fill(); if (borde) { c.strokeStyle = T; c.lineWidth = borde; c.stroke(); } };
const fondo = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 512, 480); };
const pez = (c, x, y, s, color) => { c.save(); c.translate(x, y); c.scale(s, s); forma(c, "M-50 0Q-20 -34 30 0Q-20 34 -50 0ZM30 0L56 -24L50 0L56 24Z", color, 4); disco(c, -28, -6, 4, T, 0); c.restore(); };

export const OBRAS = [
  ["La sardina de la memoria", (c) => {
    fondo(c, "#e8b060", "#6a4a3a"); forma(c, "M0 250L80 210L140 260L0 280Z", "#8a6a50"); c.fillStyle = "#4a3428"; c.fillRect(0, 330, 512, 150);
    forma(c, "M40 300h190v90H40z", "#7a5638");
    const reloj = (d, x, y) => { forma(c, d, "#d8d0b8", 5); c.strokeStyle = T; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 22, y - 12); c.moveTo(x, y); c.lineTo(x + 30, y + 4); c.stroke(); };
    reloj("M90 270q70 -20 110 20q10 40 -14 110q-20 30 -24 -10q4 -60 -30 -66q-44 6 -42 -54z", 140, 292);
    reloj("M330 150q50 -30 90 6q14 40 -16 60q-16 70 -34 24q-46 -6 -40 -90z", 376, 176);
    pez(c, 300, 390, 1.5, "#a8b8c8"); poner(c, 16, 400, 420, 200, { giro: 0.25 }); c.fillStyle = "#e9dfc4"; c.font = '20px "Special Elite"'; c.fillText("22:10", 120, 250);
  }],
  ["La michi de la perla", (c) => {
    fondo(c, "#0e1216", "#0e1216"); poner(c, 4, 256, 700, 680);
    forma(c, "M150 150Q256 50 362 150Q300 118 256 130Q210 118 150 150Z", "#2a6a9a", 5); forma(c, "M330 140Q420 190 392 340L352 320Q372 220 318 168Z", "#d8b040", 5);
    disco(c, 352, 318, 22, "#e8f0f4"); disco(c, 344, 310, 6, "#fff", 0);
  }],
  ["La gran ola de leche", (c) => {
    fondo(c, "#e8d8b4", "#c8b48a"); forma(c, "M250 330L300 270L350 330Z", "#5a6a90");
    const ola = (d) => forma(c, d, "#2a4a7a", 6);
    ola("M0 480V260Q60 60 240 80Q340 100 320 190Q296 130 240 160Q180 210 260 300Q330 380 512 300V480Z");
    for (let i = 0; i < 26; i++) { const a = i / 26; disco(c, 60 + Math.sin(a * 3.6) * 250, 250 - Math.sin(a * 3) * 170, 7 + (i % 4) * 3, "#f4f0e4", 2); }
    for (const y of [330, 372, 420]) { c.strokeStyle = "#f4f0e4"; c.lineWidth = 7; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(140, y - 50, 300, y + 60, 512, y - 20); c.stroke(); }
    forma(c, "M190 400q90 40 190 -6l-20 40h-150z", "#a87a48", 5); poner(c, 13, 285, 404, 130, { pose: "arriba" });
  }],
  ["Gótico michino", (c) => {
    fondo(c, "#b8c8d0", "#8a9a80"); forma(c, "M110 250L256 80L402 250Z", "#d8d0c0", 5); forma(c, "M150 240h212v200H150z", "#e4dcc8", 5);
    forma(c, "M228 150q28 -40 56 0v70h-56z", "#4a5a68", 5);
    poner(c, 9, 340, 500, 330); poner(c, 4, 180, 500, 310);
    c.strokeStyle = T; c.lineWidth = 9; c.beginPath(); c.moveTo(262, 480); c.lineTo(262, 280); c.stroke();
    c.lineWidth = 6; for (const x of [238, 262, 286]) { c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 280); c.stroke(); } c.beginPath(); c.moveTo(236, 282); c.lineTo(288, 282); c.stroke();
  }],
  ["El hijo del michi", (c) => {
    fondo(c, "#9ab0bc", "#c8ccc0"); c.fillStyle = "#3a5a68"; c.fillRect(0, 300, 512, 80); forma(c, "M0 378h512v102H0z", "#8a8478");
    poner(c, 12, 256, 520, 420);
    forma(c, "M176 120q4 -70 80 -70t80 70z", "#17141d", 5); forma(c, "M140 118h232v22H140z", "#17141d", 5);
    pez(c, 262, 236, 1.9, "#7aa848"); forma(c, "M292 196q28 -30 50 -8q-26 20 -50 8z", "#4a8a3a", 3);
  }],
  ["Sopa de atún", (c) => {
    const tonos = ["#b8361f", "#1f6f6a", "#d8a22c", "#5a2a6a"];
    tonos.forEach((col, k) => {
      const x = (k % 2) * 256, y = Math.floor(k / 2) * 240; c.fillStyle = ["#f0d8c0", "#d8ecd8", "#f4e4a8", "#e4d0e8"][k]; c.fillRect(x, y, 256, 240);
      forma(c, `M${x + 66} ${y + 40}h124v170q-62 22 -124 0z`, "#ece8e0", 5); forma(c, `M${x + 66} ${y + 40}h124v66h-124z`, col, 5);
      forma(c, `M${x + 66} ${y + 40}q62 -22 124 0q-62 22 -124 0z`, "#b8b4bc", 5);
      c.fillStyle = "#fff4e0"; c.font = '700 30px "Playfair Display"'; c.textAlign = "center"; c.fillText("ATÚN", x + 128, y + 90);
      pez(c, x + 120, y + 156, 0.9, col);
    });
  }],
  ["Napoleón y la aspiradora", (c) => {
    fondo(c, "#4a4458", "#a89a80"); forma(c, "M0 480L0 360L190 250L300 330L512 200V480Z", "#6a5a48", 5);
    forma(c, "M150 130Q40 180 60 330Q120 290 190 300Z", "#b8361f", 5);
    poner(c, 14, 262, 372, 290, { giro: -0.28, pose: "arriba" });
    c.save(); c.translate(270, 386); c.rotate(-0.28); forma(c, "M-130 0q0 -34 130 -34t130 34q0 34 -130 34t-130 -34z", "#2a2632", 6); disco(c, 0, -10, 14, "#6af0a0"); c.restore();
    forma(c, "M178 118q74 -66 160 -20q-80 -6 -160 20z", "#17141d", 5);
  }],
  ["Michi saliendo de la tina", (c) => {
    fondo(c, "#a8d0d8", "#4a8a9a");
    for (const y of [370, 410, 450]) { c.strokeStyle = "#ffffff88"; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 512; x += 32) c.quadraticCurveTo(x + 16, y - 14, x + 32, y); c.stroke(); }
    forma(c, "M256 470Q80 460 60 300Q110 310 130 270Q170 300 196 250Q228 292 256 244Q284 292 316 250Q342 300 382 270Q402 310 452 300Q432 460 256 470Z", "#e8a8a0", 6);
    for (let i = -3; i <= 3; i++) { c.strokeStyle = "#b86a6a"; c.lineWidth = 5; c.beginPath(); c.moveTo(256, 462); c.lineTo(256 + i * 58, 290); c.stroke(); }
    poner(c, 6, 256, 420, 340); forma(c, "M196 300q60 26 120 0l14 110q-74 30 -148 0z", "#f4ece0", 5);
    for (let i = 0; i < 12; i++) disco(c, 40 + ((i * 97) % 440), 60 + ((i * 53) % 190), 6 + (i % 4) * 4, "#ffffff99", 2);
  }],
  ["Noctámbulos del 22.10", (c) => {
    fondo(c, "#0e1a2a", "#0a1018"); forma(c, "M30 130H482V370H30Z", "#d8c878", 6); forma(c, "M30 130H482V170H30Z", "#2a4a44", 5);
    c.fillStyle = "#e9dfc4"; c.font = '24px "Special Elite"'; c.textAlign = "center"; c.fillText("CAFÉ · ABIERTO TARDE", 256, 158);
    poner(c, 3, 140, 350, 150); poner(c, 11, 230, 350, 150); poner(c, 1, 390, 350, 170, { espejo: true });
    forma(c, "M60 310H330V370H60Z", "#7a3a24", 5); for (const x of [180, 272]) forma(c, `M${x} 292h18v18h-18z`, "#f0ece4", 3);
    c.strokeStyle = T; c.lineWidth = 7; for (const x of [30, 350, 482]) { c.beginPath(); c.moveTo(x, 130); c.lineTo(x, 370); c.stroke(); }
    forma(c, "M0 370h512v110H0z", "#1a2630");
  }],
];

const hechas = new Map();
export function obra(i) {
  if (hechas.has(i)) return hechas.get(i);
  const [titulo, pintar] = OBRAS[i];
  const l = document.createElement("canvas"); l.width = 512; l.height = 560;
  const c = l.getContext("2d"); c.lineJoin = c.lineCap = "round";
  c.save(); c.beginPath(); c.rect(0, 0, 512, 480); c.clip(); pintar(c); c.restore();
  c.strokeStyle = "#00000030"; c.lineWidth = 1.4; for (let k = -480; k < 512; k += 9) { c.beginPath(); c.moveTo(k, 480); c.lineTo(k + 480, 0); c.stroke(); } // trama de plumilla
  c.fillStyle = "#e9dfc4"; c.fillRect(0, 480, 512, 80); c.strokeStyle = T; c.lineWidth = 6; c.strokeRect(3, 3, 506, 554); c.strokeRect(0, 480, 512, 0);
  c.fillStyle = "#2a1020"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = 'italic 500 34px "Playfair Display", serif'; c.fillText(titulo, 256, 522, 480);
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  hechas.set(i, t);
  return t;
}

// marco dorado de dos molduras con su lamparita
export function colgarObra(padre, i, ancho, x, y, z, ry = 0, ladeo = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, ladeo); padre.add(g);
  const alto = ancho * (560 / 512);
  for (const [m, d, col] of [[0.2, 0.05, 0x8a6a30], [0.1, 0.07, 0xd8b868], [0.03, 0.08, 0x2a1a14]]) {
    const marco = new THREE.Mesh(new THREE.BoxGeometry(ancho + m, alto + m, d), new THREE.MeshBasicMaterial({ color: col }));
    g.add(marco);
  }
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: obra(i), color: 0xdcd4d4 })); hoja.position.z = 0.045;
  const lampara = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.5, 0.05, 0.14), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); lampara.position.set(0, alto / 2 + 0.2, 0.12);
  g.add(hoja, lampara);
  return g;
}
