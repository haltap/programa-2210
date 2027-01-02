// El presentador: Don Bigotes. Esmoquin de terciopelo azul, copete con mechón blanco,
// bigotes encerados y un reloj de bolsillo detenido a las 22:10.
import * as THREE from "three";
import { lapiz } from "./gatos.js";
import { guardaCuadros } from "./cuadros.js";
import { FLACOS, dibujarFlaco } from "./presentador2.js";
import { NUEVOS, dibujarNuevo } from "./presentador3.js";
import { dibujarGordo } from "./gordo.js";

const T = "#0d0812", ORO = "#e0bc5c";

// cuatro vestuarios del primer anfitrión y cinco anfitriones de complexión media; se prueban con ?bigotes=1..18
export const DISENOS = [
  { nombre: "El Gordo de Gala", gordo: true },
  { nombre: "El Mago de Medianoche", pelo: "#262230", mascara: "#e8e2d4", abrigo: "#1b1c3e", manga: "#222a58", camisa: "#d8d0c0", solapa: "#0f1030", capa: ["#120c1c", "#5c1830"], ancho: 1, largo: 1, ojos: "ambar", iris: "#ffc94a", bigote: "cera", sombrero: "chistera", monoculo: true },
  { nombre: "Don Bigotes", pelo: "#a9a3ae", mascara: "#efe9dc", abrigo: "#15131a", manga: "#1c1a22", camisa: "#8a8690", solapa: "#08070c", capa: ["#08070c", "#26222e"], ancho: 0.82, largo: 1.13, ojos: "huecos", iris: "#dff6ff", bigote: "caido", sombrero: "ala" },
  { nombre: "El Muñeco Cosido", pelo: "#5a4668", mascara: "#d8c8a8", abrigo: "#3a2028", manga: "#4a2834", camisa: "#e0d4bc", solapa: "#6a1c30", capa: null, ancho: 1.14, largo: 0.93, ojos: "boton", iris: "#b8e860", bigote: "hilos", sombrero: "mechon", cosido: true },
  { nombre: "La Sombra de Gala", pelo: "#0b0910", mascara: null, abrigo: "#3a1650", manga: "#4a2064", camisa: "#17101e", solapa: "#1c0a2a", capa: null, ancho: 0.95, largo: 1.04, ojos: "rendija", iris: "#6cf0d0", bigote: "finos", sombrero: "cuernos", antifaz: true },
  ...FLACOS,
  ...NUEVOS,
];
export let diseno = Math.min(DISENOS.length - 1, Math.max(0, (Number(new URLSearchParams(globalThis.location?.search).get("bigotes")) || 2) - 1));

