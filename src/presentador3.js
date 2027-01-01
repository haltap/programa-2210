// Cuatro anfitriones que no son "otro gato de traje": un camarón de gala, una diva, un televisor y un cuervo.
import { lapiz } from "./gatos.js";

const T = "#0d0812", ORO = "#e0bc5c";

export const NUEVOS = [
  { nombre: "Don Camarón de Gala", nuevo: "camaron", cejaY: 176, ojos: [206, 306, 214], boca: [256, 300], iris: "#1a1020" },
  { nombre: "Madame Terciopelo", nuevo: "diva", cejaY: 196, ojos: [214, 298, 232], boca: [256, 286], iris: "#8af0c0" },
  { nombre: "El Señor Pantalla", nuevo: "tele", cejaY: 166, ojos: [200, 300, 208], boca: [250, 268], iris: "#b8ffd8" },
  { nombre: "El Cuervo Cronista", nuevo: "cuervo", cejaY: 168, ojos: [214, 300, 208], boca: [256, 300], iris: "#ffc040" },
  // humanos, con la misma pluma que todo lo demás
  { nombre: "Don Aurelio, el veterano", nuevo: "humano", cejaY: 178, ojos: [218, 294, 206], boca: [256, 280], iris: "#6a90b0", piel: "#e0b090", pelo: "#c8c4d0", traje: "#1c2442", solapa: "#0f1430", lazo: "#a82838", corte: "entradas", bigote: true },
  { nombre: "Renata Noche", nuevo: "humano", cejaY: 180, ojos: [220, 292, 208], boca: [256, 276], iris: "#4a8a6a", piel: "#c88c68", pelo: "#1c1420", traje: "#8a1c48", solapa: "#5a0c30", lazo: "#f0d070", corte: "ondas", labios: "#a81838" },
  { nombre: "Teo Insomnio", nuevo: "humano", cejaY: 180, ojos: [218, 294, 208], boca: [256, 280], iris: "#7a5a30", piel: "#b07850", pelo: "#3a2018", traje: "#1e4a48", solapa: "#0e2c2c", lazo: "#e0a030", corte: "rizado", gafas: true },
  { nombre: "La Señorita Vera", nuevo: "humano", cejaY: 182, ojos: [220, 292, 210], boca: [256, 276], iris: "#5a4aa0", piel: "#f0c8a8", pelo: "#a8441c", traje: "#3a2460", solapa: "#24123e", lazo: "#60d0c0", corte: "recogido", labios: "#c03858" },
];

