// El decorado de fondo de cada cartel, con planos de profundidad.
import { figura, ovalo, linea, nube } from "./grabado.js";

const azar = (n) => { const s = Math.sin(n * 57.3 + 4.9) * 43758.5453; return s - Math.floor(s); };

const persiana = (c, col = "#ffd89022", giro = -0.28) => { c.save(); c.translate(150, 220); c.rotate(giro); c.fillStyle = col; for (let y = -190; y < 130; y += 27) c.fillRect(-260, y, 520, 11); c.restore(); };
const ventana = (c, x, y, w, h, vidrio) => {
  figura(c, `M${x} ${y}h${w}v${h}h-${w}z`, vidrio, 5);
  for (let i = 0; i < 26; i++) linea(c, `M${x + azar(i) * w} ${y + azar(i + 30) * (h - 14)}l-4 12`, "#c8e0ff", 0.8);
  linea(c, `M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.45}h${w}`, "#1a0e12", 5);
  figura(c, `M${x - 8} ${y + h}h${w + 16}v10h-${w + 16}z`, "#4a2a1a", 3);
};
const ciudad = (c, base, col, luz, alto, n = 11, semilla = 1) => {
  for (let i = 0; i < n; i++) {
    const w = 300 / n + 6, x = (i * 300) / n - 3, h = alto * (0.45 + azar(i + semilla) * 0.75);
    figura(c, `M${x} ${base}v-${h}h${w * 0.3}v-9h${w * 0.4}v9h${w * 0.3}v${h}z`, col, 2);
    c.fillStyle = luz; for (let y = base - h + 8; y < base - 8; y += 11) for (let v = x + 4; v < x + w - 6; v += 8) if (azar(v * y + semilla) > 0.72) c.fillRect(v, y, 3.5, 5);
  }
};
const piso = (c, y, col, junta = "#140c16") => {
  figura(c, `M0 ${y}H300V440H0Z`, col, 4);
  for (let i = -8; i <= 8; i++) linea(c, `M${150 + i * 16} ${y}L${150 + i * 62} 440`, junta, 2);
  for (let k = 1; k < 5; k++) linea(c, `M0 ${y + k * k * 5}H300`, junta, 1.4);
};
const pared = (c, col, junta, y0 = 96, y1 = 400) => {
  figura(c, `M0 ${y0}H300V${y1}H0Z`, col, 0);
  for (let y = y0, f = 0; y < y1; y += 17, f++) for (let x = -34 + (f % 2) * 20; x < 300; x += 40) { if (azar(x * y) > 0.6) figura(c, `M${x + 2} ${y + 2}h36v13h-36z`, junta, 0); linea(c, `M${x} ${y}h38M${x} ${y}v16`, "#1a0c10", 1.3); }
};
const cortinas = (c, col, sombra) => {
  for (const d of [0, 1]) for (let i = 0; i < 3; i++) { const x = d ? 300 - i * 20 : i * 20, k = d ? -1 : 1; figura(c, `M${x - 12 * k} 96Q${x + 24 * k} 210 ${x + 2 * k} 300T${x + 16 * k} 400L${x - 26 * k} 400V96Z`, i % 2 ? sombra : col, 3); }
  for (let x = 0; x < 300; x += 50) figura(c, `M${x} 94q25 34 50 0z`, col, 3);
};
const humo = (c, x, y, col = "#e8e0f0") => { for (let k = 0; k < 3; k++) linea(c, `M${x + k * 7} ${y}q${-18 + k * 5} -26 ${2} -44t${-4 + k * 6} -46t${10} -38`, col, 2.6 - k * 0.6); };
const olas = (c, y, col) => { for (let f = 0; f < 4; f++) { let d = `M-10 ${y + f * 24}`; for (let i = 0; i < 6; i++) d += `q16 -22 34 -8q-16 -2 -8 12q8 -6 26 -4`; figura(c, d + `V440H-10Z`, col[f % col.length], 2.6); } };
const planta = (c, x, y, k, col) => { for (let i = -3; i <= 3; i++) figura(c, `M${x} ${y}Q${x + i * 22 * k} ${y - 60 * k} ${x + i * 34 * k} ${y - (86 - Math.abs(i) * 14) * k}Q${x + i * 14 * k} ${y - 46 * k} ${x + 9 * k} ${y}Z`, col, 2.4); };
const farol = (c, x, y) => {
  const g = c.createRadialGradient(x, y, 4, x, y, 90); g.addColorStop(0, "#ffe6a0a0"); g.addColorStop(1, "#ffe6a000"); c.fillStyle = g; c.fillRect(x - 90, y - 90, 180, 180);
  linea(c, `M${x} ${y + 10}V400`, "#140c16", 6); figura(c, `M${x - 11} ${y - 10}h22l-4 22h-14z`, "#ffe9a8", 3); figura(c, `M${x - 15} ${y - 10}q15 -18 30 0z`, "#2a1c20", 3);
};
const nubes = (c, y, col) => { for (let i = 0; i < 4; i++) nube(c, i * 92 + 16, y + (i % 2) * 20, 104 + (i % 3) * 20, col, i + y); };

