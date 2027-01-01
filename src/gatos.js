// Los gatos vecinos, "góticos y flacos": dibujados a plumilla, ojos enormes y ojerosos,
// remiendos cosidos y ropa de cada quien. Cada gato se dibuja varias veces con distinto
// pulso; al pasarlas seguidas el trazo "hierve". Un cuadro aparte es el parpadeo.
import * as THREE from "three";

export const W = 384, H = 512;
const TINTA = "#0d0812", HUESO = "#ddd6bc", HILO = "#d4ccb8";

export function lapiz(c, semilla) {
  let s = semilla * 7919 + 13;
  const azar = (a = -1, b = 1) => a + (((s = (s * 16807) % 2147483647) - 1) / 2147483646) * (b - a);
  const medio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ruta = (p, cerrada, temblor) => {
    const q = p.map(([x, y]) => [x + azar() * temblor, y + azar() * temblor]);
    c.beginPath();
    if (cerrada) {
      c.moveTo(...medio(q.at(-1), q[0]));
      q.forEach((v, i) => c.quadraticCurveTo(...v, ...medio(v, q[(i + 1) % q.length])));
      c.closePath();
    } else {
      c.moveTo(...q[0]);
      for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(...q[i], ...medio(q[i], q[i + 1]));
      c.lineTo(...q.at(-1));
    }
  };
  const linea = (p, ancho = 3, color = TINTA, temblor = 2, alfa = 1) => {
    c.strokeStyle = color; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = ancho; c.globalAlpha = alfa;
    ruta(p, false, temblor); c.stroke(); c.globalAlpha = 1;
  };
  const relleno = (p, color, temblor = 1.5, alfa = 1) => { c.globalAlpha = alfa; c.fillStyle = color; ruta(p, true, temblor); c.fill(); c.globalAlpha = 1; };
  const borde = (p, ancho = 4, temblor = 2, alfa = 1) => { c.strokeStyle = TINTA; c.lineJoin = "round"; c.lineWidth = ancho; c.globalAlpha = alfa; ruta(p, true, temblor); c.stroke(); c.globalAlpha = 1; };
  const rayado = (p, color, paso, angulo, ancho, alfa, largo) => {
    c.save(); ruta(p, true, 1); c.clip();
    const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    const r = Math.hypot(Math.max(...xs) - mx, Math.max(...ys) - my) + 12;
    c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = "round"; c.globalAlpha = alfa;
    const dx = Math.cos(angulo), dy = Math.sin(angulo);
    c.beginPath();
    for (let d = -r; d < r; d += paso) for (let t = -r; t < r; t += largo) {
      const x = mx - dy * d + dx * (t + azar() * 8), y = my + dx * d + dy * (t + azar() * 8), l = largo * azar(0.5, 0.95);
      c.moveTo(x, y); c.lineTo(x + dx * l, y + dy * l);
    }
    c.stroke();
    c.restore(); c.globalAlpha = 1;
  };
  // silueta completa: color, volumen (luz arriba a la izquierda, sombra a la derecha), plumilla y doble contorno
  const forma = (p, color, { sombra = 1, grosor = 4 } = {}) => {
    relleno(p, color);
    c.save(); ruta(p, true, 1); c.clip();
    const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]);
    const g = c.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
    g.addColorStop(0, "#fff6e030"); g.addColorStop(0.45, "#0000"); g.addColorStop(1, "#0a041480");
    c.fillStyle = g; c.fillRect(Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) - Math.min(...xs) + 24, Math.max(...ys) - Math.min(...ys) + 24); c.restore();
    if (sombra) { rayado(p, TINTA, 7, 1.15, 1.3, 0.42 * sombra, 26); rayado(p, TINTA, 12, -0.5, 1, 0.3 * sombra, 20); }
    borde(p, grosor, 2); borde(p, 1.2, 6, 0.75);
  };
  const ovalo = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.283) * rx * 1.035, y + Math.sin((i / n) * 6.283) * ry * 1.035]);
  const punto = (x, y, r, color, alfa = 1) => { c.globalAlpha = alfa; c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; };
  // extremidad: una manga gruesa con contorno de tinta
  const miembro = (p, ancho, color) => { linea(p, ancho + 7, TINTA, 1.5); linea(p, ancho, color, 1.5); linea(p.map(([x, y]) => [x + ancho * 0.18, y + ancho * 0.12]), ancho * 0.32, TINTA, 2.5, 0.35); };
  const costura = (p, color = HILO, paso = 15, largo = 7) => {
    linea(p, 2.2, color, 1.5, 0.9);
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
      for (let t = paso / 2; t < d; t += paso) { const x = x0 + ((x1 - x0) * t) / d, y = y0 + ((y1 - y0) * t) / d; linea([[x - nx * largo, y - ny * largo], [x + nx * largo, y + ny * largo]], 2.2, color, 1, 0.9); }
    }
  };
  return { azar, linea, relleno, borde, rayado, forma, ovalo, punto, miembro, costura };
}

