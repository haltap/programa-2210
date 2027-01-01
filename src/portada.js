// La entrada: el teatro del 22.10 de noche, con volumen, marquesina, carteles parodia y taquilla.
import { dibujarPresentador } from "./presentador.js";
import { dibujarPoster } from "./posters.js";

const lz = (w, h) => { const l = document.createElement("canvas"); l.width = w; l.height = h; return l; };
const azar = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };

// herramientas de dibujo sobre un contexto
function pinceles(c) {
  const grad = (x0, y0, x1, y1, ...p) => { const g = c.createLinearGradient(x0, y0, x1, y1); p.forEach((col, i) => g.addColorStop(i / (p.length - 1), col)); return g; };
  const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const poli = (pts, col, borde, g = 2) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); if (borde) { c.strokeStyle = borde; c.lineWidth = g; c.lineJoin = "round"; c.stroke(); } };
  const luz = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + "00"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const texto = (t, x, y, fuente, col, brillo = 0, halo = col) => { c.font = fuente; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = halo; c.shadowBlur = brillo; c.fillStyle = col; c.fillText(t, x, y); c.shadowBlur = 0; };
  return { grad, rect, poli, luz, texto };
}

// lo que no se mueve se dibuja una sola vez
function fondo() {
  const l = lz(960, 540), c = l.getContext("2d"), { grad, rect, poli, luz } = pinceles(c);
  rect(0, 0, 960, 540, grad(0, 0, 0, 470, "#070818", "#231a48", "#6a3460"));
  for (let i = 0; i < 160; i++) rect(azar(i) * 960, azar(i + 300) * 220, i % 11 ? 1.4 : 2.6, i % 11 ? 1.4 : 2.6, i % 3 ? "#fff0dc55" : "#fff0dccc");
  luz(868, 66, 110, "#f0e2c04c"); c.fillStyle = "#eee2c4"; c.beginPath(); c.arc(868, 66, 30, 0, 7); c.fill();
  for (const [x, y, r] of [[860, 58, 7], [878, 74, 5], [866, 80, 3]]) { c.fillStyle = "#c4b89c88"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  for (const [x, y, w] of [[790, 80, 170], [930, 110, 110], [200, 36, 230], [520, 24, 180], [700, 170, 200]]) for (let i = 0; i < 14; i++) luz(x + (azar(i + x) - 0.5) * w, y + (azar(i + y) - 0.5) * 20, 20 + azar(i) * 18, "#8a64a818");
  for (const [base, alto, col, ventana, sem] of [[430, 210, "#2a2050", "#c8a0d855", 40], [455, 150, "#1a1436", "#ffc86066", 90]]) for (let i = 0; i < 20; i++) {
    const x = i * 50 - 14 + azar(i + sem) * 10, h = alto * (0.55 + azar(i + sem + 1) * 0.75);
    rect(x, base - h, 46, h + 20, grad(x, 0, x + 46, 0, col, "#0e0a22"));
    if (i % 3 === 0) { rect(x + 12, base - h - 14, 22, 14, col); rect(x + 22, base - h - 36, 2, 22, col); }
    if (i % 5 === 2) poli([[x, base - h], [x + 23, base - h - 24], [x + 46, base - h]], col);
    for (let y = base - h + 10; y < base - 20; y += 16) for (let k = 0; k < 3; k++) if (azar(i * 57 + y + k + sem) > 0.76) rect(x + 7 + k * 13, y, 5, 7, ventana);
  }
  return l;
}

function edificio() {
  const l = lz(960, 540), c = l.getContext("2d"), { grad, rect, poli, luz, texto } = pinceles(c);
  const L = "#0c0716", ORO = "#c9a44c";
  const ladrillos = (x0, y0, x1, y1, sem) => { for (let y = y0, f = 0; y < y1 - 6; y += 11, f++) for (let x = x0 - (f % 2) * 14; x < x1; x += 28) { const a = azar(sem + x * 3.1 + y); rect(Math.max(x0, x + 1), y + 1, Math.min(26, x1 - x - 1), 9, a > 0.82 ? "#ffb89014" : a < 0.25 ? "#0a040e40" : "#ffffff06"); } };
  // vecino de la derecha, con un cartel enorme
  poli([[690, 130], [960, 96], [960, 478], [690, 478]], grad(690, 0, 960, 0, "#241838", "#140e26"), L, 3);
  ladrillos(694, 136, 956, 470, 7);
  rect(730, 176, 166, 240, "#0d0a14"); rect(734, 180, 158, 232, ORO); dibujarPoster(c, 2, 737, 183, 152);
  for (const x of [752, 813, 874]) { rect(x - 7, 160, 14, 8, "#6a5a48"); luz(x, 186, 44, "#ffd89055"); }
  // costados en perspectiva: el edificio tiene fondo
  poli([[34, 118], [96, 84], [96, 478], [34, 462]], grad(34, 0, 96, 0, "#1a0e1e", "#2c1628"), L, 3);
  poli([[636, 84], [690, 118], [690, 462], [636, 478]], grad(636, 0, 690, 0, "#341a2c", "#170c1a"), L, 3);
  for (let y = 150; y < 420; y += 74) { poli([[46, y + 8], [80, y - 6], [80, y + 38], [46, y + 46]], "#e8a84855", L); poli([[652, y - 6], [678, y + 8], [678, y + 46], [652, y + 38]], "#e8a84833", L); }
  // escalera de incendio en el costado
  c.strokeStyle = "#07040c"; c.lineWidth = 2.5;
  for (let y = 196; y < 430; y += 74) { poli([[14, y + 14], [94, y - 4], [94, y + 2], [14, y + 20]], "#07040c"); c.beginPath(); for (let x = 16; x <= 92; x += 9) { const h = y + 14 - (x - 14) * 0.225; c.moveTo(x, h); c.lineTo(x, h - 20); } c.moveTo(14, y - 6); c.lineTo(94, y - 24); c.moveTo(24, y + 16); c.lineTo(80, y + 70); c.stroke(); }
  // cuerpo de ladrillo
  rect(96, 84, 540, 394, grad(96, 0, 636, 0, "#4a2038", "#7a3848", "#4a2038")); ladrillos(96, 90, 636, 470, 1);
  // corona déco escalonada con abanico
  for (const [x, y, w, h] of [[150, 62, 432, 24], [214, 42, 304, 22], [280, 22, 172, 22]]) { rect(x, y, w, h, grad(0, y, 0, y + h, "#8a4a54", "#4a2238")); rect(x - 5, y - 4, w + 10, 6, ORO); }
  c.save(); c.translate(366, 62); for (let i = 0; i < 13; i++) { const a = Math.PI + (i * Math.PI) / 13; poli([[0, 0], [Math.cos(a) * 66, Math.sin(a) * 56], [Math.cos(a + Math.PI / 13) * 66, Math.sin(a + Math.PI / 13) * 56]], i % 2 ? ORO : "#8a6a34", L, 1.5); } c.restore();
  // pilastras estriadas
  for (const x of [96, 228, 478, 610]) { rect(x, 84, 26, 394, grad(x, 0, x + 26, 0, "#a8727a", "#7a4458", "#3a1a2e")); for (const d of [7, 13, 19]) rect(x + d, 96, 2, 220, "#2a0e2055"); rect(x - 5, 84, 36, 10, ORO); rect(x + 31 - 5, 94, 6, 384, "#00000040"); }
  // cornisa con dentículos y su sombra
  rect(84, 80, 564, 14, grad(0, 80, 0, 94, "#e8c880", "#8a6a34")); for (let x = 90; x < 640; x += 14) rect(x, 94, 8, 7, ORO); rect(96, 101, 540, 12, grad(0, 101, 0, 113, "#00000070", "#00000000"));
  // ventanas con arco de piedra, dintel y antepecho
  for (const [i, x] of [140, 180, 268, 340, 412, 518, 558].entries()) {
    const ancho = i === 0 || i === 1 || i === 5 || i === 6 ? 30 : 52, a = ancho / 2, cx = x + a;
    const arco = (m, col, borde) => { c.beginPath(); c.moveTo(cx - a - m, 188 + m); c.lineTo(cx - a - m, 134); c.arc(cx, 134, a + m, Math.PI, 0); c.lineTo(cx + a + m, 188 + m); c.closePath(); c.fillStyle = col; c.fill(); if (borde) { c.strokeStyle = L; c.lineWidth = 2.5; c.stroke(); } };
    arco(6, "#b89a90", true); arco(0, i === 3 ? "#0c0814" : grad(0, 110, 0, 190, "#ffe6a8", "#e8903c", "#8a3a24"), true);
    rect(cx - 1.5, 134 - a, 3, 54 + a, "#5a2e24"); rect(cx - a, 148, ancho, 3, "#5a2e24");
    if (i !== 3 && ancho > 40) for (const k of [-1, 1]) poli([[cx + k * a, 128], [cx + k * 6, 134], [cx + k * 17, 162], [cx + k * a, 188]], "#8a1e34");
    rect(cx - a - 10, 190, ancho + 20, 7, "#d8bca8"); rect(cx - a - 8, 197, ancho + 16, 8, "#00000055"); poli([[cx - 6, 128 - a - 8], [cx + 6, 128 - a - 8], [cx + 4, 140 - a], [cx - 4, 140 - a]], ORO, L);
  }
  // balcón de hierro
  rect(252, 194, 228, 10, "#d8bca8"); c.strokeStyle = "#0c0814"; c.lineWidth = 3; c.beginPath(); for (let x = 258; x <= 474; x += 12) { c.moveTo(x, 194); c.quadraticCurveTo(x + 6, 184, x, 174); } c.moveTo(252, 172); c.lineTo(480, 172); c.stroke();
  // planta baja de piedra
  rect(96, 316, 540, 162, grad(0, 316, 0, 478, "#2a1428", "#4a2a3a"));
  for (let y = 322; y < 470; y += 24) rect(96, y, 540, 2, "#00000050");
  // vitrinas con carteles parodia, cada una con su luz
  for (const [x, cual] of [[110, 0], [538, 1]]) { rect(x - 5, 334, 94, 134, "#0d0a14"); rect(x - 2, 337, 88, 128, ORO); dibujarPoster(c, cual, x, 339, 84); luz(x + 42, 330, 60, "#ffd89066"); rect(x + 30, 326, 24, 6, "#6a5a48"); }
  // entradas hundidas: marco en tres escalones y puertas déco
  for (const x of [208, 418]) {
    for (let i = 0; i < 3; i++) rect(x - 18 + i * 6, 332 + i * 6, 124 - i * 12, 146 - i * 6, ["#8a6a54", "#5a3a3a", "#2a141e"][i]);
    for (const k of [0, 1]) {
      const px = x + k * 44; rect(px, 350, 43, 128, grad(px, 0, px + 43, 0, "#7a1c30", "#4a0e1e"));
      rect(px + 6, 358, 31, 62, grad(0, 358, 0, 420, "#ffdf90", "#c87830")); c.strokeStyle = "#4a1a14"; c.lineWidth = 2; c.beginPath(); for (let a = 0; a <= 6; a++) { c.moveTo(px + 21.5, 420); c.lineTo(px + 21.5 + Math.cos(Math.PI + (a * Math.PI) / 6) * 40, 420 + Math.sin(Math.PI + (a * Math.PI) / 6) * 62); } c.save(); c.stroke(); c.restore();
      rect(px + 6, 430, 31, 38, "#00000038"); rect(px + (k ? 5 : 34), 420, 4, 26, ORO);
    }
    rect(x + 42.5, 350, 3, 128, "#ffd890");
  }
  // escalones y alfombra roja que baja hacia la calle
  for (let i = 0; i < 3; i++) { rect(190 - i * 12, 478 + i * 7, 352 + i * 24, 7, i % 2 ? "#5a4858" : "#8a7684"); }
  poli([[314, 478], [418, 478], [478, 540], [254, 540]], grad(0, 478, 0, 540, "#6a0e24", "#b01e3a"), L, 2);
  for (const k of [-1, 1]) { c.strokeStyle = ORO; c.lineWidth = 2.5; c.beginPath(); c.moveTo(366 + k * 46, 478); c.lineTo(366 + k * 102, 540); c.stroke(); }
  // calle mojada
  rect(0, 499, 190, 41, "#120c1c"); rect(542, 499, 418, 41, "#120c1c"); rect(0, 478, 178, 21, "#241a30"); rect(554, 478, 406, 21, "#241a30");
  return l;
}

export function crearFachada(lienzo) {
  const c = lienzo.getContext("2d"), { grad, rect, poli, luz, texto } = pinceles(c);
  lienzo.width = 960; lienzo.height = 540;
  const cielo = fondo(); let casa = null; // el edificio espera a que carguen las letras
  document.fonts.ready.then(() => (casa = edificio()));
  const bigotes = lz(512, 640); dibujarPresentador(bigotes.getContext("2d"), "saluda", 0.3);
  const L = "#0c0716", ORO = "#c9a44c";

  function pinta(t) {
    c.drawImage(cielo, 0, 0);
    // dos reflectores de estreno barren el cielo
    c.globalCompositeOperation = "lighter";
    for (const [x, fase] of [[60, 0], [690, 2.4]]) { const a = -Math.PI / 2 + Math.sin(t * 0.45 + fase) * 0.5; poli([[x - 6, 470], [x + Math.cos(a - 0.07) * 600, 470 + Math.sin(a - 0.07) * 600], [x + Math.cos(a + 0.07) * 600, 470 + Math.sin(a + 0.07) * 600], [x + 6, 470]], grad(x, 470, x + Math.cos(a) * 520, 470 + Math.sin(a) * 520, "#ffe8c030", "#ffe8c000")); }
    c.globalCompositeOperation = "source-over";
    c.drawImage(casa ??= edificio(), 0, 0);

    // letrero vertical en la esquina
    rect(64, 110, 38, 192, "#0d0a1c"); c.strokeStyle = ORO; c.lineWidth = 3; c.strokeRect(64, 110, 38, 192); poli([[64, 110], [83, 92], [102, 110]], ORO, L);
    [..."TEATRO"].forEach((letra, i) => texto(letra, 83, 132 + i * 29, '24px "Anton", sans-serif', Math.floor(t * 3) % 9 === i ? "#5a3a4a" : "#ffb8cc", 13, "#ff3a78"));
    // marquesina con volumen: techo, frente y la panza llena de focos
    const parpadeo = Math.sin(t * 13) > 0.96 || Math.sin(t * 3.1) > 0.995;
    poli([[176, 208], [556, 208], [590, 222], [142, 222]], "#5a4a6a", L, 3);
    rect(142, 222, 448, 78, grad(0, 222, 0, 300, "#1c1432", "#0a0716")); c.strokeStyle = ORO; c.lineWidth = 4; c.strokeRect(142, 222, 448, 78); c.lineWidth = 1.2; c.strokeRect(150, 229, 432, 64);
    poli([[142, 300], [590, 300], [552, 326], [180, 326]], grad(0, 300, 0, 326, "#8a6a34", "#2a1a14"), L, 3);
    luz(366, 262, 150, parpadeo ? "#ff3a7818" : "#ff3a785c");
    texto("22.10", 366, 264, '68px "Anton", sans-serif', parpadeo ? "#8a3a58" : "#ffe0ea", parpadeo ? 2 : 20, "#ff2a70");
    texto("PROGRAMA DE", 212, 250, '15px "Special Elite", monospace', "#ffd890", 6); texto("MEDIANOCHE", 212, 272, '15px "Special Elite", monospace', "#ffd890", 6);
    texto("ESTA NOCHE", 522, 248, '15px "Special Elite", monospace', "#ffd890", 6); texto("EMILIA", 522, 274, '27px "Anton", sans-serif', "#fff0c8", 10, "#ffb040");
    const foco = (x, y, i, r = 3.4) => { const on = (Math.floor(t * 7) + i) % 3; if (on) luz(x, y, 11, "#ffc86077"); c.fillStyle = on ? "#fff0b8" : "#6a5030"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    for (let i = 0; i < 24; i++) { foco(152 + i * 18.6, 222, i); foco(152 + i * 18.6, 300, i + 1); }
    for (let i = 0; i < 9; i++) foco(206 + i * 40, 313, i, 4.2);
    c.globalCompositeOperation = "lighter"; poli([[190, 326], [542, 326], [600, 500], [132, 500]], grad(0, 326, 0, 500, "#ffc86026", "#ffc86000")); c.globalCompositeOperation = "source-over";

    // la taquilla: Don Bigotes saluda desde adentro
    const vaiven = Math.sin(t * 1.4) * 2;
    c.beginPath(); c.moveTo(324, 478); c.lineTo(324, 372); c.arc(366, 372, 42, Math.PI, 0); c.lineTo(408, 478); c.closePath(); c.fillStyle = "#1a1024"; c.fill(); c.strokeStyle = ORO; c.lineWidth = 5; c.stroke();
    c.save(); c.clip(); luz(366, 390, 62, "#ffc878aa"); c.drawImage(bigotes, 66, 8, 380, 470, 318, 342 + vaiven, 96, 119); c.restore();
    rect(316, 450, 100, 10, ORO); rect(320, 460, 92, 24, "#5a1c2a"); texto("TAQUILLA", 366, 473, '13px "Special Elite", monospace', "#ffd890");
    // postes con cordón, uno más cerca que otro
    for (const [x, y, e] of [[298, 486, 0.8], [434, 486, 0.8], [262, 522, 1.15], [470, 522, 1.15]]) { rect(x - 2 * e, y - 40 * e, 4 * e, 40 * e, ORO); rect(x - 7 * e, y - 2, 14 * e, 5, "#8a6a34"); c.fillStyle = "#ffe0a0"; c.beginPath(); c.arc(x, y - 42 * e, 4.5 * e, 0, 7); c.fill(); }
    for (const [x0, x1] of [[262, 298], [434, 470]]) { c.strokeStyle = "#a81a34"; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, x0 < 366 ? 476 : 452); c.quadraticCurveTo((x0 + x1) / 2, 492, x1, x0 < 366 ? 452 : 476); c.stroke(); }
    // farolas
    for (const x of [30, 664]) { rect(x - 3, 356, 6, 130, "#0b0712"); rect(x - 9, 482, 18, 8, "#0b0712"); luz(x, 344, 66, "#ffd07866"); poli([[x - 11, 336], [x + 11, 336], [x + 8, 358], [x - 8, 358]], "#ffe0a0", L); poli([[x - 14, 336], [x, 324], [x + 14, 336]], "#0b0712"); }
    // gato en la cornisa, mirando
    const gx = 590 + Math.sin(t * 0.3) * 4;
    poli([[gx - 20, 80], [gx - 15, 52], [gx - 20, 34], [gx - 7, 44], [gx + 7, 44], [gx + 20, 34], [gx + 15, 52], [gx + 20, 80]], "#0a0712");
    c.strokeStyle = "#0a0712"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(gx + 18, 76); c.bezierCurveTo(gx + 50, 82, gx + 46 + Math.sin(t * 2) * 8, 46, gx + 62, 56); c.stroke();
    if (t % 3.7 > 0.16) for (const k of [-1, 1]) { c.fillStyle = "#ffd040"; c.beginPath(); c.ellipse(gx + k * 7, 56, 3.6, 3, 0, 0, 7); c.fill(); }
    // unos ojos en la ventana apagada
    if (t % 5.3 > 0.5) for (const k of [-1, 1]) { luz(366 + k * 9, 156, 11, "#ffd04055"); c.fillStyle = "#ffd040"; c.beginPath(); c.ellipse(366 + k * 9, 156, 5, 3.4, 0, 0, 7); c.fill(); }
    // la calle refleja los neones y baja la niebla
    for (let i = 0; i < 34; i++) { const y = 502 + (i % 7) * 5.4, x = azar(i + 60) * 900 + Math.sin(t * 1.6 + i) * 7; if (x < 250 || x > 480) rect(x, y, 20 + azar(i) * 50, 2, ["#ff5a9655", "#ffc86048", "#a8b8ff38"][i % 3]); }
    for (let i = 0; i < 9; i++) luz(((i * 137 + t * (6 + (i % 3) * 3)) % 1120) - 80, 512 + (i % 3) * 10, 70, "#a890c822");
  }
  return pinta;
}

export function crearPortada() {
  const pinta = crearFachada(document.querySelector("#fachada"));
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let antes = 0;
  const bucle = (ms) => {
    if (document.querySelector("#portada").hidden) return; // al entrar deja de dibujarse
    if (ms - antes > 70) { antes = ms; pinta(ms / 1000); }
    requestAnimationFrame(bucle);
  };
  pinta(1); document.fonts.ready.then(() => pinta(1));
  if (!quieto) requestAnimationFrame(bucle);
}
