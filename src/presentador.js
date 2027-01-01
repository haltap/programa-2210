// El presentador: Don Bigotes. Esmoquin de terciopelo azul, copete con mechón blanco,
// bigotes encerados y un reloj de bolsillo detenido a las 22:10.
import * as THREE from "three";
import { lapiz } from "./gatos.js";
import { guardaCuadros } from "./cuadros.js";

const T = "#0d0812", PELO = "#262230", BLANCO = "#e8e2d4", AZUL = "#222a58", SOLAPA = "#17204a", ORO = "#e0bc5c";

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
export function dibujarPresentador(c, pose = "quieto", t = 0, cuadro = 0, parpadeo = false, mira = 0) {
  const cara = CARAS[pose] ?? {};
  const { forma, linea, ovalo, punto, miembro, relleno } = lapiz(c, cuadro + 11);
  const M = (p) => p.map(([x, y]) => [512 - x, y]);
  c.lineJoin = c.lineCap = "round";
  const habla = pose === "habla" || cara.boca === "abierta";
  const boca = pose === "habla" ? Math.abs(Math.sin(t * 13)) : pose === "rie" ? 1 : 0.8;

  /* cuello de capa, alto y en punta, detrás de todo */
  const aleta = [[214, 352], [120, 300], [62, 150], [118, 214], [150, 196], [176, 268], [236, 300]];
  for (const p of [aleta, M(aleta)]) { forma(p, "#120c1c", { sombra: 0.4 }); }
  const forro = [[212, 342], [138, 292], [96, 206], [132, 238], [152, 228], [178, 286], [228, 310]];
  for (const p of [forro, M(forro)]) forma(p, "#5c1830", { sombra: 0.7, grosor: 2.5 });

  /* hombros caídos y frac gastado */
  forma([[190, 330], [128, 352], [84, 430], [52, 640], [460, 640], [428, 430], [384, 352], [322, 330]], "#1b1c3e");
  forma([[214, 328], [298, 328], [284, 476], [256, 556], [228, 476]], "#d8d0c0", { sombra: 0.5 });
  for (const y of [404, 442, 480]) { punto(256, y, 8, T); punto(256, y, 5, "#8a1c34"); for (const k of [-1, 1]) linea([[256 + k * 3, y - 2], [256 - k * 3, y + 2]], 1.5, T, 0.4); }
  const solapa = [[204, 332], [166, 364], [194, 410], [172, 428], [246, 590], [232, 452], [218, 372]];
  forma(solapa, "#0f1030", { sombra: 0.5 }); forma(M(solapa), "#0f1030", { sombra: 0.5 });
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
  c.translate(256 + mira * 14, 320); c.rotate(ladea + mira * 0.05); c.translate(-256, -320);
  for (const k of [-1, 1]) {
    const oreja = [[256 + k * 96, 170], [256 + k * 182, 48], [256 + k * 166, 92], [256 + k * 186, 104], [256 + k * 128, 196]];
    forma(oreja, PELO); relleno([[256 + k * 114, 168], [256 + k * 158, 88], [256 + k * 128, 180]], "#7a3a54", 2, 0.9);
  }
  forma([[256, 104], [326, 116], [368, 164], [374, 222], [432, 252], [378, 262], [418, 300], [350, 292], [312, 326], [256, 346], [200, 326], [162, 292], [94, 300], [134, 262], [80, 252], [138, 222], [144, 164], [186, 116]], PELO);
  c.save(); c.translate(mira * 15, 0); // la cara gira sobre la cabeza
  // máscara color hueso, larga
  forma([[256, 150], [282, 190], [334, 196], [344, 246], [318, 300], [282, 326], [256, 338], [230, 326], [194, 300], [168, 246], [178, 196], [230, 190]], BLANCO, { sombra: 0.55, grosor: 2.5 });
  linea([[324, 232], [338, 270], [320, 298]], 2.5, "#6a4a5a", 1);
  for (let i = 0; i < 4; i++) linea([[322 + i * 4, 238 + i * 16], [342 + i * 2, 234 + i * 16]], 2, "#6a4a5a", 0.6);

  /* ojos hundidos que brillan */
  const abre = cara.abre ?? 1, [mx, my] = cara.mirada ?? [mira * 7, 0];
  for (const k of [-1, 1]) {
    const x = 256 + k * 56, y = 208, r = 33 * abre;
    relleno(ovalo(x, y + 2, 47, 43), "#241430", 3, 0.92);
    const g = c.createRadialGradient(x, y, 4, x, y, 58); g.addColorStop(0, "#ffb02a55"); g.addColorStop(1, "#ffb02a00"); c.fillStyle = g; c.fillRect(x - 58, y - 58, 116, 116);
    const ceja = cara.cejas?.[k < 0 ? 0 : 1] ?? [2, -k * 5];
    linea([[x - 36, y - r - 8 + ceja[0] + ceja[1]], [x, y - r - 16 + ceja[0]], [x + 36, y - r - 8 + ceja[0] - ceja[1]]], 10, "#100c16", 1.5);
    const cerrado = cara.ojos === "arco" || parpadeo || (cara.guino && k > 0);
    if (cerrado) {
      const sube = cara.ojos === "arco" || cara.guino ? -16 : 8;
      linea([[x - 28, y + 4], [x, y + sube], [x + 28, y + 4]], 9, "#ffb02a", 1); linea([[x - 28, y + 4], [x, y + sube], [x + 28, y + 4]], 3, "#fff0b0", 1); continue;
    }
    forma(ovalo(x, y, r, r * 0.92), "#ffc94a", { sombra: 0.1, grosor: 5 });
    const px = x - k * 4 + mx, py = y + 2 + my;
    punto(px, py, r * 0.62, "#f08a1c");
    forma(ovalo(px, py, r * (pose === "sorpresa" ? 0.3 : 0.1), r * 0.55), T, { sombra: 0, grosor: 1 });
    punto(px - 9, py - 11, 5.5, "#fffbe8");
    const alto = y - r + r * 2 * (cara.parpado ?? 0.16);
    relleno([[x - r - 2, y - r - 3], [x + r + 2, y - r - 3], [x + r + 2, alto - k * 2], [x, alto + 5], [x - r - 2, alto + k * 2]], PELO, 1);
    linea([[x - r, alto + k * 2], [x, alto + 5], [x + r, alto - k * 2]], 6, T, 1);
  }
  // monóculo rajado con su cadena
  const salta = pose === "sorpresa" ? 34 : 0;
  linea([...ovalo(312, 208 + salta, 45, 45), [357, 208 + salta]], 6, ORO, 0.6);
  linea([[296, 172 + salta], [310, 196 + salta], [300, 210 + salta], [318, 232 + salta]], 2, "#fff6e0", 1.5, 0.8);
  linea([[346, 240 + salta], [382, 318 + salta], [350, 400]], 2.5, ORO, 2, 0.9);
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
  const alzaBigote = pose === "picardia" ? -18 : pose === "incomodo" ? 22 : 0;
  for (const k of [-1, 1]) {
    const bigote = [[256 + k * 8, 268], [256 + k * 80, 262], [256 + k * 150, 286 + alzaBigote], [256 + k * 206, 262 + alzaBigote], [256 + k * 196, 236 + alzaBigote], [256 + k * 178, 246 + alzaBigote]];
    linea(bigote, 10, T, 1); linea(bigote, 4.5, "#e8e0cc", 1);
    for (const d of [-14, 30]) linea([[256 + k * 80, 256 + d * 0.3], [256 + k * 160, 262 + d * 0.8], [256 + k * 196, 282 + d]], 1.5, "#c8c4bc", 2, 0.75);
  }
  if (cara.sudor) forma([[404, 136], [420, 168], [404, 186], [390, 168]], "#a8c8e8", { sombra: 0.2, grosor: 3 });
  c.restore();

  /* chistera torcida, alta y remendada */
  c.save(); c.translate(256, 124); c.rotate(-0.09 + Math.sin(t * 1.1) * 0.008); c.translate(-256, -124);
  forma([[192, 124], [182, 60], [196, 8], [240, 16], [306, 6], [330, 24], [318, 66], [324, 124]], "#14101e");
  forma([[188, 88], [322, 86], [324, 120], [190, 122]], "#6a1830", { sombra: 0.5, grosor: 3 });
  forma([[126, 122], [200, 110], [312, 110], [392, 118], [340, 140], [256, 144], [172, 140]], "#181224", { sombra: 0.4 });
  linea([[204, 30], [214, 74]], 3, "#6a648a", 1.5, 0.8);
  for (let i = 0; i < 4; i++) linea([[286 + i * 2, 30 + i * 10], [304 + i * 2, 26 + i * 10]], 2, "#d8c8a0", 0.5);
  c.save(); c.translate(292, 92); c.rotate(0.22); forma([[-18, -26], [22, -26], [22, 8], [-18, 8]], "#e8dcc0", { sombra: 0.2, grosor: 2.5 }); c.fillStyle = T; c.font = "bold 13px monospace"; c.textAlign = "center"; c.fillText("22:10", 2, -5); c.restore();
  c.restore();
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
      malla.rotation.y = THREE.MathUtils.clamp(Math.atan2(camara.position.x - malla.position.x, camara.position.z - malla.position.z), -0.75, 0.75);
      if ((reloj += dt) < 1 / 9) return;
      reloj = 0; vez++;
      const anima = pose === "habla" || pose === "aplaude" || pose === "rie";
      const paso = anima ? vez % 4 : 0, dibujo = vez % 2, cerrados = pose === "quieto" && parpadeo < 0.14, giro = Math.round(mira * 2) / 2;
      malla.position.y = y + Math.sin(t * 1.8) * 0.006;
      // se estira al reaccionar, se mece al hablar y respira siempre
      const brinco = Math.max(0, 1 - (t - cambioPose) * 2.6) * Math.sin((t - cambioPose) * 16);
      malla.scale.set(1 - brinco * 0.05, 1 + brinco * 0.08 + Math.sin(t * 1.8) * 0.008, 1);
      malla.rotation.z = pose === "habla" ? Math.sin(t * 5) * 0.022 : pose === "rie" ? Math.sin(t * 13) * 0.035 : Math.sin(t * 0.9) * 0.01;
      const mapa = cuadros([pose, paso, dibujo, cerrados, giro].join("|"), (c) => dibujarPresentador(c, pose, paso * 0.23, dibujo, cerrados, giro));
      if (malla.material.map !== mapa) { const antes = malla.material.map; malla.material.map = mapa; if (!antes) malla.material.needsUpdate = true; }
    },
  };
}