/* o: { pelo, panza, ojo, semilla, entornados, pose: "sentado" | "baila" | "sesenta", accesorio, tono } */
export function dibujarGato(c, n, o, cerrados = false) {
  const semilla = n + (o.semilla ?? 1) * 11, m = lapiz(c, semilla);
  const { azar, linea, relleno, borde, forma, ovalo, punto, miembro, costura } = m;
  const { pelo, panza = "#bcb4a8", ojo = "#c8a83c", pose = "sentado", accesorio, tono = "#5a3a6a" } = o;
  const baila = pose === "baila", seis = pose === "sesenta", b = n % 2 ? 1 : -1;
  const par = (o.semilla ?? 1) % 2 ? 1 : -1; // de qué lado va el parche, la oreja rota...
  const P = (puntos, k) => puntos.map(([x, y]) => [192 + k * x, y]);

  // sombra garabateada en el suelo
  for (let i = 0; i < 26; i++) linea([[192 - 86 + azar() * 16, 494 + azar() * 8], [192 + azar() * 40, 500 + azar() * 7], [192 + 86 + azar() * 16, 495 + azar() * 8]], 2, TINTA, 3, 0.28);

  // cola larga, anillada y enroscada
  const cola = [[222, 420], [276, 468], [344, 446], [362, 384], [336, 340 + b * 4], [298, 344 + b * 5], [296, 380], [320, 386 + b * 3]];
  miembro(cola, 15, pelo);
  for (let i = 1; i < 6; i++) { const [x0, y0] = cola[i], [x1, y1] = cola[i + 1]; linea([[(x0 + x1) / 2 - 8, (y0 + y1) / 2 - 7], [(x0 + x1) / 2 + 8, (y0 + y1) / 2 + 7]], 6, TINTA, 2, 0.8); }

  // piernas de palo con calcetas y zapatos
  for (const k of [-1, 1]) {
    const alza = baila && k === b ? 26 : 0;
    const pierna = P([[24, 420], [34 + alza * 0.9, 456 - alza], [30 + alza * 1.3, 486 - alza]], k);
    miembro(pierna, 13, pelo);
    for (const t of [0.35, 0.65]) { const [x0, y0] = pierna[1], [x1, y1] = pierna[2]; linea([[x0 + (x1 - x0) * t - 9, y0 + (y1 - y0) * t], [x0 + (x1 - x0) * t + 9, y0 + (y1 - y0) * t + 2]], 5, o.accesorio === "gorro" ? tono : "#6a2a3a", 1); }
    forma(P([[20 + alza * 1.3, 482 - alza], [44 + alza * 1.3, 478 - alza], [70 + alza * 1.3, 486 - alza], [68 + alza * 1.3, 498 - alza], [22 + alza * 1.3, 498 - alza]], k), "#2a1e2c", { sombra: 0.5 });
  }

  // tronco
  const tronco = [[192, 244], [220, 272], [240, 344], [250, 422], [224, 446], [192, 440], [160, 446], [134, 422], [144, 344], [164, 272]];
  if (accesorio === "detective") {
    forma([[192, 240], [234, 266], [256, 350], [278, 462], [232, 450], [206, 466], [192, 420], [178, 466], [152, 450], [106, 462], [128, 350], [150, 266]], "#7a6444");
    forma([[192, 262], [210, 292], [192, 330], [174, 292]], "#c4bca8", { sombra: 0 });
    forma([[188, 278], [198, 278], [206, 340], [192, 356], [180, 340]], "#6a2030", { sombra: 0.4, grosor: 3 });
    for (const k of [-1, 1]) forma(P([[8, 250], [50, 262], [30, 292], [46, 304], [6, 366]], k), "#8a7250", { sombra: 0.5, grosor: 3 });
    linea([[138, 386], [192, 394], [248, 384]], 13, "#3e3020"); forma([[180, 382], [204, 382], [204, 406], [180, 406]], "#9a8444", { sombra: 0, grosor: 3 });
    for (const y of [426, 448]) for (const x of [210, 228]) punto(x, y - 8, 4.5, TINTA);
  } else if (accesorio === "presentador") { // traje gris, camisa y corbata
    forma(tronco, "#6c6a78");
    forma([[192, 256], [222, 274], [192, 372], [162, 274]], "#d8d2c4", { sombra: 0.2, grosor: 3 });
    forma([[184, 270], [200, 270], [207, 350], [192, 368], [177, 350]], "#5a1c30", { sombra: 0.4, grosor: 3 });
    for (const k of [-1, 1]) forma(P([[12, 252], [46, 270], [30, 296], [44, 308], [6, 380]], k), "#807e8c", { sombra: 0.5, grosor: 3 });
  } else {
    forma(tronco, pelo);
    forma([[192, 290], [214, 332], [222, 404], [192, 432], [162, 404], [170, 332]], panza, { sombra: 0.6, grosor: 2.5 });
  }
  if (accesorio === "florista") {
    for (const k of [-1, 1]) linea(P([[30, 262], [40, 330]], k), 8, "#20362a");
    forma([[152, 326], [232, 326], [240, 380], [266, 456], [192, 468], [118, 456], [144, 380]], "#34543e");
    forma([[164, 388], [220, 390], [216, 428], [168, 426]], "#2a4434", { sombra: 0.4, grosor: 3 });
    costura([[170, 394], [214, 396]], HILO, 11, 4);
    linea([[180, 388], [174, 356]], 4, "#38583c"); linea([[196, 390], [204, 362]], 4, "#38583c");
    for (const [x, y, col] of [[174, 352, "#9a3848"], [205, 358, "#b8943c"]]) { for (let p = 0; p < 5; p++) forma(ovalo(x + Math.cos(p * 1.26) * 8, y + Math.sin(p * 1.26) * 8, 7, 7, 8), col, { sombra: 0, grosor: 2 }); punto(x, y, 4.5, "#d8b860"); }
  } else if (accesorio === "gorro") { // chalequito y moño
    for (const k of [-1, 1]) forma(P([[14, 268], [44, 290], [54, 404], [28, 422], [20, 340]], k), tono, { sombra: 0.6, grosor: 3 });
    for (const k of [-1, 1]) forma(P([[4, 262], [38, 244], [42, 282]], k), tono, { sombra: 0.3, grosor: 3.5 });
    punto(192, 263, 9, TINTA); punto(192, 263, 6, tono);
  } else if (seis) { // suéter a rayas
    const sueter = [[192, 248], [226, 272], [244, 352], [248, 408], [192, 420], [136, 408], [140, 352], [158, 272]];
    forma(sueter, "#6a2838");
    for (const y of [292, 326, 362, 396]) linea([[144, y], [192, y + 8], [242, y - 2]], 11, "#c0b498", 2, 0.85);
    borde(sueter, 4, 2);
  }
  if (accesorio !== "detective" && accesorio !== "florista" && accesorio !== "presentador" && !seis) costura([[192, 300], [190, 356], [194, 428]]);
  else if (seis) costura([[216, 300], [222, 340]], HILO, 10, 5);

  // cabeza, ligeramente ladeada
  const ladeo = (baila ? b * 0.09 : par * 0.055) + (n % 3 - 1) * 0.008;
  c.save(); c.translate(192, 244); c.rotate(ladeo); c.translate(-192, -244);
  for (const k of [-1, 1]) {
    const rota = k === par;
    const oreja = rota ? [[34, 120], [72, 78], [80, 92], [86, 66], [114, 32], [108, 112], [100, 176]] : [[32, 122], [72, 70], [118, 24], [110, 104], [100, 178]];
    forma(P(oreja, k), pelo);
    relleno(P([[56, 118], [96, 60], [94, 138]], k), "#7a4454", 2, 0.85);
    for (let i = 0; i < 3; i++) linea(P([[66 + i * 8, 126 - i * 6], [88 + i * 5, 84 - i * 8]], k), 1.6, TINTA, 2, 0.7);
  }
  const cabeza = [[192, 98], [236, 100], [276, 126], [296, 168], [300, 196], [332, 214], [296, 222], [312, 244], [270, 240], [232, 260], [192, 254], [152, 260], [114, 240], [72, 244], [88, 222], [52, 214], [84, 196], [88, 168], [108, 126], [148, 100]];
  forma(cabeza, pelo);
  for (let i = 0; i < 9; i++) linea([[152 + i * 10, 104 + Math.abs(i - 4) * 2], [156 + i * 10 + azar() * 10, 76 + Math.abs(i - 4) * 7 + azar() * 6]], 2.6, TINTA, 2);
  for (const x of [-20, 0, 20]) forma([[192 + x - 8, 102], [192 + x + 8, 102], [192 + x * 0.8, 140 - Math.abs(x) * 0.4]], TINTA, { sombra: 0, grosor: 1 });
  // parche cosido
  const parche = P([[46, 108], [86, 126], [74, 158], [38, 142]], par);
  forma(parche, panza, { sombra: 0.7, grosor: 2 });
  costura([...parche, parche[0]], HILO, 13, 5);
  // hocico
  relleno(ovalo(192, 228, 50, 30), panza, 2, 0.85);
  for (const k of [-1, 1]) for (const [x, y] of [[20, 224], [30, 232], [18, 236]]) punto(192 + k * x, y, 2, TINTA);

  // ojos enormes y disparejos
  for (const k of [-1, 1]) {
    const x = 192 + k * 49, y = 178 + (k === par ? -3 : 3), r = k === par ? 42 : 34;
    relleno(ovalo(x, y + 4, r + 11, r + 12), "#381a34", 2, 0.8);
    for (let i = 0; i < 3; i++) linea([[x - r * 0.7, y + r + 3 + i * 6], [x, y + r + 9 + i * 6], [x + r * 0.7, y + r + 2 + i * 6]], 1.6, TINTA, 2, 0.7 - i * 0.18);
    const globo = ovalo(x, y, r, r);
    if (cerrados) {
      forma(globo, pelo, { sombra: 0.6 });
      linea([[x - r * 0.8, y + 4], [x, y + 14], [x + r * 0.8, y + 4]], 5);
      for (const d of [-0.5, 0, 0.5]) linea([[x + d * r, y + 13], [x + d * r * 1.3, y + 26]], 3);
      continue;
    }
    relleno(globo, HUESO, 1);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    const g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.2, x, y, r * 1.05); g.addColorStop(0, "#0000"); g.addColorStop(1, "#6a4a3a70"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 4; i++) { const a = azar(0, 6.28); linea([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 0.2) * r * 0.66, y + Math.sin(a + 0.1) * r * 0.66], [x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45]], 1.2, "#8a2a38", 2, 0.6); }
    const px = x - k * 6 + (n % 4 === 3 ? 3 : 0), py = y + 4;
    punto(px, py, r * 0.4, TINTA); punto(px, py, r * 0.33, ojo);
    relleno(ovalo(px, py, r * 0.08, r * 0.24, 8), TINTA, 0.5);
    punto(px - r * 0.16, py - r * 0.17, r * 0.09, "#fff8e8");
    if (o.entornados) { // párpado caído: cara de sospecha
      const parpado = [[x - r - 6, y - r - 8], [x + r + 6, y - r - 8], [x + r + 6, y - r * 0.2 + k * 4], [x, y - r * 0.08], [x - r - 6, y - r * 0.2 - k * 4]];
      relleno(parpado, pelo, 1); relleno(parpado, TINTA, 1, 0.22); linea(parpado.slice(2), 4.5);
    }
    c.restore();
    borde(globo, 4.5, 1.5); borde(globo, 1.4, 5, 0.75);
    for (const d of [-0.55, -0.15, 0.3]) linea([[x + k * r * 0.75 + d * 8, y - r * 0.62 + d * r], [x + k * (r + 15), y - r * 0.8 + d * r]], 2.4, TINTA, 1);
    linea([[x - r * 0.9, y - r - 6 - k * 6], [x, y - r - 13], [x + r * 0.9, y - r - 6 + k * 6]], 6);
  }

  // nariz, boca cosida o abierta y bigotes largos
  forma([[182, 212], [202, 212], [194, 223], [190, 223]], "#6a2c40", { sombra: 0, grosor: 3 });
  linea([[192, 222], [192, 233]], 3);
  if (baila) {
    const boca = [[168, 234], [192, 238], [216, 232], [208, 250], [192, 256], [176, 250]];
    forma(boca, "#3a0c1c", { sombra: 0, grosor: 3.5 });
    for (const x of [178, 204]) relleno([[x, 236], [x + 9, 236], [x + 4, 247]], HUESO, 0.5);
  } else {
    linea([[160, 234], [176, 241], [192, 234], [208, 242], [224, 232]], 3.5, TINTA, 1.5);
    for (const x of [168, 184, 200, 216]) linea([[x, 231], [x + 1.5, 246]], 2.2, TINTA, 1);
    relleno([[200, 241], [208, 241], [204, 251]], HUESO, 0.5);
  }
  for (const k of [-1, 1]) for (const [a, d] of [[216, -26], [228, -2], [238, 24]]) {
    linea([[192 + k * 46, a], [192 + k * 112, a + d * 0.3 - 9], [192 + k * 182, a + d + b * 2]], 3, TINTA, 2, 0.55);
    linea([[192 + k * 46, a - 1], [192 + k * 112, a + d * 0.3 - 10], [192 + k * 182, a + d - 1 + b * 2]], 1.3, "#d8d4cc", 2);
  }

  // sombreros y tocados
  if (accesorio === "gorro") {
    const gorro = [[160, 110], [184, 58], [214, 6], [218, 62], [230, 108], [196, 100]];
    forma(gorro, tono, { sombra: 0.7 });
    for (const [y, a, z] of [[78, 176, 218], [48, 194, 215]]) linea([[a, y], [(a + z) / 2, y + 8], [z, y - 1]], 7, "#b09440", 1.5);
    for (let i = 0; i < 10; i++) linea([[214, 8], [214 + Math.cos(i * 0.63) * 17, 8 + Math.sin(i * 0.63) * 15]], 3.5, "#9a3c4c", 2);
  } else if (accesorio === "detective") {
    forma([[94, 122], [126, 74], [192, 54], [258, 74], [290, 122], [192, 108]], "#7a6042");
    for (const x of [126, 158, 226, 258]) linea([[192 + (x - 192) * 0.35, 58], [x, 114]], 2.4, "#3a2a1a", 1.5);
    for (const y of [78, 98]) linea([[112, y + 10], [192, y - 6], [272, y + 10]], 2.4, "#3a2a1a", 1.5, 0.7);
    forma([[80, 124], [192, 100], [304, 124], [262, 134], [192, 122], [122, 134]], "#4e3c28", { sombra: 0.4 });
    forma([[176, 58], [192, 40], [208, 58], [192, 66]], "#4e3c28", { sombra: 0, grosor: 3 });
  } else if (accesorio === "florista") {
    linea([[100, 130], [140, 100], [192, 90], [244, 100], [284, 130]], 6, "#2e4a34");
    for (let i = 0; i < 7; i++) {
      const x = 104 + i * 29.5, y = 126 - Math.sin((i / 6) * 3.14) * 36, col = ["#9a3848", "#b8943c", "#705088"][i % 3];
      relleno([[x - 4, y], [x - 24, y + 4], [x - 10, y + 12]], "#38583c", 2);
      for (let p = 0; p < 5; p++) forma(ovalo(x + Math.cos(p * 1.26 + i) * 9, y + Math.sin(p * 1.26 + i) * 9, 8, 8, 8), col, { sombra: 0, grosor: 2 });
      punto(x, y, 5.5, "#d8b860");
    }
  } else if (seis) { // lentes de "2027" torcidos en la frente
    for (const [i, x] of [138, 174, 210, 246].entries()) {
      c.save(); c.translate(x, 92 + Math.abs(i - 1.5) * 8); c.rotate((i - 1.5) * 0.1);
      c.font = 'bold 44px "Comic Sans MS", cursive'; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 8; c.strokeStyle = TINTA; c.strokeText("2027"[i], 0, 0); c.fillStyle = "#b8a048"; c.fillText("2027"[i], 0, 0);
      c.restore();
    }
  }
  c.restore();

  // brazos y manos, al final para que queden delante
  const manga = accesorio === "presentador" ? "#6c6a78" : accesorio === "detective" ? "#7a6444" : seis ? "#6a2838" : pelo;
  const mano = (x, y, k, arriba) => {
    forma(ovalo(x, y, 15, 13, 9), panza, { sombra: 0.4, grosor: 3.5 });
    for (const d of [-9, 0, 9]) { const s = arriba ? -1 : 1; linea([[x + d, y + s * 7], [x + d * 1.5 + k * 2, y + s * 27]], 5, TINTA, 1); punto(x + d * 1.5 + k * 2, y + s * 27, 2.6, panza); }
  };
  for (const k of [-1, 1]) {
    if (baila) {
      const alto = k === b;
      const fin = [192 + k * (alto ? 132 : 140), alto ? 232 : 330];
      miembro([[192 + k * 30, 294], [192 + k * 100, alto ? 318 : 280], fin], 13, manga);
      mano(fin[0], fin[1], k, true);
    } else if (seis) {
      const fin = [192 + k * 128, k === b ? 342 : 408];
      miembro([[192 + k * 34, 298], [192 + k * 92, 372], fin], 14, manga);
      mano(fin[0], fin[1], k, true);
    } else if (accesorio === "detective" && k === -1) { // la lupa en alto
      miembro([[162, 298], [110, 360], [102, 300 + b * 2]], 15, manga);
      linea([[104, 300 + b * 2], [86, 268]], 16); linea([[104, 300 + b * 2], [86, 268]], 9, "#6a4228");
      const lente = ovalo(70, 240, 36, 36, 14);
      relleno(lente, "#a8c8d0", 1, 0.3); borde(lente, 10, 1); linea([...lente, lente[0]], 5, "#9a8444", 1);
      linea([[50, 230], [58, 218], [70, 212]], 5, "#eef4f4", 1);
      mano(102, 300 + b * 2, k, false);
    } else if (accesorio === "florista" && k === 1) { // el ramo
      miembro([[222, 298], [276, 352], [262, 312 + b * 2]], 13, manga);
      for (const [x, y, col] of [[246, 232, "#9a3848"], [292, 242, "#b8943c"], [270, 212, "#705088"], [308, 276, "#9a3848"]]) {
        linea([[262, 318], [(262 + x) / 2 + 5, (318 + y) / 2], [x, y]], 4, "#38583c");
        for (let p = 0; p < 5; p++) forma(ovalo(x + Math.cos(p * 1.26) * 11, y + Math.sin(p * 1.26) * 11, 10, 10, 8), col, { sombra: 0.3, grosor: 2.2 });
        punto(x, y, 6, "#d8b860");
      }
      forma([[234, 282], [296, 276], [264, 350]], "#a89878", { sombra: 0.6, grosor: 3.5 });
      mano(262, 314 + b * 2, k, false);
    } else {
      miembro([[192 + k * 32, 294], [192 + k * 74, 360], [192 + k * 68, 414 + b * k * 3]], 13, manga);
      mano(192 + k * 68, 420 + b * k * 3, k, false);
    }
  }
}

