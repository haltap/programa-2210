// Grabado a mano: pluma y pincel de grosor variable, claroscuro, rayado cruzado, papel gastado y rótulos pintados.
const TINTA = "#140c16";
const azar = (n) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
const lienzo = (w, h) => { const l = document.createElement("canvas"); l.width = w; l.height = h; return l; };
const opaco = (col) => typeof col === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(col);

// convierte un trazado SVG en polilíneas, para entintarlo tramo a tramo
export function aplanar(d) {
  const partes = [], trozos = d.match(/[a-z][^a-z]*/gi) ?? [];
  let x = 0, y = 0, x0 = 0, y0 = 0, cx = 0, cy = 0, previo = "", s = null;
  const abre = () => { s = { p: [[x, y]], cerrado: false }; partes.push(s); };
  const a = (nx, ny) => { if (!s) abre(); const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / 6)); for (let i = 1; i <= n; i++) s.p.push([x + ((nx - x) * i) / n, y + ((ny - y) * i) / n]); x = nx; y = ny; };
  const curva = (...q) => { if (!s) abre(); const pts = [[x, y], ...q]; let largo = 0; for (let i = 1; i < pts.length; i++) largo += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(4, Math.ceil(largo / 6));
    for (let i = 1; i <= n; i++) { let v = pts; const t = i / n; while (v.length > 1) v = v.slice(1).map((b, k) => [v[k][0] + (b[0] - v[k][0]) * t, v[k][1] + (b[1] - v[k][1]) * t]); s.p.push(v[0]); }
    [x, y] = pts[pts.length - 1]; };
  for (const t of trozos) {
    const c = t[0], C = c.toUpperCase(), rel = c !== C, n = (t.slice(1).match(/-?(\d*\.\d+|\d+\.?)(e-?\d+)?/gi) ?? []).map(Number);
    const X = (v) => (rel ? x + v : v), Y = (v) => (rel ? y + v : v);
    if (C === "Z") { if (s) { a(x0, y0); s.cerrado = true; } s = null; x = x0; y = y0; previo = C; continue; }
    const paso = { M: 2, L: 2, H: 1, V: 1, Q: 4, T: 2, C: 6, S: 4, A: 7 }[C];
    for (let i = 0; i + paso <= n.length; i += paso) {
      const v = n.slice(i, i + paso);
      if (C === "M" && i === 0) { x = X(v[0]); y = Y(v[1]); x0 = x; y0 = y; abre(); }
      else if (C === "M" || C === "L") a(X(v[0]), Y(v[1]));
      else if (C === "H") a(X(v[0]), y);
      else if (C === "V") a(x, Y(v[0]));
      else if (C === "Q") { cx = X(v[0]); cy = Y(v[1]); curva([cx, cy], [X(v[2]), Y(v[3])]); }
      else if (C === "T") { const sigue = "QT".includes(previo); cx = sigue ? 2 * x - cx : x; cy = sigue ? 2 * y - cy : y; curva([cx, cy], [X(v[0]), Y(v[1])]); }
      else if (C === "C") { const q = [[X(v[0]), Y(v[1])], [X(v[2]), Y(v[3])], [X(v[4]), Y(v[5])]]; [cx, cy] = q[1]; curva(...q); }
      else if (C === "S") { const sigue = "CS".includes(previo), q = [[sigue ? 2 * x - cx : x, sigue ? 2 * y - cy : y], [X(v[0]), Y(v[1])], [X(v[2]), Y(v[3])]]; [cx, cy] = q[1]; curva(...q); }
      else a(X(v[5]), Y(v[6])); // los arcos se entintan por su cuerda
      previo = C;
    }
  }
  return partes;
}
const ovaloPuntos = (x, y, rx, ry, giro = 0) => { const p = [], n = Math.max(14, Math.ceil((rx + ry) / 3)), co = Math.cos(giro), se = Math.sin(giro); for (let i = 0; i <= n; i++) { const a = (i / n) * 6.2832, u = Math.cos(a) * rx, v = Math.sin(a) * ry; p.push([x + u * co - v * se, y + u * se + v * co]); } return [{ p, cerrado: true }]; };

