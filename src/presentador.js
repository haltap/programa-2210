// El presentador: Don Bigotes. Esmoquin de terciopelo azul, copete con mechón blanco,
// bigotes encerados y un reloj de bolsillo detenido a las 22:10.
import * as THREE from "three";
import { lapiz } from "./gatos.js";
import { guardaCuadros } from "./cuadros.js";

const T = "#0d0812", PELO = "#262230", BLANCO = "#e8e2d4", AZUL = "#27356a", SOLAPA = "#17204a", ORO = "#e0bc5c";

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

  /* hombros y esmoquin */
  forma([[186, 330], [120, 358], [86, 452], [70, 640], [442, 640], [426, 452], [392, 358], [326, 330]], AZUL);
  forma([[206, 328], [306, 328], [292, 480], [256, 560], [220, 480]], BLANCO, { sombra: 0.35 });
  for (const y of [404, 442, 480]) { punto(256, y, 7, T); punto(256, y, 4.5, ORO); }
  const solapa = [[196, 332], [158, 362], [184, 412], [164, 428], [244, 570], [228, 452], [212, 372]];
  forma(solapa, SOLAPA, { sombra: 0.5 }); forma(M(solapa), SOLAPA, { sombra: 0.5 });
  linea([[164, 428], [244, 570]], 3, "#6a80d0", 1, 0.8); linea([[348, 428], [268, 570]], 3, "#6a80d0", 1, 0.8);
  // pañuelo y reloj de cadena
  forma([[356, 452], [372, 426], [386, 448], [400, 430], [404, 456]], "#c8304c", { sombra: 0.2, grosor: 3 });
  linea([[268, 520], [316, 556], [362, 540]], 4, ORO, 1);
  forma(ovalo(374, 538, 27, 27), ORO, { sombra: 0.5 }); forma(ovalo(374, 538, 19, 19), "#f4eedc", { sombra: 0, grosor: 2.5 });
  linea([[374, 538], [362, 531]], 4, T, 0.4); linea([[374, 538], [386, 525]], 3, T, 0.4);

  /* moño de gala */
  for (const k of [-1, 1]) forma([[256, 338], [256 + k * 62, 306], [256 + k * 66, 372]], "#a8243c", { sombra: 0.6 });
  forma(ovalo(256, 340, 16, 19), "#c83450", { sombra: 0.3 });

  /* cabeza */
  c.save();
  const ladea = pose === "sorpresa" ? 0 : pose === "rie" ? Math.sin(t * 9) * 0.07 : Math.sin(t * 1.3) * 0.035;
  c.translate(256 + mira * 14, 320); c.rotate(ladea + mira * 0.05); c.translate(-256, -320);
  for (const k of [-1, 1]) {
    const oreja = [[256 + k * 118, 172], [256 + k * 134, 40], [256 + k * 44, 96]];
    forma(oreja, PELO); relleno([[256 + k * 106, 146], [256 + k * 118, 72], [256 + k * 62, 104]], "#8a4a5c", 2, 0.9);
  }
  forma([[256, 88], [336, 100], [384, 160], [396, 226], [438, 262], [392, 266], [408, 296], [350, 296], [300, 322], [256, 326], [212, 322], [162, 296], [104, 296], [120, 266], [74, 262], [116, 226], [128, 160], [176, 100]], PELO);
  c.save(); c.translate(mira * 15, 0); // la cara gira sobre la cabeza
  // máscara blanca
  forma([[256, 168], [276, 214], [324, 240], [330, 284], [296, 312], [256, 320], [216, 312], [182, 284], [188, 240], [236, 214]], BLANCO, { sombra: 0.35, grosor: 2.5 });
  // copete con mechón
  forma([[150, 142], [162, 78], [216, 40], [300, 26], [364, 54], [384, 100], [346, 82], [356, 116], [310, 90], [256, 100], [202, 112]], "#17131e");
  forma([[230, 84], [262, 40], [326, 34], [300, 56], [334, 62], [280, 78]], BLANCO, { sombra: 0.2, grosor: 2.5 });
  for (let i = 0; i < 4; i++) linea([[180 + i * 36, 96 - i * 6], [214 + i * 34, 58 - i * 3], [262 + i * 30, 46 + i * 5]], 2.5, "#6a648a", 1.5, 0.8);

  /* ojos */
  const abre = cara.abre ?? 1, [mx, my] = cara.mirada ?? [mira * 7, 0];
  for (const k of [-1, 1]) {
    const x = 256 + k * 60, y = 190, r = 34 * abre;
    const ceja = cara.cejas?.[k < 0 ? 0 : 1] ?? [0, 0];
    linea([[x - 34, y - r - 8 + ceja[0] + ceja[1]], [x, y - r - 17 + ceja[0]], [x + 34, y - r - 8 + ceja[0] - ceja[1]]], 9, "#17131e", 1.5);
    const cerrado = cara.ojos === "arco" || parpadeo || (cara.guino && k > 0);
    if (cerrado) {
      const sube = cara.ojos === "arco" || cara.guino ? -16 : 10;
      linea([[x - 28, y + 4], [x, y + sube], [x + 28, y + 4]], 8, T, 1); linea([[x - 28, y + 4], [x, y + sube], [x + 28, y + 4]], 3, "#8a84a0", 1); continue;
    }
    forma(ovalo(x, y, r, r), "#f2eed8", { sombra: 0.15, grosor: 5 });
    const px = x - k * 5 + mx, py = y + 3 + my;
    punto(px, py, r * 0.5, T); punto(px, py, r * 0.42, "#e8a828");
    forma(ovalo(px, py, r * 0.1, r * 0.3), T, { sombra: 0, grosor: 1 });
    punto(px - 8, py - 10, 5, "#fff");
    if (cara.parpado) {
      const alto = y - r + r * 2 * cara.parpado;
      relleno([[x - r - 2, y - r - 2], [x + r + 2, y - r - 2], [x + r + 2, alto], [x, alto + 6], [x - r - 2, alto]], PELO, 1);
      linea([[x - r, alto], [x, alto + 6], [x + r, alto]], 6, T, 1);
    }
  }
  // monóculo con su cordón
  const salta = pose === "sorpresa" ? 34 : 0;
  linea([...ovalo(316, 190 + salta, 44, 44), [360, 190 + salta]], 6, ORO, 0.6);
  linea([[350, 222 + salta], [372, 290 + salta], [344, 348]], 2.5, ORO, 2, 0.9);
  // nariz, boca y bigotes encerados
  forma([[240, 240], [272, 240], [262, 254], [250, 254]], "#8a3448", { sombra: 0, grosor: 3 });
  if (cara.mofletes) for (const k of [-1, 1]) relleno(ovalo(256 + k * 74, 258, 26, 20), "#c8667a", 2, 0.7);
  if (habla) {
    const h = 10 + boca * 28;
    forma([[228, 272], [256, 266], [284, 272], [276, 272 + h], [256, 280 + h], [236, 272 + h]], "#3a0c1c", { sombra: 0, grosor: 3.5 });
    for (const x of [236, 266]) relleno([[x, 272], [x + 10, 271], [x + 5, 283]], "#f4f0e0", 0.4);
  } else if (cara.boca === "o") forma(ovalo(270, 280, 11, 14), "#3a0c1c", { sombra: 0, grosor: 3 });
  else if (cara.boca === "apretada") linea([[230, 278], [244, 272], [256, 280], [268, 272], [282, 278]], 5, T, 0.5);
  else if (cara.boca === "zigzag") linea([[224, 282], [236, 272], [248, 284], [260, 272], [272, 284], [286, 274]], 4, T, 0.5);
  else if (cara.boca === "ladeada") linea([[228, 280], [256, 282], [280, 274], [298, 260]], 5, T, 0.8);
  else if (cara.boca === "colmillo") { forma([[212, 268], [256, 280], [304, 262], [286, 292], [256, 300], [228, 290]], "#3a0c1c", { sombra: 0, grosor: 3.5 }); relleno([[272, 275], [286, 272], [280, 292]], "#f4f0e0", 0.4); }
  else linea([[224, 272], [240, 282], [256, 268], [272, 282], [288, 272]], 4, T, 1);
  const alzaBigote = pose === "picardia" ? -16 : pose === "incomodo" ? 20 : 0;
  for (const k of [-1, 1]) {
    const bigote = [[256 + k * 6, 260], [256 + k * 70, 276], [256 + k * 140, 258 + alzaBigote], [256 + k * 168, 222 + alzaBigote], [256 + k * 144, 212 + alzaBigote], [256 + k * 142, 232 + alzaBigote]];
    linea(bigote, 13, T, 1); linea(bigote, 7, "#f0ead8", 1);
    for (const d of [-8, 22]) linea([[256 + k * 66, 254 + d * 0.3], [256 + k * 176, 270 + d]], 2, "#d8d4cc", 2, 0.8);
  }
  if (cara.sudor) forma([[404, 118], [420, 150], [404, 168], [390, 150]], "#a8c8e8", { sombra: 0.2, grosor: 3 });
  c.restore();
  c.restore();

  /* brazos según lo que esté haciendo */
  const brazo = (hombro, codo, mano, senala = false) => {
    miembro([hombro, codo, mano], 46, AZUL);
    linea([[mano[0] + (codo[0] - mano[0]) * 0.2, mano[1] + (codo[1] - mano[1]) * 0.2], [mano[0] + (codo[0] - mano[0]) * 0.1, mano[1] + (codo[1] - mano[1]) * 0.1]], 44, BLANCO, 0.5);
    forma(ovalo(mano[0], mano[1], 27, 30), BLANCO, { sombra: 0.3 });
    if (senala) miembro([[mano[0], mano[1]], [mano[0] - 58, mano[1] - 12]], 15, BLANCO);
    else for (const d of [-9, 5]) linea([[mano[0] + d, mano[1] + 8], [mano[0] + d, mano[1] + 25]], 2.5, T, 0.8, 0.7);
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
