// Cinco anfitriones más, flacos y de cuello largo. Comparten las expresiones del programa.
import { lapiz } from "./gatos.js";

const T = "#0d0812", ORO = "#e0bc5c";

export const FLACOS = [
  { nombre: "El Galán de Radio", pelo: "#1c1822", cara: "#efe6d6", traje: "#e8e2d0", manga: "#d8d0bc", camisa: "#f6f0e4", iris: "#ffd060", cabeza: "siames", extra: "galan" },
  { nombre: "El Lince Detective", pelo: "#9a6a3c", cara: "#e8d4ac", traje: "#5a4a38", manga: "#6a5844", camisa: "#c8c0b0", iris: "#c8e860", cabeza: "lince", extra: "detective" },
  { nombre: "El Maestro Esfinge", pelo: "#b89aa0", cara: "#d8bcc0", traje: "#241830", manga: "#2e1e3c", camisa: "#e8e0d4", iris: "#8ae8ff", cabeza: "esfinge", extra: "maestro" },
  { nombre: "El Poeta Desvelado", pelo: "#5a5468", cara: "#d8d0dc", traje: "#1a2a30", manga: "#22363c", camisa: "#16141c", iris: "#ff9a50", cabeza: "greña", extra: "poeta" },
  { nombre: "El Relojero", pelo: "#3a2418", cara: "#f0e0c0", traje: "#6a1c30", manga: "#e0d6c0", camisa: "#e8dec8", iris: "#7af0b0", cabeza: "bombin", extra: "relojero" },
];

