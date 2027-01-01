// La ciudad del ventanal: cielo nublado y tres distancias con perspectiva atmosférica.
import { lienzo } from "./tinta.js";

const azarDe = (semilla) => { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const halo = (c, x, y, r, color) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + "00"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

export const cielo = () => lienzo(1024, 512, (c, W, H) => {
  const azar = azarDe(5), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#080a20"); g.addColorStop(0.55, "#1e1c44"); g.addColorStop(0.82, "#4a2a58"); g.addColorStop(1, "#8a4a5c");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 380; i++) { c.fillStyle = "#e9dfc4" + (azar() > 0.75 ? "cc" : "4c"); const t = azar() > 0.95 ? 3 : 1.6; c.fillRect(azar() * W, azar() * H * 0.62, t, t); }
  halo(c, 760, 96, 130, "#f0e2c055"); c.fillStyle = "#eee2c4"; c.beginPath(); c.arc(760, 96, 34, 0, 7); c.fill();
  for (const [x, y, r] of [[750, 88, 8], [772, 104, 6], [756, 112, 4]]) { c.fillStyle = "#c8bc9c88"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // nubes: muchas manchas suaves, sin bordes
  for (let n = 0; n < 16; n++) { const x = azar() * W, y = 40 + azar() * 250, w = 90 + azar() * 170, tono = y > 180 ? "#8a5a82" : "#4a4a7c"; for (let i = 0; i < 16; i++) { c.save(); c.translate(x + (azar() - 0.5) * w, y + (azar() - 0.5) * 22); c.scale(2.4, 0.7); halo(c, 0, 0, 16 + azar() * 18, tono + "2a"); c.restore(); } }
  halo(c, 512, H + 60, 460, "#ffb07848");
});

// nivel 0 = lejos, 1 = en medio, 2 = cerca
export const torres = (semilla, alto, nivel) => lienzo(2048, 768, (c, W, H) => {
  const azar = azarDe(semilla);
  const base = [["#2a2a58", "#33305e"], ["#1d1a3c", "#282044"], ["#1a1220", "#2c1c28"]][nivel];
  const borde = ["#3a3a6c", "#0c0a1c", "#08060c"][nivel], filo = ["#6a6aa044", "#8a70b055", "#d8a27055"][nivel];
  const ventana = () => { const r = azar(); return r < 0.62 ? ["#ffb648", "#ffd27a", "#e89040"][Math.floor(azar() * 3)] : r < 0.82 ? "#7ad8e0" : "#fff0c8"; };
  const caja = (x, y, w, h) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, base[1]); g.addColorStop(0.45, base[0]); g.addColorStop(1, borde); c.fillStyle = g; c.fillRect(x, y, w, h); c.strokeStyle = borde; c.lineWidth = 2 + nivel; c.strokeRect(x, y, w, h); c.fillStyle = filo; c.fillRect(x, y, w, 2 + nivel); c.fillRect(x, y, 2 + nivel, h); };
  const remate = (x, y, w, tipo) => {
    c.fillStyle = base[0]; c.strokeStyle = borde; c.lineWidth = 3;
    const m = x + w / 2;
    if (tipo === 0) { for (let i = 0; i < 3; i++) caja(x + w * (0.12 + i * 0.11), y - 22 * (i + 1), w * (0.76 - i * 0.22), 22); c.fillStyle = filo; c.fillRect(m - 2, y - 118, 4, 52); }
    else if (tipo === 1) { c.beginPath(); c.moveTo(x + w * 0.16, y); c.bezierCurveTo(x + w * 0.16, y - w * 0.4, m - w * 0.08, y - w * 0.36, m, y - w * 0.66); c.bezierCurveTo(m + w * 0.08, y - w * 0.36, x + w * 0.84, y - w * 0.4, x + w * 0.84, y); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = filo; for (const d of [-0.18, 0, 0.18]) { c.beginPath(); c.moveTo(m + w * d, y); c.quadraticCurveTo(m + w * d * 0.8, y - w * 0.3, m, y - w * 0.64); c.stroke(); } }
    else if (tipo === 2) { const t = Math.min(44, w * 0.45); c.strokeStyle = borde; c.beginPath(); for (const d of [-t / 2, t / 2]) { c.moveTo(m + d, y); c.lineTo(m + d * 0.7, y - 30); } c.moveTo(m - t / 2, y - 6); c.lineTo(m + t / 2, y - 24); c.stroke(); caja(m - t / 2, y - 66, t, 38); c.fillStyle = base[1]; c.beginPath(); c.moveTo(m - t / 2 - 5, y - 66); c.lineTo(m, y - 88); c.lineTo(m + t / 2 + 5, y - 66); c.fill(); c.stroke(); }
    else if (tipo === 3) { c.strokeStyle = base[1]; c.lineWidth = 4; c.beginPath(); c.moveTo(m - 14, y); c.lineTo(m, y - 96); c.lineTo(m + 14, y); for (let i = 1; i < 6; i++) { c.moveTo(m - 14 + i * 2.2, y - i * 15); c.lineTo(m + 14 - i * 2.2, y - i * 15); } c.stroke(); halo(c, m, y - 98, 12, "#ff5a78cc"); }
  };
  const edificios = [];
  for (let x = -20; x < W; ) {
    const w = [60, 74, 92][nivel] + azar() * [70, 100, 130][nivel], h = alto * (0.42 + azar() * 0.58), y = H - h;
    caja(x, y, w, h); remate(x, y, w, Math.floor(azar() * 5));
    const pw = 6 + nivel * 2, ph = 8 + nivel * 4, pasoX = pw * 2.3, pasoY = ph * 1.8;
    const densidad = 0.12 + azar() * 0.3;
    for (let j = y + 14; j < H - 20; j += pasoY) { const planta = azar(); for (let i = x + 9; i < x + w - pw - 6; i += pasoX) {
      const prende = azar() < (planta > 0.86 ? 0.8 : planta < 0.25 ? 0 : densidad);
      if (nivel === 2) { c.fillStyle = "#0a0710"; c.fillRect(i - 2, j - 2, pw + 4, ph + 4); }
      if (!prende) { if (nivel) { c.fillStyle = "#3a3a6a44"; c.fillRect(i, j, pw, ph); } continue; }
      const col = ventana(); c.globalAlpha = [0.55, 0.85, 1][nivel]; c.fillStyle = col; c.fillRect(i, j, pw, ph); if (nivel === 2) { c.fillStyle = "#00000055"; c.fillRect(i + pw / 2 - 1, j, 2, ph); if (azar() > 0.85) { c.fillStyle = "#1a0e14"; c.beginPath(); c.arc(i + pw / 2, j + ph - 2, pw * 0.34, 0, 7); c.fill(); } } c.globalAlpha = 1;
      if (azar() > 0.93) halo(c, i + pw / 2, j + ph / 2, 16 + nivel * 6, col + "55");
    } }
    edificios.push({ x, y, w, h });
    x += w + [2, 10, 18][nivel] + azar() * [24, 50, 90][nivel];
  }
  if (nivel === 1) {
    // puente elevado con su tren encendido
    const y = H - 200;
    c.fillStyle = "#14102a"; c.fillRect(0, y, W, 16); for (let x = 40; x < W; x += 210) { c.fillRect(x, y, 14, 200); c.strokeStyle = "#14102a"; c.lineWidth = 6; c.beginPath(); c.arc(x + 112, y + 120, 104, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
    c.fillStyle = "#2c2448"; c.fillRect(620, y - 30, 420, 30); c.fillStyle = "#ffd890"; for (let x = 632; x < 1030; x += 30) c.fillRect(x, y - 22, 18, 12);
    // letreros de neón suaves
    for (const [texto, i, col] of [["HOTEL", 2, "#ff7aa8"], ["JAZZ", 6, "#6ae0e8"], ["CAFÉ", 11, "#ffc860"], ["22.10", 15, "#ff7aa8"]]) {
      const e = edificios[i % edificios.length]; const cx = e.x + e.w / 2, cy = e.y + 44;
      halo(c, cx, cy, 78, col + "44"); c.font = "bold 30px Georgia, serif"; c.textAlign = "center"; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.fillText(texto, cx, cy); c.shadowBlur = 0;
    }
  }
  if (nivel === 2) for (const i of [1, 4, 7, 10, 13]) { // escaleras de incendio y cornisas
    const e = edificios[i % edificios.length];
    c.strokeStyle = "#06040a"; c.lineWidth = 4;
    for (let y = e.y + 30, k = 0; y < H - 40; y += 58, k++) { c.fillStyle = "#06040a"; c.fillRect(e.x + e.w * 0.52, y, e.w * 0.44, 6); c.beginPath(); for (let x = e.x + e.w * 0.52; x <= e.x + e.w * 0.96; x += 11) { c.moveTo(x, y); c.lineTo(x, y - 18); } c.moveTo(e.x + e.w * 0.52, y - 18); c.lineTo(e.x + e.w * 0.96, y - 18); c.moveTo(e.x + e.w * (k % 2 ? 0.58 : 0.9), y + 6); c.lineTo(e.x + e.w * (k % 2 ? 0.9 : 0.58), y + 58); c.stroke(); }
    c.fillStyle = "#4a3040"; c.fillRect(e.x - 6, e.y - 4, e.w + 12, 9);
  }
  // bruma: cuanto más lejos, más se la come el horizonte
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(0, H - alto, 0, H); g.addColorStop(0, ["#4a3a7830", "#0000", "#0000"][nivel]); g.addColorStop(1, ["#a86a80b0", "#7a4a7066", "#3a20302a"][nivel]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
});