// línea de pluma: gorda del lado en sombra, se afila en las puntas y tiembla como hecha a pulso
export function entintar(c, partes, g, col = TINTA) {
  c.save(); c.strokeStyle = col; c.lineCap = c.lineJoin = "round";
  for (const { p, cerrado } of partes) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const [x1, y1] = p[i], [x2, y2] = p[i + 1], L = Math.hypot(x2 - x1, y2 - y1) || 1;
      const sombra = Math.abs((y2 - y1) / L * 0.7 - (x2 - x1) / L * 0.7);
      const punta = cerrado ? 1 : 0.3 + 0.7 * Math.sqrt(Math.sin((Math.PI * (i + 0.5)) / n));
      c.lineWidth = g * punta * (0.62 + sombra * 0.62 + Math.sin(i * 0.55 + x1 * 0.07) * 0.16);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    }
    if (n > 5 && g > 2.4) { // repaso fino, corrido: el trazo de boceto que queda debajo
      c.globalAlpha = 0.55; c.lineWidth = Math.max(0.7, g * 0.18); c.beginPath();
      p.forEach(([x, y], i) => { const dx = Math.sin(i * 0.9 + y) * 1.1 + g * 0.55, dy = Math.cos(i * 0.7 + x) * 1.1 + g * 0.35; i % 13 > 9 || !i ? c.moveTo(x + dx, y + dy) : c.lineTo(x + dx, y + dy); });
      c.stroke(); c.globalAlpha = 1;
    }
  }
  c.restore();
}

// claroscuro dentro de una forma: luz arriba a la izquierda, sombra rayada y cruzada abajo, filo de contraluz
function volumen(c, trazado, partes) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const { p } of partes) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const w = x1 - x0, h = y1 - y0, m = c.getTransform(), k = Math.hypot(m.a, m.b) || 1;
  if (w * k < 16 || h * k < 16) return;
  c.save(); c.clip(trazado);
  const g = c.createLinearGradient(x0, y0, x0 + w * 0.75, y1);
  g.addColorStop(0, "rgba(255,236,200,0.34)"); g.addColorStop(0.42, "rgba(255,220,180,0)"); g.addColorStop(0.62, "rgba(30,8,40,0.22)"); g.addColorStop(1, "rgba(12,2,24,0.68)");
  c.fillStyle = g; c.fillRect(x0, y0, w, h);
  const paso = 4.6 / k, D = Math.hypot(w, h);
  c.strokeStyle = "rgba(16,6,20,0.5)"; c.lineCap = "round";
  for (const [ang, desde] of [[-0.9, 0.56], [0.6, 0.74]]) {
    c.save(); c.translate(x0 + w / 2, y0 + h / 2); c.rotate(ang); c.lineWidth = 1.05 / k; c.beginPath();
    for (let v = -D / 2, i = 0; v < D / 2; v += paso, i++) for (let u = -D / 2; u < D / 2; u += 15 / k) {
      const px = u * Math.cos(ang) - v * Math.sin(ang), py = u * Math.sin(ang) + v * Math.cos(ang), sombra = (px / w + 0.5) * 0.4 + (py / h + 0.5) * 0.6;
      if (sombra < desde + azar(i + u) * 0.16) continue;
      c.moveTo(u + azar(u + i) * 4 / k, v); c.lineTo(u + (8 + azar(i * 3 + u) * 8) / k, v + (azar(i) - 0.5) * 1.6 / k);
    }
    c.stroke(); c.restore();
  }
  // pinceladas sueltas de luz y de pigmento
  for (let i = 0; i < Math.min(46, (w * h * k * k) / 300); i++) {
    const x = x0 + azar(i + x0) * w, y = y0 + azar(i * 2 + y0) * h, claro = (x - x0) / w + (y - y0) / h < 0.85;
    c.strokeStyle = claro ? "rgba(255,240,214,0.2)" : "rgba(20,4,30,0.2)"; c.lineWidth = (1 + azar(i) * 2.4) / k;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7 / k, y - 3 / k, x + (9 + azar(i * 5) * 9) / k, y - 7 / k); c.stroke();
  }
  c.save(); c.translate(-2.6 / k, -2.2 / k); c.strokeStyle = "rgba(170,205,255,0.42)"; c.lineWidth = 2.2 / k; c.stroke(trazado); c.restore();
  c.restore();
}

