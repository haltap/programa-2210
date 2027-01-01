// Diez pinturas famosas, versión gato. Composiciones de dominio público, dibujadas aquí desde cero.
import * as THREE from "three";
import { dibujarGato } from "./gatos.js";
import { materia } from "./materia.js";
import { camaron } from "./camaron.js";
import { figura, ovalo as pintaOvalo, modelar, manchar, rayarBordes, envejecer, nube } from "./grabado.js";

const T = "#140c16";
const forma = figura;
const ovalo = pintaOvalo;
const degradado = (c, paradas, x0 = 0, y0 = 0, x1 = 0, y1 = 520) => { const g = c.createLinearGradient(x0, y0, x1, y1); paradas.forEach((col, i) => g.addColorStop(i / (paradas.length - 1), col)); c.fillStyle = g; c.fillRect(0, 0, 420, 520); manchar(c, 420, 520, paradas[0].length + y1); };
const brochazos = (c, cols, n, y0, y1, l = 26, g = 7, ang = 0) => { c.lineCap = "round"; for (let i = 0; i < n; i++) { const x = (i * 149) % 420, y = y0 + ((i * 83) % Math.max(1, y1 - y0)), a = ang + Math.sin(i) * 0.4; c.strokeStyle = cols[i % cols.length]; c.lineWidth = g * (0.5 + (i % 3) / 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } };
// un gato completo: centro de la cabeza en (x, y); k = escala
const gato = (c, x, y, k, o, { espejo = false, giro = 0, cabeza = false } = {}) => {
  const l = document.createElement("canvas"); l.width = 384; l.height = 512;
  const g = l.getContext("2d"); g.lineJoin = g.lineCap = "round"; dibujarGato(g, 0, { sinBrazos: true, ...o }, o.cerrados);
  modelar(l);
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(espejo ? -k : k, k);
  if (cabeza) c.drawImage(l, 40, 0, 304, 282, -152, -180, 304, 282); else c.drawImage(l, -192, -180);
  c.restore();
};

const PINTURAS = [
  ["La gata de la perla", "Vermiau, 1665", (c) => {
    degradado(c, ["#0c1210", "#16201a", "#080a0a"]);
    for (let i = 0; i < 9; i++) { const x = 10 + i * 24; forma(c, `M${x} 0Q${x + 26} 180 ${x - 8} 340T${x + 6} 520`, null, 0); c.strokeStyle = i % 2 ? "#3a5a4a40" : "#00000060"; c.lineWidth = 12; c.stroke(new Path2D(`M${x} 0Q${x + 26} 180 ${x - 8} 340T${x + 6} 520`)); }
    for (let i = 0; i < 80; i++) ovalo(c, 250 + ((i * 67) % 170), (i * 43) % 460, 1.5, 1.5, "#e8c87055");
    gato(c, 214, 236, 1.18, { pelo: "#c8a880", ojo: "#6aa0c8", semilla: 21 });
    forma(c, "M90 178Q96 66 214 62Q330 70 338 176Q290 132 214 138Q140 134 90 178Z", "#2858a8"); // turbante
    forma(c, "M296 110Q386 130 370 250Q360 330 318 372Q344 280 320 196Q314 140 296 110Z", "#e0b848");
    forma(c, "M96 176Q214 118 332 176L326 150Q214 96 102 150Z", "#3a6ac0", 3);
    forma(c, "M104 520Q124 372 214 358Q320 372 346 520Z", "#8a6a2a"); forma(c, "M168 362Q214 408 268 362L250 392Q214 420 184 392Z", "#e9e4d8", 3);
    ovalo(c, 306, 326, 15, 18, "#dce4f0", 3); ovalo(c, 301, 320, 5, 6, "#fff"); forma(c, "M306 292v18", null, 3);
  }],
  ["La gran ola de leche", "Hokumiau, 1831", (c) => {
    const azar = (n) => { const q = Math.sin(n * 47.1 + 3.3) * 43758.5453; return q - Math.floor(q); };
    const trazo = (d, col, g) => { c.strokeStyle = col; c.lineWidth = g; c.stroke(new Path2D(d)); };
    // cielo de tormenta sobre papel de estampa, con una luna velada
    degradado(c, ["#1c1a2a", "#5a4a44", "#d8c294", "#b8a070"], 0, 0, 0, 380);
    for (let i = 0; i < 70; i++) trazo(`M${azar(i) * 420 - 40} ${12 + azar(i + 80) * 230}q${30 + azar(i) * 40} ${-7} ${70 + azar(i + 9) * 80} ${-1}`, i % 2 ? "rgba(20,14,34,0.26)" : "rgba(255,238,196,0.16)", 1 + azar(i + 4) * 6);
    const halo = c.createRadialGradient(318, 150, 20, 318, 150, 110); halo.addColorStop(0, "#fff0c0aa"); halo.addColorStop(1, "#fff0c000"); c.fillStyle = halo; c.fillRect(208, 40, 220, 220);
    forma(c, "M318 114C346 116 358 140 354 160C346 190 306 194 290 172C272 146 288 116 318 114Z", "#efe2b4", 2);
    nube(c, 292, 176, 132, "#8a7a78", 3); nube(c, 372, 118, 96, "#6a5a6a", 7);
    // el monte, pequeño y lejos
    forma(c, "M210 372Q252 348 274 300L284 308L292 298Q316 348 372 372Z", "#2a3456", 3);
    forma(c, "M258 326L274 300L284 308L292 298L310 328L298 320L292 334L283 318L274 332L270 320Z", "#eee6d0", 2);
    // el oleaje del fondo
    forma(c, "M196 384Q262 336 312 362Q350 318 420 300V430H196Z", "#1e3e62", 4);
    for (let i = 0; i < 6; i++) trazo(`M${214 + i * 8} ${388 + i * 6}Q${292 + i * 6} ${344 + i * 9} ${420} ${314 + i * 17}`, "#8ab0c8", 1.4);
    forma(c, "M340 326q16 -26 40 -28q-14 8 -12 18q14 -14 34 -8q-18 2 -20 14q14 -6 26 2l-6 10q-28 -12 -62 -8z", "#f2ead4", 2);
    // la gran ola: lomo, vientre y bandas de agua
    const OLA = "M-8 474V214C14 112 100 42 196 44C262 46 316 82 336 134C306 108 270 102 246 118C284 124 300 152 292 180C270 152 238 148 216 166C170 204 166 270 196 322C234 386 322 410 428 372V474Z";
    forma(c, OLA, "#16325c", 5);
    c.save(); c.clip(new Path2D(OLA));
    const bandas = ["#2a5a8a", "#0c1e40", "#3a7aa0", "#122a52", "#5a98b4", "#0e2244", "#2a6490"];
    bandas.forEach((col, k) => { const a = k * 19; trazo(`M${-20 + a * 0.5} 480C${-30 + a} ${300 + a * 0.2} ${14 + a} ${96 + a * 0.9} ${190 + a * 0.3} ${62 + a}C${250} ${64 + a} ${296} ${92 + a * 0.6} ${330} ${132 + a * 0.4}`, col, 10); });
    for (let i = 0; i < 34; i++) { const a = i * 4.4; trazo(`M${-14 + a * 0.75} 470C${-22 + a} ${290 + a * 0.3} ${24 + a} ${104 + a} ${196 + a * 0.16} ${56 + a * 1.05}`, i % 3 ? "rgba(214,240,244,0.5)" : "rgba(4,10,30,0.7)", 0.7 + (i % 4) * 0.35); }
    for (let i = 0; i < 12; i++) trazo(`M${180 + i * 5} ${318 + i * 8}q${54} ${44 - i * 2} ${150 + i * 6} ${30 - i}`, i % 2 ? "#6aa4c0" : "#081634", 2.4);
    c.restore();
    // la cresta: un manto de espuma con jirones, y garras que se cierran sobre la barca
    forma(c, "M-4 236C14 130 98 40 196 40C270 40 326 84 344 146C318 120 296 110 272 112C280 98 262 84 246 96C238 76 206 72 196 90C182 68 146 72 142 96C120 82 94 98 100 118C76 110 56 130 66 150C40 148 28 176 44 190C22 192 12 216 24 232Z", "#f1ead6", 3.4);
    const garra = (x, y, a, k) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
      forma(c, "M-12 6Q-8 -16 16 -18Q40 -16 42 10Q42 26 30 34Q34 16 24 9Q28 24 17 31Q19 14 9 8Q10 18 2 22Q2 8 -12 6Z", "#f6f0de", 2.4);
      trazo("M-4 1Q8 -11 24 -8Q34 -3 35 10", "#5a88a8", 1.8); trazo("M0 6Q10 -2 20 1", "#5a88a8", 1.2); c.restore(); };
    [[42, 176, -1.15, 0.85], [74, 128, -0.85, 1], [118, 92, -0.55, 1.1], [172, 66, -0.2, 1.2], [232, 68, 0.15, 1.25], [286, 92, 0.55, 1.2], [324, 126, 0.95, 1.05], [262, 118, 0.7, 0.7], [232, 150, 1.25, 0.6], [206, 190, 1.7, 0.5]].forEach(([x, y, a, k]) => garra(x, y, a, k));
    for (let i = 0; i < 12; i++) trazo(`M${20 + i * 17} ${224 - i * 15}q${14} ${-30} ${48 + (i % 3) * 12} ${-36}`, "#7aa0b8", 1.3);
    // rocío: gotas alargadas que caen en la dirección del golpe
    for (let i = 0; i < 46; i++) { const x = 226 + azar(i + 11) * 150, y = 128 + azar(i + 23) * 150, k = 0.5 + azar(i + 37) * 1.1;
      forma(c, `M${x} ${y}q${5 * k} ${3 * k} ${5 * k} ${9 * k}q${-2 * k} ${4 * k} ${-5 * k} ${0}q${-2 * k} ${-4 * k} 0 ${-9 * k}z`, "#f6f0de", 0.9); }
    // la ola de delante, que esconde el casco
    forma(c, "M-8 420Q26 384 70 398Q104 366 148 396Q128 392 124 408Q170 416 192 448Q252 476 318 452Q366 420 428 434V474H-8Z", "#1a3a66", 4);
    for (let i = 0; i < 7; i++) trazo(`M${-6} ${424 + i * 8}q60 ${-30 + i * 3} 128 ${-6}t110 ${22 - i}t190 ${-18}`, i % 2 ? "#6aa0bc" : "#0a1a38", 1.8);
    garra(44, 396, -0.5, 0.7); garra(104, 384, 0.25, 0.75);
    // la barca de tablas, con sus dos remeros empapados
    forma(c, "M120 420Q208 452 318 408L302 450Q222 474 146 456Z", "#7a4a24", 4);
    for (let i = 0; i < 3; i++) trazo(`M${128 + i * 7} ${429 + i * 9}Q${214} ${456 + i * 7} ${313 - i * 5} ${420 + i * 10}`, "#2a1408", 1.6);
    for (let i = 0; i < 8; i++) trazo(`M${152 + i * 19} ${441 + Math.sin(i) * 3}l3 14`, "#d8a060", 1.2);
    gato(c, 192, 402, 0.34, { pelo: "#c87838", semilla: 22 }, { giro: -0.16 }); gato(c, 266, 404, 0.3, { pelo: "#4a4450", semilla: 23, entornados: true }, { giro: 0.14 });
    forma(c, "M112 416Q208 458 328 400L326 416Q214 472 118 432Z", "#a86a34", 3);
    trazo("M152 400L96 462", "#2a1408", 6); forma(c, "M100 456L86 478L108 466Z", "#8a5a30", 2);
    // cartela de la estampa
    forma(c, "M372 22H404V142H372Z", "#b8402c", 3); forma(c, "M376 27H400V137H376Z", null, 1.2);
    c.fillStyle = "#fdf4dc"; c.textAlign = "center"; c.font = '700 20px serif'; "乳の大波".split("").forEach((l, i) => c.fillText(l, 388, 52 + i * 26));
  }],
  ["Napoleón cruzando la sala", "Jacques-Louis Bigoté, 1801", (c) => {
    degradado(c, ["#4a5070", "#8a7a70", "#3a2a22"]); brochazos(c, ["#c8c0b040", "#2a2a4050"], 220, 0, 300, 44, 16, -0.6);
    forma(c, "M0 330L80 230L130 282L214 190L300 270L352 232L420 300V420H0Z", "#6a6a80", 3); forma(c, "M196 210l18 -20l20 20l-12 -4l-8 10l-8 -10z", "#f0ecf8", 2);
    nube(c, 78, 96, 140, "#c8c0c8", 8); nube(c, 340, 70, 122, "#a8a4b8", 11);
    forma(c, "M400 418q-70 60 -160 20t-180 40", null, 4);
    forma(c, "M0 520L0 420L150 360L420 470V520Z", "#5a4430");
    forma(c, "M92 372Q70 300 150 288L300 300Q366 316 352 378Q300 420 180 410Q116 408 92 372Z", "#b82838"); // la aspiradora
    ovalo(c, 150, 412, 34, 34, "#1a1418", 5); ovalo(c, 150, 412, 12, 12, "#8a8494"); ovalo(c, 306, 416, 30, 30, "#1a1418", 5); ovalo(c, 306, 416, 11, 11, "#8a8494");
    forma(c, "M330 316Q404 240 380 152L402 148Q430 262 346 344Z", "#5a5a6a");
    forma(c, "M244 148Q380 130 404 246Q330 216 292 300L214 300Q210 200 244 148Z", "#c83a28"); // capa al viento
    gato(c, 196, 178, 0.66, { pelo: "#8a8490", ojo: "#e0b040", semilla: 24 }, { giro: -0.12 });
    forma(c, "M126 110Q192 20 272 96Q232 90 198 104Q166 88 126 110Z", "#14101c"); forma(c, "M196 54l10 18l-22 0z", "#e8c050", 3);
    forma(c, "M150 238L72 140L92 130L170 226Z", "#2a3a6a"); ovalo(c, 78, 132, 18, 18, "#e9dfc4", 3);
  }],
  ["La creación del atún", "Miauel Ángel, 1512", (c) => {
    degradado(c, ["#d8ccb4", "#c0ac8c", "#8a7458"]); brochazos(c, ["#ffffff30", "#6a503830"], 260, 0, 520, 30, 11);
    for (const x of [6, 380]) { forma(c, `M${x} 0h34v340h-34z`, "#c8b898", 3); for (let k = 8; k < 34; k += 9) forma(c, `M${x + k} 12v316`, null, 1.5); forma(c, `M${x - 6} 0h46v20h-46z`, "#b0a080", 3); }
    for (const [x, y] of [[372, 104], [284, 312], [230, 108]]) { ovalo(c, x, y, 16, 14, "#e8d8c0", 3); forma(c, `M${x - 14} ${y - 6}l2 -18l12 10zM${x + 14} ${y - 6}l-2 -18l-12 10z`, "#e8d8c0", 3); ovalo(c, x - 5, y, 2.5, 3, T); ovalo(c, x + 5, y, 2.5, 3, T); forma(c, `M${x - 16} ${y + 8}q-26 -14 -30 12q20 2 30 -4`, "#fff", 2); }
    for (let i = 0; i < 6; i++) forma(c, `M${(i * 97) % 380} ${(i * 131) % 130}l14 22l-6 18l16 26`, null, 1.2);
    forma(c, "M0 520V330Q100 300 190 400L190 520Z", "#5a6a3a");
    gato(c, 92, 224, 0.6, { pelo: "#c8a078", semilla: 25, entornados: true }, { giro: 0.2 });
    forma(c, "M244 110Q400 40 416 200Q420 330 300 320Q214 300 230 200Q224 130 244 110Z", "#9a2438");
    gato(c, 320, 190, 0.55, { pelo: "#d8d4cc", ojo: "#a87830", semilla: 26 }, { giro: -0.16 });
    forma(c, "M108 318Q160 280 202 268L214 288Q170 318 122 356Z", "#c8a078"); forma(c, "M304 296Q268 280 232 272L226 294Q262 308 292 330Z", "#d8d4cc");
    forma(c, "M196 262Q214 244 238 262Q252 252 262 240L258 274L264 298Q250 288 238 280Q214 300 188 280Q206 272 196 262Z", "#5a8aa8"); ovalo(c, 206, 266, 3.5, 3.5, T);
  }],
  ["El beso... de buenas noches", "Gustav Klimiau, 1908", (c) => {
    degradado(c, ["#7a5a20", "#a8842c", "#4a3a18"]); brochazos(c, ["#ffe07070", "#c8a03870", "#5a461870"], 520, 0, 520, 7, 6);
    for (let i = 0; i < 26; i++) { const x = (i * 131) % 420, y = (i * 97) % 520; c.beginPath(); for (let a = 0; a < 11; a += 0.4) c.lineTo(x + Math.cos(a) * a * 2.2, y + Math.sin(a) * a * 2.2); c.strokeStyle = i % 3 ? "#ffe89a90" : "#2a1a0870"; c.lineWidth = 2.5; c.stroke(); }
    for (let i = 0; i < 110; i++) { const x = (i * 53) % 420, y = 430 + ((i * 29) % 90); ovalo(c, x, y, 7, 7, ["#c83a5a", "#3a7a4a", "#6a4aa8", "#f0d050"][i % 4], 1.5); ovalo(c, x, y, 2, 2, "#fff4d0"); }
    forma(c, "M60 520Q40 300 130 170Q220 70 320 170Q390 300 356 520Z", "#e0b840", 5);
    for (let i = 0; i < 90; i++) { const x = 84 + ((i * 67) % 250), y = 250 + ((i * 41) % 260); if (i % 2) forma(c, `M${x} ${y}h16v24h-16z`, i % 4 === 1 ? T : "#f4ecdc", 2); else ovalo(c, x, y, 10, 10, ["#b82838", "#2a7a5a", "#3a4a9a"][i % 3], 2.5); }
    gato(c, 160, 176, 0.66, { pelo: "#3a3440", semilla: 27, cerrados: true }, { giro: 0.34, cabeza: true });
    gato(c, 264, 218, 0.6, { pelo: "#e0d0b8", semilla: 28, cerrados: true }, { giro: -0.44, espejo: true, cabeza: true });
    for (let i = 0; i < 18; i++) ovalo(c, 96 + ((i * 53) % 230), 96 + ((i * 29) % 40), 7, 7, ["#d8607a", "#f4ecdc", "#6a9ac8"][i % 3], 2);
  }],
  ["Gótico gatuno", "Grant Wool, 1930", (c) => {
    degradado(c, ["#a8c0d0", "#d8d4c0", "#8a9a6a"]);
    for (const [x, r] of [[24, 46], [64, 34], [380, 52], [336, 34]]) { ovalo(c, x, 280, r, r * 1.2, "#4a6a3a", 4); for (let i = 0; i < 12; i++) ovalo(c, x - r / 2 + ((i * 17) % r), 250 + ((i * 23) % 60), 4, 3, "#7a9a5a"); }
    forma(c, "M70 250L210 70L350 250V420H70Z", "#e9e0cc"); for (let x = 86; x < 350; x += 17) forma(c, `M${x} ${x < 210 ? 250 - (x - 70) * 1.28 : 250 - (350 - x) * 1.28}V420`, null, 1.4);
    forma(c, "M70 250L210 70L350 250V420H70Z", "#e9e0cc"); forma(c, "M60 256L210 62L360 256L338 262L210 98L82 262Z", "#8a3a2a");
    forma(c, "M186 190Q186 150 210 134Q234 150 234 190V228H186Z", "#3a4a5a"); forma(c, "M210 138v90M188 188h44", null, 3);
    gato(c, 138, 270, 0.62, { pelo: "#8a6a4a", ojo: "#c8a040", semilla: 29, entornados: true });
    gato(c, 290, 246, 0.66, { pelo: "#b8b4bc", semilla: 30, entornados: true });
    forma(c, "M82 520Q90 372 138 356Q198 372 204 520Z", "#3a2c38"); forma(c, "M224 520Q226 356 290 340Q372 356 380 520Z", "#1c2436"); forma(c, "M262 346L290 392L318 346L304 520H276Z", "#e9e4d8", 3);
    forma(c, "M226 246h128M250 246v-6M330 246v-6", null, 3); for (const x of [268, 314]) { c.beginPath(); c.arc(x, 250, 19, 0, 7); c.strokeStyle = T; c.lineWidth = 3; c.stroke(); }
    forma(c, "M216 520V262M190 296V262M242 296V262M190 296H242", null, 9); for (const x of [190, 216, 242]) forma(c, `M${x} 262v-44`, null, 6); // la raspa en vez del tridente
    forma(c, "M196 292q20 16 40 0", "#5a8aa8", 3);
  }],
  ["La ronda de madrugada", "Rembigote van Rijn, 1642", (c) => {
    degradado(c, ["#140c08", "#2a1a10", "#0a0604"]);
    forma(c, "M110 300V130Q210 20 310 130V300Z", "#2e2014", 4); for (let i = 0; i <= 10; i++) { const a = 3.14 + (i / 10) * 3.14; forma(c, `M${210 + Math.cos(a) * 100} ${130 + Math.sin(a) * 100}l${Math.cos(a) * 24} ${Math.sin(a) * 24}`, null, 2.5); }
    forma(c, "M300 70Q360 40 410 84L396 170Q350 130 300 160Z", "#8a2a30", 3); forma(c, "M316 92l72 44M316 136l72 -30", null, 5);
    const luz = c.createRadialGradient(210, 330, 20, 210, 330, 250); luz.addColorStop(0, "#ffd88080"); luz.addColorStop(1, "#ffd88000"); c.fillStyle = luz; c.fillRect(0, 0, 420, 520);
    for (let i = 0; i < 9; i++) forma(c, `M${20 + i * 46} 300L${40 + i * 44 + ((i % 3) - 1) * 40} 40`, null, 5);
    [[66, 220, 0.4, "#5a4a42"], [156, 190, 0.38, "#8a8490"], [262, 196, 0.4, "#c87838"], [360, 226, 0.4, "#3a3440"]].forEach(([x, y, k, pelo], i) => { gato(c, x, y, k, { pelo, semilla: 31 + i }); forma(c, `M${x - 44} ${y - 36}q44 -54 88 0z`, "#1a1210", 3); forma(c, `M${x - 56} 520q-6 -220 56 -236q62 16 56 236z`, "#2a1c14", 3); });
    gato(c, 150, 296, 0.58, { pelo: "#4a3a34", semilla: 36 }); forma(c, "M82 520Q84 390 150 372Q218 388 224 520Z", "#17101a"); forma(c, "M104 400L214 452L202 472L96 424Z", "#b82838", 3);
    gato(c, 282, 318, 0.5, { pelo: "#e0d0b0", semilla: 37 }); forma(c, "M228 520Q232 404 282 390Q336 404 340 520Z", "#d8b450"); forma(c, "M238 236Q282 190 326 236Z", "#e8c860", 3);
  }],
  ["El nacimiento del camarón", "Miau Botticelli, 1485", (c) => {
    degradado(c, ["#a8d0d8", "#d8e4d8", "#3a8a8a"]); brochazos(c, ["#ffffff60", "#2a6a7060"], 180, 300, 520, 30, 4, 0);
    for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(210, 250); c.arc(210, 250, 340, i * 0.393, i * 0.393 + 0.17); c.fillStyle = "#fff8d82c"; c.fill(); }
    for (let y = 352; y < 520; y += 22) for (let x = (y % 44) / 2; x < 440; x += 44) forma(c, `M${x - 16} ${y}q16 -14 32 0`, null, 2);
    forma(c, "M420 330Q350 344 330 430L420 470Z", "#6a8a4a", 3); for (let i = 0; i < 4; i++) forma(c, `M${362 + i * 17} 420v-${80 + i * 14}`, null, 7);
    forma(c, "M210 506Q30 470 44 340Q80 356 92 330Q120 348 142 320Q172 344 210 312Q248 344 278 320Q300 348 328 330Q340 356 376 340Q390 470 210 506Z", "#f0b8b0", 5);
    for (const x of [60, 100, 150, 210, 270, 320, 360]) forma(c, `M210 500Q${(210 + x) / 2} 420 ${x} 344`, null, 3);
    camaron(c, 214, 304, 152, "#ef8666", { giro: -0.55 });
    gato(c, 62, 118, 0.36, { pelo: "#c8a880", semilla: 38, cerrados: true }, { giro: 0.5 }); for (let i = 0; i < 6; i++) forma(c, `M104 ${120 + i * 13}q50 ${-8 + i * 5} 96 ${i * 8}`, null, 2.5);
    for (let i = 0; i < 14; i++) { const x = 272 + ((i * 47) % 134), y = 56 + ((i * 71) % 214), a = i * 1.7, u = Math.cos(a), v = Math.sin(a);
      forma(c, `M${x - u * 11} ${y - v * 11}Q${x - v * 11} ${y + u * 11} ${x + u * 9} ${y + v * 9}L${x + u * 5} ${y + v * 5}L${x + u * 11 + v * 4} ${y + v * 11 - u * 4}Q${x + v * 8} ${y - u * 8} ${x - u * 11} ${y - v * 11}Z`, "#d8607a", 1.8); }
  }],
  ["La noche estrellada de atún", "Vincent Van Gato, 1889", (c) => {
    degradado(c, ["#0e1a4a", "#1e3a7a", "#16224a"]); brochazos(c, ["#6a9ae050", "#0a104060", "#a8d0ff30"], 460, 0, 340, 22, 6, -0.25);
    for (const [x, y, r] of [[92, 96, 40], [214, 150, 52], [330, 84, 46], [376, 214, 24], [56, 236, 22]]) for (let k = 5; k > 0; k--) { c.beginPath(); c.arc(x, y, r * k / 5, k, k + 5); c.strokeStyle = ["#ffe890", "#8ac0f0", "#f8d860"][k % 3]; c.lineWidth = 6; c.stroke(); }
    forma(c, "M0 360Q80 290 170 340Q270 270 420 330V520H0Z", "#1a2c52"); for (let i = 0; i < 11; i++) { const x = 20 + i * 38; forma(c, `M${x} 430v-${30 + (i * 13) % 34}l16 -18l16 18v${30 + (i * 13) % 34}z`, "#141c30", 3); ovalo(c, x + 16, 412, 5, 7, "#ffd040"); }
    forma(c, "M30 520Q6 360 52 240Q66 130 82 240Q70 300 104 340Q132 420 108 520Z", "#0c1c14", 5);
    gato(c, 262, 364, 0.72, { pelo: "#c87838", ojo: "#60c890", semilla: 31 }, { giro: 0.08 });
    forma(c, "M194 340Q262 300 338 342Q296 322 262 326Q228 322 194 340Z", "#d8b040", 3);
    forma(c, "M312 470q40 -30 78 -6l-14 12l16 16q-46 20 -80 -22z", "#a8c0d0", 3); ovalo(c, 324, 470, 4, 4, T);
  }],
  ["El grito de la hora del baño", "Edvard Miaunch, 1893", (c) => {
    degradado(c, ["#d8502c", "#e8a03c", "#2a3a5a"]);
    for (let i = 0; i < 12; i++) { c.beginPath(); for (let x = 0; x <= 420; x += 20) c.lineTo(x, 16 + i * 17 + Math.sin(x / 48 + i * 0.5) * 13); c.strokeStyle = ["#f8c840", "#c82c20", "#f07830"][i % 3]; c.lineWidth = 9; c.stroke(); }
    forma(c, "M0 250Q150 200 420 300V520H0Z", "#1e2c4a"); for (let i = 0; i < 9; i++) forma(c, `M0 ${272 + i * 28}q110 -40 220 10t200 6`, null, 3);
    forma(c, "M0 310L420 520H0Z", "#6a4028", 4); for (let i = 0; i < 8; i++) forma(c, `M0 ${336 + i * 30}L${392 - i * 52} 520`, null, 3); forma(c, "M0 250L420 470", null, 8);
    forma(c, "M148 520Q132 390 182 330Q228 300 270 334Q316 392 298 520Z", "#241c2c");
    gato(c, 224, 270, 0.72, { pelo: "#b8b4c0", ojo: "#f0f0d0", semilla: 32 }, { cabeza: true });
    ovalo(c, 224, 320, 20, 34, "#1a0810", 5);
    for (const d of [-1, 1]) forma(c, `M${224 + d * 50} 420Q${224 + d * 104} 360 ${224 + d * 74} 290Q${224 + d * 56} 286 ${224 + d * 60} 304Q${224 + d * 74} 356 ${224 + d * 30} 396Z`, "#b8b4c0", 4);
    forma(c, "M352 120h34v30q0 26 -17 26t-17 -26z", "#a8d8f0", 3); forma(c, "M369 102q8 10 0 18q-8 -8 0 -18z", "#a8d8f0", 2);
  }],
];
export const CUANTAS = PINTURAS.length;

