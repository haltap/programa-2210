// Lo que pasa entre preguntas, y el cierre: ruleta, duelo, llamada, su pregunta, revista y blooper.
import { dibujarElla, posar, AN, AL } from "./ella.js";
import { dibujarPresentador } from "./presentador.js";
import * as S from "./sonido.js";

const caja = () => document.querySelector("#juego");
const el = (tag, texto, padre, clase) => { const e = document.createElement(tag); if (texto) e.textContent = texto; if (clase) e.className = clase; padre?.append(e); return e; };
const lamina = (w, h, clase, padre, f) => { const l = el("canvas", "", padre, clase); l.width = w; l.height = h; const c = l.getContext("2d"); c.lineCap = c.lineJoin = "round"; f?.(c); return l; };
const traza = (c, d, relleno, ancho = 5, borde = "#17101c") => { const p = new Path2D(d); if (relleno) { c.fillStyle = relleno; c.fill(p); } if (ancho) { c.strokeStyle = borde; c.lineWidth = ancho; c.stroke(p); } };
// Don Bigotes acompaña cada juego y cambia de cara según cómo vaya
// cada juego es un acto del programa: telón, focos, anfitrión a la izquierda y la jugada a la derecha

export const RETOS = ["Diga qué película vería con él, aunque sea mala", "Póngale a él un apodo de programa de medianoche", "Cuente un detalle de él que sí le haya gustado", "Invente un plan con él que no cueste ni un regalo", "Defienda o acuse al asaltacunas en una sola frase", "Califique del 1 al 10 este invento que él le armó"];
export const CORTOS = ["PELÍCULA", "APODO", "DETALLE", "PLAN", "EDAD", "SU NOTA"];
export const FONDOS = ["#a8263c", "#1f5f5a", "#c8902a", "#3a2a6a", "#b8562a", "#27356a"];
export const PARES = [["Café", "Chocolate"], ["Lluvia", "Sol"], ["Cine", "Concierto"], ["Madrugar", "Desvelarse"], ["Llamada", "Mensaje"]];
export const DEL_GATO = [0, 0, 0, 1, 1];
// un dibujo para cada opción, sobre un lienzo de 160×160
export const ICONOS = {
  Café: (c) => { traza(c, "M34 66H110V104Q110 132 72 132Q34 132 34 104Z", "#e9dfc4"); traza(c, "M110 76Q142 76 136 98Q132 112 108 110", null, 8); traza(c, "M26 140H120", null, 8); for (const x of [56, 74, 92]) traza(c, `M${x} 56q-10 -12 0 -22q10 -10 0 -20`, null, 5, "#e9dfc4"); },
  Chocolate: (c) => { traza(c, "M44 22H116V138H44Z", "#6a3420"); for (const y of [50, 80, 110]) traza(c, `M44 ${y}H116`, null, 4); traza(c, "M80 22V138", null, 4); traza(c, "M38 98L122 82V142H38Z", "#c8304c"); },
  Lluvia: (c) => { traza(c, "M38 82Q14 80 24 60Q32 46 50 52Q56 24 88 30Q112 34 112 56Q142 52 140 72Q138 86 118 84Z", "#8a90b8"); for (const x of [48, 76, 104]) traza(c, `M${x} 102q-12 20 0 26q12 -6 0 -26z`, "#68b8d0", 4); },
  Sol: (c) => { for (let i = 0; i < 8; i++) { const a = i * 0.785; traza(c, `M${80 + Math.cos(a) * 46} ${80 + Math.sin(a) * 46}L${80 + Math.cos(a) * 68} ${80 + Math.sin(a) * 68}`, null, 9, "#e8b040"); } c.beginPath(); c.arc(80, 80, 34, 0, 7); c.fillStyle = "#f4c850"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#17101c"; c.stroke(); },
  Cine: (c) => { traza(c, "M30 62H130V132H30Z", "#27243a"); traza(c, "M28 34L126 22L132 50L34 62Z", "#e9dfc4"); for (let x = 44; x < 120; x += 28) traza(c, `M${x} 33l14 -2l-8 26l-14 2z`, "#17101c", 0); traza(c, "M68 82L102 98L68 114Z", "#c8304c"); },
  Concierto: (c) => { traza(c, "M58 112V34L126 22V98", null, 9, "#e9dfc4"); for (const [x, y] of [[46, 114], [114, 100]]) traza(c, `M${x - 16} ${y}a18 14 -20 1 0 32 -6a18 14 -20 1 0 -32 6z`, "#e8708a"); traza(c, "M58 52L126 40", null, 9, "#e9dfc4"); },
  Madrugar: (c) => { traza(c, "M44 112Q44 50 80 48Q116 50 116 112L128 124H32Z", "#e8c050"); traza(c, "M68 128a12 12 0 0 0 24 0", "#e9dfc4"); traza(c, "M80 48V32", null, 8); for (const k of [-1, 1]) traza(c, `M${80 + k * 52} 50q${k * 14} 14 ${k * 12} 34`, null, 6, "#e9dfc4"); },
  Desvelarse: (c) => { traza(c, "M96 22Q48 36 52 86Q58 134 112 136Q80 118 78 84Q76 46 96 22Z", "#f0e6b8"); for (const [x, y, r] of [[118, 48, 9], [128, 92, 6], [34, 52, 6]]) traza(c, `M${x} ${y - r * 1.6}l${r * 0.5} ${r}l${r} ${r * 0.6}l-${r} ${r * 0.6}l-${r * 0.5} ${r}l-${r * 0.5} -${r}l-${r} -${r * 0.6}l${r} -${r * 0.6}z`, "#e9dfc4", 3); },
  Llamada: (c) => { traza(c, "M40 26Q22 40 34 72Q54 120 96 136Q124 146 136 124L108 100L92 112Q68 96 54 68L68 54L52 24Z", "#2e8a80", 6); },
  Mensaje: (c) => { traza(c, "M26 40H134V116H76L50 140V116H26Z", "#e9dfc4", 6); for (const x of [56, 80, 104]) { c.beginPath(); c.arc(x, 78, 8, 0, 7); c.fillStyle = "#c8304c"; c.fill(); } },
};
/* el cartel de su noche: se dibuja al doble de tamaño para que se guarde nítido */
export function revista(lienzo, cfg, frase, nivel) {
  const W = 600, H = 800, T = "#0b0610", ORO = "#d8ac4c", CREMA = "#f3e8ca";
  lienzo.width = W * 2; lienzo.height = H * 2;
  const c = lienzo.getContext("2d"); c.scale(2, 2); c.lineJoin = c.lineCap = "round"; c.textAlign = "center";
  const azar = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
  const forma = (d, col, borde = 4) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); if (borde) { c.strokeStyle = T; c.lineWidth = borde; c.stroke(p); } return p; };
  const deg = (x0, y0, x1, y1, ...cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col)); return g; };
  const luz = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + "00"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const rotulo = (t, x, y, fuente, col, grueso = 0, ancho) => { c.font = fuente; if (grueso) { c.strokeStyle = T; c.lineWidth = grueso; c.strokeText(t, x, y, ancho); } c.fillStyle = col; c.fillText(t, x, y, ancho); };

  // noche violeta, sol déco y un cono de luz sobre ella
  c.fillStyle = deg(0, 0, 0, H, "#141030", "#4a1e48", "#160b1c"); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 36; i += 2) forma(`M300 300L${300 + Math.cos((i / 36) * 6.283) * 700} ${300 + Math.sin((i / 36) * 6.283) * 700}L${300 + Math.cos(((i + 1) / 36) * 6.283) * 700} ${300 + Math.sin(((i + 1) / 36) * 6.283) * 700}Z`, "#ffb86014", 0);
  luz(300, 360, 330, "#ff9a5a66"); forma("M250 0H350L560 640H40Z", deg(0, 0, 0, 640, "#ffe6b038", "#ffe6b000"), 0);
  // cortinas con sus pliegues
  for (const k of [1, -1]) { c.save(); if (k < 0) { c.translate(W, 0); c.scale(-1, 1); }
    forma("M0 0H128C92 120 40 190 56 330C68 440 26 520 0 560Z", deg(0, 0, 128, 0, "#3c0a1c", "#a81e3a", "#5a0e24"), 5);
    for (const x of [24, 52, 84]) forma(`M${x} 0C${x - 4} 160 ${x - 34} 250 ${x - 22} 340C${x - 18} 420 ${x - 30} 470 ${x - 44} 520`, "transparent", 6);
    forma("M0 318C24 334 44 332 58 322L60 344C42 356 22 358 0 346Z", ORO, 4); c.restore(); }
  // la marquesina
  forma("M96 18H504L526 44V150L504 174H96L74 150V44Z", deg(0, 18, 0, 174, "#241638", "#0d0818"), 6);
  c.strokeStyle = ORO; c.lineWidth = 2.5; c.strokeRect(86, 30, 428, 132);
  for (let i = 0; i <= 22; i++) for (const y of [30, 162]) { const x = 90 + i * 19.1; luz(x, y, 12, "#ffd07888"); forma(`M${x - 3.5} ${y}a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0`, "#fff0b8", 1.5); }
  rotulo("EL PROGRAMA DE MEDIANOCHE", 300, 56, '15px "Special Elite", monospace', "#ffd890");
  c.shadowColor = "#ff2a70"; c.shadowBlur = 26; rotulo("22.10", 300, 142, '104px "Limelight", serif', "#ffe6ee", 9); c.shadowBlur = 0;

  // el Mago de Medianoche detrás, y ella delante
  const mago = document.createElement("canvas"); mago.width = 512; mago.height = 640;
  dibujarPresentador(mago.getContext("2d"), "saluda", 0.3);
  c.save(); c.translate(0, 0); c.drawImage(mago, 268, 170, 356, 445); c.restore();
  const figura = document.createElement("canvas"); figura.width = AN; figura.height = AL;
  dibujarElla(figura.getContext("2d"), cfg, posar("paz"));
  c.shadowColor = "#0b061099"; c.shadowOffsetX = 16; c.shadowBlur = 6; c.drawImage(figura, 14, 168, 400, 600); c.shadowColor = "transparent"; c.shadowOffsetX = c.shadowBlur = 0;

  // la primera fila: cabezas de gato a contraluz, con los ojos encendidos
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 70 + azar(i) * 16, y = 590 + azar(i + 9) * 22, r = 30 + azar(i + 3) * 8;
    forma(`M${x - r} ${y + 60}V${y}L${x - r * 0.95} ${y - r * 1.15}L${x - r * 0.3} ${y - r * 0.6}Q${x} ${y - r * 0.75} ${x + r * 0.3} ${y - r * 0.6}L${x + r * 0.95} ${y - r * 1.15}L${x + r} ${y}V${y + 60}Z`, "#120a1c", 3);
    if (i % 3 !== 1) for (const k of [-1, 1]) { luz(x + k * 10, y - 6, 9, "#ffd04066"); forma(`M${x + k * 10 - 5} ${y - 6}q5 -5 10 0q-5 5 -10 0`, "#ffd040", 0); }
  }
  // su frase, en un recorte de guion pegado con cinta
  c.save(); c.translate(300, 690); c.rotate(-0.018);
  c.shadowColor = "#00000088"; c.shadowBlur = 18; c.shadowOffsetY = 8; forma("M-264 -76L262 -80L268 74L180 70L96 78L-8 71L-120 79L-200 72L-268 77Z", CREMA, 0); c.shadowColor = "transparent"; c.shadowBlur = c.shadowOffsetY = 0;
  c.strokeStyle = T; c.lineWidth = 4; c.stroke(new Path2D("M-264 -76L262 -80L268 74L180 70L96 78L-8 71L-120 79L-200 72L-268 77Z"));
  for (const [x, a] of [[-240, -0.6], [240, 0.6]]) { c.save(); c.translate(x, -76); c.rotate(a); c.fillStyle = "#e8c05099"; c.fillRect(-34, -11, 68, 22); c.restore(); }
  rotulo(["LA INVITADA TRANQUILA", "LA NOCHE SE PUSO BUENA", "EL EPISODIO AL ROJO VIVO"][nivel], 0, -50, '15px "Special Elite", monospace', "#a8213a");
  c.font = 'italic 700 27px "Playfair Display", serif';
  const lineas = [""];
  for (const p of `«${frase.length > 96 ? frase.slice(0, frase.lastIndexOf(" ", 96)) + "…" : frase}»`.split(" ")) { const prueba = (lineas.at(-1) + " " + p).trim(); if (c.measureText(prueba).width > 470) lineas.push(p); else lineas[lineas.length - 1] = prueba; }
  lineas.slice(0, 3).forEach((l, i, t) => rotulo(l, 0, -6 + i * 31 + (3 - t.length) * 11, 'italic 700 27px "Playfair Display", serif', "#1c1020", 0, 490));
  c.restore();
  rotulo("Emilia", 120, 574, '700 62px "Caveat", cursive', "#ffe0ea", 7);
  rotulo("invitada de la noche", 122, 598, '14px "Special Elite", monospace', "#ffd890", 5);

  // tramado de tinta en las esquinas, grano y doble filete
  c.strokeStyle = "#0b061066"; c.lineWidth = 1.6;
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) for (let i = 1; i < 14; i++) { c.beginPath(); c.moveTo(x + sx * i * 9, y); c.lineTo(x, y + sy * i * 9); c.stroke(); }
  for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? "#ffffff12" : "#00000026"; c.fillRect(azar(i) * W, azar(i + 777) * H, 1.4, 1.4); }
  c.strokeStyle = T; c.lineWidth = 14; c.strokeRect(0, 0, W, H);
  c.strokeStyle = ORO; c.lineWidth = 3; c.strokeRect(12, 12, W - 24, H - 24); c.lineWidth = 1; c.strokeRect(19, 19, W - 38, H - 38);
  rotulo("EDICIÓN ÚNICA · NO SE REPITE", 300, 783, '12px "Special Elite", monospace', "#d8ac4c", 4);
}

