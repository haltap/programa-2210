// La llegada: la limusina, la alfombra, la recepción y el botones que la lleva a su camerino.
import { crearFachada } from "./portada.js";
import { dibujarElla, posar, AN, AL } from "./ella.js";
import { dibujarGato } from "./gatos.js";
import { dibujarMiembro } from "./elenco.js";
import { dibujarPoster } from "./posters.js";
import * as S from "./sonido.js";

const W = 960, H = 540, T = "#120c16";
const lz = (w, h, f) => { const l = document.createElement("canvas"); l.width = w; l.height = h; f?.(l.getContext("2d")); return l; };
const entre = (k) => Math.max(0, Math.min(1, k));
const suave = (k) => { k = entre(k); return k * k * (3 - 2 * k); };
const mezcla = (a, b, k) => a + (b - a) * k;

// los dos gatos nuevos: el chofer y el botones
function gatoDeServicio(pelo, ojo, semilla, traje, gorra, cinta, botonesGorro) {
  return lz(384, 512, (c) => {
    dibujarGato(c, 0, { pelo, ojo, semilla, pose: "sentado", sinBrazos: true });
    const forma = (d, col, g = 5) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.lineJoin = "round"; c.strokeStyle = T; c.lineWidth = g; c.stroke(p); };
    forma("M160 258H224L252 352L258 430L192 444L126 430L132 352Z", traje);
    forma("M180 262H204L192 292Z", "#f4ecdc", 3);
    for (const y of [312, 346, 380]) for (const x of [176, 208]) forma(`M${x - 6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`, "#e8c050", 2.5);
    forma(botonesGorro ? "M140 118L150 62Q192 48 234 62L244 118Q192 102 140 118Z" : "M112 116Q120 62 192 56Q264 62 272 116Q192 96 112 116Z", gorra);
    forma("M136 108Q192 90 248 108L244 124Q192 108 140 124Z", cinta, 4);
    if (!botonesGorro) forma("M128 118Q192 104 256 118Q230 140 192 138Q154 140 128 118Z", "#0e0a14", 4);
    for (const k of [-1, 1]) {
      const d = `M${192 + k * 44} 290Q${192 + k * 104} 356 ${192 + k * 74} 408`;
      c.lineCap = "round"; const p = new Path2D(d); c.strokeStyle = T; c.lineWidth = 34; c.stroke(p); c.strokeStyle = traje; c.lineWidth = 25; c.stroke(p);
      forma(`M${192 + k * 74 - 16} 410a16 16 0 1 0 32 0a16 16 0 1 0 -32 0`, "#f4ecdc", 4);
    }
  });
}