const hechos = new Map();
export function hornearPintura(i) {
  const [titulo, autor, arte] = PINTURAS[i % PINTURAS.length];
  const l = document.createElement("canvas"); l.width = 630; l.height = 780;
  const c = l.getContext("2d", { willReadFrequently: true }); c.scale(1.5, 1.5); c.lineJoin = c.lineCap = "round";
  arte(c);
  materia(c); // pincelada con cuerpo y trama de tela, antes del barniz
  // óleo viejo: barniz, grietas finas y viñeta
  brochazos(c, ["#ffffff10", "#00000014", "#ffd89010"], 700, 0, 520, 14, 3, 0.7);
  c.strokeStyle = "#1a100830"; c.lineWidth = 1;
  for (let n = 0; n < 130; n++) { let x = (n * 131) % 420, y = (n * 89) % 520; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += ((n * 7 + k * 13) % 19) - 9; y += ((n * 11 + k * 5) % 17) - 6; c.lineTo(x, y); } c.stroke(); }
  const v = c.createRadialGradient(210, 250, 150, 210, 260, 360); v.addColorStop(0, "#c8902010"); v.addColorStop(1, "#0a0402b0"); c.fillStyle = v; c.fillRect(0, 0, 420, 520);
  c.save(); c.globalCompositeOperation = "multiply";
  const luz = c.createRadialGradient(150, 170, 70, 225, 270, 380); luz.addColorStop(0, "#ffffff"); luz.addColorStop(0.6, "#d6c4c0"); luz.addColorStop(1, "#5a4250"); c.fillStyle = luz; c.fillRect(0, 0, 420, 520);
  c.globalCompositeOperation = "screen";
  const haz = c.createLinearGradient(0, 0, 300, 380); haz.addColorStop(0, "#4a3014"); haz.addColorStop(1, "#000000"); c.fillStyle = haz; c.beginPath(); c.moveTo(0, 30); c.lineTo(100, 0); c.lineTo(400, 470); c.lineTo(230, 520); c.fill();
  c.restore();
  rayarBordes(c, 420, 520, 0.45);
  envejecer(c, 420, 520, i + 41, { pliegues: false, bordes: false });
  // placa de latón
  c.fillStyle = "#d8b45a"; c.fillRect(54, 466, 312, 46); c.strokeStyle = T; c.lineWidth = 3; c.strokeRect(54, 466, 312, 46); c.strokeStyle = "#8a6a28"; c.lineWidth = 1; c.strokeRect(59, 471, 302, 36);
  // latón grabado: bisel, brillo, rayado y remaches
  const laton = c.createLinearGradient(54, 466, 150, 530); laton.addColorStop(0, "#fff0b8aa"); laton.addColorStop(0.4, "#ffe08a10"); laton.addColorStop(1, "#4a2a0899"); c.fillStyle = laton; c.fillRect(55, 467, 310, 44);
  c.strokeStyle = "#5a380c55"; c.lineWidth = 0.8; c.beginPath(); for (let x = 60; x < 362; x += 5) { c.moveTo(x, 510); c.lineTo(x + 7, 501); } c.stroke();
  for (const x of [66, 354]) { ovalo(c, x, 489, 5, 5, "#f8e0a0", 2); c.strokeStyle = T; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 3, 492); c.lineTo(x + 3, 486); c.stroke(); }
  c.fillStyle = "#2a1408"; c.textAlign = "center"; c.font = '700 20px "Special Elite", monospace'; c.fillText(titulo, 210, 488, 296); c.font = '18px "Caveat", cursive'; c.fillText(autor, 210, 505, 296);
  return l;
}
const IMAGENES = await Promise.all(PINTURAS.map((_, i) => new Promise((listo) => {
  const im = new Image(); im.onload = () => listo(im); im.onerror = () => listo(null); im.src = new URL(`./arte/pintura-${i}.webp`, import.meta.url).href;
})));
export const lienzoPintura = (i) => IMAGENES[i % PINTURAS.length] ?? hornearPintura(i);
function textura(i) {
  if (!hechos.has(i)) { const t = new THREE.Texture(lienzoPintura(i)); t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; hechos.set(i, t); }
  return hechos.get(i);
}
// marco dorado tallado, con esquineros
export function colgarPintura(padre, i, ancho, x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; padre.add(g);
  const alto = ancho * (520 / 420), m = (col) => new THREE.MeshBasicMaterial({ color: col });
  const pon = (geo, col, px, py, pz) => { const o = new THREE.Mesh(geo, m(col)); o.position.set(px, py, pz); g.add(o); return o; };
  for (const [d, h, col] of [[0.2, 0.03, 0x2a160c], [0.17, 0.05, 0xc8a048], [0.1, 0.062, 0x8a6224], [0.06, 0.07, 0xe8c870], [0.012, 0.074, 0x17101c]]) pon(new THREE.BoxGeometry(ancho + d, alto + d, h), col, 0, 0, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { pon(new THREE.SphereGeometry(0.045, 10, 8), 0xe8c870, a * (ancho / 2 + 0.07), b * (alto / 2 + 0.07), 0.035); for (const k of [1, 2]) { pon(new THREE.SphereGeometry(0.028 - k * 0.005, 8, 6), 0xd8b45a, a * (ancho / 2 + 0.07 - k * 0.065), b * (alto / 2 + 0.07), 0.035); pon(new THREE.SphereGeometry(0.028 - k * 0.005, 8, 6), 0xd8b45a, a * (ancho / 2 + 0.07), b * (alto / 2 + 0.07 - k * 0.065), 0.035); } }
  pon(new THREE.BoxGeometry(ancho * 0.5, 0.035, 0.1), 0xe8c870, 0, alto / 2 + 0.17, 0.1); pon(new THREE.BoxGeometry(0.025, 0.08, 0.025), 0x8a6224, 0, alto / 2 + 0.13, 0.05);
  const bano = pon(new THREE.PlaneGeometry(ancho * 0.9, alto * 0.42), 0xffe2a0, 0, alto * 0.29, 0.041); Object.assign(bano.material, { transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending });
  pon(new THREE.PlaneGeometry(ancho, alto), 0xffffff, 0, 0, 0.039).material = new THREE.MeshBasicMaterial({ map: textura(i), color: 0xe8e0dc });
  return g;
}