/* tres cuadros del corte del director */
export function blooper(destino, { duda, cara, corte }) {
  destino.replaceChildren();
  const cuadro = (medio, texto) => { const f = el("figure", "", destino); f.append(medio); el("figcaption", texto, f); };
  const titubeo = el("canvas"); titubeo.width = 300; titubeo.height = 168;
  const g = titubeo.getContext("2d"); g.fillStyle = "#1b1c38"; g.fillRect(0, 0, 300, 168); g.fillStyle = "#b79a5b"; g.textAlign = "center"; g.font = '900 90px "Playfair Display", serif'; g.fillText(duda ? String(duda.n + 1) : "–", 150, 115);
  cuadro(titubeo, duda ? `Titubeó en: «${duda.pregunta}» (${duda.segundos} s${duda.intentos ? `, ${duda.intentos} vueltas` : ""})` : "No titubeó ni una vez.");
  const gesto = el("canvas"); gesto.width = 512; gesto.height = 640;
  dibujarPresentador(gesto.getContext("2d"), cara?.pose ?? "quieto", 0.3, 0);
  cuadro(gesto, cara ? `Su cara más exagerada: ${cara.nombre}, en la pregunta ${cara.n + 1}` : "Don Bigotes mantuvo la compostura.");
  const foto = el("img"); foto.alt = "Cambio de cámara"; if (corte) foto.src = corte;
  cuadro(foto, corte ? "El instante en que la cámara cambió de ángulo" : "La cámara no alcanzó a cambiar.");
}