// cada cara: cejas [izq, der] (altura, inclinación), párpado, pupilas, ojos y boca
const CARAS = {
  intriga: { cejas: [[-4, 6], [-18, -4]], parpado: 0.22, boca: "o" },
  contiene: { cejas: [[-10, -6], [-10, 6]], ojos: "arco", boca: "apretada", mofletes: true },
  ceja: { cejas: [[-30, -12], [12, 4]], parpado: 0.18, boca: "ladeada" },
  sorpresa: { cejas: [[-24, 0], [-24, 0]], abre: 1.25, boca: "abierta" },
  incomodo: { cejas: [[-14, -14], [-14, 14]], mirada: [9, 6], boca: "zigzag", sudor: true },
  picardia: { cejas: [[6, 14], [-14, -8]], parpado: 0.38, boca: "colmillo", guino: true },
  ironia: { cejas: [[8, 0], [-8, 0]], parpado: 0.46, mirada: [0, -6], boca: "ladeada" },
  rie: { cejas: [[-10, 0], [-10, 0]], ojos: "arco", boca: "abierta" },
};
export function dibujarPresentador(c, pose = "quieto", t = 0, cuadro = 0, parpadeo = false, mira = 0, cual = diseno) {
  if (cual !== 1) return dibujarPlano(c, pose, t, cuadro, parpadeo, mira, cual);
  // El Mago de Medianoche lleva acabado aparte: cola, sombra de celda, luz de contorno, trama de pluma y rosa en la solapa
  const hoja = () => { const l = document.createElement("canvas"); l.width = 512; l.height = 640; return l; };
  const base = hoja(), b = base.getContext("2d");
  dibujarPlano(b, pose, t, cuadro, parpadeo, mira, cual);
  cola(b, t);
  volumen(base, b, hoja);
  rosa(b);
  c.drawImage(base, 0, 0);
}
// la cola, asomando por detrás
function cola(c, t) {
  c.save(); c.globalCompositeOperation = "destination-over"; c.lineCap = "round";
  const v = Math.sin(t * 4) * 12, via = () => { c.beginPath(); c.moveTo(400, 600); c.bezierCurveTo(505, 590, 500, 470, 466 + v, 430); c.bezierCurveTo(446 + v, 404, 470 + v, 372, 490 + v, 388); };
  c.strokeStyle = "#e8e2d4"; c.lineWidth = 9; c.beginPath(); c.moveTo(474 + v, 381); c.lineTo(490 + v, 388); c.stroke();
  c.strokeStyle = "#262230"; c.lineWidth = 30; via(); c.stroke();
  c.strokeStyle = "#0b070f"; c.lineWidth = 40; via(); c.stroke();
  c.restore();
}
function volumen(base, c, hoja) {
  // el contorno iluminado: la silueta menos ella misma corrida hacia un lado
  const borde = (dx, color) => { const l = hoja(), k = l.getContext("2d"); k.drawImage(base, 0, 0); k.globalCompositeOperation = "destination-out"; k.drawImage(base, dx, 5); k.globalCompositeOperation = "source-in"; k.fillStyle = color; k.fillRect(0, 0, 512, 640); return l; };
  const calida = borde(9, "#ffc46a"), fria = borde(-9, "#ff5aa0");
  c.save(); c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgba(24,6,44,0.34)"; c.beginPath(); c.moveTo(512, 0); c.lineTo(330, 0); c.bezierCurveTo(372, 180, 292, 330, 344, 470); c.bezierCurveTo(362, 550, 330, 600, 340, 640); c.lineTo(512, 640); c.fill(); // sombra de celda
  const luz = c.createRadialGradient(170, 170, 20, 200, 220, 300); luz.addColorStop(0, "rgba(255,214,150,0.24)"); luz.addColorStop(1, "rgba(255,214,150,0)"); c.fillStyle = luz; c.fillRect(0, 0, 512, 640);
  const abajo = c.createLinearGradient(0, 470, 0, 640); abajo.addColorStop(0, "rgba(10,4,20,0)"); abajo.addColorStop(1, "rgba(10,4,20,0.55)"); c.fillStyle = abajo; c.fillRect(0, 470, 512, 170);
  c.strokeStyle = "rgba(6,2,12,0.3)"; c.lineWidth = 2.5; for (let i = 0; i < 46; i++) { const x = 300 + (i * 47) % 190, y = 380 + (i * 31) % 250; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y - 26); c.stroke(); } // trama de pluma
  c.strokeStyle = "rgba(220,200,255,0.16)"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = 70 + (i * 61) % 150, y = 400 + (i * 37) % 220; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7, y - 16); c.stroke(); } // pelo de la tela
  c.globalAlpha = 0.85; c.drawImage(calida, 0, 0); c.globalAlpha = 0.6; c.drawImage(fria, 0, 0);
  c.restore();
}
function rosa(c) {
  c.save(); c.translate(188, 398); c.lineWidth = 3; c.strokeStyle = "#140810";
  c.fillStyle = "#2a6a3a"; for (const a of [-0.9, 2.3]) { c.beginPath(); c.ellipse(Math.cos(a) * 17, Math.sin(a) * 17, 13, 7, a, 0, 7); c.fill(); c.stroke(); }
  for (const [r, col] of [[17, "#9a1834"], [11, "#c8284a"], [6, "#e8506a"]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 5; i++) { const a = (i / 5) * 6.283 + r; c.quadraticCurveTo(Math.cos(a - 0.63) * r * 1.35, Math.sin(a - 0.63) * r * 1.35, Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.stroke(); }
  c.restore();
}
function dibujarPlano(c, pose, t, cuadro, parpadeo, mira, cual) {
  const cara = CARAS[pose] ?? {}, D = DISENOS[cual];
  if (D.gordo) return dibujarGordo(c, pose, t, cuadro, parpadeo, mira);
  if (D.nuevo) return dibujarNuevo(c, D, cara, pose, t, cuadro, parpadeo, mira);
  if (D.extra) return dibujarFlaco(c, D, cara, pose, t, cuadro, parpadeo, mira);
  const PELO = D.pelo, AZUL = D.manga, BLANCO = cual - 1 === 3 ? "#d8d0e4" : "#e8e2d4";
  const { forma, linea, ovalo, punto, miembro, relleno } = lapiz(c, cuadro + 11);
  const { borde } = lapiz(c, cuadro + 11);
  const M = (p) => p.map(([x, y]) => [512 - x, y]);
  c.lineJoin = c.lineCap = "round";
  const habla = pose === "habla" || cara.boca === "abierta";
  const boca = pose === "habla" ? Math.abs(Math.sin(t * 13)) : pose === "rie" ? 1 : 0.8;

  /* cuello de capa, alto y en punta, detrás de todo */
  const aleta = [[214, 352], [120, 300], [62, 150], [118, 214], [150, 196], [176, 268], [236, 300]];
  if (D.capa) for (const p of [aleta, M(aleta)]) { forma(p, D.capa[0], { sombra: 0.4 }); }
  const forro = [[212, 342], [138, 292], [96, 206], [132, 238], [152, 228], [178, 286], [228, 310]];
  if (D.capa) for (const p of [forro, M(forro)]) forma(p, D.capa[1], { sombra: 0.7, grosor: 2.5 });

  /* hombros caídos y frac gastado */
  forma([[190, 330], [128, 352], [84, 430], [52, 640], [460, 640], [428, 430], [384, 352], [322, 330]], D.abrigo);
  forma([[214, 328], [298, 328], [284, 476], [256, 556], [228, 476]], D.camisa, { sombra: 0.5 });
  if (cual - 1 === 2) for (const x of [118, 150, 362, 394]) linea([[x, 420], [x + (x < 256 ? -12 : 12), 636]], 9, "#c8a878", 1.5, 0.55);
  for (const y of [404, 442, 480]) { punto(256, y, 8, T); punto(256, y, 5, "#8a1c34"); for (const k of [-1, 1]) linea([[256 + k * 3, y - 2], [256 - k * 3, y + 2]], 1.5, T, 0.4); }
  const solapa = [[204, 332], [166, 364], [194, 410], [172, 428], [246, 590], [232, 452], [218, 372]];
  forma(solapa, D.solapa, { sombra: 0.5 }); forma(M(solapa), D.solapa, { sombra: 0.5 });
  linea([[172, 428], [246, 590]], 2.5, "#7a1c3a", 1); linea([[340, 428], [266, 590]], 2.5, "#7a1c3a", 1);
  // remiendo cosido y reloj detenido a las 22:10
  forma([[112, 500], [160, 492], [166, 542], [116, 548]], "#3a2450", { sombra: 0.5, grosor: 2.5 });
  for (let i = 0; i < 6; i++) { linea([[116 + i * 9, 491], [114 + i * 9, 501]], 2, "#d8c8a0", 0.5); linea([[118 + i * 9, 543], [120 + i * 9, 553]], 2, "#d8c8a0", 0.5); }
  linea([[266, 520], [318, 570], [366, 540]], 4, ORO, 1);
  forma(ovalo(378, 536, 30, 30), ORO, { sombra: 0.5 }); forma(ovalo(378, 536, 22, 22), "#f4eedc", { sombra: 0, grosor: 2.5 });
  linea([[378, 536], [365, 529]], 4, T, 0.3); linea([[378, 536], [391, 522]], 3, T, 0.3); linea([[366, 520], [374, 534], [370, 552]], 1.5, T, 1.5);

  /* moño de cinta negra con una gema */
  for (const k of [-1, 1]) { forma([[256, 340], [256 + k * 70, 310], [256 + k * 56, 340], [256 + k * 74, 372]], "#17101e", { sombra: 0.3 }); linea([[256 + k * 8, 348], [256 + k * 34, 430], [256 + k * 26, 458]], 9, "#17101e", 1.5); }
  forma(ovalo(256, 340, 15, 18), "#b8243c", { sombra: 0.2 }); punto(251, 334, 4, "#ffd0d8");

  /* cabeza: flaca, de mejillas afiladas */
  c.save();
  const ladea = pose === "sorpresa" ? 0 : pose === "rie" ? Math.sin(t * 9) * 0.08 : Math.sin(t * 0.8) * 0.06 + 0.03;
  c.translate(256 + mira * 14, 320); c.rotate(ladea + mira * 0.05); c.scale(D.ancho, D.largo); c.translate(-256, -320);
  for (const k of [-1, 1]) {
    const oreja = cual - 1 === 3 ? [[256 + k * 96, 172], [256 + k * 150, 60], [256 + k * 204, 10], [256 + k * 172, 92], [256 + k * 128, 196]] : cual - 1 === 2 && k > 0 ? [[352, 170], [420, 96], [406, 132], [436, 140], [384, 196]] : [[256 + k * 96, 170], [256 + k * 182, 48], [256 + k * 166, 92], [256 + k * 186, 104], [256 + k * 128, 196]];
    forma(oreja, PELO); relleno([[256 + k * 114, 168], [256 + k * 158, 88], [256 + k * 128, 180]], "#7a3a54", 2, 0.9);
  }
  forma([[256, 104], [326, 116], [368, 164], [374, 222], [432, 252], [378, 262], [418, 300], [350, 292], [312, 326], [256, 346], [200, 326], [162, 292], [94, 300], [134, 262], [80, 252], [138, 222], [144, 164], [186, 116]], PELO);
  c.save(); c.translate(mira * 15, 0); // la cara gira sobre la cabeza
  // máscara color hueso, larga
  if (D.mascara) {
    forma([[256, 150], [282, 190], [334, 196], [344, 246], [318, 300], [282, 326], [256, 338], [230, 326], [194, 300], [168, 246], [178, 196], [230, 190]], D.mascara, { sombra: 0.55, grosor: 2.5 });
    linea([[324, 232], [338, 270], [320, 298]], 2.5, "#6a4a5a", 1);
    for (let i = 0; i < 4; i++) linea([[322 + i * 4, 238 + i * 16], [342 + i * 2, 234 + i * 16]], 2, "#6a4a5a", 0.6);
  }
  if (D.antifaz) { forma([[256, 156], [300, 168], [358, 170], [372, 214], [344, 262], [300, 252], [268, 268], [256, 240]], "#efe9f2", { sombra: 0.4, grosor: 2.5 }); linea([[330, 170], [318, 198], [330, 214], [322, 240]], 2, "#5a4a6a", 1.5); }
  if (D.cosido) { for (const [a, b] of [[[150, 150], [210, 128]], [[322, 118], [356, 176]], [[170, 290], [216, 326]]]) { linea([a, b], 2.5, "#e8d8b0", 1); for (let i = 1; i < 6; i++) { const x = a[0] + ((b[0] - a[0]) * i) / 6, y = a[1] + ((b[1] - a[1]) * i) / 6; linea([[x - 7, y + 5], [x + 7, y - 5]], 2.5, "#e8d8b0", 0.5); } } }
  if (cual - 1 === 1) for (const k of [-1, 1]) relleno([[256 + k * 52, 250], [256 + k * 88, 268], [256 + k * 62, 306], [256 + k * 38, 282]], "#5a5468", 2, 0.4);

  /* ojos hundidos que brillan */
  const abre = cara.abre ?? 1, [mx, my] = cara.mirada ?? [mira * 7, 0];
  for (const k of [-1, 1]) {
    const x = 256 + k * 56, y = 208, r = 33 * abre;
    relleno(ovalo(x, y + 2, 47, 43), "#241430", 3, 0.92);
    const g = c.createRadialGradient(x, y, 4, x, y, 58); g.addColorStop(0, D.iris + "55"); g.addColorStop(1, D.iris + "00"); c.fillStyle = g; c.fillRect(x - 58, y - 58, 116, 116);
    const ceja = cara.cejas?.[k < 0 ? 0 : 1] ?? [2, -k * 5];
    linea([[x - 36, y - r - 8 + ceja[0] + ceja[1]], [x, y - r - 16 + ceja[0]], [x + 36, y - r - 8 + ceja[0] - ceja[1]]], 10, "#100c16", 1.5);
    const cerrado = cara.ojos === "arco" || parpadeo || (cara.guino && k > 0);
    if (cerrado) {
      const sube = cara.ojos === "arco" || cara.guino ? -16 : 8;
      linea([[x - 28, y + 4], [x, y + sube], [x + 28, y + 4]], 9, D.iris, 1); linea([[x - 28, y + 4], [x, y + sube], [x + 28, y + 4]], 3, "#fff8e0", 1); continue;
    }
    if (D.ojos === "huecos") { // cuencas hondas con una lucecita
      forma(ovalo(x, y, r * 0.98, r * 1.08), "#07050c", { sombra: 0, grosor: 3 }); punto(x + mx, y + 3 + my, 17, D.iris, 0.22); punto(x + mx, y + 3 + my, pose === "sorpresa" ? 11 : 6.5, D.iris);
      const tapa = y - r + r * 2 * (cara.parpado ?? 0.16) * 0.8; linea([[x - r, tapa + k * 6], [x + r, tapa - k * 6]], 8, PELO, 1); continue;
    }
    if (D.ojos === "boton" && k < 0) { // un ojo es un botón
      forma(ovalo(x, y, r * 0.82, r * 0.82), "#1c1420", { sombra: 0.5, grosor: 5 }); borde(ovalo(x, y, r * 0.56, r * 0.56), 3, 1);
      for (const [a, b] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) punto(x + a, y + b, 4, "#8a7a90"); linea([[x - 8, y - 8], [x + 8, y + 8]], 3, "#e8d8b0", 0.5); linea([[x + 8, y - 8], [x - 8, y + 8]], 3, "#e8d8b0", 0.5); continue;
    }
    if (D.ojos === "rendija") { // almendras encendidas
      forma([[x - r - 6, y + k * -6], [x - r * 0.3, y - r * 0.6], [x + r * 0.5, y - r * 0.55], [x + r + 6, y - k * -6], [x + r * 0.2, y + r * 0.5], [x - r * 0.5, y + r * 0.45]], D.iris, { sombra: 0, grosor: 4 });
      relleno(ovalo(x + mx, y + my * 0.5, pose === "sorpresa" ? 11 : 4.5, r * 0.46), T, 0.5); punto(x - 10, y - 6, 3.5, "#f4fffa"); continue;
    }
    forma(ovalo(x, y, r * (D.ojos === "boton" ? 1.15 : 1), r * 0.92), D.iris, { sombra: 0.1, grosor: 5 });
    const px = x - k * 4 + mx, py = y + 2 + my;
    punto(px, py, r * 0.62, D.ojos === "boton" ? "#6aa830" : "#f08a1c");
    forma(ovalo(px, py, r * (pose === "sorpresa" ? 0.3 : 0.1), r * 0.55), T, { sombra: 0, grosor: 1 });
    punto(px - 9, py - 11, 5.5, "#fffbe8");
    const alto = y - r + r * 2 * (cara.parpado ?? 0.16);
    relleno([[x - r - 2, y - r - 3], [x + r + 2, y - r - 3], [x + r + 2, alto - k * 2], [x, alto + 5], [x - r - 2, alto + k * 2]], PELO, 1);
    linea([[x - r, alto + k * 2], [x, alto + 5], [x + r, alto - k * 2]], 6, T, 1);
  }
  // monóculo rajado con su cadena
  const salta = pose === "sorpresa" ? 34 : 0;
  if (D.monoculo) {
  linea([...ovalo(312, 208 + salta, 45, 45), [357, 208 + salta]], 6, ORO, 0.6);
  linea([[296, 172 + salta], [310, 196 + salta], [300, 210 + salta], [318, 232 + salta]], 2, "#fff6e0", 1.5, 0.8);
  linea([[346, 240 + salta], [382, 318 + salta], [350, 400]], 2.5, ORO, 2, 0.9);
  }
  // nariz y sonrisa de media luna
  forma([[244, 252], [268, 252], [260, 264], [252, 264]], "#6a2438", { sombra: 0, grosor: 3 });
  const dientes = (x0, x1, y0, cuanto, n) => { for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n, w = (x1 - x0) / n; relleno([[x + 1, y0], [x + w - 1, y0], [x + w / 2, y0 + cuanto]], "#f4eed8", 0.3); } };
  if (cara.mofletes) for (const k of [-1, 1]) relleno(ovalo(256 + k * 72, 262, 24, 18), "#b8566e", 2, 0.65);
  if (habla) {
    const h = 10 + boca * 32;
    forma([[218, 276], [256, 272], [294, 276], [282, 276 + h], [256, 286 + h], [230, 276 + h]], "#2a0614", { sombra: 0, grosor: 3.5 });
    dientes(222, 290, 276, 11, 7);
  } else if (cara.boca === "o") forma(ovalo(268, 288, 12, 15), "#2a0614", { sombra: 0, grosor: 3 });
  else if (cara.boca === "apretada") linea([[222, 286], [240, 278], [256, 288], [272, 278], [290, 286]], 5, T, 0.5);
  else if (cara.boca === "zigzag") linea([[214, 290], [228, 278], [242, 292], [256, 278], [270, 292], [284, 278], [298, 290]], 4.5, T, 0.4);
  else if (cara.boca === "ladeada") linea([[222, 286], [258, 292], [288, 282], [312, 260]], 6, T, 0.8);
  else {
    const amplia = cara.boca === "colmillo" ? 12 : 0;
    forma([[188 - amplia, 262], [218, 280], [256, 286], [294, 280], [324 + amplia, 256 - amplia], [306, 300], [256, 316], [206, 300]], "#2a0614", { sombra: 0, grosor: 3.5 });
    dientes(204, 308, 281, 12, 9);
    relleno([[208, 282], [222, 282], [214, 304]], "#fffbe8", 0.3); relleno([[290, 282], [304, 280], [298, 304]], "#fffbe8", 0.3);
  }
  if (D.cosido && !habla) { for (let i = 0; i < 9; i++) { const x = 196 + i * 15; linea([[x, 270 + Math.sin(i * 0.39) * 12], [x + 3, 306 + Math.sin(i * 0.39) * 8]], 3, "#e8d8b0", 0.5); } }
  const alzaBigote = pose === "picardia" ? -18 : pose === "incomodo" ? 22 : 0;
  for (const k of [-1, 1]) {
    if (D.bigote !== "cera") {
      const cae = D.bigote === "caido" ? 120 : D.bigote === "hilos" ? 34 : -4, claro = D.bigote === "finos" ? "#bfe8dc" : "#efe9dc";
      for (const [d, l] of [[0, 1], [12, 0.85], [24, 0.7]]) linea([[256 + k * 18, 266 + d * 0.5], [256 + k * 110 * l, 262 + d + alzaBigote * 0.5], [256 + k * 178 * l, 262 + d + cae * l + alzaBigote]], D.bigote === "caido" ? 4 : 2.4, claro, D.bigote === "hilos" ? 5 : 1.5, 0.9);
      continue;
    }
    const bigote = [[256 + k * 8, 268], [256 + k * 80, 262], [256 + k * 150, 286 + alzaBigote], [256 + k * 206, 262 + alzaBigote], [256 + k * 196, 236 + alzaBigote], [256 + k * 178, 246 + alzaBigote]];
    linea(bigote, 10, T, 1); linea(bigote, 4.5, "#e8e0cc", 1);
    for (const d of [-14, 30]) linea([[256 + k * 80, 256 + d * 0.3], [256 + k * 160, 262 + d * 0.8], [256 + k * 196, 282 + d]], 1.5, "#c8c4bc", 2, 0.75);
  }
  if (cara.sudor) forma([[404, 136], [420, 168], [404, 186], [390, 168]], "#a8c8e8", { sombra: 0.2, grosor: 3 });
  c.restore();

  if (D.sombrero === "ala") { // sombrero de ala ancha, copa baja
    forma([[186, 128], [196, 66], [230, 48], [290, 52], [322, 74], [326, 128]], "#0c0a12");
    forma([[190, 104], [322, 104], [324, 128], [188, 128]], "#4a465a", { sombra: 0.4, grosor: 3 });
    forma([[70, 134], [160, 114], [350, 112], [446, 140], [370, 150], [256, 142], [146, 152]], "#100d18", { sombra: 0.5 });
  } else if (D.sombrero === "mechon") { // mechones de estambre y un alfiler
    for (let i = 0; i < 11; i++) linea([[206 + i * 10, 122], [196 + i * 13 + Math.sin(i * 2.1 + t) * 10, 52 + (i % 3) * 18], [188 + i * 15 + Math.sin(i + t * 2) * 12, 34 + (i % 4) * 16]], 7, i % 2 ? "#8a1c34" : "#3a2450", 2);
    linea([[322, 130], [376, 66]], 4, "#c8ccd8", 0.3); forma(ovalo(380, 60, 11, 11), "#d83a54", { sombra: 0.2, grosor: 2.5 });
  } else if (D.sombrero === "cuernos") { // corbatín de luna entre las orejas
    forma([[228, 104], [256, 70], [284, 104], [268, 98], [256, 116], [244, 98]], "#0b0910", { sombra: 0 });
    forma([[240, 60], [266, 44], [288, 58], [270, 56], [256, 66], [254, 82]], ORO, { sombra: 0.4, grosor: 2.5 });
  }
  /* chistera torcida, alta y remendada */
  if (D.sombrero === "chistera") { c.save(); c.translate(256, 124); c.rotate(-0.09 + Math.sin(t * 1.1) * 0.008); c.translate(-256, -124);
  forma([[192, 124], [182, 60], [196, 8], [240, 16], [306, 6], [330, 24], [318, 66], [324, 124]], "#14101e");
  forma([[188, 88], [322, 86], [324, 120], [190, 122]], "#6a1830", { sombra: 0.5, grosor: 3 });
  forma([[126, 122], [200, 110], [312, 110], [392, 118], [340, 140], [256, 144], [172, 140]], "#181224", { sombra: 0.4 });
  linea([[204, 30], [214, 74]], 3, "#6a648a", 1.5, 0.8);
  for (let i = 0; i < 4; i++) linea([[286 + i * 2, 30 + i * 10], [304 + i * 2, 26 + i * 10]], 2, "#d8c8a0", 0.5);
  c.save(); c.translate(292, 92); c.rotate(0.22); forma([[-18, -26], [22, -26], [22, 8], [-18, 8]], "#e8dcc0", { sombra: 0.2, grosor: 2.5 }); c.fillStyle = T; c.font = "bold 13px monospace"; c.textAlign = "center"; c.fillText("22:10", 2, -5); c.restore();
  c.restore();
  }
  c.restore();

  /* una polilla que siempre lo ronda */
  const px = 430 + Math.sin(t * 1.7) * 30, py = 150 + Math.sin(t * 2.9) * 22, ala = 0.5 + Math.abs(Math.sin(t * 14)) * 0.5;
  for (const k of [-1, 1]) forma([[px, py], [px + k * 30 * ala, py - 18], [px + k * 26 * ala, py + 2], [px + k * 18 * ala, py + 14]], "#b8ac94", { sombra: 0.4, grosor: 2.5 });
  linea([[px, py - 10], [px, py + 12]], 6, "#3a2c34", 0.5);

  /* brazos según lo que esté haciendo */
  const brazo = (hombro, codo, mano, senala = false) => {
    miembro([hombro, codo, mano], 46, AZUL);
    linea([[mano[0] + (codo[0] - mano[0]) * 0.2, mano[1] + (codo[1] - mano[1]) * 0.2], [mano[0] + (codo[0] - mano[0]) * 0.1, mano[1] + (codo[1] - mano[1]) * 0.1]], 44, BLANCO, 0.5);
    forma(ovalo(mano[0], mano[1], 23, 26), BLANCO, { sombra: 0.4 });
    if (senala) miembro([[mano[0], mano[1]], [mano[0] - 58, mano[1] - 12]], 15, BLANCO);
    else for (const d of [-16, -5, 6, 17]) miembro([[mano[0] + d * 0.7, mano[1] + 10], [mano[0] + d, mano[1] + 34], [mano[0] + d * 1.25, mano[1] + 50]], 7, BLANCO);
  };
  const reposo = () => { brazo([128, 390], [98, 522], [200, 578]); brazo([384, 390], [414, 522], [312, 578]); };
  if (pose === "aplaude") { const a = Math.abs(Math.sin(t * 12)) * 40; brazo([128, 390], [110, 520], [222 - a, 456]); brazo([384, 390], [402, 520], [290 + a, 456]); }
  else if (pose === "senala") { brazo([128, 390], [76, 470], [70, 380], true); brazo([384, 390], [412, 520], [330, 578]); }
  else if (pose === "sorpresa") { brazo([128, 390], [54, 430], [76, 296]); brazo([384, 390], [458, 430], [436, 296]); }
  else if (pose === "habla") { brazo([128, 390], [70, 500], [104, 424 + Math.sin(t * 5) * 24]); brazo([384, 390], [420, 522], [322, 572]); }
  else if (pose === "intriga") { brazo([128, 390], [98, 522], [210, 578]); brazo([384, 390], [396, 500], [300, 352]); }
  else if (pose === "contiene") { brazo([128, 390], [110, 470], [226, 316]); brazo([384, 390], [414, 522], [312, 578]); }
  else if (pose === "picardia") { brazo([128, 390], [98, 522], [200, 578]); brazo([384, 390], [462, 420], [424, 250]); }
  else if (pose === "ironia") { brazo([128, 390], [66, 500], [44, 404]); brazo([384, 390], [446, 500], [468, 404]); }
  else if (pose === "incomodo") { brazo([128, 390], [140, 500], [214, 366]); brazo([384, 390], [372, 500], [298, 366]); }
  else reposo();
}

export function crearPresentador(padre, x, y, z) {
  const cuadros = guardaCuadros(512, 640, 0.72, 40);
  const geo = new THREE.PlaneGeometry(1.36, 1.7); geo.translate(0, 0.85, 0);
  const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xf2ecf2 }));
  malla.position.set(x, y, z); padre.add(malla);
  let reloj = 1, vez = 0, pose = "quieto", queda = 0, parpadeo = 3, t = 0, mira = 0, cambia = 2, cambioPose = -9;
  let interes = null; // a quién atiende: una posición del escenario
  return {
    malla,
    hacer(nueva, s = 2) { if (nueva !== pose) cambioPose = t; pose = nueva; queda = s; reloj = 1; },
    atender(punto) { interes = punto; cambia = 3; },
    get pose() { return pose; },
    animar(dt, camara) {
      t += dt;
      if ((queda -= dt) < 0) pose = "quieto";
      if ((cambia -= dt) < 0) { // reparte la mirada: invitada, cámara, banda, gradas
        cambia = 2 + Math.random() * 2.5;
        const r = Math.random();
        interes = r < 0.4 ? { x: -1.75 } : r < 0.65 ? null : r < 0.82 ? { x: 6.4 } : { x: -6 };
      }
      const hacia = THREE.MathUtils.clamp(((interes ? interes.x : camara.position.x) - x) / 3, -1, 1);
      mira += (hacia - mira) * Math.min(1, dt * 5);
      if ((parpadeo -= dt) < 0) parpadeo = 2.5 + Math.random() * 3;
      // gira hacia la cámara sin barrer la mesa ni el respaldo
      malla.rotation.y = THREE.MathUtils.clamp(Math.atan2(camara.position.x - malla.position.x, camara.position.z - malla.position.z), -0.3, 0.3);
      if ((reloj += dt) < 1 / 9) return;
      reloj = 0; vez++;
      const anima = pose === "habla" || pose === "aplaude" || pose === "rie";
      const paso = anima ? vez % 4 : 0, dibujo = vez % 2, cerrados = pose === "quieto" && parpadeo < 0.14, giro = Math.round(mira * 2) / 2;
      malla.position.y = y + Math.sin(t * 1.8) * 0.006;
      // se estira al reaccionar, se mece al hablar y respira siempre
      const brinco = Math.max(0, 1 - (t - cambioPose) * 2.6) * Math.sin((t - cambioPose) * 16);
      malla.scale.set(1 - brinco * 0.05, 1 + brinco * 0.08 + Math.sin(t * 1.8) * 0.008, 1);
      malla.rotation.z = pose === "habla" ? Math.sin(t * 5) * 0.022 : pose === "rie" ? Math.sin(t * 13) * 0.035 : Math.sin(t * 0.9) * 0.01;
      const mapa = cuadros([diseno, pose, paso, dibujo, cerrados, giro].join("|"), (c) => dibujarPresentador(c, pose, paso * 0.23, dibujo, cerrados, giro));
      if (malla.material.map !== mapa) { const antes = malla.material.map; malla.material.map = mapa; if (!antes) malla.material.needsUpdate = true; }
    },
  };
}
