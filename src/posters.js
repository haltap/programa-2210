// La colección del 22.10: dieciocho carteles de gatos y camarones. Cada uno cuelga una sola vez.
import * as THREE from "three";
import { dibujarGato } from "./gatos.js";
import { materia } from "./materia.js";
import { figura, ovalo, linea, modelar, manchar, rayarBordes, envejecer, rotulo, nube } from "./grabado.js";
import { ESCENAS } from "./escenas.js";
import { camaron } from "./camaron.js";

const T = "#140c16";

// trazo suelto: puntos alrededor de (x, y), medidos en r
const poli = (c, x, y, r, pts, col, g = 0.07) => {
  c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(x + px * r, y + py * r) : c.moveTo(x + px * r, y + py * r))); c.closePath();
  c.fillStyle = col; c.fill(); if (g) { c.strokeStyle = T; c.lineWidth = r * g; c.stroke(); }
};
// cabeza de gato de cartel: la misma cara expresiva de la casa (ojeras, orejas gastadas, sonrisa cosida)
const cabezas = new Map();
export function cabezaGato(c, x, y, r, pelo, ojo = "#ffd040") {
  const clave = pelo + ojo;
  if (!cabezas.has(clave)) { const l = document.createElement("canvas"); l.width = 384; l.height = 512; const g = l.getContext("2d"); g.lineJoin = g.lineCap = "round"; dibujarGato(g, 0, { pelo, ojo, semilla: 11 + cabezas.size * 3, sinBrazos: true }); cabezas.set(clave, modelar(l)); }
  const k = r / 82;
  c.drawImage(cabezas.get(clave), 40, 0, 304, 282, x - 152 * k, y - 176 * k, 304 * k, 282 * k);
}

const estrellas = (c, n, col = "#ffffffcc") => { for (let i = 0; i < n; i++) ovalo(c, (i * 89) % 300, (i * 53) % 300 + 20, 1 + (i % 3) * 0.5, 1 + (i % 3) * 0.5, col); };
const rayos = (c, x, y, col, n = 20) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 420, a, a + 3.14 / n); c.fill(); } };

