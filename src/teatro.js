// El escenario del elenco: cortinas de terciopelo, arcos déco, apliques, duela y reflectores.
let hecho = null;
export function fondoTeatro() {
  if (hecho) return hecho;
  const l = document.createElement("canvas"), c = l.getContext("2d"), W = (l.width = 1280), H = (l.height = 720), PISO = 500;
  const grad = (x0, y0, x1, y1, ...paradas) => { const g = c.createLinearGradient(x0, y0, x1, y1); paradas.forEach((p, i) => g.addColorStop(i / (paradas.length - 1), p)); return g; };
  const luz = (x, y, r, color) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + "00"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  c.fillStyle = grad(0, 0, 0, PISO, "#25170b", "#402b18", "#462d20"); c.fillRect(0, 0, W, PISO);
  // sol déco y arcos concéntricos en oro viejo
  c.save(); c.translate(640, PISO);
  for (let i = 0; i < 25; i++) { c.fillStyle = i % 2 ? "#c9a44c14" : "#c9a44c07"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 640, Math.PI + (i * Math.PI) / 25, Math.PI + ((i + 1) * Math.PI) / 25); c.fill(); }
  for (const [r, g, col] of [[470, 10, "#8a6a34"], [446, 3, "#d8b866"], [330, 7, "#8a6a34"], [312, 2, "#d8b866"], [180, 5, "#8a6a34"]]) { c.strokeStyle = col; c.lineWidth = g; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.stroke(); }
  for (let i = 1; i < 24; i++) { const a = Math.PI + (i * Math.PI) / 24; c.fillStyle = "#ffd890"; c.beginPath(); c.arc(Math.cos(a) * 458, Math.sin(a) * 458, 3.6, 0, 7); c.fill(); luz(Math.cos(a) * 458, Math.sin(a) * 458, 16, "#ffc86066"); }
  c.restore();
  // columnas estriadas con apliques
  for (const x of [168, 1112]) {
    c.fillStyle = grad(x - 26, 0, x + 26, 0, "#3c241e", "#7a5a48", "#2b1813"); c.fillRect(x - 26, 70, 52, PISO - 70);
    c.fillStyle = "#c9a44c"; for (const [y, w] of [[70, 40], [86, 32], [PISO - 20, 36]]) c.fillRect(x - w, y, w * 2, 12);
    c.strokeStyle = "#00000055"; c.lineWidth = 3; for (const d of [-14, 0, 14]) { c.beginPath(); c.moveTo(x + d, 104); c.lineTo(x + d, PISO - 24); c.stroke(); }
    luz(x, 230, 120, "#ffb86055");
    c.fillStyle = "#c9a44c"; c.fillRect(x - 3, 236, 6, 26); c.beginPath(); c.moveTo(x - 20, 206); c.lineTo(x + 20, 206); c.lineTo(x + 11, 238); c.lineTo(x - 11, 238); c.fill(); c.fillStyle = "#fff0c0"; c.fillRect(x - 14, 200, 28, 8);
  }
  // duela oscura en perspectiva, con reflejos
  c.fillStyle = grad(0, PISO, 0, H, "#2a1418", "#5a2e24", "#2a1216"); c.fillRect(0, PISO, W, H - PISO);
  c.strokeStyle = "#0a050488"; c.lineWidth = 2;
  for (let i = -18; i <= 18; i++) { c.beginPath(); c.moveTo(640 + i * 46, PISO); c.lineTo(640 + i * 130, H); c.stroke(); }
  for (const y of [PISO + 22, PISO + 62, PISO + 130]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = "#c9a44c"; c.fillRect(0, PISO - 4, W, 5);
  for (const x of [300, 640, 980]) { c.save(); c.translate(x, PISO + 90); c.scale(1, 0.34); luz(0, 0, 220, "#ffd8903a"); c.restore(); }
  // haces de luz
  c.globalCompositeOperation = "lighter";
  for (const [x0, x1] of [[250, 400], [1030, 880], [640, 640]]) { c.fillStyle = grad(0, 0, 0, PISO + 90, "#ffe0b030", "#ffe0b006"); c.beginPath(); c.moveTo(x0 - 22, 0); c.lineTo(x0 + 22, 0); c.lineTo(x1 + 190, PISO + 90); c.lineTo(x1 - 190, PISO + 90); c.fill(); }
  c.globalCompositeOperation = "source-over";
  // cortinas de terciopelo: pliegues y caídas
  const cortina = (k) => {
    c.save(); if (k < 0) { c.translate(W, 0); c.scale(-1, 1); }
    c.beginPath(); c.moveTo(0, 0); c.lineTo(210, 0); c.bezierCurveTo(190, 190, 70, 300, 92, 400); c.bezierCurveTo(140, 500, 150, 640, 150, H); c.lineTo(0, H); c.closePath();
    c.fillStyle = "#4b1a0e"; c.fill(); c.clip();
    for (let i = 0; i < 9; i++) { const x = i * 27 - 10; c.strokeStyle = i % 2 ? "#8e3822aa" : "#1d0a05aa"; c.lineWidth = 13; c.beginPath(); c.moveTo(x + 18, 0); c.bezierCurveTo(x + 10, 200, x * 0.36, 310, x * 0.44, 400); c.bezierCurveTo(x * 0.62, 520, x * 0.7, 640, x * 0.72, H); c.stroke(); }
    c.restore();
    c.save(); if (k < 0) { c.translate(W, 0); c.scale(-1, 1); } c.strokeStyle = "#d8b866"; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 386); c.quadraticCurveTo(50, 420, 96, 400); c.stroke(); c.fillStyle = "#d8b866"; c.fillRect(86, 398, 12, 34); c.restore();
  };
  cortina(1); cortina(-1);
  // bambalina con ondas y fleco
  for (let i = 0; i < 9; i++) { const x = i * 160 - 80; c.fillStyle = grad(x, 0, x + 160, 0, "#2c0f08", "#7b2e1b", "#2c0f08"); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 160, 0); c.lineTo(x + 160, 38); c.quadraticCurveTo(x + 80, 108, x, 38); c.fill(); c.strokeStyle = "#d8b866"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 160, 38); c.quadraticCurveTo(x + 80, 108, x, 38); c.stroke(); }
  // candilejas y viñeta
  for (let x = 90; x < W; x += 110) { luz(x, H - 8, 58, "#ffc86088"); c.fillStyle = "#1b100d"; c.beginPath(); c.arc(x, H + 2, 20, Math.PI, 0); c.fill(); }
  const v = c.createRadialGradient(640, 380, 260, 640, 380, 800); v.addColorStop(0, "#0000"); v.addColorStop(1, "#0a0602c8"); c.fillStyle = v; c.fillRect(0, 0, W, H);
  return (hecho = l.toDataURL("image/jpeg", 0.88));
}
