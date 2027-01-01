// Carteles de cine gatunos: parodias hechas en casa para la fachada, la recepción y el camerino.
const T = "#140c16";

// cabeza de gato de cartel: orejas, ojos grandes y hocico
export function cabezaGato(c, x, y, r, pelo, ojo = "#ffd040") {
  const forma = (d, col, g = r * 0.07) => { c.beginPath(); d.forEach(([px, py], i) => (i ? c.lineTo(x + px * r, y + py * r) : c.moveTo(x + px * r, y + py * r))); c.closePath(); c.fillStyle = col; c.fill(); if (g) { c.lineWidth = g; c.strokeStyle = T; c.lineJoin = "round"; c.stroke(); } };
  const disco = (px, py, rx, ry, col) => { c.beginPath(); c.ellipse(x + px * r, y + py * r, rx * r, ry * r, 0, 0, 7); c.fillStyle = col; c.fill(); };
  for (const k of [-1, 1]) { forma([[k * 0.95, -0.2], [k * 0.82, -1.15], [k * 0.22, -0.72]], pelo); forma([[k * 0.75, -0.42], [k * 0.72, -0.9], [k * 0.4, -0.68]], "#8a4a62", 0); }
  disco(0, 0, 1.06, 0.9, T); disco(0, 0, 1, 0.84, pelo);
  for (const k of [-1, 1]) { disco(k * 0.42, -0.08, 0.3, 0.32, T); disco(k * 0.42, -0.08, 0.24, 0.26, ojo); disco(k * 0.4, -0.06, 0.08, 0.2, T); disco(k * 0.34, -0.17, 0.07, 0.07, "#fff"); }
  disco(-0.18, 0.4, 0.22, 0.16, "#e8dcd0"); disco(0.18, 0.4, 0.22, 0.16, "#e8dcd0"); forma([[-0.1, 0.25], [0.1, 0.25], [0, 0.36]], "#c05a74", 0);
  c.strokeStyle = "#f4ecdc"; c.lineWidth = Math.max(1, r * 0.035); for (const k of [-1, 1]) for (const d of [-0.1, 0.1, 0.28]) { c.beginPath(); c.moveTo(x + k * 0.4 * r, y + (0.38 + d * 0.3) * r); c.lineTo(x + k * 1.35 * r, y + (0.32 + d) * r); c.stroke(); }
}