// el chofer, con el mismo pulso que los gatos, pero de turno nocturno: pálido, ojeroso y con media sonrisa que no dice nada
export function dibujarChofer(c, n, o, cerrados = false) {
  const m = lapiz(c, n + 77), { azar, linea, relleno, borde, forma, ovalo, punto, miembro, costura } = m;
  const PIEL = "#b09a8e", SOMBRA = "#3a3440", ABRIGO = "#1c1a22", GORRA = "#14121a", b = n % 2 ? 2 : -2;
  // abrigo negro de cuello alto, hombros caídos
  forma([[52, 512], [70, 400], [120, 322], [192, 312], [264, 322], [314, 400], [332, 512]], ABRIGO, { sombra: 1 });
  forma([[124, 326], [112, 254], [170, 312], [192, 392], [150, 372]], "#26222e", { sombra: 0.8 });
  forma([[260, 326], [272, 254], [214, 312], [192, 392], [234, 372]], "#26222e", { sombra: 0.8 });
  costura([[192, 396], [188, 440], [194, 500]], "#6a6470");
  forma([[98, 410], [146, 400], [152, 450], [104, 462]], "#2e2630", { sombra: 0.6, grosor: 3 });
  costura([[104, 414], [142, 406], [146, 446], [110, 454], [104, 414]], "#7a7280");
  // cuello largo
  forma([[172, 268], [212, 268], [214, 330], [192, 350], [170, 330]], PIEL, { sombra: 0.9, grosor: 3 });
  // mano huesuda que se asoma sobre el respaldo
  miembro([[286, 372], [340, 420], [292, 462 + b]], 28, ABRIGO);
  forma(ovalo(280, 466 + b, 17, 15), PIEL, { sombra: 0.7, grosor: 3 });
  for (let i = 0; i < 3; i++) linea([[272, 458 + i * 10 + b], [246, 462 + i * 10 + b]], 8, PIEL);
  // orejas y cara larga y seca
  for (const k of [-1, 1]) { forma(ovalo(192 + k * 76, 210, 16, 27), PIEL, { sombra: 0.6, grosor: 3 }); linea([[192 + k * 76, 198], [192 + k * 83, 212], [192 + k * 75, 228]], 2.5); }
  forma([[124, 150], [192, 134], [260, 150], [264, 214], [244, 266], [216, 302], [192, 310], [168, 302], [140, 266], [120, 214]], PIEL, { sombra: 0.9 });
  for (const k of [-1, 1]) linea([[192 + k * 60, 232], [192 + k * 42, 258], [192 + k * 46, 276]], 2.5, SOMBRA, 2, 0.8);
  // sombra de la visera sobre los ojos entornados
  relleno([[124, 152], [260, 152], [258, 188], [192, 180], [126, 188]], "#0d0812", 3, 0.45);
  for (const k of [-1, 1]) {
    const x = 192 + k * 34, y = 200;
    linea([[x - 24, y + 18], [x, y + 28], [x + 24, y + 18]], 3, SOMBRA, 2, 0.9);
    if (cerrados) linea([[x - 22, y], [x, y + 8], [x + 22, y]], 4);
    else {
      forma(ovalo(x, y, 22, 13), "#d8d0bc", { sombra: 0, grosor: 3 });
      punto(x - 4, y + 2, 7.5, "#2a1c18"); punto(x - 7, y - 1, 2.4, "#fff4d0");
      relleno([[x - 25, y - 14], [x + 25, y - 14], [x + 24, y - 2], [x, y - 5], [x - 24, y - 2]], PIEL);
      linea([[x - 24, y - 2], [x, y - 5], [x + 24, y - 2]], 4);
    }
    linea([[x - 25, y - 25 + k * 2], [x, y - 24], [x + 24, y - 20 - k * 4]], 8, "#24161a", 2.5);
  }
  // nariz, bigote caído y media sonrisa
  linea([[196, 206], [206, 242], [188, 250]], 3.5);
  forma([[192, 258], [224, 256], [248, 278], [238, 290], [218, 270], [192, 272], [166, 270], [146, 290], [136, 278], [160, 256]], "#24161a", { sombra: 0, grosor: 3 });
  linea([[170, 284], [196, 287], [220, 278]], 4);
  for (let i = 0; i < 30; i++) punto(150 + (i * 37) % 86, 278 + (i * 13) % 24, 1.3, "#24161a", 0.55);
  costura([[232, 224], [240, 244], [250, 250]], "#4a2a30", 9, 4);
  // gorra hundida, con la insignia rota
  forma([[100, 154], [110, 92], [160, 64], [236, 68], [276, 100], [284, 154], [192, 136]], GORRA);
  forma([[86, 158], [192, 128], [300, 160], [280, 186], [192, 164], [104, 188]], "#0a080e", { sombra: 0.5 });
  costura([[122, 128], [192, 108], [264, 130]], "#5a5260");
  forma(ovalo(196, 98, 15, 13), "#6a5a2c", { sombra: 0.6, grosor: 3 });
  linea([[188, 86], [198, 98], [192, 110]], 2.5);
}