export function dibujarFlaco(c, D, cara, pose, t, cuadro, parpadeo, mira) {
  const { forma, linea, ovalo, punto, miembro, relleno, borde } = lapiz(c, cuadro + 23);
  const M = (p) => p.map(([x, y]) => [512 - x, y]);
  c.lineJoin = c.lineCap = "round";
  const habla = pose === "habla" || cara.boca === "abierta";
  const boca = pose === "habla" ? Math.abs(Math.sin(t * 13)) : pose === "rie" ? 1 : 0.8;
  const X = D.extra;

  /* cuerpo delgado: hombros estrechos y cintura */
  if (X === "maestro") for (const k of [-1, 1]) forma([[256 + k * 40, 460], [256 + k * 96, 640], [256 + k * 44, 640], [256 + k * 10, 500]], D.traje, { sombra: 0.4 }); // colas del frac
  forma([[236, 352], [180, 374], [152, 430], [178, 520], [166, 640], [346, 640], [334, 520], [360, 430], [332, 374], [276, 352]], D.traje);
  forma([[232, 356], [280, 356], [270, 460], [256, 520], [242, 460]], D.camisa, { sombra: 0.4, grosor: 3 });
  const solapa = [[234, 356], [204, 380], [224, 408], [212, 420], [252, 540], [244, 440], [238, 392]];
  if (X !== "poeta") { forma(solapa, X === "galan" ? "#f6f0e0" : D.traje, { sombra: 0.6, grosor: 3 }); forma(M(solapa), X === "galan" ? "#f6f0e0" : D.traje, { sombra: 0.6, grosor: 3 }); }
  for (const y of [560, 598]) { punto(256, y, 7, T); punto(256, y, 4.5, ORO); }
  if (X === "galan") { for (const k of [-1, 1]) forma([[256, 378], [256 + k * 44, 362], [256 + k * 46, 396]], "#8a1c30", { sombra: 0.3, grosor: 3 }); punto(256, 379, 9, "#b82840");
    forma(ovalo(204, 452, 17, 17), "#b82840", { sombra: 0.4, grosor: 3 }); punto(204, 452, 5, "#f08090"); linea([[204, 468], [210, 492]], 4, "#3a6a4a", 1); }
  if (X === "detective") { forma([[248, 372], [266, 372], [278, 486], [262, 508], [250, 486]], "#7a2430", { sombra: 0.4, grosor: 3 });
    for (const k of [-1, 1]) forma([[256 + k * 24, 344], [256 + k * 84, 352], [256 + k * 66, 420], [256 + k * 38, 400]], "#6a5844", { sombra: 0.5 });
    forma([[164, 528], [348, 528], [346, 552], [166, 552]], "#3a2c20", { sombra: 0.4, grosor: 3 }); forma([[240, 524], [274, 524], [274, 556], [240, 556]], ORO, { sombra: 0.4, grosor: 2.5 }); }
  if (X === "maestro") { for (const k of [-1, 1]) forma([[256, 374], [256 + k * 38, 358], [256 + k * 40, 392]], T, { sombra: 0 }); forma(ovalo(256, 375, 8, 10), "#f6f0e4", { sombra: 0, grosor: 2.5 }); linea([[190, 440], [236, 520], [300, 524]], 3.5, ORO, 1); }
  if (X === "poeta") { forma([[222, 320], [290, 320], [300, 372], [212, 372]], D.camisa, { sombra: 0.5 }); // cuello de tortuga
    forma([[206, 356], [306, 356], [316, 390], [196, 390]], "#a83040", { sombra: 0.5 });
    forma([[286, 380], [322, 386], [346 + Math.sin(t * 1.6) * 8, 590], [308 + Math.sin(t * 1.6) * 8, 598]], "#a83040", { sombra: 0.5 });
    for (let y = 420; y < 580; y += 32) linea([[298 + (y - 380) * 0.12, y], [330 + (y - 380) * 0.11, y + 4]], 5, "#e8d8b0", 1, 0.7); }
  if (X === "relojero") { for (const k of [-1, 1]) linea([[256 + k * 40, 362], [256 + k * 58, 520]], 13, "#2a1a14", 1);
    linea([[208, 470], [250, 512], [318, 492]], 4, ORO, 1); forma(ovalo(320, 506, 27, 27), ORO, { sombra: 0.5 }); forma(ovalo(320, 506, 20, 20), "#f4eedc", { sombra: 0, grosor: 2 }); linea([[320, 506], [308, 499]], 3.5, T, 0.2); linea([[320, 506], [332, 494]], 3, T, 0.2); }
  forma([[240, 300], [272, 300], [276, 356], [236, 356]], D.pelo, { sombra: 0.8, grosor: 3 }); // cuello largo

  /* cabeza */
  c.save();
  const ladea = pose === "rie" ? Math.sin(t * 9) * 0.08 : pose === "intriga" ? -0.1 : pose === "incomodo" ? 0.08 : Math.sin(t * 0.8) * 0.045;
  c.translate(256 + mira * 14, 320); c.rotate(ladea + mira * 0.05); c.translate(-256, -320);
  const oreja = { siames: [[196, 176], [134, 40], [232, 124]], lince: [[190, 170], [150, 52], [236, 124]], esfinge: [[204, 184], [96, 76], [128, 60], [236, 126]], greña: [[194, 172], [152, 62], [234, 124]], bombin: [[182, 190], [100, 118], [206, 150]] }[D.cabeza];
  for (const [i, p] of [oreja, M(oreja)].entries()) { forma(p, D.pelo); const cx = p.reduce((a, v) => a + v[0], 0) / p.length, cy = p.reduce((a, v) => a + v[1], 0) / p.length; relleno(p.map(([x, y]) => [cx + (x - cx) * 0.52, cy + (y - cy) * 0.52]), "#8a3a54", 2, 0.85);
    if (D.cabeza === "lince") for (const d of [-8, 0, 9]) linea([[p[1][0], p[1][1] + 6], [p[1][0] + d + (i ? 6 : -6), p[1][1] - 34]], 4, T, 1); }
  const CABEZAS = {
    siames: [[256, 116], [320, 128], [344, 180], [330, 246], [290, 296], [256, 322], [222, 296], [182, 246], [168, 180], [192, 128]],
    lince: [[256, 112], [322, 126], [350, 182], [346, 236], [396, 272], [340, 270], [356, 306], [300, 298], [256, 326], [212, 298], [156, 306], [172, 270], [116, 272], [166, 236], [162, 182], [190, 126]],
    esfinge: [[256, 104], [316, 120], [338, 176], [322, 226], [340, 250], [290, 292], [256, 316], [222, 292], [172, 250], [190, 226], [174, 176], [196, 120]],
    greña: [[256, 108], [290, 96], [300, 122], [344, 120], [334, 154], [368, 178], [338, 206], [356, 250], [316, 262], [300, 304], [256, 322], [212, 304], [196, 262], [156, 250], [174, 206], [144, 178], [178, 154], [168, 120], [212, 122], [222, 96]],
    bombin: [[256, 128], [326, 138], [356, 196], [352, 252], [318, 296], [256, 316], [194, 296], [160, 252], [156, 196], [186, 138]],
  };
  forma(CABEZAS[D.cabeza], D.pelo);
  c.save(); c.translate(mira * 14, 0);
  // máscara de la cara y hocico
  forma([[256, 168], [280, 206], [322, 206], [318, 254], [286, 290], [256, 304], [226, 290], [194, 254], [190, 206], [232, 206]], D.cara, { sombra: 0.4, grosor: 2.5 });
  if (D.cabeza === "siames") for (const k of [-1, 1]) relleno([[256 + k * 10, 200], [256 + k * 78, 188], [256 + k * 66, 240], [256 + k * 24, 248]], "#3a2c34", 2, 0.55);
  if (D.cabeza === "esfinge") { for (const y of [136, 150, 164]) linea([[226, y + 4], [256, y - 4], [286, y + 4]], 2.5, "#6a4a58", 1); for (const k of [-1, 1]) for (const d of [0, 10]) linea([[256 + k * 58, 262 + d], [256 + k * 84, 250 + d]], 2, "#6a4a58", 1); }
  if (D.cabeza === "lince") for (const k of [-1, 1]) for (let i = 0; i < 3; i++) linea([[256 + k * (52 + i * 14), 142 + i * 8], [256 + k * (44 + i * 12), 170 + i * 6]], 4, "#4a2c18", 1);

  /* ojos grandes, con párpado, pupila y cejas que actúan */
  const abre = cara.abre ?? 1, [mx, my] = cara.mirada ?? [mira * 7, 0];
  for (const k of [-1, 1]) {
    const x = 256 + k * 42, y = 210, rx = 26 * abre, ry = 24 * abre;
    relleno(ovalo(x, y + 3, 34, 32), "#241430", 2, 0.75);
    const ceja = cara.cejas?.[k < 0 ? 0 : 1] ?? [2, -k * 4];
    const cerrado = cara.ojos === "arco" || parpadeo || (cara.guino && k > 0);
    if (cerrado) { const sube = cara.ojos === "arco" || cara.guino ? -14 : 7; linea([[x - 23, y + 4], [x, y + sube], [x + 23, y + 4]], 9, T, 1); linea([[x - 20, y + 3], [x, y + sube + 1], [x + 20, y + 3]], 2.5, D.iris, 1); }
    else {
      forma(ovalo(x, y, rx, ry), "#f6efd8", { sombra: 0, grosor: 4 });
      const px = x - k * 3 + mx, py = y + 3 + my;
      punto(px, py, rx * 0.64, D.iris); forma(ovalo(px, py, rx * (pose === "sorpresa" ? 0.18 : 0.14), ry * 0.5), T, { sombra: 0, grosor: 1 }); punto(px - 6, py - 7, 4.5, "#fffdf4");
      const tapa = y - ry + ry * 2 * (cara.parpado ?? 0.22);
      relleno([[x - rx - 3, y - ry - 4], [x + rx + 3, y - ry - 4], [x + rx + 3, tapa - k * 2], [x, tapa + 4], [x - rx - 3, tapa + k * 2]], D.pelo, 0.8);
      linea([[x - rx, tapa + k * 2], [x, tapa + 4], [x + rx, tapa - k * 2]], 5, T, 0.8);
      linea([[x - rx + 4, y + ry + 7], [x, y + ry + 11], [x + rx - 4, y + ry + 7]], 2.5, "#5a3a50", 1, 0.8); // ojera
    }
    linea([[x - 28, y - ry - 8 + ceja[0] * 0.8 + ceja[1]], [x, y - ry - 16 + ceja[0] * 0.8], [x + 28, y - ry - 8 + ceja[0] * 0.8 - ceja[1]]], X === "maestro" ? 7 : 9, X === "maestro" ? "#e8e4ee" : "#100c16", 1.2);
  }
  forma([[245, 246], [267, 246], [259, 258], [253, 258]], "#8a2c44", { sombra: 0, grosor: 3 });
  linea([[256, 258], [256, 268]], 3, T, 0.4);
  if (cara.mofletes) for (const k of [-1, 1]) relleno(ovalo(256 + k * 58, 258, 20, 14), "#c8607a", 2, 0.65);
  const dientes = (x0, x1, y0, h, n) => { for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n, w = (x1 - x0) / n; relleno([[x + 1, y0], [x + w - 1, y0], [x + w / 2, y0 + h]], "#f8f2dc", 0.3); } };
  if (habla) { const h = 9 + boca * 28; forma([[228, 270], [256, 266], [284, 270], [274, 270 + h], [256, 278 + h], [238, 270 + h]], "#2a0614", { sombra: 0, grosor: 3.5 }); dientes(232, 280, 270, 9, 5); relleno(ovalo(256, 268 + h, 13, h * 0.24), "#c8485e", 1); }
  else if (cara.boca === "o") forma(ovalo(264, 280, 9, 12), "#2a0614", { sombra: 0, grosor: 3 });
  else if (cara.boca === "apretada") linea([[230, 278], [244, 272], [256, 280], [268, 272], [282, 278]], 4.5, T, 0.4);
  else if (cara.boca === "zigzag") linea([[226, 282], [238, 272], [250, 284], [262, 272], [274, 284], [288, 274]], 4, T, 0.4);
  else if (cara.boca === "ladeada") linea([[230, 276], [258, 284], [282, 274], [298, 256]], 5, T, 0.6);
  else if (cara.boca === "colmillo") { forma([[218, 262], [256, 274], [296, 256], [280, 288], [256, 296], [232, 286]], "#2a0614", { sombra: 0, grosor: 3.5 }); dientes(226, 290, 269, 11, 7); }
  else { linea([[228, 270], [242, 278], [256, 270], [270, 278], [286, 268]], 4.5, T, 0.4); relleno([[270, 276], [280, 275], [275, 290]], "#fffbe8", 0.3); }
  const alza = pose === "picardia" ? -14 : pose === "incomodo" ? 18 : 0;
  for (const k of [-1, 1]) {
    if (X === "galan") { linea([[256 + k * 6, 264], [256 + k * 36, 262], [256 + k * 56, 252 + alza]], 5, T, 0.5); }
    if (X !== "maestro") for (const d of [0, 12]) linea([[256 + k * 28, 262 + d], [256 + k * 92, 252 + d + alza * 0.5], [256 + k * 136, 262 + d * 2 + alza]], 1.8, "#efe9dc", 1.5, 0.85);
    else linea([[256 + k * 20, 264], [256 + k * 70, 274], [256 + k * 96, 330 + alza]], 2.5, "#efe9dc", 2, 0.9);
  }
  if (cara.sudor) forma([[366, 140], [380, 170], [366, 186], [354, 170]], "#a8c8e8", { sombra: 0.2, grosor: 3 });
  c.restore();

  /* lo que lo distingue */
  if (X === "galan") { forma([[180, 150], [196, 112], [256, 92], [330, 106], [346, 156], [300, 128], [250, 140], [214, 134]], "#0c0a12", { sombra: 0.3 }); for (const d of [0, 16, 32]) linea([[206 + d, 128 - d * 0.3], [262 + d, 106 + d * 0.2], [320 + d * 0.4, 128 + d * 0.4]], 2, "#6a648a", 1, 0.7); }
  if (X === "detective") { forma([[196, 128], [208, 66], [244, 56], [256, 72], [270, 56], [306, 68], [316, 128]], "#4a3a2c"); forma([[198, 106], [314, 106], [316, 128], [196, 128]], "#17101c", { sombra: 0.3, grosor: 3 }); forma([[114, 132], [190, 118], [320, 116], [404, 128], [336, 146], [256, 138], [170, 148]], "#3a2c22", { sombra: 0.5 }); }
  if (X === "maestro") { for (const k of [-1, 1]) for (let i = 0; i < 7; i++) linea([[256 + k * (60 + i * 5), 130 + i * 12], [256 + k * (112 + i * 7), 112 + i * 20 + Math.sin(i + t * 2) * 6], [256 + k * (122 + (i % 3) * 14), 150 + i * 20]], 6, "#e8e4ee", 3, 0.95);
    const m = ovalo(298, 210, 34, 34); borde(m, 4, 0.6); linea(m.concat([m[0]]), 3.5, ORO, 0.6); linea([[330, 222], [352, 300], [320, 392]], 2.2, ORO, 2, 0.9); }
  if (X === "poeta") { for (let i = 0; i < 9; i++) linea([[190 + i * 16, 132], [180 + i * 19 + Math.sin(i * 1.7 + t) * 8, 88 + (i % 3) * 14], [196 + i * 18 + Math.sin(i + t * 2) * 10, 106 + (i % 2) * 30]], 9, i % 2 ? "#3a3448" : "#17141f", 2);
    for (const k of [-1, 1]) { const m = ovalo(256 + k * 42 + mira * 14, 212, 33, 31); linea(m.concat([m[0]]), 3.5, "#c8ccd8", 0.6); } linea([[246 + mira * 14, 208], [266 + mira * 14, 208]], 3.5, "#c8ccd8", 0.4); }
  if (X === "relojero") { forma([[192, 138], [204, 70], [256, 54], [308, 70], [320, 138]], "#2a1a14"); forma([[158, 142], [206, 128], [306, 128], [354, 142], [306, 156], [206, 156]], "#3a2418", { sombra: 0.4 }); forma([[196, 112], [316, 112], [318, 132], [194, 132]], "#8a6a24", { sombra: 0.4, grosor: 3 });
    for (const x of [230, 282]) { forma(ovalo(x, 106, 22, 22), ORO, { sombra: 0.5, grosor: 3 }); forma(ovalo(x, 106, 14, 14), "#3a5a6a", { sombra: 0, grosor: 2 }); punto(x - 5, 101, 4, "#dff6ff"); } }
  c.restore();

  /* brazos delgados y manos de dedos largos */
  const brazo = (hombro, codo, mano, senala = false) => {
    miembro([hombro, codo, mano], 27, D.manga);
    linea([[mano[0] + (codo[0] - mano[0]) * 0.2, mano[1] + (codo[1] - mano[1]) * 0.2], [mano[0] + (codo[0] - mano[0]) * 0.08, mano[1] + (codo[1] - mano[1]) * 0.08]], 28, X === "relojero" ? "#8a6a24" : D.camisa, 0.4);
    forma(ovalo(mano[0], mano[1], 15, 17), D.pelo, { sombra: 0.4, grosor: 3 });
    if (senala) miembro([[mano[0], mano[1]], [mano[0] - 52, mano[1] - 12]], 9, D.pelo);
    else for (const d of [-11, -3, 5, 13]) miembro([[mano[0] + d * 0.7, mano[1] + 7], [mano[0] + d, mano[1] + 25], [mano[0] + d * 1.3, mano[1] + 40]], 4.5, D.pelo);
  };
  const L = [180, 396], R = [332, 396];
  const reposo = () => { brazo(L, [136, 500], [216, 566]); brazo(R, [376, 500], [296, 566]); };
  if (pose === "aplaude") { const a = Math.abs(Math.sin(t * 12)) * 38; brazo(L, [134, 510], [232 - a, 452]); brazo(R, [378, 510], [280 + a, 452]); }
  else if (pose === "senala") { brazo(L, [112, 456], [96, 372], true); brazo(R, [376, 500], [320, 572]); }
  else if (pose === "sorpresa") { brazo(L, [92, 420], [106, 292]); brazo(R, [420, 420], [406, 292]); }
  else if (pose === "habla") { brazo(L, [108, 484], [126, 414 + Math.sin(t * 5) * 24]); brazo(R, [376, 506], [306, 560]); }
  else if (pose === "saluda") { brazo(L, [104, 410], [104 + Math.sin(t * 6) * 18, 300]); brazo(R, [376, 500], [296, 566]); }
  else if (pose === "intriga") { brazo(L, [136, 500], [224, 566]); brazo(R, [366, 472], [296, 330]); }
  else if (pose === "contiene") { brazo(L, [144, 456], [234, 300]); brazo(R, [376, 500], [296, 566]); }
  else if (pose === "picardia") { brazo(L, [136, 500], [216, 566]); brazo(R, [430, 396], [398, 246]); }
  else if (pose === "ironia") { brazo(L, [108, 480], [82, 396]); brazo(R, [404, 480], [430, 396]); }
  else if (pose === "incomodo") { brazo(L, [158, 480], [224, 352]); brazo(R, [354, 480], [288, 352]); }
  else reposo();
  if (X === "maestro") { const a = pose === "habla" || pose === "aplaude" ? Math.sin(t * 7) * 30 : 0; linea([[300, 560], [420 + a, 452 - Math.abs(a)]], 7, T, 0.3); linea([[300, 560], [420 + a, 452 - Math.abs(a)]], 3.5, "#f6f0e4", 0.3); }
}