// las tres formas de siempre, ahora pintadas y entintadas
export function figura(c, d, col, g = 4) {
  const t = new Path2D(d), partes = aplanar(d);
  if (col) { c.fillStyle = col; c.fill(t); if (opaco(col)) volumen(c, t, partes); }
  if (g) entintar(c, partes, g * 1.05);
}
export function ovalo(c, x, y, rx, ry, col, g = 0, giro = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, 7); c.fillStyle = col; c.fill();
  const t = new Path2D(); t.ellipse(x, y, rx, ry, giro, 0, 7);
  const partes = ovaloPuntos(x, y, rx, ry, giro);
  if (opaco(col) && Math.min(rx, ry) > 10) volumen(c, t, partes);
  if (g) entintar(c, partes, g);
}
export function linea(c, d, col = TINTA, g = 4) {
  if (!opaco(col)) { c.strokeStyle = col; c.lineWidth = g; c.stroke(new Path2D(d)); return; }
  entintar(c, aplanar(d), g * 1.08, col);
}

// volumen para los personajes: se pinta solo sobre lo ya dibujado en su capa
export function modelar(capa, luz = "#ffb45a") {
  const w = capa.width, h = capa.height, c = capa.getContext("2d");
  const silueta = lienzo(w, h), s = silueta.getContext("2d");
  s.drawImage(capa, 0, 0); s.globalCompositeOperation = "source-in"; s.fillStyle = luz; s.fillRect(0, 0, w, h);
  s.globalCompositeOperation = "destination-out"; s.drawImage(capa, -7, 4);
  c.save(); c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(w * 0.2, h * 0.1, w * 0.85, h * 0.75);
  g.addColorStop(0, "rgba(255,232,196,0.22)"); g.addColorStop(0.45, "rgba(255,220,180,0)"); g.addColorStop(1, "rgba(10,0,26,0.7)");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(14,4,18,0.46)"; c.lineWidth = 1.5; c.lineCap = "round"; c.beginPath();
  for (let y = 0; y < h; y += 6) for (let x = (y % 12) / 2; x < w; x += 13) { if (x / w * 0.55 + y / h * 0.45 < 0.52 + azar(x + y) * 0.1) continue; c.moveTo(x, y); c.lineTo(x + 9, y - 8); }
  c.stroke();
  c.strokeStyle = "rgba(255,244,220,0.22)"; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 900; i++) { const x = azar(i) * w * 0.62, y = azar(i + 900) * h * 0.62; c.moveTo(x, y); c.lineTo(x + 3, y + 7); }
  c.stroke();
  c.globalAlpha = 0.75; c.drawImage(silueta, 0, 0); c.restore();
  return capa;
}

// pincel ancho y seco sobre un fondo
export function manchar(c, w, h, semilla = 1, fuerza = 1) {
  c.save(); c.lineCap = "round";
  for (let i = 0; i < 340; i++) {
    const x = azar(i + semilla) * w, y = azar(i * 3 + semilla) * h, a = -0.5 + azar(i * 7) * 0.5, l = 16 + azar(i * 5) * 46;
    c.strokeStyle = i % 2 ? `rgba(255,232,200,${0.05 * fuerza})` : `rgba(8,0,18,${0.12 * fuerza})`; c.lineWidth = 2 + azar(i * 9) * 9;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + Math.sin(a) * l * 0.2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
  }
  c.restore();
}

// rayado de pluma en las esquinas: la sombra de la novela gráfica
export function rayarBordes(c, w, h, alfa = 0.5) {
  c.save(); c.strokeStyle = `rgba(12,4,16,${alfa})`; c.lineCap = "round";
  for (const [ang, umbral] of [[-0.8, 0.66], [0.75, 0.86]]) {
    const dx = Math.cos(ang) * 11, dy = Math.sin(ang) * 11;
    c.lineWidth = w / 380; c.beginPath();
    for (let y = 0; y < h; y += w / 58) for (let x = (y % 11); x < w; x += w / 34) {
      const d = Math.hypot((x - w * 0.46) / (w * 0.62), (y - h * 0.46) / (h * 0.6));
      if (d < umbral + azar(x * 3 + y) * 0.22) continue;
      c.moveTo(x, y); c.lineTo(x + dx, y + dy);
    }
    c.stroke();
  }
  c.restore();
}

