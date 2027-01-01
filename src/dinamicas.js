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

export const RETOS = ["Imite a un gato ofendido", "Cante una línea de su canción", "Venda esta taza como si fuera un tesoro", "Diga un piropo a Don Bigotes", "Describa su día como tráiler de película", "Invente el nombre de su disco"];
export const CORTOS = ["MAULLIDO", "CANTE", "VENDA", "PIROPO", "TRÁILER", "SU DISCO"];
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
/* portada de revista con su atuendo y su mejor frase */
export function revista(lienzo, cfg, frase, nivel) {
  const c = lienzo.getContext("2d"), W = 600, H = 800;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14152e"); g.addColorStop(0.65, "#3a1e3a"); g.addColorStop(1, "#0d0b18");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#b79a5b22"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; c.beginPath(); c.moveTo(300, 360); c.lineTo(300 + Math.cos(a) * 600, 360 + Math.sin(a) * 600); c.stroke(); }
  c.textAlign = "center"; c.fillStyle = "#e9dfc4"; c.font = '900 170px "Playfair Display", serif'; c.fillText("22.10", W / 2, 165);
  const figura = document.createElement("canvas"); figura.width = AN; figura.height = AL;
  dibujarElla(figura.getContext("2d"), cfg, posar("paz"));
  c.drawImage(figura, 75, 100, 450, 675);
  c.strokeStyle = "#b79a5b"; c.lineWidth = 3; c.strokeRect(14, 14, W - 28, H - 28); c.lineWidth = 1; c.strokeRect(22, 22, W - 44, H - 44);
  c.fillStyle = "#08070ee0"; c.fillRect(40, 588, W - 80, 172); c.strokeRect(40, 588, W - 80, 172);
  c.fillStyle = "#b79a5b"; c.font = '15px "Special Elite", monospace'; c.fillText(["LA INVITADA TRANQUILA", "LA NOCHE SE PUSO BUENA", "EL EPISODIO AL ROJO VIVO"][nivel], W / 2, 614);
  c.fillStyle = "#e9dfc4"; c.font = 'italic 500 27px "Playfair Display", serif';
  const lineas = [""];
  for (const p of `«${frase.slice(0, 110)}»`.split(" ")) { const prueba = (lineas.at(-1) + " " + p).trim(); if (c.measureText(prueba).width > W - 130) lineas.push(p); else lineas[lineas.length - 1] = prueba; }
  lineas.slice(0, 3).forEach((l, i) => c.fillText(l, W / 2, 652 + i * 33, W - 110));
  c.fillStyle = "#c9677a"; c.font = '700 30px "Caveat", cursive'; c.fillText("Emilia", W / 2, 750);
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