// devuelve un plano apoyado en el suelo (su origen son las patas) y una función para animarlo
export function gato2d(padre, alto, opciones, cuadros = 3) {
  const textura = (n, cerrados) => {
    const lienzo = document.createElement("canvas");
    lienzo.width = W; lienzo.height = H;
    (opciones.dibujar ?? dibujarGato)(lienzo.getContext("2d"), n, opciones, cerrados);
    const t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  const mapas = Array.from({ length: cuadros }, (_, n) => textura(n, false)), parpadeo = textura(0, true);
  const geo = new THREE.PlaneGeometry((alto * W) / H, alto);
  geo.translate(0, alto / 2, 0);
  const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: mapas[0], transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, color: 0xf0eaf0 }));
  malla.userData.vivo = malla.userData.sinChoque = true;
  padre.add(malla);
  const mundo = new THREE.Vector3();
  return {
    malla,
    // gira hacia ella como recorte de papel, sin llegar a ponerse de canto
    animar(t, pos, frente, ritmo = 5) {
      const s = opciones.semilla ?? 0;
      const n = Math.floor(t * ritmo + s) % cuadros;
      const mapa = (t + s * 1.3) % 3.7 < 0.14 ? parpadeo : mapas[n];
      if (malla.material.map !== mapa) malla.material.map = mapa;
      malla.getWorldPosition(mundo);
      const hacia = Math.atan2(pos.x - mundo.x, pos.z - mundo.z) - frente;
      malla.rotation.y = frente + THREE.MathUtils.clamp(Math.atan2(Math.sin(hacia), Math.cos(hacia)), -0.8, 0.8);
    },
  };
}