// papel viejo: manchas, cerco de taza, dobleces, arañazos, salpicaduras y bordes comidos
export function envejecer(c, w, h, semilla = 1, { pliegues = true, bordes = true } = {}) {
  const u = w / 300, r = (n) => azar(n + semilla * 37);
  c.save(); c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const x = r(i) * w, y = r(i + 20) * h, R = (14 + r(i + 40) * 46) * u, g = c.createRadialGradient(x, y, R * 0.3, x, y, R);
    g.addColorStop(0, "rgba(120,70,20,0.05)"); g.addColorStop(0.86, "rgba(110,62,18,0.17)"); g.addColorStop(1, "rgba(110,62,18,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
  }
  c.strokeStyle = "rgba(90,48,16,0.28)"; c.lineWidth = 2.2 * u; c.beginPath(); c.arc(r(61) * w, (0.55 + r(62) * 0.4) * h, 27 * u, r(63) * 6, r(63) * 6 + 4.6); c.stroke();
  for (let i = 0; i < 240; i++) { c.fillStyle = i % 5 ? "rgba(70,36,10,0.4)" : "rgba(20,8,14,0.65)"; c.beginPath(); c.arc(r(i + 70) * w, r(i + 310) * h, (0.3 + r(i + 5) ** 4 * 2.6) * u, 0, 7); c.fill(); }
  if (pliegues) for (const [ax, ay, bx, by] of [[0, h * 0.335, w, h * 0.355], [0, h * 0.86, w * 0.22, h], [w * 0.76, 0, w, h * 0.12]]) {
    for (const [col, d, gr] of [["rgba(255,246,224,0.13)", 0, 1.6], ["rgba(20,6,10,0.17)", 1.7, 1.4]]) {
      c.strokeStyle = col; c.lineWidth = gr * u; c.beginPath(); c.moveTo(ax + d, ay + d);
      for (let i = 1; i <= 22; i++) c.lineTo(ax + ((bx - ax) * i) / 22 + d + (r(i + ax + ay) - 0.5) * 2.4 * u, ay + ((by - ay) * i) / 22 + d + (r(i * 2 + ay) - 0.5) * 2.4 * u);
      c.stroke();
    }
  }
  for (let i = 0; i < 46; i++) { const x = r(i + 500) * w, y = r(i + 600) * h; c.strokeStyle = `rgba(255,244,220,${0.1 + r(i) * 0.2})`; c.lineWidth = 0.7 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r(i + 1) - 0.3) * 22 * u, y + r(i + 2) * 16 * u); c.stroke(); }
  if (bordes) for (let i = 0; i < 80; i++) {
    const t = r(i + 700), lado = i % 4, x = lado < 2 ? t * w : lado === 2 ? 0 : w, y = lado < 2 ? (lado ? h : 0) : t * h;
    c.fillStyle = i % 3 ? "rgba(236,218,176,0.6)" : "rgba(30,14,8,0.7)"; c.beginPath(); c.ellipse(x, y, (1 + r(i) ** 3 * 6) * u, (1 + r(i + 9) ** 3 * 4) * u, t * 6, 0, 7); c.fill();
  }
  c.restore();
}