const CARTELES = [
  { titulo: ["EL", "PADRIGATO"], lema: "Una oferta de atún que no rechazará", fondo: ["#1a0f14", "#3a1a20"], letra: "#e8d8b0", arte(c) {
    figura(c, "M60 400Q74 290 150 282Q226 290 240 400Z", "#0c080c"); figura(c, "M120 296L150 380L180 296Z", "#efe6d4");
    figura(c, "M128 292l22 12l22-12v24l-22-12l-22 12z", "#16101a", 3);
    cabezaGato(c, 150, 224, 60, "#4a4248", "#d8a040");
    linea(c, "M96 192Q150 150 204 192", "#1a1216", 16); // el pelo para atrás
    ovalo(c, 206, 340, 15, 15, "#b8263c", 3); ovalo(c, 206, 340, 6, 6, "#e8506a"); linea(c, "M206 355v30", "#3a6a3a", 5);
  } },
  { titulo: ["CAMARÓN", "PARK"], lema: "65 millones de años en remojo", fondo: ["#d8901c", "#3a1408"], letra: "#fff0c8", arte(c) {
    ovalo(c, 150, 244, 112, 112, "#f0b030", 8);
    camaron(c, 158, 256, 78, "#2a1410", { boca: false });
    for (const x of [16, 44, 250, 280]) figura(c, `M${x} 400Q${x - 26} 300 ${x + 4} 262Q${x + 2} 330 ${x + 22} 400Z`, "#1c0c06", 0);
    figura(c, "M40 372h220v26H40z", "#1c0c06", 0); linea(c, "M52 385h196", "#f0b030", 3);
  } },
  { titulo: ["MIAUTRIX"], lema: "¿Croqueta roja o croqueta azul?", fondo: ["#02140a", "#0a3a1c"], letra: "#8affa0", arte(c) {
    c.font = "15px monospace"; c.textAlign = "center";
    for (let x = 12; x < 300; x += 20) for (let y = 110 + (x % 60); y < 400; y += 18) { c.fillStyle = `rgba(110,255,140,${0.12 + ((x * y) % 7) / 16})`; c.fillText("ﾐﾆｬｱｰﾝﾉﾄ10"[(x + y * 3) % 10], x, y); }
    figura(c, "M52 400Q80 286 150 282Q220 286 248 400Z", "#0a0e0a");
    cabezaGato(c, 150, 228, 62, "#26222a", "#8affa0");
    for (const [k, col] of [[-1, "#e84050"], [1, "#4878f0"]]) { ovalo(c, 150 + k * 27, 222, 24, 15, "#08080c", 3); ovalo(c, 150 + k * 33, 218, 7, 4, col); }
    linea(c, "M123 220h54", T, 4);
  } },
  { titulo: ["LA MONA", "CAMARONA"], lema: "Sonríe, pero solo de lado", fondo: ["#6a5a2a", "#24200e"], letra: "#f0e0a8", arte(c) {
    figura(c, "M44 114h212v280H44z", "#8a6a2a", 5); figura(c, "M58 128h184v252H58z", "#5a6a48", 4);
    figura(c, "M58 250Q110 214 150 244Q196 204 242 236V380H58Z", "#3a4a30", 0); linea(c, "M58 300q60 -30 90 8t94 -12", "#a8b878", 3);
    figura(c, "M88 380Q96 300 150 292Q206 300 214 380Z", "#2a1a14");
    camaron(c, 146, 264, 66, "#d87850", { boca: false });
    figura(c, "M104 188Q150 150 206 190L214 300Q196 240 190 210Q150 184 116 214Q108 250 92 296Z", "#3a2214", 3);
    linea(c, "M170 250q14 7 28 0", T, 4);
  } },
  { titulo: ["EL CAMARÓN", "QUE SE DURMIÓ"], lema: "…y se lo llevó la corriente", fondo: ["#1a6a8a", "#04182c"], letra: "#c8f4ff", arte(c) {
    for (let y = 130; y < 400; y += 36) linea(c, `M0 ${y}q38 -18 75 0t75 0t75 0t75 0`, "#ffffff2a", 5);
    camaron(c, 158, 262, 80, "#f08060", { giro: -0.35, boca: false });
    figura(c, "M150 188Q196 118 250 146Q238 172 216 170Q200 200 174 214Z", "#4a5ac8"); ovalo(c, 252, 148, 10, 10, "#f4ecdc", 3); // gorro de dormir
    c.fillStyle = "#c8f4ff"; for (const [x, y, s] of [[62, 176, 22], [86, 150, 30], [118, 126, 38]]) { c.font = `700 ${s}px "Playfair Display", serif`; c.fillText("z", x, y); }
    for (const [x, y, r] of [[48, 340, 9], [62, 312, 6], [246, 356, 11], [262, 322, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = "#c8f4ffaa"; c.lineWidth = 2.5; c.stroke(); }
  } },
  { titulo: ["VOLVER", "AL SOFÁ"], lema: "Salió a las 22:10 y todavía no llega", fondo: ["#1a1440", "#c8541c"], letra: "#ffd040", arte(c) {
    estrellas(c, 40);
    for (const [y, g] of [[330, 16], [360, 10]]) { linea(c, `M-10 ${y + 40}Q90 ${y - 10} 210 ${y - 60}`, "#ff8a28", g); linea(c, `M-10 ${y + 40}Q90 ${y - 10} 210 ${y - 60}`, "#fff0a0", g / 3); }
    figura(c, "M120 262q0 -38 40 -38h60q40 0 40 38v40h-140z", "#7a2a4a"); figura(c, "M100 270q26 -14 30 14v40h-34z", "#5a1a36"); figura(c, "M280 270q-26 -14 -30 14v40h34z", "#5a1a36"); figura(c, "M112 302h156v30H112z", "#8a3458");
    cabezaGato(c, 190, 224, 42, "#c8803c", "#8ae0ff");
    linea(c, "M132 218a26 26 0 1 0 1 0M132 218v-16M132 244l13 10", "#fff4d8", 4);
  } },
  { titulo: ["NOCHE DE", "CAMARONES"], lema: "Van Camarón, óleo sobre salsa", fondo: ["#16245a", "#060a22"], letra: "#ffe890", arte(c) {
    for (const [x, y, n] of [[70, 150, 5], [214, 134, 4], [140, 214, 6], [262, 228, 3]]) for (let i = n; i > 0; i--) { c.beginPath(); c.arc(x, y, i * 9, i * 0.9, i * 0.9 + 5); c.strokeStyle = ["#ffe060", "#8ab8ff", "#4a78d8"][i % 3]; c.lineWidth = 5; c.stroke(); }
    figura(c, "M0 330Q80 290 150 322Q230 282 300 316V400H0Z", "#0e1a38");
    for (let i = 0; i < 9; i++) { figura(c, `M${i * 34} 372v-${18 + (i * 7) % 22}l14 -12l14 12v${18 + (i * 7) % 22}z`, "#101428", 3); ovalo(c, i * 34 + 14, 362, 4, 5, "#ffd040"); }
    figura(c, "M52 396Q20 300 50 196Q66 262 74 240Q96 300 80 396Z", "#0a2418");
    camaron(c, 190, 276, 58, "#f89040", { giro: -0.2 });
  } },
  { titulo: ["LA GUERRA DE", "LOS BIGOTES"], lema: "Que la siesta lo acompañe", fondo: ["#05061a", "#1c1440"], letra: "#ffe070", arte(c) {
    estrellas(c, 70);
    linea(c, "M44 130L226 372", "#5affc8", 11); linea(c, "M44 130L226 372", "#eafff8", 4); linea(c, "M256 130L74 372", "#ff5a6a", 11); linea(c, "M256 130L74 372", "#ffeaee", 4);
    cabezaGato(c, 150, 252, 62, "#8a8494", "#6ad8ff");
    for (const k of [-1, 1]) { ovalo(c, 150 + k * 60, 190, 20, 30, "#3a2a1a", 4, k * 0.5); }
    ovalo(c, 248, 176, 24, 24, "#a8a4b4", 3); ovalo(c, 240, 170, 6, 6, "#5a5668");
  } },
  { titulo: ["CÓCTEL DE", "MEDIANOCHE"], lema: "Nadie sale vivo de la salsa rosa", fondo: ["#3a2a3a", "#08060a"], letra: "#f0f0f0", arte(c) {
    c.fillStyle = "#ffffff12"; for (let y = 120; y < 400; y += 26) { c.beginPath(); c.moveTo(0, y + 50); c.lineTo(300, y - 40); c.lineTo(300, y - 28); c.lineTo(0, y + 62); c.fill(); } // sombra de persiana
    figura(c, "M74 262h152q-6 74 -66 84v38h34v14h-88v-14h34v-38q-60 -10 -66 -84z", "#6a7a8a");
    figura(c, "M84 272h132q-12 52 -66 56q-54 -4 -66 -56z", "#b8263c", 3);
    camaron(c, 148, 228, 62, "#e8785a", { boca: false });
    figura(c, "M136 172Q196 138 246 180Q220 186 200 180Q170 178 142 188Z", "#17141c"); figura(c, "M160 166Q170 122 214 134Q232 150 230 172Q196 154 160 166Z", "#17141c"); linea(c, "M164 160q34 -12 66 6", "#8a2a3a", 7); // sombrero
    linea(c, "M214 212l34 8", "#f4ecdc", 5); ovalo(c, 252, 221, 4, 4, "#ff9040"); linea(c, "M256 216q14 -20 -2 -34t4 -34", "#ffffff66", 3);
  } },
  { titulo: ["CANTANDO", "BAJO EL SILLÓN"], lema: "Nadie lo va a sacar de ahí", fondo: ["#e8b848", "#7a2a4a"], letra: "#ffe8b0", arte(c) {
    for (let i = 0; i < 44; i++) linea(c, `M${(i * 47) % 300} ${120 + (i * 31) % 250}l-7 18`, "#fff4d888", 2.5);
    figura(c, "M50 190Q150 96 250 190Q216 172 184 190Q150 172 116 190Q84 172 50 190Z", "#c82838"); linea(c, "M150 150V306q0 22 20 18", T, 6);
    cabezaGato(c, 128, 290, 52, "#2a2630", "#ffd040");
    figura(c, "M40 344h220v34H40z", "#5a1c30"); for (const x of [56, 232]) figura(c, `M${x} 378h14v24h-14z`, "#2a1410");
    for (const [x, y] of [[226, 246], [248, 292]]) { ovalo(c, x, y, 9, 7, T); linea(c, `M${x + 8} ${y}v-28l14 6`, T, 4); }
  } },
  { titulo: ["ROCAMARÓN"], lema: "Quince asaltos con la parrilla", fondo: ["#c8382c", "#3a0a10"], letra: "#ffe8b0", arte(c) {
    rayos(c, 150, 250, "#ffffff16");
    camaron(c, 150, 262, 84, "#f89a6a", { boca: false });
    linea(c, "M196 246q10 -6 22 2", T, 5);
    figura(c, "M112 180Q170 142 232 188L226 202Q170 164 118 196Z", "#f4f0e8", 3);
    for (const [x, y, k] of [[76, 294, -1], [236, 300, 1]]) { ovalo(c, x, y, 32, 28, "#b81828", 4.5, k * 0.4); figura(c, `M${x - 14} ${y + 24}h28v18h-28z`, "#f4f0e8", 3); ovalo(c, x - 10, y - 10, 8, 5, "#ff8a8a"); }
    figura(c, "M30 378h240v24H30z", "#e8c050"); linea(c, "M40 390h220", "#8a6a20", 3);
  } },
  { titulo: ["EL MIAU"], lema: "Alguien cerró la puerta del cuarto", fondo: ["#e8682c", "#1c2a5a"], letra: "#fff0d8", arte(c) {
    for (let y = 104; y < 236; y += 20) linea(c, `M0 ${y}q40 -22 90 0t100 -4t120 6`, ["#f0a030", "#d83a28", "#f8c850"][(y / 20 | 0) % 3], 13);
    figura(c, "M0 262L300 190V400H0Z", "#3a2a3a", 0); for (let i = 0; i < 6; i++) linea(c, `M0 ${280 + i * 22}L300 ${208 + i * 34}`, "#8a4a3a", 7);
    figura(c, "M104 400Q96 316 150 304Q208 316 196 400Z", "#241c2c");
    cabezaGato(c, 150, 262, 56, "#8a7a92", "#fff8e0");
    ovalo(c, 150, 298, 15, 24, "#2a0a12", 4);
    for (const k of [-1, 1]) figura(c, `M${150 + k * 40} 336Q${150 + k * 84} 306 ${150 + k * 60} 264Q${150 + k * 46} 270 ${150 + k * 52} 282Q${150 + k * 62} 306 ${150 + k * 28} 322Z`, "#8a7a92", 3.5);
  } },
  // seis más, de funciones de medianoche
  { titulo: ["NEÓN", "Y BIGOTES"], lema: "Llueve sobre la ciudad de los siete tejados", fondo: ["#2a0a4a", "#04121f"], letra: "#7af4ff", arte(c) {
    ovalo(c, 150, 196, 80, 80, "#ff3a8a"); for (let y = 196; y < 276; y += 12) { c.fillStyle = "#1a0a34"; c.fillRect(66, y, 168, 3 + (y - 196) / 16); }
    for (let i = 0; i < 11; i++) { const w = 26 + (i % 3) * 8, h = 60 + (i * 37) % 110, x = i * 28 - 6; figura(c, `M${x} 400v-${h}h${w}v${h}z`, i % 2 ? "#0c0a24" : "#160f34", 2);
      c.fillStyle = i % 2 ? "#27e7ff" : "#ff2e88"; for (let v = 0; v < 5; v++) if ((i + v) % 3) c.fillRect(x + 5 + (v % 2) * 12, 400 - h + 10 + v * 13, 5, 6); }
    for (let i = -6; i <= 6; i++) linea(c, `M${150 + i * 10} 362L${150 + i * 60} 400`, "#27e7ff88", 1.5);
    figura(c, "M76 400Q86 300 150 292Q214 300 224 400Z", "#08060e"); linea(c, "M104 398Q112 326 150 306", "#27e7ff", 3); linea(c, "M196 398Q188 326 150 306", "#ff2e88", 3);
    cabezaGato(c, 150, 262, 58, "#3a3448", "#27e7ff");
    figura(c, "M106 250h88l-6 18h-30l-8 -10l-8 10h-30z", "#ff2e88", 3); linea(c, "M112 255h28M160 255h28", "#ffffffaa", 2);
  } },
  { titulo: ["GATO", "ENCERRADO"], lema: "El detective olió algo raro (era atún)", fondo: ["#3a3020", "#0a0806"], letra: "#f0dca8", arte(c) {
    figura(c, "M60 118h180v270H60z", "#c89c4c", 5); for (let y = 128; y < 380; y += 22) figura(c, `M62 ${y}h176v11H62z`, "#3a2410", 0);
    figura(c, "M84 400Q80 296 150 276Q226 296 222 400Z", "#120c08"); figura(c, "M150 286L118 400h20zM150 286L182 400h-20z", "#2a1c10", 2);
    cabezaGato(c, 150, 244, 54, "#5a4c3c", "#e8c060");
    figura(c, "M78 214Q150 178 222 214Q186 210 182 200Q184 158 150 156Q116 158 118 200Q114 210 78 214Z", "#1c140c"); linea(c, "M119 196q31 10 62 0", "#8a2030", 7);
    c.strokeStyle = "#e8e0d0"; c.lineWidth = 6; c.beginPath(); c.arc(214, 306, 26, 0, 7); c.stroke(); linea(c, "M232 326l26 30", "#6a4a20", 10); ovalo(c, 206, 298, 8, 5, "#ffffff88", 0, -0.7);
    for (const [x, y] of [[58, 360], [46, 334], [56, 306]]) ovalo(c, x, y, 7, 9, "#120c08");
  } },
  { titulo: ["SE BUSCA"], lema: "La peluca de Don Bigotes · recompensa: 9 sardinas", fondo: ["#d8c088", "#6a4a24"], letra: "#fff0d0", arte(c) {
    figura(c, "M46 104h208v290H46z", "#efe0b8", 4); figura(c, "M64 128h172v206H64z", "#c8a870", 3);
    for (let i = 0; i < 16; i++) linea(c, `M64 ${134 + i * 13}h172`, "#8a6a3a44", 1);
    cabezaGato(c, 150, 262, 56, "#8a7a6a", "#e8b040");
    figura(c, "M84 292Q64 266 76 236Q70 204 100 190Q106 164 138 170Q152 156 174 170Q206 164 210 192Q236 206 226 238Q240 268 216 296Q222 270 206 262Q212 236 192 226Q178 204 154 214Q138 200 120 216Q96 222 98 248Q82 262 84 292Z", "#d9d3de", 3);
    for (let i = 0; i < 26; i++) { const a = 3.1 + i * 0.125, x1 = 150 + Math.cos(a) * 42, y1 = 240 + Math.sin(a) * 30, x2 = 150 + Math.cos(a) * 74, y2 = 244 + Math.sin(a) * 72; linea(c, `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${(x2 + Math.sin(i * 2.1) * 16).toFixed(1)} ${(y1 * 0.3 + y2 * 0.7).toFixed(1)} ${x2.toFixed(1)} ${(y2 + 6 + (i % 4) * 4).toFixed(1)}`, i % 3 ? "#6a5a78" : "#ffffff", 1.4); }
    for (const [x, y, k] of [[86, 268, 1], [94, 292, 1], [214, 268, -1], [210, 292, -1], [150, 178, 1]]) { figura(c, `M${x - 14 * k} ${y - 8}Q${x + 6 * k} ${y - 22} ${x + 14 * k} ${y - 2}Q${x + 12 * k} ${y + 16} ${x - 6 * k} ${y + 12}Q${x - 16 * k} ${y + 4} ${x - 6 * k} ${y - 2}Q${x + 2 * k} ${y - 6} ${x + 3 * k} ${y + 2}Q${x - 2 * k} ${y - 1} ${x - 5 * k} ${y + 3}Q${x - 16 * k} ${y + 12} ${x - 20 * k} ${y - 1}Z`, "#e4dfea", 2); }
    linea(c, "M104 186q-18 -12 -14 -28M196 180q20 -8 22 -24M168 168q2 -14 16 -18M78 226q-16 2 -18 16", "#cfc8da", 1.6);
    for (const [x, y] of [[60, 118], [240, 118]]) { ovalo(c, x, y, 7, 7, "#8a1c28", 2); }
    c.fillStyle = "#2a1408"; c.font = '700 16px "Special Elite", monospace'; c.textAlign = "center"; c.fillText("VIVA O PEINADA", 150, 354);
    c.strokeStyle = "#8a1c28"; c.lineWidth = 3; c.save(); c.translate(208, 150); c.rotate(-0.3); c.strokeRect(-46, -14, 92, 28); c.fillStyle = "#8a1c28"; c.font = '700 14px "Special Elite", monospace'; c.fillText("URGENTE", 0, 5); c.restore();
  } },
  { titulo: ["EL EXPRESO", "DE LAS 22:10"], lema: "Nunca llega tarde porque nunca sale", fondo: ["#0e3a44", "#04101a"], letra: "#ffe0a0", arte(c) {
    rayos(c, 150, 250, "#ffe0a012", 26); ovalo(c, 232, 152, 26, 26, "#f4ecc8");
    for (const d of [-1, 1]) linea(c, `M${150 + d * 16} 300L${150 + d * 150} 400`, "#c8a050", 6);
    for (let i = 0; i < 6; i++) linea(c, `M${134 - i * 22} ${312 + i * 16}h${32 + i * 44}`, "#6a4a20", 4);
    figura(c, "M84 330V206Q88 150 150 146Q212 150 216 206V330Z", "#16141c", 6); figura(c, "M100 214Q104 170 150 168Q196 170 200 214V246H100Z", "#ffd070", 4);
    cabezaGato(c, 150, 226, 34, "#4a4450", "#8aff9a"); linea(c, "M150 168v78M100 214h100", "#16141c", 4);
    ovalo(c, 150, 282, 22, 22, "#fff4c8", 4); ovalo(c, 150, 282, 10, 10, "#ffffff");
    figura(c, "M74 330h152l14 34H60z", "#8a1c28", 4); for (let x = 76; x < 230; x += 18) linea(c, `M${x} 332l-6 30`, "#16141c", 4);
    nube(c, 92, 152, 74, "#b8c8d8", 3); nube(c, 48, 130, 60, "#8a9ab0", 5); linea(c, "M140 150q-24 12 -40 2", "#d8e8f8", 3);
  } },
  { titulo: ["CAMARÓN", "SIDERAL"], lema: "¡Vino del espacio a pedir limón!", fondo: ["#1a1a6a", "#6a1a4a"], letra: "#d8ff70", arte(c) {
    estrellas(c, 80); ovalo(c, 60, 150, 28, 28, "#f08a3a", 3); linea(c, "M20 160q40 18 82 -18", "#ffd890", 5);
    figura(c, "M150 192L270 400H30Z", "#b8ff7022", 0);
    ovalo(c, 150, 178, 78, 22, "#a8b0c8", 4); ovalo(c, 150, 164, 38, 28, "#7ae8f0aa", 4); for (let i = -2; i <= 2; i++) ovalo(c, 150 + i * 30, 184, 6, 5, i % 2 ? "#ffd040" : "#ff4a6a", 2);
    camaron(c, 158, 268, 60, "#ff7a6a", { giro: -0.5 });
    figura(c, "M0 400V356Q60 330 104 358Q170 330 220 362Q262 342 300 356V400Z", "#14102a", 0);
    cabezaGato(c, 74, 366, 30, "#6a5a7a", "#d8ff70"); cabezaGato(c, 236, 370, 26, "#c8803c", "#d8ff70");
  } },
  { titulo: ["LA ÚLTIMA", "FUNCIÓN"], lema: "El teatro quedó vacío. Alguien sigue aplaudiendo", fondo: ["#3a0a12", "#06040a"], letra: "#e8d0b0", arte(c) {
    figura(c, "M30 110h240v290H30z", "#1a0a10", 4); for (const d of [0, 1]) for (let i = 0; i < 4; i++) { const x = d ? 270 - i * 17 : 30 + i * 17; linea(c, `M${x} 112Q${x + (d ? -10 : 10)} 250 ${x} 398`, i % 2 ? "#8a1424" : "#5a0c18", 17); }
    figura(c, "M150 110L226 392H74Z", "#fff0c018", 0); ovalo(c, 150, 382, 74, 13, "#fff0c040");
    for (let f = 0; f < 3; f++) for (let i = 0; i < 6 + f; i++) figura(c, `M${52 - f * 9 + i * 38} ${356 + f * 18}q0 -18 14 -18t14 18z`, "#06040a", 2);
    for (const [x, y] of [[112, 344], [188, 362], [82, 372]]) { ovalo(c, x, y - 12, 2.6, 3.4, "#ffe060"); ovalo(c, x + 10, y - 12, 2.6, 3.4, "#ffe060"); }
    c.globalAlpha = 0.82; cabezaGato(c, 150, 244, 50, "#d8d4e4", "#9affea"); figura(c, "M118 278Q110 340 126 352l12 -14l12 16l12 -16l12 14Q190 340 182 278Z", "#d8d4e4", 3); c.globalAlpha = 1;
  } },
];
export const CUANTOS = CARTELES.length;

// la hoja impresa: fondo con profundidad, escena, luz de claroscuro, rótulos y papel gastado
const hojas = new Map();
export function hornearCartel(i) {
  if (hojas.has(i)) return hojas.get(i);
  const p = CARTELES[i], l = document.createElement("canvas"); l.width = 540; l.height = 792;
  const c = l.getContext("2d", { willReadFrequently: true }); c.scale(1.8, 1.8);
  c.lineJoin = c.lineCap = "round";
  const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, p.fondo[0]); g.addColorStop(1, p.fondo[1]); c.fillStyle = g; c.fillRect(0, 0, 300, 440);
  manchar(c, 300, 440, i + 2);
  ESCENAS[i](c);
  // el fondo se hunde para que el personaje salga hacia delante
  const bruma = c.createRadialGradient(150, 240, 30, 150, 240, 230); bruma.addColorStop(0, "#0000"); bruma.addColorStop(0.55, "#0a041455"); bruma.addColorStop(1, "#0a0414b0"); c.fillStyle = bruma; c.fillRect(0, 0, 300, 440);
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  p.arte(c);
  // claroscuro: un foco cálido desde arriba y sombra fría en el resto
  c.save();
  c.globalCompositeOperation = "multiply";
  const sombra = c.createRadialGradient(108, 170, 60, 160, 250, 300); sombra.addColorStop(0, "#ffffff"); sombra.addColorStop(0.6, "#d0c0cc"); sombra.addColorStop(1, "#5a4668"); c.fillStyle = sombra; c.fillRect(0, 0, 300, 440);
  c.globalCompositeOperation = "screen";
  const foco = c.createLinearGradient(0, 0, 210, 330); foco.addColorStop(0, "#5a3c1c"); foco.addColorStop(1, "#000000"); c.fillStyle = foco; c.beginPath(); c.moveTo(0, 20); c.lineTo(86, 0); c.lineTo(292, 400); c.lineTo(150, 440); c.fill();
  c.restore();
  rayarBordes(c, 300, 440, 0.5);
  // título pintado a mano
  const doble = p.titulo.length > 1;
  p.titulo.forEach((t, k) => rotulo(c, t, 150, (doble ? 52 : 72) + k * 43, doble ? 39 : 58, p.letra, 262, ["Rye", "Bangers", "Anton", "Limelight"][[0, 1, 2, 3, 1, 1, 3, 0, 2, 3, 1, 0, 2, 0, 0, 2, 1, 3][i]]));
  const estrella = (ex, ey, r) => { let d = ""; for (let k = 0; k < 10; k++) { const a = k * 0.628 - 1.571, q = k % 2 ? r * 0.44 : r; d += `${k ? "L" : "M"}${(ex + Math.cos(a) * q).toFixed(1)} ${(ey + Math.sin(a) * q).toFixed(1)}`; } figura(c, d + "Z", "#f0d070", 1.4); };
  for (let k = -2; k <= 2; k++) estrella(150 + k * 17, (doble ? 112 : 94) + Math.abs(k) * 2, k ? 5.5 : 7.5);
  // premio de laurel y sello de la función
  c.save(); c.translate(52, 342);
  ovalo(c, 0, 0, 25, 25, "#1a1016", 2);
  for (const d of [-1, 1]) for (let k = 0; k < 6; k++) { const a = 1.9 + k * 0.38; ovalo(c, d * Math.cos(a) * 25, Math.sin(a) * 25, 8, 3.4, "#d8b45a", 1.2, d * (a + 1.2)); }
  c.fillStyle = "#f4e4b0"; c.textAlign = "center"; c.font = '700 7px "Special Elite", monospace'; c.fillText("PREMIO", 0, -5); c.font = '700 15px "Special Elite", monospace'; c.fillText("7", 0, 9); c.font = '700 7px "Special Elite", monospace'; c.fillText("SARDINAS", 0, 18);
  c.restore();
  c.save(); c.translate(250, 340); c.rotate(-0.22); ovalo(c, 0, 0, 30, 30, "#b8263c", 2.5); c.strokeStyle = "#fff4d8"; c.lineWidth = 1.3; c.setLineDash([9, 2, 14, 3]); c.beginPath(); c.arc(0, 0, 24, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = "#fff4d8"; c.textAlign = "center"; c.font = '700 8px "Special Elite", monospace'; c.fillText("FUNCIÓN", 0, -8); c.font = '700 15px "Anton", Impact, sans-serif'; c.fillText("22:10", 0, 7); c.font = '700 8px "Special Elite", monospace'; c.fillText("única", 0, 17); c.restore();
  // cinta del lema, con sus pliegues
  figura(c, "M18 384L4 376L10 395L3 414L30 409Z", "#8a6a3a", 2); figura(c, "M282 384L296 376L290 395L297 414L270 409Z", "#8a6a3a", 2);
  figura(c, "M15 386Q150 374 285 386L283 410Q150 399 17 410Z", "#e6d2a2", 2.6);
  c.fillStyle = "#2a1208"; c.textAlign = "center"; c.font = 'italic 700 15px "Playfair Display", serif'; c.fillText(p.lema, 150, 399, 254);
  c.fillStyle = "#f0e0b8"; c.font = '700 8px "Special Elite", monospace'; c.fillText("UNA PRODUCCIÓN 22.10  ·  CON GATOS DE VERDAD  ·  SIN RATONES", 150, 419, 262);
  envejecer(c, 300, 440, i + 1);
  // doble filete trazado a pulso
  linea(c, "M9 10Q150 7 291 9Q293 220 290 431Q150 434 10 430Q7 220 9 10Z", "#e8d8a8", 2.4);
  linea(c, "M15 16Q150 14 285 15Q286 220 284 425Q150 427 16 424Q14 220 15 16Z", "#c8a860", 1);
  materia(c, { tela: 0.022, pincel: 0.16, mancha: 0.24 });
  for (const [mx, my, giro] of [[34, 10, -0.7], [266, 12, 0.7]]) { c.save(); c.translate(mx, my); c.rotate(giro); c.fillStyle = "#e8dcb0b0"; c.beginPath(); c.moveTo(-26, -8); for (let k = 0; k <= 8; k++) c.lineTo(-26 + k * 6.5, -8 + (k % 2) * 2); c.lineTo(23, 0); c.lineTo(26, 8); for (let k = 8; k >= 0; k--) c.lineTo(-26 + k * 6.5, 8 - (k % 2) * 2); c.fill(); c.restore(); }
  hojas.set(i, l);
  return l;
}

// un cartel de 300×440, escalado a donde haga falta
const IMAGENES = await Promise.all(CARTELES.map((_, i) => new Promise((listo) => {
  const im = new Image(); im.onload = () => listo(im); im.onerror = () => listo(null); im.src = new URL(`./arte/cartel-${i}.webp`, import.meta.url).href;
})));
const hoja = (i) => IMAGENES[i] ?? hornearCartel(i); // si falta la imagen, se pinta en el momento
export function dibujarPoster(c, i, x = 0, y = 0, w = 300) {
  c.drawImage(hoja(i % CARTELES.length), x, y, w, (w * 440) / 300);
}

const hechos = new Map();
function textura(i) {
  if (!hechos.has(i)) {
    const t = new THREE.Texture(hoja(i)); t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    hechos.set(i, t);
  }
  return hechos.get(i);
}

// enmarcado y con su lamparita, listo para la pared
export function colgarCartel(padre, i, ancho, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; padre.add(g);
  const alto = ancho * (440 / 300);
  for (const [m, d, col] of [[0.12, 0.03, 0x8a6a30], [0.06, 0.045, 0xe0bc6a], [0.02, 0.05, 0x17101c]]) g.add(new THREE.Mesh(new THREE.BoxGeometry(ancho + m, alto + m, d), new THREE.MeshBasicMaterial({ color: col })));
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: textura(i), color: 0xe4dce0 })); hoja.position.z = 0.028;
  const lampara = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.55, 0.035, 0.11), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); lampara.position.set(0, alto / 2 + 0.13, 0.09);
  g.add(hoja, lampara);
  return g;
}