const CARTELES = [
  { titulo: ["EL", "PADRIGATO"], lema: "Una oferta de atún que no rechazará", fondo: ["#1a0f14", "#3a1a20"], letra: "#e8d8b0", arte(c) { cabezaGato(c, 150, 218, 66, "#3a3440"); c.fillStyle = "#0e0a10"; c.fillRect(70, 276, 160, 80); c.fillStyle = "#f0e8dc"; c.beginPath(); c.moveTo(126, 276); c.lineTo(174, 276); c.lineTo(150, 330); c.fill(); c.fillStyle = "#c8203c"; c.beginPath(); c.arc(190, 304, 13, 0, 7); c.fill(); } },
  { titulo: ["MIAUTRIX"], lema: "¿Croqueta roja o croqueta azul?", fondo: ["#02140a", "#0a3a1c"], letra: "#8affa0", arte(c) { c.font = "16px monospace"; c.fillStyle = "#3adc6a66"; for (let i = 0; i < 90; i++) c.fillText("ﾐ01ｱ7ﾆ"[i % 7], 14 + (i * 53) % 272, 110 + (i * 37) % 250); cabezaGato(c, 150, 225, 70, "#16181c", "#8affa0"); c.fillStyle = "#050608"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(150 + k * 30, 218, 26, 15, 0, 0, 7); c.fill(); } c.fillRect(140, 214, 20, 5); c.fillStyle = "#d8304c"; c.fillRect(80, 320, 40, 20); c.fillStyle = "#3a80e0"; c.fillRect(180, 320, 40, 20); } },
  { titulo: ["SARDINA"], lema: "Vamos a necesitar una lata más grande", fondo: ["#7ac0d8", "#0c2c5a"], letra: "#ffffff", arte(c) { c.fillStyle = "#0c2c5acc"; c.fillRect(0, 190, 300, 180); cabezaGato(c, 150, 168, 38, "#c8803c"); c.fillStyle = "#c8d4dc"; c.beginPath(); c.moveTo(70, 370); c.quadraticCurveTo(90, 250, 150, 222); c.quadraticCurveTo(210, 250, 230, 370); c.fill(); c.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(108 + i * 12, 268); c.lineTo(114 + i * 12, 288); c.lineTo(120 + i * 12, 268); c.fill(); } c.fillStyle = "#101820"; c.beginPath(); c.arc(116, 250, 8, 0, 7); c.arc(184, 250, 8, 0, 7); c.fill(); } },
  { titulo: ["VOLVER", "AL SOFÁ"], lema: "Salió a las 22:10 y todavía no llega", fondo: ["#1a1440", "#c8541c"], letra: "#ffd040", arte(c) { c.strokeStyle = "#ffd04088"; c.lineWidth = 5; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(150, 240); c.lineTo(150 + Math.cos(i * 0.524) * 200, 240 + Math.sin(i * 0.524) * 200); c.stroke(); } c.fillStyle = "#f0e8d0"; c.beginPath(); c.arc(150, 240, 96, 0, 7); c.fill(); c.strokeStyle = T; c.lineWidth = 7; c.stroke(); cabezaGato(c, 150, 252, 56, "#8a8698", "#f08030"); c.beginPath(); c.moveTo(150, 240); c.lineTo(112, 180); c.moveTo(150, 240); c.lineTo(174, 168); c.strokeStyle = "#14101866"; c.stroke(); } },
  { titulo: ["LA GUERRA DE", "LOS BIGOTES"], lema: "Que la siesta lo acompañe", fondo: ["#05061a", "#1c1440"], letra: "#ffe070", arte(c) { c.fillStyle = "#fff"; for (let i = 0; i < 60; i++) c.fillRect((i * 97) % 300, (i * 61) % 400, 2, 2); for (const [x, col] of [[60, "#5ac8ff"], [240, "#ff5a6a"]]) { c.strokeStyle = col; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); c.moveTo(150, 330); c.lineTo(x, 130); c.stroke(); c.shadowBlur = 0; } cabezaGato(c, 150, 240, 62, "#e8dcc8", "#5ac8ff"); cabezaGato(c, 232, 310, 30, "#2a2630", "#ff5a6a"); } },
  { titulo: ["CANTANDO", "BAJO EL SILLÓN"], lema: "Nadie lo va a sacar de ahí", fondo: ["#e8b848", "#7a2a4a"], letra: "#1a0c14", arte(c) { c.fillStyle = "#c8203c"; c.beginPath(); c.arc(150, 190, 90, Math.PI, 0); c.fill(); c.strokeStyle = T; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(150, 190); c.lineTo(150, 290); c.stroke(); cabezaGato(c, 150, 262, 54, "#d8a860", "#3a8a5a"); c.fillStyle = "#4a1c34"; c.fillRect(40, 312, 220, 34); c.fillRect(34, 290, 30, 60); c.fillRect(236, 290, 30, 60); } },
];
export const CUANTOS = CARTELES.length;

// un cartel de 300×440, escalado a donde haga falta
export function dibujarPoster(c, i, x = 0, y = 0, w = 300) {
  const p = CARTELES[i % CARTELES.length];
  c.save(); c.translate(x, y); c.scale(w / 300, w / 300);
  c.beginPath(); c.rect(0, 0, 300, 440); c.clip();
  const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, p.fondo[0]); g.addColorStop(1, p.fondo[1]); c.fillStyle = g; c.fillRect(0, 0, 300, 440);
  p.arte(c);
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = p.letra;
  c.font = '15px "Special Elite", monospace'; c.fillText("SALA 22.10 PRESENTA", 150, 30, 270);
  p.titulo.forEach((t, k) => { c.font = `${p.titulo.length > 1 ? 40 : 58}px "Anton", Impact, sans-serif`; c.fillText(t, 150, 74 + k * 44, 272); });
  c.fillStyle = "#0a0610cc"; c.fillRect(0, 376, 300, 64); c.fillStyle = "#f0e6d0"; c.font = 'italic 17px "Playfair Display", Georgia, serif'; c.fillText(p.lema, 150, 402, 280); c.font = '11px "Special Elite", monospace'; c.fillText("★ ★ ★ ★ ★   APTA PARA TODO MININO", 150, 424, 270);
  c.strokeStyle = "#e8d8b0"; c.lineWidth = 6; c.strokeRect(9, 9, 282, 422);
  c.restore();
}