// rótulo pintado letra a letra: canto en relieve, contorno de tinta, cara en degradado y pintura saltada
export function rotulo(c, texto, x, y, cuerpo, color, ancho, letra = "Anton") {
  const W = Math.ceil(ancho + 60), H = Math.ceil(cuerpo * 1.8), capa = lienzo(W * 2, H * 2), s = capa.getContext("2d");
  s.scale(2, 2); s.font = `${cuerpo}px "${letra}", Impact, sans-serif`; s.textAlign = "center"; s.textBaseline = "alphabetic"; s.lineJoin = "round";
  const letras = [...texto], medidas = letras.map((l) => s.measureText(l).width + cuerpo * 0.035), total = medidas.reduce((a, b) => a + b, 0), k = Math.min(1, ancho / total);
  const base = cuerpo * 1.25, cada = (f) => { let px = W / 2 - (total * k) / 2; letras.forEach((l, i) => { const m = medidas[i] * k; s.save(); s.translate(px + m / 2, base + Math.sin(i * 2.3) * cuerpo * 0.025); s.rotate(Math.sin(i * 5.1) * 0.03); s.scale(k, 1 + Math.sin(i * 3.7) * 0.03); f(l); s.restore(); px += m; }); };
  cada((l) => { s.lineWidth = cuerpo * 0.2; s.strokeStyle = TINTA; for (let d = 6; d >= 0; d--) s.strokeText(l, d * 0.8, d * 0.9); });
  cada((l) => { s.fillStyle = "#8a2a1c"; for (let d = 4; d >= 1; d--) s.fillText(l, d * 0.75, d * 0.85); });
  const cara = lienzo(W * 2, H * 2), f = cara.getContext("2d"), s2 = f; f.scale(2, 2); f.font = s.font; f.textAlign = "center";
  let px = W / 2 - (total * k) / 2; letras.forEach((l, i) => { const m = medidas[i] * k; s2.save(); s2.translate(px + m / 2, base + Math.sin(i * 2.3) * cuerpo * 0.025); s2.rotate(Math.sin(i * 5.1) * 0.03); s2.scale(k, 1 + Math.sin(i * 3.7) * 0.03); s2.fillStyle = color; s2.fillText(l, 0, 0); s2.restore(); px += m; });
  f.globalCompositeOperation = "source-atop";
  const g = f.createLinearGradient(0, base - cuerpo, 0, base); g.addColorStop(0, "rgba(255,255,255,0.45)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(120,40,10,0.5)");
  f.fillStyle = g; f.fillRect(0, 0, W, H);
  f.strokeStyle = "rgba(40,10,10,0.5)"; f.lineWidth = 0.9; f.beginPath();
  for (let i = 0; i < W * 1.2; i++) { const ax = azar(i) * W, ay = base - cuerpo * 0.42 + azar(i + 99) * cuerpo * 0.45; f.moveTo(ax, ay); f.lineTo(ax + 3.5, ay - 4.5); }
  f.stroke();
  f.fillStyle = "rgba(20,6,10,0.75)"; for (let i = 0; i < 70; i++) { f.beginPath(); f.arc(azar(i + 3) * W, base - azar(i + 8) * cuerpo, azar(i) ** 3 * 2.2, 0, 7); f.fill(); }
  s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(cara, 0, 0);
  c.drawImage(capa, x - W / 2, y - base, W, H);
}

// nube de pluma: una sola silueta rizada, base plana y rayas de sombra
export function nube(c, x, y, w, col, semilla = 1) {
  const a = (i) => azar(i + semilla * 7), h = w * 0.3;
  let d = `M${x - w / 2} ${y}`;
  const n = 5;
  for (let i = 0; i < n; i++) { const x1 = x - w / 2 + (w * (i + 1)) / n, y1 = i === n - 1 ? y : y - Math.sin((Math.PI * (i + 1)) / n) * h * (0.65 + a(i) * 0.5); d += `Q${(x1 - w / n / 2 - w * 0.03).toFixed(1)} ${(y1 - h * (0.4 + a(i + 9) * 0.5)).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
  d += `Q${x + w * 0.3} ${y + h * 0.22} ${x + w * 0.08} ${y + h * 0.08}T${x - w / 2} ${y}Z`;
  figura(c, d, col, 2);
  for (let i = 0; i < 4; i++) linea(c, `M${x - w * (0.36 - i * 0.07)} ${y - i * h * 0.13}q${w * 0.24} ${h * 0.13} ${w * (0.34 + a(i) * 0.24)} ${-h * 0.05}`, "#2a1830", 1);
  linea(c, `M${x - w * 0.16} ${y - h * 0.62}q${w * 0.1} ${-h * 0.22} ${w * 0.2} 0q${w * 0.02} ${h * 0.24} ${-w * 0.08} ${h * 0.16}`, "#2a1830", 1.4);
}