export function dibujarNuevo(c, D, cara, pose, t, cuadro, parpadeo, mira) {
  const { forma, linea, ovalo, punto, miembro } = lapiz(c, cuadro + 41);
  const M = (p) => p.map(([x, y]) => [512 - x, y]);
  const par = (p, col, o) => { forma(p, col, o); forma(M(p), col, o); };
  c.lineJoin = c.lineCap = "round";
  const habla = pose === "habla" || cara.boca === "abierta";
  const abre = habla ? (pose === "habla" ? Math.abs(Math.sin(t * 13)) : 1) : 0;
  const X = D.nuevo, vaiven = Math.sin(t * 1.4) * 5;
  const traje = (col, camisa, solapa) => {
    forma([[198, 352], [140, 376], [110, 460], [96, 640], [416, 640], [402, 460], [372, 376], [314, 352]], col);
    forma([[220, 350], [292, 350], [276, 500], [256, 560], [236, 500]], camisa, { sombra: 0.4, grosor: 3 });
    par([[222, 350], [172, 386], [208, 420], [188, 440], [250, 560], [238, 450]], solapa, { sombra: 0.7, grosor: 3 });
    for (const y of [596, 624]) { punto(256, y, 8, T); punto(256, y, 5, ORO); }
    linea([[150, 560], [196, 556]], 5, T, 1, 0.8); linea([[362, 560], [316, 556]], 5, T, 1, 0.8);
  };
  const pajarita = (col) => { par([[256, 372], [208, 354], [210, 394]], col, { sombra: 0.4, grosor: 3 }); forma(ovalo(256, 373, 11, 11), col, { sombra: 0.5, grosor: 3 }); };

  if (X === "camaron") {
    // antenas larguísimas y cabeza acorazada por láminas
    for (const k of [-1, 1]) linea([[256 + k * 40, 130], [256 + k * 130, 40 + vaiven], [256 + k * 214, 96 - vaiven], [256 + k * 226, 250], [256 + k * 196, 360]], 5, "#e8603c", 2);
    traje("#1c1430", "#f4ecdc", "#3a2460");
    forma([[256, 66], [310, 88], [366, 150], [384, 236], [356, 318], [300, 356], [212, 356], [156, 318], [128, 236], [146, 150], [202, 88]], "#f07048");
    forma([[256, 30], [278, 84], [256, 112], [234, 84]], "#d8502c"); // el rostro, esa sierra de la frente
    for (let i = 0; i < 4; i++) linea([[262, 40 + i * 20], [278, 46 + i * 20]], 4, T, 1);
    for (const [y, w] of [[122, 88], [148, 112]]) { linea([[256 - w, y + 22], [256, y], [256 + w, y + 22]], 4, "#9a2c14", 1.5); linea([[256 - w, y + 30], [256, y + 8], [256 + w, y + 30]], 3, "#ffb090", 1.5, 0.7); }
    for (let i = 0; i < 70; i++) punto(160 + ((i * 53) % 192), 130 + ((i * 97) % 200), 1.4 + (i % 3), i % 4 ? "#9a2c14" : "#ffd0b0", 0.45);
    for (const k of [-1, 1]) { forma(ovalo(256 + k * 50, 214, 38, 40), "#f07048", { sombra: 0.5 }); for (let i = 0; i < 3; i++) linea([[256 + k * (54 + i * 12), 296 + i * 8], [256 + k * (118 + i * 8), 312 + i * 20], [256 + k * (104 + i * 6), 344 + i * 22]], 7, "#d8502c", 1.5); }
    pajarita("#c8a03c");
    for (const k of [-1, 1]) linea([[256 + k * 10, 282], [256 + k * 58, 276], [256 + k * 88, 250]], 6, "#5a1808", 2); // bigote engominado
  } else if (X === "diva") {
    // melena en mechones, pamela ladeada con pluma, vestido de lentejuelas y estola
    forma([[256, 110], [352, 140], [390, 250], [378, 352], [420, 430], [356, 414], [340, 478], [308, 400], [204, 400], [172, 478], [156, 414], [92, 430], [134, 352], [122, 250], [160, 140]], "#2a1238");
    forma([[214, 360], [170, 384], [146, 470], [168, 540], [130, 640], [382, 640], [344, 540], [366, 470], [342, 384], [298, 360], [256, 430]], "#8a1c58");
    for (let i = 0; i < 150; i++) { const x = 160 + ((i * 47) % 192), y = 440 + ((i * 83) % 196); punto(x, y, 2.6, ["#ffd8f0", "#ff70b0", "#f0c860"][i % 3], 0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i))); }
    forma([[226, 300], [286, 300], [296, 390], [256, 420], [216, 390]], "#e8d8c8", { sombra: 0.5, grosor: 3 });
    // estola de plumas: cientos de barbas afiladas, cada una a su aire
    for (let i = 0; i < 230; i++) { const a = ((i % 46) / 45) * Math.PI, x = 256 - Math.cos(a) * 138 + Math.sin(i * 7) * 13, y = 372 + Math.sin(a) * 88 + Math.cos(i * 5) * 13, g = i * 2.39;
      linea([[x, y], [x + Math.cos(g) * 16, y + Math.sin(g) * 16 + 5], [x + Math.cos(g + 0.5) * 30, y + Math.sin(g + 0.5) * 30 + 8]], i % 3 ? 4 : 7, ["#3a2a4a", "#5c4478", "#241832", "#8a6aa8"][i % 4], 2); }
    par([[196, 178], [164, 92], [238, 146]], "#d8c8d8");
    forma([[256, 132], [320, 150], [350, 210], [330, 270], [290, 306], [256, 318], [222, 306], [182, 270], [162, 210], [192, 150]], "#e8dce6");
    forma([[94, 164], [200, 112], [330, 104], [424, 138], [360, 166], [250, 158], [150, 184]], "#4a1648");
    forma([[186, 122], [200, 60], [262, 46], [322, 62], [330, 110], [256, 104]], "#5a1c58"); linea([[190, 108], [256, 92], [328, 100]], 12, ORO, 1);
    linea([[318, 96], [390, 40], [440, 20 + vaiven]], 7, "#3ac0b0", 2); for (let i = 0; i < 9; i++) linea([[330 + i * 12, 90 - i * 8], [318 + i * 13, 56 - i * 6]], 4, "#7ae0d0", 2, 0.9);
    forma([[244, 262], [268, 262], [256, 276]], "#c8486a", { sombra: 0.3, grosor: 2 });
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) linea([[256 + k * 40, 268 + i * 9], [256 + k * 104, 256 + i * 16]], 2, T, 1.5, 0.8);
    for (let i = 0; i < 9; i++) punto(216 + i * 10, 338 + Math.sin((i / 8) * Math.PI) * 18, 6, "#f4ecdc");
    punto(334, 284, 4, T); // lunar
  } else if (X === "tele") {
    traje("#4a4430", "#e8dec8", "#332e1e");
    for (let i = 0; i < 90; i++) { const x = 120 + ((i * 41) % 270), y = 420 + ((i * 67) % 210); linea([[x, y], [x + 7, y + 7]], 2, "#b8a878", 0.5, 0.35); }
    for (const k of [-1, 1]) { linea([[256 + k * 20, 90], [256 + k * 118, 16 + vaiven * k]], 6, "#9a9aa8", 0.5); punto(256 + k * 118, 16 + vaiven * k, 10, ORO); }
    forma([[112, 92], [400, 88], [420, 120], [418, 320], [394, 344], [118, 348], [94, 322], [92, 122]], "#7a3c1c");
    for (let i = 0; i < 11; i++) linea([[104, 104 + i * 22], [408, 100 + i * 22 + Math.sin(i) * 7]], 2, "#3a1a08", 2, 0.6);
    forma([[130, 124], [330, 118], [346, 140], [344, 304], [324, 320], [134, 322], [118, 300], [116, 142]], "#123028", { sombra: 0.5, grosor: 6 });
    for (let y = 132; y < 312; y += 9) linea([[124, y], [338, y - 3]], 2, "#6affc0", 0.5, 0.13);
    linea([[140, 150], [168, 138], [196, 138]], 7, "#ffffff", 1, 0.35);
    for (const [y, col] of [[150, ORO], [204, ORO]]) { forma(ovalo(380, y, 20, 20), col, { sombra: 0.6 }); linea([[380, y - 14], [380, y]], 4, T, 0.3); }
    for (let i = 0; i < 6; i++) linea([[362, 250 + i * 12], [402, 248 + i * 12]], 5, T, 0.5);
    for (const k of [-1, 1]) linea([[231 + k * 40, 262], [231 + k * 96, 250]], 2, "#6affc0", 1, 0.6);
    pajarita("#b82840");
  } else if (X === "humano") {
    const K = D.corte, sombraPiel = "#6a2a2a";
    if (K === "ondas") forma([[256, 78], [332, 96], [372, 164], [362, 228], [396, 288], [364, 300], [388, 366], [330, 348], [318, 300], [194, 300], [182, 348], [124, 366], [148, 300], [116, 288], [150, 228], [140, 164], [180, 96]], D.pelo);
    if (K === "recogido") forma([[256, 34], [300, 40], [320, 74], [304, 104], [208, 104], [192, 74], [212, 40]], D.pelo);
    traje(D.traje, "#f4ecdc", D.solapa);
    forma([[228, 298], [284, 298], [290, 356], [256, 380], [222, 356]], D.piel, { sombra: 0.7, grosor: 3 }); // cuello
    par([[168, 196], [146, 186], [140, 218], [152, 246], [174, 242]], D.piel, { sombra: 0.6, grosor: 3 });
    forma([[256, 100], [312, 110], [344, 156], [346, 220], [330, 270], [292, 318], [256, 330], [220, 318], [182, 270], [166, 220], [168, 156], [200, 110]], D.piel);
    linea([[260, 214], [268, 244], [250, 256], [238, 250]], 4, T, 0.8); linea([[200, 264], [214, 288]], 3, sombraPiel, 1, 0.6); linea([[312, 264], [298, 288]], 3, sombraPiel, 1, 0.6);
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) linea([[256 + k * (80 - i * 4), 240 + i * 7], [256 + k * (66 - i * 4), 252 + i * 7]], 2, sombraPiel, 0.5, 0.55);
    if (K === "entradas") { par([[170, 210], [160, 140], [198, 96], [240, 100], [204, 124], [190, 170], [188, 214]], D.pelo); forma([[226, 106], [256, 84], [300, 100], [270, 104], [284, 118], [246, 106]], D.pelo, { sombra: 0.5, grosor: 3 });
      linea([[206, 150], [250, 142], [304, 150]], 2.5, sombraPiel, 1, 0.5); }
    if (K === "ondas") forma([[164, 210], [160, 130], [214, 86], [300, 88], [352, 130], [350, 212], [326, 156], [290, 140], [300, 166], [250, 128], [206, 156], [184, 176]], D.pelo);
    if (K === "rizado") { const mata = [[160, 210], [140, 180], [162, 162], [140, 130], [176, 124], [168, 90], [210, 100], [220, 62], [254, 88], [290, 58], [300, 96], [346, 84], [334, 122], [374, 134], [348, 162], [374, 188], [350, 210], [332, 152], [292, 140], [256, 150], [214, 138], [182, 158]];
      forma(mata, D.pelo); for (let i = 0; i < 70; i++) { const x = 168 + ((i * 41) % 178), y = 78 + ((i * 29) % 70); linea([[x, y], [x + 8, y - 6], [x + 13, y + 3]], 2.4, "#8a5a40", 1.5, 0.7); } }
    if (K === "recogido") forma([[166, 216], [158, 140], [200, 92], [268, 80], [332, 108], [354, 170], [346, 220], [326, 156], [268, 118], [214, 136], [184, 176]], D.pelo);
    for (let i = 0; i < 22; i++) { const a = 3.5 + (i / 22) * 2.4; linea([[256 + Math.cos(a) * 88, 190 + Math.sin(a) * 94], [256 + Math.cos(a + 0.16) * 70, 190 + Math.sin(a + 0.16) * 78]], 2, "#ffffff", 1, 0.28); }
    pajarita(D.lazo);
    if (D.labios) for (const k of [-1, 1]) { punto(256 + k * 98, 250, 7, D.lazo); linea([[256 + k * 98, 250], [256 + k * 100, 268]], 3, D.lazo, 0.5); }
  } else {
    traje("#16202a", "#c8c0d0", "#2c3a4a");
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) forma([[256 + k * (60 + i * 16), 336 + i * 8], [256 + k * (150 + i * 14), 372 + i * 26], [256 + k * (64 + i * 14), 392 + i * 14]], i % 2 ? "#1a1626" : "#262038", { sombra: 0.6, grosor: 2.5 }); // gola de plumas
    forma([[256, 108], [330, 126], [370, 192], [360, 268], [310, 330], [256, 346], [202, 330], [152, 268], [142, 192], [182, 126]], "#221c34");
    for (let i = 0; i < 60; i++) { const x = 166 + ((i * 37) % 180), y = 140 + ((i * 71) % 180); linea([[x, y], [x + (x < 256 ? -9 : 9), y + 11]], 2.5, "#8a78c0", 1, 0.5); }
    for (let i = 0; i < 4; i++) forma([[212 + i * 24, 126], [196 + i * 34, 52 + (i % 2) * 20], [246 + i * 20, 118]], "#1a1626", { sombra: 0.4, grosor: 2.5 });
    forma([[212, 240], [256, 224], [300, 240], [286, 286], [262, 372 + abre * 4], [240, 300]], "#d89a30"); linea([[256, 228], [260, 340]], 3, "#7a4a10", 1);
    forma([[236, 304], [276, 296], [262, 340 + abre * 40]], "#a86c18", { sombra: 0.6, grosor: 3 });
    linea([[300, 208], [300, 208]], 1, T); forma(ovalo(300, 208, 38, 40), "#c8e8f022", { sombra: 0, grosor: 5 }); linea([[334, 226], [356, 300], [330, 420]], 2.5, ORO, 2);
    forma([[190, 112], [196, 36], [316, 30], [324, 108]], "#14101c"); forma([[150, 116], [256, 96], [364, 110], [352, 132], [256, 122], [162, 136]], "#14101c"); linea([[194, 92], [320, 86]], 14, "#7a2440", 0.5);
    forma([[286, 78], [330, 30], [346, 44], [308, 92]], "#e8e0c8", { sombra: 0.3, grosor: 2 }); // su carné de prensa
  }

  /* ojos, cejas y boca: comparten las expresiones del programa */
  const [xi, xd, y] = D.ojos, grande = cara.abre ?? 1, humano = X === "humano";
  [xi, xd].forEach((x, i) => {
    const cierra = parpadeo || cara.ojos === "arco" || (cara.guino && i);
    if (cierra) linea([[x - 22, y + 4], [x, y - 12], [x + 22, y + 4]], 7, X === "tele" ? "#b8ffd8" : T, 1);
    else {
      const blanco = X === "tele" ? "#b8ffd8" : X === "camaron" ? "#fff8ee" : "#fff4e0";
      if (humano) forma([[x - 25, y + 2], [x - 10, y - 13 * grande], [x + 12, y - 12 * grande], [x + 25, y], [x + 10, y + 13 * grande], [x - 12, y + 12 * grande]], blanco, { sombra: 0, grosor: 4 });
      else forma(ovalo(x, y, 24 * grande, 27 * grande), blanco, { sombra: 0, grosor: 4 });
      const px = x + mira * 8 + (cara.mirada?.[0] ?? 0), py = y + 2 + (cara.mirada?.[1] ?? 0);
      punto(px, py, humano ? 10 : 13, X === "tele" ? "#1a6a4a" : D.iris); punto(px, py, X === "diva" || humano ? 5 : 8, T); punto(px - 4, py - (humano ? 5 : 7), humano ? 3 : 4.5, "#ffffff");
      if (humano) { linea([[x - 26, y + 1], [x - 10, y - 14], [x + 12, y - 13], [x + 27, y - 1]], 6, T, 0.5); linea([[x - 18, y + 22], [x + 16, y + 22]], 2, "#6a2a2a", 1, 0.45); }
      if (D.gafas) { linea([[x - 34, y - 22], [x + 34, y - 22], [x + 30, y + 24], [x - 30, y + 24], [x - 34, y - 22]], 6, "#1c1420", 0.5); linea([[x - 20, y + 12], [x - 4, y - 14]], 4, "#ffffff", 0.5, 0.35); }
      const p = cara.parpado ?? (X === "diva" ? 0.28 : 0);
      if (p) forma([[x - 27, y - 30], [x + 27, y - 30], [x + 25, y - 27 + p * 52], [x, y - 22 + p * 56], [x - 25, y - 27 + p * 52]], X === "diva" ? "#9a5aa0" : X === "tele" ? "#123028" : X === "camaron" ? "#d8502c" : "#3a3258", { sombra: 0, grosor: 3 });
      if (X === "diva") for (let k = 0; k < 4; k++) linea([[x + (i ? 1 : -1) * (6 + k * 6), y - 27 + k * 4 + p * 30], [x + (i ? 1 : -1) * (14 + k * 10), y - 42 + k * 5 + p * 30]], 4, T, 0.5);
    }
    const [dy, giro] = cara.cejas?.[i] ?? [0, 0], cy = D.cejaY + dy * 0.7, k = i ? -1 : 1;
    linea([[x - 24, cy + giro * k * 0.7], [x, cy - 6], [x + 24, cy - giro * k * 0.7]], X === "diva" ? 6 : 10, X === "tele" ? "#6affc0" : T, 1);
  });
  if (D.gafas) linea([[xi + 34, y - 12], [xd - 34, y - 12]], 6, "#1c1420", 0.5);
  if (X !== "cuervo") {
    const [bx, by] = D.boca, tinta = X === "tele" ? "#b8ffd8" : T;
    if (abre > 0.15) { forma(ovalo(bx, by + 8, 30, 6 + abre * 22), X === "tele" ? "#b8ffd8" : "#3a0a14", { sombra: 0, grosor: 4 }); linea([[bx - 16, by + 14 + abre * 14], [bx, by + 10 + abre * 18], [bx + 16, by + 14 + abre * 14]], 6, "#e06078", 1); }
    else if (cara.boca === "o") forma(ovalo(bx, by + 8, 11, 13), "#3a0a14", { sombra: 0, grosor: 4 });
    else if (cara.boca === "zigzag") linea([[bx - 34, by + 10], [bx - 18, by + 2], [bx, by + 12], [bx + 18, by + 2], [bx + 34, by + 10]], 5, tinta, 0.5);
    else linea([[bx - 36, by + (cara.boca === "ladeada" ? 14 : 0)], [bx - 14, by + 14], [bx + 14, by + 14], [bx + 36, by - (cara.boca === "ladeada" ? 6 : 0)]], 6, tinta, 1);
    if (D.bigote) for (const k of [-1, 1]) forma([[bx, by - 12], [bx + k * 30, by - 16], [bx + k * 62, by + 8], [bx + k * 30, by - 2], [bx, by - 1]], D.pelo, { sombra: 0.4, grosor: 3 });
    if (D.labios && abre <= 0.15) forma([[bx - 28, by + 8], [bx - 8, by - 1], [bx, by + 4], [bx + 8, by - 1], [bx + 28, by + 8], [bx, by + 24]], D.labios, { sombra: 0.4, grosor: 2.5 });
    if (X === "diva" && abre <= 0.15) forma([[bx - 26, by + 8], [bx, by + 2], [bx + 26, by + 8], [bx, by + 24]], "#b81c48", { sombra: 0.3, grosor: 2 });
  }
  if (cara.sudor) forma([[398, 150], [412, 180], [398, 196], [386, 178]], "#a8d8ff", { sombra: 0.2, grosor: 2 });
}