// uno por cartel, en el orden de la colección
export const ESCENAS = [
  (c) => { pared(c, "#3a1a1e", "#522428"); ventana(c, 196, 128, 80, 112, "#27364a"); persiana(c); planta(c, 34, 372, 0.9, "#1c3a28"); piso(c, 370, "#4a2616"); humo(c, 236, 366); figura(c, "M220 364h30v10h-30z", "#b8a888", 2); },
  (c) => { nubes(c, 150, "#a8501c"); ciudad(c, 330, "#5a2a10", "#ffd070", 70, 13, 4); planta(c, 34, 400, 1.5, "#241404"); planta(c, 272, 400, 1.6, "#2a1806"); linea(c, "M10 338H290M10 358H290", "#140804", 5); for (let x = 14; x < 300; x += 26) linea(c, `M${x} 322v60`, "#140804", 6); },
  (c) => { ciudad(c, 330, "#062412", "#6aff90", 150, 9, 7); piso(c, 330, "#04160c", "#2a8a4a"); },
  (c) => { pared(c, "#3a3418", "#4a4420"); figura(c, "M0 370H300V440H0Z", "#4a2a14", 4); for (const x of [22, 278]) { figura(c, `M${x - 6} 352h12v-44h-12z`, "#e8dcc0", 2); figura(c, `M${x} 306q-9 -14 0 -26q9 12 0 26z`, "#ffc040", 2); figura(c, `M${x - 14} 370l6 -18h16l6 18z`, "#8a6a2a", 2); } },
  (c) => { ovalo(c, 232, 152, 30, 30, "#e8f4f8", 3); nubes(c, 138, "#14486a"); olas(c, 292, ["#14607a", "#0e4a64", "#0a3450", "#06203a"]); for (let i = 0; i < 16; i++) ovalo(c, 20 + azar(i) * 260, 300 + azar(i + 9) * 90, 3, 2, "#e8fcff", 0); },
  (c) => { nubes(c, 178, "#3a2460"); ciudad(c, 392, "#120c2a", "#ffd060", 110, 10, 11); farol(c, 40, 216); },
  (c) => { for (let i = 0; i < 40; i++) ovalo(c, azar(i) * 300, 100 + azar(i + 50) * 190, 1.6, 1.6, "#ffe890", 0); ciudad(c, 356, "#0c1230", "#ffc040", 60, 12, 2); farol(c, 262, 250); },
  (c) => { for (let i = 0; i < 90; i++) ovalo(c, azar(i + 3) * 300, 96 + azar(i + 99) * 260, azar(i) * 1.8, azar(i) * 1.8, "#fff4e0", 0); ovalo(c, 52, 182, 36, 36, "#7a3a8a", 3); linea(c, "M6 196q46 -6 92 -30", "#e0a860", 4); figura(c, "M0 400V356l40 -14 36 20 50 -26 44 26 56 -22 74 24V400Z", "#1a1034", 3); },
  (c) => { pared(c, "#3a2430", "#4a2c38"); persiana(c, "#b8d0ff22", 0.34); figura(c, "M0 360H300V440H0Z", "#2a1810", 4); for (let x = 14; x < 300; x += 44) figura(c, `M${x} 360q-9 -30 6 -34h14q15 4 6 34z`, "#5a7a8a", 2); },
  (c) => { ciudad(c, 370, "#5a2438", "#ffe890", 130, 8, 5); farol(c, 258, 176); piso(c, 370, "#3a2030", "#ffd89055"); for (let i = 0; i < 9; i++) ovalo(c, 20 + i * 33, 398 + (i % 3) * 9, 13, 2.5, "#ffe8a0", 0); },
  (c) => { for (const [x, k] of [[30, 1], [270, -1]]) { const g = c.createLinearGradient(x, 100, 150, 380); g.addColorStop(0, "#fff0c070"); g.addColorStop(1, "#fff0c000"); c.fillStyle = g; c.beginPath(); c.moveTo(x, 96); c.lineTo(x + k * 150, 400); c.lineTo(x + k * 40, 400); c.fill(); } for (let f = 0; f < 3; f++) for (let x = (f % 2) * 11; x < 300; x += 23) ovalo(c, x, 330 + f * 16, 10, 11, ["#5a2028", "#42141e", "#2a0c16"][f], 2); for (const y of [318, 346, 374]) linea(c, `M0 ${y}q150 22 300 0`, "#e8d8b0", 3); },
  (c) => { nubes(c, 150, "#5a3a6a"); ventana(c, 20, 196, 62, 86, "#ffb850"); ventana(c, 220, 184, 62, 86, "#243048"); ciudad(c, 404, "#1a1430", "#ffd060", 60, 14, 9); },
  (c) => { ciudad(c, 372, "#140c34", "#ff4aa0", 180, 8, 13); for (let i = 0; i < 70; i++) linea(c, `M${azar(i) * 320} ${96 + azar(i + 7) * 280}l-6 18`, "#8adcff", 0.9); },
  (c) => { pared(c, "#241c12", "#342818"); persiana(c, "#ffe09030", -0.4); piso(c, 378, "#2a1c10"); humo(c, 262, 370); },
  (c) => { for (let x = 0; x < 300; x += 38) { figura(c, `M${x} 96h36v344h-36z`, x % 76 ? "#7a5228" : "#65421e", 3); for (let k = 0; k < 5; k++) linea(c, `M${x + 6 + k * 6} ${110 + k * 47}q4 30 -2 62`, "#2a1608", 1.2); ovalo(c, x + 7, 110, 2.5, 2.5, "#c8c0b0", 1.2); ovalo(c, x + 29, 390, 2.5, 2.5, "#c8c0b0", 1.2); } },
  (c) => { nubes(c, 190, "#16424e"); figura(c, "M0 340L60 250l44 60 40 -34 52 58 48 -80 56 86v100H0Z", "#0a2630", 3); for (let x = 8; x < 300; x += 46) linea(c, `M${x} 262v110M${x - 10} 274h20`, "#06141a", 3); linea(c, "M0 276q150 26 300 0", "#06141a", 1.4); },
  (c) => { for (let i = 0; i < 60; i++) linea(c, `M${azar(i) * 300} ${100 + azar(i + 5) * 230}l${-3 - azar(i) * 8} ${5 + azar(i) * 10}`, "#9ab8ff", 0.9); ovalo(c, 250, 250, 20, 20, "#5ac8a0", 3); ovalo(c, 250, 250, 36, 7, "#e8c060", 2.4, -0.4); ciudad(c, 380, "#2a1244", "#d8ff70", 50, 12, 17); },
  (c) => { pared(c, "#241014", "#30141a"); cortinas(c, "#7a1420", "#4a0a14"); },
];