export function crearLlegada(caja, cfg) {
  const lienzo = caja.querySelector("canvas"), c = lienzo.getContext("2d");
  lienzo.width = W; lienzo.height = H;
  let fachada, chofer, botones, recepcion, vestida, marcos, dichos, t = 0, previo = 0, corriendo = false, alTerminar = null;

  const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const poli = (pts, col, borde = T, g = 3) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); if (borde) { c.strokeStyle = borde; c.lineWidth = g; c.lineJoin = "round"; c.stroke(); } };
  const disco = (x, y, r, col, borde, g = 3) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); if (borde) { c.strokeStyle = borde; c.lineWidth = g; c.stroke(); } };
  const luz = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + "00"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const grad = (x0, y0, x1, y1, ...p) => { const g = c.createLinearGradient(x0, y0, x1, y1); p.forEach((col, i) => g.addColorStop(i / (p.length - 1), col)); return g; };
  const texto = (s, x, y, fuente, col, ancho) => { c.font = fuente; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y, ancho); };
  // un personaje parado en (x, suelo), con su alto en pantalla
  const figura = (img, x, suelo, alto, voltea = false, brinco = 0) => {
    const ancho = alto * (img.width / img.height);
    c.fillStyle = "#0006"; c.beginPath(); c.ellipse(x, suelo, ancho * 0.28, alto * 0.025, 0, 0, 7); c.fill();
    c.save(); c.translate(x, suelo - brinco); if (voltea) c.scale(-1, 1); c.drawImage(img, -ancho / 2, -alto * 0.965, ancho, alto); c.restore();
  };
  const emilia = (pose, x, suelo, alto, voltea) => {
    let img = marcos.get(pose);
    if (!img) {
      const [nombre, paso] = pose.split("-");
      img = lz(AN, AL, (g) => dibujarElla(g, vestida, nombre === "anda" ? posar("quieta", paso * 0.098, { camina: true, lateral: 1 }) : posar(nombre, 0.35)));
      marcos.set(pose, img);
    }
    figura(img, x, suelo, alto, voltea);
  };
  const andando = () => `anda-${Math.floor(t * 10) % 8}`;
  const habla = (quien, frase) => {
    rect(140, 452, 680, 66, "#0d0a1cee"); c.strokeStyle = "#c9a44c"; c.lineWidth = 3; c.strokeRect(140, 452, 680, 66);
    texto(quien.toUpperCase(), 480, 471, '14px "Special Elite", monospace', "#ffd890"); texto(frase, 480, 496, 'italic 500 22px "Playfair Display", serif', "#f4ecdc", 650);
  };

  const limusina = (x, y, e, giro, puerta = 0) => {
    c.save(); c.translate(x, y); c.scale(e, e);
    c.fillStyle = "#0008"; c.beginPath(); c.ellipse(0, 44, 270, 14, 0, 0, 7); c.fill();
    const cuerpo = new Path2D("M-262 28Q-272 -14 -232 -22L-168 -30Q-140 -82 -96 -84L132 -84Q170 -80 196 -34L246 -24Q270 -16 266 28Q250 36 226 34L-232 34Q-254 36 -262 28Z");
    c.fillStyle = grad(0, -84, 0, 34, "#4a4458", "#14101c", "#08060e"); c.fill(cuerpo); c.strokeStyle = T; c.lineWidth = 4; c.stroke(cuerpo);
    for (let i = 0; i < 4; i++) { const vx = -140 + i * 76; poli([[vx + (i ? 0 : 14), -72], [vx + 66, -72], [vx + 66, -38], [vx - (i ? 0 : 8), -38]], grad(vx, -72, vx + 66, -38, "#7a8ac0", "#24243e", "#3a3a66"), "#c8ccd8", 2.5); }
    rect(-250, -6, 510, 3, "#d8dce8"); rect(-250, 18, 510, 5, "#8a90a4");
    for (const px of [-68, 8, 84]) rect(px, -36, 2, 66, "#000000aa"); for (const px of [-50, 26, 102]) rect(px, -22, 18, 5, "#d8dce8");
    disco(258, 2, 9, "#fff4c0", T); disco(-262, 2, 7, "#ff4a5a", T);
    for (const rx of [-180, 176]) { disco(rx, 34, 34, "#0a080e", T); disco(rx, 34, 21, "#c8ccd8", T, 2); disco(rx, 34, 7, "#3a3a4a"); c.strokeStyle = "#5a5e70"; c.lineWidth = 3.5; for (let i = 0; i < 5; i++) { const a = giro + i * 1.2566; c.beginPath(); c.moveTo(rx + Math.cos(a) * 7, 34 + Math.sin(a) * 7); c.lineTo(rx + Math.cos(a) * 19, 34 + Math.sin(a) * 19); c.stroke(); } }
    if (puerta > 0) { rect(8, -74, 74, 104, "#5a1c30"); luz(46, -20, 70, "#ffc87866"); poli([[8, -74], [8 - 66 * puerta, -80], [8 - 66 * puerta, 40], [8, 30]], "#1c1826", "#c8ccd8", 3); }
    rect(206, -40, 3, 18, "#c8ccd8"); poli([[208, -40], [230, -34], [208, -28]], "#ff5a96", null);
    c.restore();
  };

  /* las tomas: [segundos, dibujo] */
  const calle = (u) => {
    rect(0, 0, W, H, grad(0, 0, 0, 400, "#070818", "#2a1a4a", "#8a4468"));
    luz(760, 90, 100, "#f0e2c055"); disco(760, 90, 30, "#eee2c4");
    for (const [vel, alto, col, ancho, sem] of [[40, 190, "#2a2254", 86, 3], [110, 150, "#1a1436", 130, 8], [260, 100, "#0e0a1e", 190, 13]]) {
      const corre = (u * vel) % (ancho * 7);
      for (let i = -1; i < W / ancho + 8; i++) { const n = ((i % 7) + 7) % 7, x = i * ancho - corre, h = alto * (0.6 + ((n * sem) % 5) / 8); rect(x, 400 - h, ancho - 8, h, col); for (let y = 412 - h; y < 385; y += 22) for (let k = 0; k < (ancho - 24) / 22; k++) if ((n * 7 + k * 3 + y) % 5 < 2) rect(x + 10 + k * 22, y, 8, 11, sem > 10 ? "#ffd27acc" : "#ffc86066"); }
    }
    rect(0, 398, W, 142, grad(0, 398, 0, 540, "#2a2038", "#0a0812"));
    for (let i = 0; i < 9; i++) rect(((i * 160 - u * 620) % 1440 + 1440) % 1440 - 160, 486, 80, 6, "#d8c890");
    for (let i = 0; i < 26; i++) rect(((i * 97 - u * 520) % 1100 + 1100) % 1100 - 60, 412 + (i % 9) * 13, 40 + (i % 4) * 20, 2, ["#ff5a9655", "#ffc86050", "#8ab0ff45"][i % 3]);
    const bache = Math.sin(u * 19) * 1.6;
    c.globalCompositeOperation = "lighter"; poli([[730, 408 + bache], [960, 380], [960, 486], [730, 424 + bache]], grad(730, 0, 960, 0, "#fff0b066", "#fff0b000"), null); c.globalCompositeOperation = "source-over";
    limusina(mezcla(240, 470, suave(u / 5)), 408 + bache, 1.05, u * 14);
    for (let i = 0; i < 3; i++) { const x = ((i * 520 - u * 760) % 1560 + 1560) % 1560 - 300; rect(x, 150, 10, 300, "#06040c"); luz(x + 5, 148, 90, "#ffd07877"); disco(x + 5, 150, 13, "#ffe6a8", T); }
    texto("22:10 · una limusina pasa a recoger a la invitada", 480, 44, '20px "Special Elite", monospace', "#f4ecdc");
  };
  const alfombra = (u) => {
    fachada(u + 1);
    const zoom = mezcla(1.02, 1.16, suave(u / 6));
    c.save(); c.translate(W / 2, H); c.scale(zoom, zoom); c.translate(-W / 2, -H);
    c.drawImage(F, 0, 0);
    const llega = suave(u / 1.6), x = mezcla(-360, 250, llega), abre = suave((u - 2.2) / 0.5);
    limusina(x, 486, 0.86, llega * 22, abre);
    // fotógrafos gatunos y sus destellos
    for (const [i, fx] of [[0, 600], [1, 690], [2, 785]]) figura(gatos[i], fx, 530 + (i % 2) * 8, 140, true, Math.max(0, Math.sin(u * 5 + i * 2)) * 5);
    if (u > 2.7) for (const [i, fx] of [[0, 600], [1, 690], [2, 785]]) if ((u * 2.3 + i * 0.37) % 1 < 0.09) luz(fx - 20, 450, 130, "#ffffffdd");
    figura(chofer, mezcla(420, 196, suave((u - 1.6) / 0.6)), 528, 170);
    if (u > 2.8) {
      const anda = suave((u - 3.6) / 2.2);
      emilia(u < 3.6 ? "saluda2" : anda < 1 ? andando() : "quieta", mezcla(292, 372, anda), mezcla(526, 490, anda), mezcla(230, 178, anda));
    }
    c.restore();
    if (u < 2.8) habla("El chofer", "Hemos llegado, señorita. Su público madruga tarde.");
  };
  const puertas = (u) => {
    fachada(u + 7);
    const zoom = mezcla(1.16, 3.4, suave(u / 3.2));
    c.save(); c.translate(366, 420); c.scale(zoom, zoom); c.translate(-366, -420);
    c.drawImage(F, 0, 0);
    const abre = suave((u - 0.5) / 1);
    rect(418, 350, 88, 128, grad(0, 350, 0, 478, "#fff4d0", "#e8a848"));
    for (const k of [0, 1]) { const ancho = 43 * (1 - abre * 0.86), px = k ? 506 - ancho : 418; rect(px, 350, ancho, 128, "#6a1428"); rect(px + ancho * 0.14, 358, ancho * 0.72, 62, "#ffd080"); }
    luz(462, 420, 110 * abre, "#fff0c0aa");
    const anda = suave(u / 2.6);
    if (u < 2.75) emilia(andando(), mezcla(372, 462, anda), mezcla(490, 478, anda), mezcla(178, 112, anda));
    c.restore();
    c.fillStyle = `rgba(255,244,214,${entre((u - 2.6) / 0.7)})`; c.fillRect(0, 0, W, H);
  };
  const vestibulo = (u) => {
    c.drawImage(recepcion, 0, 0);
    luz(480, 110, 190 + Math.sin(u * 3) * 6, "#ffe0a038");
    figura(gatos[3], 640, 396, 214, false, Math.max(0, Math.sin((u - 1) * 3)) * 3);
    // el mostrador va delante del recepcionista
    poli([[500, 330], [800, 330], [812, 352], [488, 352]], "#c9a44c"); poli([[500, 352], [800, 352], [790, 452], [510, 452]], grad(0, 352, 0, 452, "#6a2a24", "#2e1014"));
    for (let i = 0; i < 5; i++) poli([[528 + i * 56, 366], [566 + i * 56, 366], [564 + i * 56, 438], [530 + i * 56, 438]], "#00000030", "#c9a44c", 2);
    texto("RECEPCIÓN", 650, 402, '24px "Anton", sans-serif', "#ffd890");
    disco(548, 326, 13, "#e8c050", T); rect(540, 330, 16, 5, "#8a6a34"); disco(548, 311, 3, "#fff0c0", T, 2);
    const anda = suave(u / 1.8);
    emilia(anda < 1 ? andando() : u > 3.4 ? "saludo" : "quieta", mezcla(-70, 372, anda), 506, 320);
    if (u > 3.2) { const k = suave((u - 3.2) / 0.5), kx = mezcla(590, 450, k), ky = mezcla(318, 300, k); disco(kx, ky, 11, "#e8c050", T); disco(kx, ky, 4, "#3a2a20"); rect(kx + 9, ky - 3, 30, 6, "#e8c050"); rect(kx + 30, ky + 3, 5, 8, "#e8c050"); rect(kx + 21, ky + 3, 5, 6, "#e8c050"); }
    if (u > 1.6) habla("Doña Lila, en recepción", u < 3.8 ? "La esperábamos. Aquí está su llave, la de la estrella." : "Pelusa, acompañe a la señorita a su camerino.");
  };
  const pasillo = (u) => {
    const anda = suave((u - 0.3) / 4), corre = anda * 900;
    rect(0, 0, W, H, "#1c0e26");
    for (let x = -((corre * 0.9) % 120) - 120; x < W + 120; x += 120) { rect(x, 0, 60, 390, "#2c1638"); rect(x + 60, 0, 60, 390, "#34193f"); }
    rect(0, 300, W, 92, "#24101e"); rect(0, 298, W, 5, "#c9a44c"); rect(0, 30, W, 8, "#c9a44c");
    rect(0, 390, W, 150, grad(0, 390, 0, 540, "#3a1c24", "#16080e"));
    rect(0, 430, W, 72, "#7a1630"); rect(0, 434, W, 3, "#c9a44c"); rect(0, 495, W, 3, "#c9a44c");
    for (let i = 0; i < 6; i++) {
      const x = 170 + i * 300 - corre;
      if (x < -160 || x > W + 160 || i === 4) continue;
      rect(x - 62, 118, 124, 274, "#c9a44c"); rect(x - 54, 126, 108, 266, grad(x - 54, 0, x + 54, 0, "#5a1c30", "#3a0e20")); disco(x + 34, 268, 6, "#e8c050", T, 2);
      texto("★", x, 170, "30px serif", "#e8c050"); texto(["MIAURCURY", "GATLISH", "BADGATITO", "UTILERÍA", "", "TALLER"][i], x, 200, '16px "Special Elite", monospace', "#f4ecdc", 100);
      c.save(); c.translate(x + 150, 130); dibujarPoster(c, i, -44, 0, 88); c.restore(); luz(x + 150, 124, 74, "#ffd89044");
    }
    // su puerta, al final
    const x = 170 + 4 * 300 - corre, abre = suave((u - 4.6) / 0.8);
    rect(x - 72, 98, 144, 294, "#e8c878"); rect(x - 62, 108, 124, 284, grad(0, 108, 0, 392, "#fff0c8", "#c87838"));
    const ancho = 124 * (1 - abre * 0.88); rect(x - 62, 108, ancho, 284, "#6a1e44"); texto("★", x - 62 + ancho / 2, 170, "44px serif", "#ffd890"); texto("EMILIA", x - 62 + ancho / 2, 214, '26px "Anton", sans-serif', "#fff0c8", ancho - 8);
    luz(x, 260, 150 * abre, "#ffd890aa");
    const quieto = anda >= 1;
    emilia(quieto ? "quieta" : andando(), mezcla(210, x - 200, suave(u / 4.4)), 486, 290);
    figura(botones, mezcla(430, x + 104, suave(u / 3.6)), 488, 215, false, quieto ? 0 : Math.abs(Math.sin(u * 9)) * 9);
    const lx = mezcla(430, x + 104, suave(u / 3.6)) + 46; luz(lx, 400, 60, "#ffd07866"); rect(lx - 8, 388, 16, 22, "#ffe6a8"); rect(lx - 10, 384, 20, 5, "#3a2a20"); rect(lx - 10, 410, 20, 5, "#3a2a20");
    habla("Pelusa, el botones", u < 2.4 ? "Por aquí. No mire a los ojos a los cuadros." : u < 4.6 ? "Los demás están arreglándose. Algunos desde ayer." : "Su camerino. Adelante, es todo suyo.");
    c.fillStyle = `rgba(255,236,196,${entre((u - 5.5) / 0.8)})`; c.fillRect(0, 0, W, H);
  };
  const TOMAS = [[4.6, calle], [6, alfombra], [3.3, puertas], [5.2, vestibulo], [6.3, pasillo]];

  let F, gatos;
  function preparar() {
    F = lz(W, H); const pinta = crearFachada(F); fachada = (s) => pinta(s);
    chofer = gatoDeServicio("#3a3642", "#8ac8e0", 31, "#1e2450", "#1e2450", "#c9a44c", false);
    botones = gatoDeServicio("#d8883c", "#6ad07a", 47, "#a8182c", "#a8182c", "#e8c050", true);
    gatos = [6, 9, 12, 4].map((i) => lz(384, 512, (g) => dibujarMiembro(g, i, "quieto")));
    marcos = new Map(); vestida = { ...cfg, mano: "nada" };
    // el vestíbulo, que no se mueve, se pinta una sola vez
    recepcion = lz(W, H, (g) => {
      const banda = (y, h, col) => { g.fillStyle = col; g.fillRect(0, y, W, h); };
      const gr = g.createLinearGradient(0, 0, 0, 390); gr.addColorStop(0, "#14182e"); gr.addColorStop(1, "#1e3a44"); banda(0, 390, gr);
      g.save(); g.translate(480, 390); for (let i = 0; i < 21; i++) { g.fillStyle = i % 2 ? "#c9a44c1c" : "#c9a44c08"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 520, Math.PI + (i * Math.PI) / 21, Math.PI + ((i + 1) * Math.PI) / 21); g.fill(); } g.restore();
      banda(28, 8, "#c9a44c"); banda(296, 94, "#14242c"); banda(294, 5, "#c9a44c");
      // casillero de llaves
      g.fillStyle = "#4a2418"; g.fillRect(540, 130, 220, 150); for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) { g.fillStyle = "#1c0c0a"; g.fillRect(550 + x * 35, 140 + y * 46, 28, 38); g.fillStyle = "#e8c050"; if ((x + y * 2) % 3) { g.beginPath(); g.arc(564 + x * 35, 152 + y * 46, 4, 0, 7); g.fill(); g.fillRect(563 + x * 35, 155 + y * 46, 2, 14); } }
      // reloj detenido a las 22:10
      g.fillStyle = "#f0e6d0"; g.strokeStyle = "#c9a44c"; g.lineWidth = 7; g.beginPath(); g.arc(480, 130, 40, 0, 7); g.fill(); g.stroke(); g.strokeStyle = T; g.lineWidth = 4; g.beginPath(); g.moveTo(480, 130); g.lineTo(459, 117); g.moveTo(480, 130); g.lineTo(509, 114); g.stroke();
      for (const [i, x] of [[0, 90], [5, 230], [4, 830]]) { g.fillStyle = "#c9a44c"; g.fillRect(x - 6, 104, 112, 160); dibujarPoster(g, i, x, 110, 100); }
      // piso ajedrezado en perspectiva
      for (let f = 0; f < 6; f++) { const y0 = 390 + f * f * 3.4 + f * 8, y1 = 390 + (f + 1) * (f + 1) * 3.4 + (f + 1) * 8, e0 = 1 + f * 0.34, e1 = 1 + (f + 1) * 0.34; for (let i = -14; i < 14; i++) { g.fillStyle = (i + f) & 1 ? "#d8ccb4" : "#241a2c"; g.beginPath(); g.moveTo(480 + i * 62 * e0, y0); g.lineTo(480 + (i + 1) * 62 * e0, y0); g.lineTo(480 + (i + 1) * 62 * e1, y1); g.lineTo(480 + i * 62 * e1, y1); g.fill(); } }
      // candil y macetas
      g.strokeStyle = "#c9a44c"; g.lineWidth = 3; g.beginPath(); g.moveTo(290, 0); g.lineTo(290, 70); g.stroke(); for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(290, 70); g.quadraticCurveTo(290 + i * 22, 108, 290 + i * 26, 82); g.stroke(); g.fillStyle = "#fff0c0"; g.beginPath(); g.arc(290 + i * 26, 78, 6, 0, 7); g.fill(); }
      for (const x of [40, 905]) { g.fillStyle = "#8a4430"; g.fillRect(x - 24, 350, 48, 52); for (let i = 0; i < 11; i++) { g.fillStyle = i % 2 ? "#2c6a4a" : "#1e4a38"; g.beginPath(); g.ellipse(x + Math.sin(i * 2.2) * 24, 330 - (i % 5) * 16, 11, 34, Math.sin(i) * 0.7, 0, 7); g.fill(); } }
    });
  }

  function cuadro(s) {
    let resto = s, i = 0;
    while (i < TOMAS.length - 1 && resto > TOMAS[i][0]) resto -= TOMAS[i++][0];
    c.clearRect(0, 0, W, H);
    TOMAS[i][1](resto);
    const negro = Math.max(1 - resto / 0.35, 0); // cada toma entra desde negro
    if (negro > 0) { c.fillStyle = `rgba(8,6,16,${negro})`; c.fillRect(0, 0, W, H); }
    // los pasos y los efectos de cada momento
    for (const d of dichos) if (!d.hecho && s >= d.en) { d.hecho = true; d.f(); }
  }
  const total = TOMAS.reduce((a, x) => a + x[0], 0);

  function terminar() {
    if (!corriendo) return;
    corriendo = false; caja.hidden = true; S.callar(); marcos.clear(); alTerminar?.();
  }
  function bucle(ms) {
    if (!corriendo) return;
    const dt = Math.min(0.06, (ms - previo) / 1000 || 0); previo = ms;
    if (!matchMedia("(orientation: portrait)").matches) { t += dt; cuadro(t); }
    if (t >= total) return terminar();
    requestAnimationFrame(bucle);
  }
  caja.querySelector("button").onclick = terminar;

  return {
    abrir(f) {
      alTerminar = f; preparar(); t = 0; previo = performance.now(); corriendo = true; caja.hidden = false;
      const en = (s, accion) => ({ en: s, f: accion });
      dichos = [en(0, () => S.musica("jazz", total)), en(4.7, () => S.cortinilla()), en(7, () => S.paso()), en(7.6, () => { S.ooh(); S.aplaudir(2.5); }), en(11.4, () => S.paso()), en(14.2, () => S.paso()), en(17.2, () => S.paso()), en(19.4, () => S.paso()), en(20.6, () => S.paso()), en(21.8, () => S.paso()), en(23.6, () => S.cortinilla())];
      cuadro(0); requestAnimationFrame(bucle);
    },
    terminar,
    ver(s) { if (!marcos) { preparar(); dichos = []; } caja.hidden = false; corriendo = false; t = s; cuadro(s); }, // para revisar una toma
  };
}
