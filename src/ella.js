// Ella, en 2D: dibujada a plumilla con el mismo lápiz que los gatos.
// Cada cuadro se redibuja según la pose, así nada se atraviesa.
import * as THREE from "three";
import { lapiz } from "./gatos.js";
import { camaron } from "./camaron.js";
import { guardaCuadros } from "./cuadros.js";

export const AN = 512, AL = 768;
const TINTA = "#0d0812", PIEL = "#ecc9b8", PELO = "#15111a", BRILLO = "#565e86", ORO = "#d8b45a";
const X = 256;
const M = (p) => p.map(([x, y]) => [2 * X - x, y]); // espejo

export const CONJUNTOS = [
  { id: "siempre", nombre: "El de siempre", nota: "abrigo y mezclilla", torso: "abrigo", tela: "#2c2934", manga: "larga", pierna: ["recto", "#4a6ca0"], zapato: "botin" },
  { id: "noche", nombre: "Noche fría", nota: "abrigo corto y olanes", torso: "cuello", tela: "#2a2633", manga: "larga", falda: "olanes", pierna: ["media", "#3a2c40"], zapato: "bota" },
  { id: "negro", nombre: "Todo negro", nota: "playera y pantalón ancho", torso: "playera", tela: "#27242f", manga: "corta", pierna: ["ancho", "#2b2834"], zapato: "tenis" },
  { id: "paseo", nombre: "Paseo", nota: "blusa blanca y mezclilla ancha", torso: "blusa", tela: "#ece6d8", manga: "globo", pierna: ["ancho", "#35507e"], zapato: "plataforma" },
  { id: "gala", nombre: "Alfombra roja", nota: "vestido largo vino", torso: "gala", tela: "#8e1f44", manga: "sin", falda: "larga", pierna: ["media", "#8e1f44"], zapato: "tacon" },
  { id: "rock", nombre: "Concierto", nota: "cuero y cuadros", torso: "chaqueta", tela: "#332a38", manga: "larga", falda: "cuadros", pierna: ["media", "#342838"], zapato: "plataforma" },
  { id: "pijama", nombre: "Pijama gatuna", nota: "sudadera con orejas", torso: "sudadera", tela: "#7d68aa", manga: "larga", pierna: ["suelto", "#443d64"], zapato: "pantufla", orejas: true },
  // estos cuatro se ganan explorando: cada uno lo trae un secreto de la casa
  { id: "canela", secreto: "canela", busca: "el Poni Canela", nombre: "Dulce Canela", nota: "olanes rosas y capa corta", torso: "blusa", tela: "#f6b4cc", manga: "globo", falda: "olanes", olanes: ["#e8699a", "#ffd0e0", "#e8699a"], capa: "#b0306a", pierna: ["media", "#f4e4ea"], zapato: "charol", estampa: "estrellas" },
  { id: "turron", secreto: "turron", busca: "el Poni Luna Turrón", nombre: "Luna de turrón", nota: "vestido turquesa con estrellas", torso: "gala", tela: "#1f8a9a", manga: "sin", falda: "larga", pliegue: "#9af0e0", capa: "#5a3a9a", pierna: ["media", "#1f8a9a"], zapato: "tacon", estampa: "estrellas" },
  { id: "tinta", secreto: "tinta", busca: "el Poni Tinta", nombre: "Pluma y tinta", nota: "capa de reportera y cuadros", torso: "cuello", tela: "#26306a", manga: "larga", falda: "cuadros", capa: "#8a1c34", pierna: ["media", "#1a1c38"], zapato: "bota" },
  { id: "dorado", secreto: "dorado", busca: "el Camarón Dorado", nombre: "Camarón dorado", nota: "gala de oro", torso: "gala", tela: "#c8921c", manga: "sin", falda: "larga", pliegue: "#fff0b0", capa: "#7a1c3a", pierna: ["media", "#c8921c"], zapato: "tacon", estampa: "camaron" },
];
export const ZAPATOS = [
  { id: "botin", nombre: "Botines" }, { id: "bota", nombre: "Botas altas" }, { id: "tenis", nombre: "Tenis blancos" }, { id: "rojos", nombre: "Tenis rojos" },
  { id: "plataforma", nombre: "Plataformas" }, { id: "tacon", nombre: "Tacones" }, { id: "charol", nombre: "De correa" }, { id: "pantufla", nombre: "Pantuflas" },
];
export const ACCESORIOS = {
  cabeza: { titulo: "En la cabeza", opciones: [["nada", "Nada"], ["boina", "Boina"], ["mono", "Moño"], ["orejas", "Orejitas"], ["flor", "Flor"], ["audifonos", "Audífonos"]] },
  lentes: { titulo: "Lentes", opciones: [["suyos", "Los suyos"], ["redondos", "Redondos"], ["sol", "De sol"], ["estrellas", "Estrella"], ["nada", "Sin lentes"]] },
  cuello: { titulo: "Al cuello", opciones: [["nada", "Nada"], ["gargantilla", "Gargantilla"], ["collar", "Collar"], ["bufanda", "Bufanda"]] },
  mano: { titulo: "Extra", opciones: [["nada", "Nada"], ["bolso", "Bolso"], ["peluche", "Gatito"], ["reloj", "Pulseras"]] },
};
export const INICIAL = { conjunto: "siempre", peinado: "suyo", zapato: null, cabeza: "nada", lentes: "suyos", cuello: "nada", mano: "nada" };

/* ---------- peinados: polígonos detrás y delante de la cara ---------- */
const LARGO = [[256, 56], [198, 62], [168, 104], [164, 170], [158, 250], [146, 330], [166, 352], [184, 328], [198, 354], [214, 250], [298, 250], [314, 354], [328, 328], [346, 352], [366, 330], [354, 250], [348, 170], [344, 104], [314, 62]];
const NUCA_CORTA = [[256, 58], [200, 66], [178, 112], [178, 176], [198, 214], [256, 228], [314, 214], [334, 176], [334, 112], [312, 66]];
const COPA = [[256, 58], [204, 64], [182, 100], [186, 158], [196, 156], [204, 110], [232, 90], [256, 86], [282, 90], [308, 110], [316, 156], [326, 158], [330, 100], [308, 64]];
const CORTINA = [[262, 64], [306, 70], [334, 108], [336, 180], [334, 250], [342, 300], [318, 270], [314, 200], [304, 134], [282, 98], [262, 88]];
const bolita = (x, y, r) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628) * r, y + Math.sin(i * 0.628) * r]);
const trenza = (x) => Array.from({ length: 7 }, (_, i) => bolita(x + (i % 2 ? 5 : -5), 218 + i * 24, 17));

export const PEINADOS = [
  { id: "suyo", nombre: "Su melena", atras: [LARGO],
    frente: [[[266, 62], [200, 66], [176, 112], [176, 190], [170, 260], [172, 318], [190, 290], [196, 232], [208, 196], [208, 222], [230, 170], [232, 196], [252, 132], [272, 96]], CORTINA] },
  { id: "wolf", nombre: "Wolfcut", atras: [[[256, 44], [196, 52], [162, 96], [158, 156], [132, 186], [164, 184], [140, 236], [168, 222], [146, 292], [180, 264], [176, 320], [206, 268], [306, 268], [336, 320], [332, 264], [366, 292], [344, 222], [372, 236], [348, 184], [380, 186], [354, 156], [350, 96], [316, 52]]],
    frente: [[[256, 52], [200, 60], [172, 100], [168, 160], [150, 190], [182, 178], [172, 222], [196, 190], [196, 150], [210, 110], [236, 92], [224, 140], [248, 106], [256, 86], [264, 106], [290, 142], [278, 92], [302, 110], [316, 150], [316, 190], [340, 222], [330, 178], [362, 190], [344, 160], [340, 100], [312, 60]], [[236, 56], [214, 32], [252, 46], [266, 22], [276, 52], [306, 40], [290, 64]]] },
  { id: "corto", nombre: "Corto", atras: [NUCA_CORTA],
    frente: [[[256, 60], [204, 66], [182, 102], [184, 168], [194, 150], [198, 122], [226, 128], [276, 110], [310, 96], [318, 130], [320, 168], [330, 158], [332, 100], [308, 64]]] },
  { id: "bob", nombre: "Bob", atras: [[[256, 54], [194, 62], [166, 110], [168, 190], [158, 232], [182, 250], [214, 228], [298, 228], [330, 250], [354, 232], [344, 190], [346, 110], [318, 62]]],
    frente: [[[256, 60], [200, 66], [178, 110], [180, 200], [170, 236], [198, 226], [200, 150], [212, 108], [256, 96], [300, 108], [312, 150], [314, 226], [342, 236], [332, 200], [334, 110], [312, 66]]] },
  { id: "recto", nombre: "Flequillo recto", atras: [LARGO],
    frente: [[[256, 58], [202, 64], [182, 100], [182, 132], [220, 124], [256, 128], [292, 124], [330, 132], [330, 100], [310, 64]], [[184, 128], [206, 130], [210, 232], [180, 228]], M([[184, 128], [206, 130], [210, 232], [180, 228]])] },
  { id: "coleta", nombre: "Coleta alta", atras: [NUCA_CORTA, [[268, 66], [300, 20], [360, 34], [374, 100], [366, 176], [388, 250], [364, 316], [330, 330], [344, 262], [326, 196], [332, 116], [308, 80]]],
    frente: [COPA, [[190, 140], [206, 170], [198, 226], [186, 190]], M([[190, 140], [206, 170], [198, 226], [186, 190]])], liga: [[286, 66]] },
  { id: "coletas", nombre: "Dos coletas", atras: [NUCA_CORTA, [[194, 104], [142, 118], [138, 200], [146, 270], [128, 330], [178, 306], [188, 240], [184, 170], [204, 128]], M([[194, 104], [142, 118], [138, 200], [146, 270], [128, 330], [178, 306], [188, 240], [184, 170], [204, 128]])],
    frente: [COPA, [[196, 104], [236, 82], [304, 96], [276, 110], [266, 136], [258, 108], [236, 122], [200, 152]]], liga: [[192, 112], [320, 112]] },
  { id: "chongos", nombre: "Chonguitos", altos: true, atras: [NUCA_CORTA, bolita(192, 70, 37), bolita(320, 70, 37)],
    frente: [COPA, [[214, 92], [228, 150], [234, 110], [248, 90]], [[264, 90], [278, 112], [284, 150], [298, 92]], [[190, 140], [208, 190], [198, 250], [186, 196]], M([[190, 140], [208, 190], [198, 250], [186, 196]])], liga: [[204, 94], [308, 94]] },
  { id: "trenzas", nombre: "Trenzas", atras: [NUCA_CORTA],
    frente: [COPA, [[256, 66], [220, 70], [196, 100], [190, 146], [220, 112], [256, 100]], M([[256, 66], [220, 70], [196, 100], [190, 146], [220, 112], [256, 100]]), ...trenza(184), ...trenza(328)], liga: [[184, 386], [328, 386]] },
];

const de = (lista, id) => lista.find((x) => x.id === id) ?? lista[0];
export function choques(cfg) {
  const no = { cabeza: {} };
  if (de(CONJUNTOS, cfg.conjunto).orejas) for (const o of ["boina", "orejas", "audifonos"]) no.cabeza[o] = "La sudadera ya trae orejas";
  if (de(PEINADOS, cfg.peinado).altos) for (const o of ["boina", "orejas", "audifonos"]) no.cabeza[o] ??= "Choca con los chonguitos";
  return no;
}

/* ---------- poses: dónde van manos, codos, pies y cuánto se mueve el cuerpo ---------- */
const s = Math.sin, abs = Math.abs;
export function posar(nombre, t = 0, { sentada = false, camina = false, seria = false, lateral = 0, postura = "quieta" } = {}) {
  const p = { manos: [[170, 462], [342, 462]], codos: [[166, 372], [346, 372]], pies: [[226, 722], [286, 722]], dy: 0, lado: 0, cabeza: s(t * 0.7) * 0.025, v: false };
  p.dy = s(t * 2) * 2;
  if (sentada) {
    // manos en el regazo, y según la postura: la pierna cruzada, los pies columpiando o una mano arriba
    Object.assign(p, { manos: [[226, 470], [286, 470]], codos: [[166, 380], [346, 380]], postura, vaiven: s(t * 4.5) });
    if (postura === "cruzada") p.manos = [[214, 466], [250, 476]];
    if (postura === "barbilla") { p.manos = [[214, 466], [282, 222]]; p.codos = [[168, 380], [330, 350]]; p.cabeza = 0.12; }
    if (postura === "cabello") { p.manos = [[226, 470], [344, 186 + s(t * 4.5) * 10]]; p.codos = [[166, 380], [392, 290]]; p.cabeza = -0.08; }
    if (postura === "columpia") { p.manos = [[170, 462], [342, 462]]; p.cabeza = s(t * 2.2) * 0.06; }
  }
  if (camina) {
    const k = s(t * (seria ? 5 : 8));
    p.pies = [[228, 722 - Math.max(0, k) * 30], [284, 722 - Math.max(0, -k) * 30]];
    p.dy = -abs(k) * 7; p.lado = k * 5;
    p.manos = [[172, 460 - k * 16], [340, 460 + k * 16]];
    if (lateral) { // zancada de perfil: los pies se cruzan y los brazos se balancean
      p.pies = [[238 + k * 44 * lateral, 722 - Math.max(0, s(t * (seria ? 5 : 8) + 1.6)) * 26], [274 - k * 44 * lateral, 722 - Math.max(0, -s(t * (seria ? 5 : 8) + 1.6)) * 26]];
      p.manos = [[192 - k * 46 * lateral, 452], [320 + k * 46 * lateral, 452]];
      p.cabeza = 0.05 * lateral; p.mira = lateral;
    }
  }
  if (nombre === "saludo") { p.manos[1] = [392 + s(t * 11) * 22, 150]; p.codos[1] = [386, 272]; }
  if (nombre === "saluda2") { p.manos = [[120 - s(t * 9) * 18, 158], [392 + s(t * 9) * 18, 158]]; p.codos = [[130, 276], [382, 276]]; }
  if (nombre === "aplauso") { const a = abs(s(t * 11)) * 26; p.manos = [[246 - a, 330], [266 + a, 330]]; p.codos = [[172, 356], [340, 356]]; }
  if (nombre === "baile") {
    const k = s(t * 7);
    p.lado = k * 20; p.dy = -abs(s(t * 7)) * 20; p.cabeza = k * 0.09;
    p.manos = k > 0 ? [[150, 140], [356, 330]] : [[156, 330], [362, 140]];
    p.codos = k > 0 ? [[134, 262], [388, 300]] : [[124, 300], [378, 262]];
    if (!camina) p.pies = [[222 - Math.max(0, k) * 26, 722], [290 + Math.max(0, -k) * 26, 722]];
  }
  if (nombre === "seis") {
    const k = s(t * 9);
    p.manos = [[150, 340 + k * 52], [362, 340 - k * 52]]; p.codos = [[150, 388], [362, 388]];
    p.lado = k * 7; p.cabeza = k * 0.07; p.palmas = true;
  }
  if (nombre === "salto") {
    const k = abs(s(t * 5));
    p.dy = -k * 30; p.pies = [[218, 722 - k * 130], [294, 722 - k * 130]]; // encoge las piernas sin salirse del lienzo
    p.manos = [[140, 130 + (1 - k) * 150], [372, 130 + (1 - k) * 150]]; p.codos = [[128, 250 + (1 - k) * 60], [384, 250 + (1 - k) * 60]];
  }
  if (nombre === "paz") { p.manos[1] = [340, 190]; p.codos[1] = [380, 300]; p.v = true; p.cabeza = 0.11; p.lado = 6; }
  if (nombre === "diva") { p.manos = [[204, 420], [356, 128]]; p.codos = [[130, 350], [404, 240]]; p.lado = 16; p.cabeza = -0.1; }
  if (nombre === "venia") { p.dy = 26; p.cabeza = 0.22; p.manos = [[126, 390], [386, 390]]; p.codos = [[160, 340], [352, 340]]; }
  if (nombre === "seria") { p.manos = [[198, 448], [314, 448]]; p.codos = [[168, 366], [344, 366]]; p.cabeza = 0; p.lado = 0; }
  if (nombre === "habla") { const k = s(t * 7); p.manos[1] = [356 + k * 16, 344 - Math.abs(k) * 22]; p.codos[1] = [372, 372]; p.cabeza = k * 0.035; }
  if (nombre === "risa") { p.manos[0] = [236, 218]; p.codos[0] = [160, 320]; p.cabeza = 0.09 + s(t * 16) * 0.03; p.dy += -abs(s(t * 16)) * 7; p.ojos = true; }
  if (nombre === "pena") { p.manos = [[206, 196], [306, 196]]; p.codos = [[168, 320], [344, 320]]; p.cabeza = -0.12; p.dy = 7; p.sonrojo = true; }
  if (nombre === "piensa") { p.manos[1] = [276, 232]; p.codos[1] = [350, 344]; p.cabeza = 0.1; p.mira = 1; }
  if (nombre === "giro") { p.gira = t * 5; p.manos = [[128, 340], [384, 340]]; p.codos = [[150, 320], [362, 320]]; }
  return p;
}

/* ---------- el dibujo ---------- */
export function dibujarElla(c, cfg, pose = posar("quieta"), { espalda = false, cerrados = false, cuadro = 0, soloRopa = false } = {}) {
  const o = de(CONJUNTOS, cfg.conjunto), pelo = de(PEINADOS, cfg.peinado), zapato = cfg.zapato ?? o.zapato;
  const L = lapiz(c, cuadro + 3);
  const { forma, linea, ovalo, punto, miembro, costura, relleno, borde, azar } = L;
  const no = choques(cfg).cabeza, enCabeza = no[cfg.cabeza] ? "nada" : cfg.cabeza;
  const tela = o.tela, sentada = !!pose.sentada;
  c.lineJoin = c.lineCap = "round";
  const bajaCuerpo = sentada ? 118 : 0;
  const mover = (f) => { c.save(); c.translate(pose.lado, pose.dy + bajaCuerpo); f(); c.restore(); };

  /* una extremidad es una sola tela: pasa suave por sus tres puntos y cambia de grosor sin cortes */
  const extremidad = (p0, p1, p2, [w0, w1, w2], color, pliegue = true, suaviza = 0.72, unida = false) => {
    const ctrl = [p1[0] * 2 - (p0[0] + p2[0]) / 2, p1[1] * 2 - (p0[1] + p2[1]) / 2]; // no llega al pico: el codo queda redondo
    const q = [p1[0] + (ctrl[0] - p1[0]) * suaviza, p1[1] + (ctrl[1] - p1[1]) * suaviza];
    const en = (t, i) => (1 - t) * (1 - t) * p0[i] + 2 * (1 - t) * t * q[i] + t * t * p2[i];
    const izq = [], der = [];
    for (let j = 0; j <= 22; j++) {
      const t = j / 22, x = en(t, 0), y = en(t, 1), dx = en(Math.min(1, t + 0.02), 0) - en(Math.max(0, t - 0.02), 0), dy = en(Math.min(1, t + 0.02), 1) - en(Math.max(0, t - 0.02), 1), d = Math.hypot(dx, dy) || 1;
      const w = (t < 0.5 ? w0 + (w1 - w0) * t * 2 : w1 + (w2 - w1) * (t - 0.5) * 2) / 2;
      izq.push([x - (dy / d) * w, y + (dx / d) * w]); der.push([x + (dy / d) * w, y - (dx / d) * w]);
    }
    const camino = new Path2D();
    [...izq, ...der.reverse()].forEach(([x, y], j) => (j ? camino.lineTo(x, y) : camino.moveTo(x, y))); camino.closePath();
    c.save();
    c.strokeStyle = TINTA; c.lineWidth = 7;
    if (unida) { // el hombro se funde con el torso: la tinta solo recorre los costados
      for (const lado of [izq, der.slice().reverse()]) { c.beginPath(); lado.slice(3).forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    } else c.stroke(camino);
    c.fillStyle = color; c.fill(camino); c.clip(camino);
    const g = c.createLinearGradient(p0[0] - w0, p0[1], p0[0] + w0, p0[1] + 40); g.addColorStop(0, "#ffffff2e"); g.addColorStop(0.55, "#0000"); g.addColorStop(1, "#08020c66");
    c.fillStyle = g; c.fillRect(-200, -200, 900, 1200);
    if (pliegue) { c.strokeStyle = "#0a041055"; c.lineWidth = 3; for (const d of [-16, -7, 3, 13]) { c.beginPath(); c.moveTo(p1[0] - w1 * 0.4, p1[1] + d - 3); c.quadraticCurveTo(p1[0], p1[1] + d + 6, p1[0] + w1 * 0.35, p1[1] + d); c.stroke(); } }
    c.restore();
  };

  const mechones = (polis, detras) => {
    for (const p of polis) {
      forma(p, PELO, { sombra: 0.35, grosor: 3.5 });
      const ys = p.map((v) => v[1]), alto = Math.max(...ys) - Math.min(...ys);
      if (alto > 70) {
        const mx = p.reduce((a, v) => a + v[0], 0) / p.length, y0 = Math.min(...ys);
        c.save(); c.beginPath(); p.forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))); c.clip();
        for (let i = -1; i <= 1; i++) linea([[mx + i * 12, y0 + alto * 0.18], [mx + i * 17 + azar() * 5, y0 + alto * 0.48], [mx + i * 15 + azar() * 8, y0 + alto * 0.74]], detras ? 2 : 3, BRILLO, 2, 0.7);
        c.restore();
      }
    }
  };

  /* cabello de atrás */
  if (!soloRopa && !espalda) mover(() => { c.translate(X, 200); c.rotate(pose.cabeza); c.translate(-X, -200); mechones(pelo.atras, true); });

  /* piernas y zapatos */
  const [corte, colorP] = o.pierna;
  const cadera = (k) => [X + k * 27 + pose.lado, 436 + pose.dy + bajaCuerpo];
  const pie = (i) => pose.pies[i];
  const conPiernas = !soloRopa || !o.falda;
  const calzado = (x, y, k) => {
    const suela = (ancho, col, alto = 9, dy = 20) => forma([[x - ancho, y + dy - alto], [x + ancho, y + dy - alto], [x + ancho + 2, y + dy], [x - ancho - 2, y + dy]], col, { sombra: 0, grosor: 2.5 });
    if (zapato === "botin" || zapato === "bota") {
      const alto = zapato === "bota" ? 92 : 38, col = zapato === "bota" ? "#1e1a26" : "#2a2028";
      forma([[x - 19, y - alto], [x + 19, y - alto], [x + 18, y - 4], [x + 24 + k * 6, y + 10], [x + 20 + k * 6, y + 22], [x - 20 + k * 6, y + 22], [x - 24 + k * 6, y + 10], [x - 18, y - 4]], col, { sombra: 0.8, grosor: 3.5 });
      linea([[x - 18, y - alto + 8], [x + 18, y - alto + 8]], 3, "#8a6a52", 1);
      linea([[x - 20 + k * 6, y + 17], [x + 20 + k * 6, y + 17]], 3, "#6a5a66", 1);
    } else if (zapato === "tenis" || zapato === "rojos") {
      const col = zapato === "tenis" ? "#e8e4da" : "#b4243a";
      forma([[x - 17, y - 10], [x + 17, y - 10], [x + 25 + k * 7, y + 10], [x + 18 + k * 7, y + 18], [x - 18 + k * 7, y + 18], [x - 25 + k * 7, y + 10]], col, { sombra: 0.4, grosor: 3.5 });
      suela(24, "#cfc8d2", 7, 24);
      for (let i = 0; i < 3; i++) linea([[x - 8, y - 4 + i * 6], [x + 8, y - 2 + i * 6]], 2.2, zapato === "tenis" ? "#4a4452" : "#f4ece0", 1);
    } else if (zapato === "plataforma") {
      forma([[x - 18, y - 24], [x + 18, y - 24], [x + 26, y + 2], [x - 26, y + 2]], "#1c1624", { sombra: 0.6, grosor: 3.5 });
      suela(27, "#0e0b14", 22, 24); linea([[x - 27, y + 13], [x + 27, y + 13]], 2.5, "#9a94a8", 1);
    } else if (zapato === "tacon") {
      forma([[x - 12, y - 2], [x + 12, y - 2], [x + 18 + k * 12, y + 14], [x + 4 + k * 14, y + 22], [x - 14 + k * 4, y + 12]], "#9a1e40", { sombra: 0.4, grosor: 3 });
      linea([[x - k * 9, y + 8], [x - k * 10, y + 22]], 5, "#7a1834", 0.5);
      linea([[x - 14, y - 16], [x + 14, y - 16]], 4, ORO, 0.8);
    } else if (zapato === "charol") {
      forma([[x - 13, y - 26], [x + 13, y - 26], [x + 13, y - 4], [x - 13, y - 4]], "#efe8dc", { sombra: 0.3, grosor: 2.5 });
      forma(ovalo(x + k * 4, y + 10, 24, 14), "#241a2a", { sombra: 0.5, grosor: 3.5 });
      linea([[x - 16, y - 2], [x + 16, y - 2]], 5, "#120c16", 0.5); punto(x + k * 12, y - 2, 4, ORO);
      linea([[x - 12 + k * 4, y + 5], [x - 2 + k * 4, y + 3]], 3, "#ffffff", 1, 0.5);
    } else {
      forma(ovalo(x + k * 5, y + 8, 31, 18), "#d67c9e", { sombra: 0.5, grosor: 3.5 });
      for (const s2 of [-1, 1]) { forma([[x + s2 * 22, y - 2], [x + s2 * 18, y - 20], [x + s2 * 6, y - 7]], "#d67c9e", { sombra: 0, grosor: 2.5 }); punto(x + k * 5 + s2 * 9, y + 5, 3.5, TINTA); }
      linea([[x + k * 5 - 4, y + 13], [x + k * 5, y + 16], [x + k * 5 + 4, y + 13]], 2, TINTA, 0.5);
    }
  };
  const piernas = () => conPiernas && [-1, 1].forEach((k, i) => {
    const a = cadera(k), f = [...pie(i)];
    // de pie: cadera, rodilla y tobillo
    const rod = [(a[0] + f[0]) / 2 + k * 2, (a[1] + f[1]) / 2 + (722 - f[1]) * 0.16];
    const dos = (w0, w1, w2, col) => extremidad([a[0], a[1] - 4], rod, [f[0], f[1] - 2], [w0 * 2, w1 * 2, w2 * 2], col);
    const largoExtra = zapato === "bota" || zapato === "tacon" ? -14 : 0;
    if (corte === "ancho") { f[1] += largoExtra; dos(26, 31, 40, colorP); f[1] -= largoExtra; }
    else if (corte === "recto") dos(25, 19, 15, colorP);
    else if (corte === "suelto") dos(26, 24, 21, colorP);
    else dos(23, 16, 11, colorP);
    if (corte === "recto") costura([[a[0] + k * 14, a[1] + 10], [rod[0] + k * 11, rod[1]], [f[0] + k * 7, f[1] - 30]], "#8aa6d0", 16, 2);
    if (corte !== "ancho") calzado(f[0], f[1], k);
    else if (zapato !== "bota" && zapato !== "botin") calzado(f[0], f[1] + 1, k);
    else calzado(f[0], f[1] + 3, k);
  });

  /* sentada: cada pierna es una sola silueta (primero toda la tinta, luego toda la tela), así no hay cortes */
  const hueso = (a, b, ra, rb) => { // un tramo redondeado, de radio ra a rb
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d))), p = new Path2D();
    p.arc(a[0], a[1], ra, ang + q, ang - q + Math.PI * 2); p.arc(b[0], b[1], rb, ang - q, ang + q); p.closePath(); return p;
  };
  const silueta = (tramos) => {
    c.save(); c.strokeStyle = TINTA; c.lineWidth = 9; c.lineJoin = "round";
    for (const [p] of tramos) c.stroke(p);
    for (const [p, col, x] of tramos) {
      c.fillStyle = col; c.fill(p);
      c.save(); c.clip(p); const g = c.createLinearGradient(x - 34, 0, x + 34, 0); g.addColorStop(0, "#ffffff30"); g.addColorStop(0.5, "#0000"); g.addColorStop(1, "#08020c70"); c.fillStyle = g; c.fillRect(0, 300, 512, 468); c.restore();
    }
    c.restore();
  };
  const regazo = () => {
    if (!conPiernas) return;
    const telaMuslo = colorP;
    const telaPierna = colorP;
    const perfil = pose.perfil || 0, post = pose.postura, v = pose.vaiven || 0, x = X + pose.lado;
    const cruza = post === "cruzada" || post === "barbilla";
    const lados = perfil ? [-perfil, perfil] : [-1, 1];
    const patas = lados.map((k, i) => {
      let cad = [x + k * 27, 560], rod = [x + k * 46, 600], tob = [X + k * 50, 704], giro = k;
      if (perfil) { const fondo = i ? 8 : -12; cad = [x - perfil * 8, 556 + fondo * 0.4]; rod = [x + perfil * 88 + fondo, 572 + fondo * 0.6]; tob = [x + perfil * 92 + fondo * 1.4, 704 + fondo * 0.4]; giro = perfil; }
      if (post === "columpia") { tob = [tob[0] + v * 9, tob[1] - Math.max(0, v * k) * 12]; }
      const encima = cruza && i === 1;
      if (encima) {
        if (perfil) { rod = [x + perfil * 84, 546]; tob = [x + perfil * 138 + v * 6, 636 + v * 8]; }
        else { rod = [x - k * 30, 592]; tob = [x - k * 78 - v * 7, 672 + v * 7]; giro = -k; }
      }
      return { cad, rod, tob, giro, encima };
    });
    const dibuja = (grupo) => {
      c.save(); c.beginPath(); c.rect(0, 546, 512, 222); c.clip(); // nada sube por encima del borde del abrigo
      const tramos = [];
      for (const p of grupo) tramos.push([hueso(p.rod, p.tob, 25, 15), telaPierna, (p.rod[0] + p.tob[0]) / 2]);
      for (const p of grupo) tramos.push([hueso(p.cad, p.rod, 33, 29), telaMuslo, (p.cad[0] + p.rod[0]) / 2]);
      silueta(tramos);
      for (const p of grupo) { // la rodilla se dibuja con un par de pliegues, no con un corte
        linea([[p.rod[0] - 17, p.rod[1] + 6], [p.rod[0], p.rod[1] + 16], [p.rod[0] + 16, p.rod[1] + 7]], 3, TINTA, 0.6, 0.55);
        linea([[p.rod[0] - 11, p.rod[1] - 14], [p.rod[0] + 4, p.rod[1] - 19]], 4, "#c4d4f0", 0.6, 0.45);
        linea([[p.rod[0] - 17, p.rod[1] + 22], [p.tob[0] - 12, p.tob[1] - 26]], 2.5, "#b8aecf", 0.6, 0.5);
      }
      c.restore();
      for (const p of grupo) calzado(p.tob[0], p.tob[1] + 2, p.giro);
    };
    // con falda o vestido, la tela cae de una pieza sobre las piernas: sentada no parece pantalón
    const faldon = () => {
      const larga = o.falda === "larga", puntos = [[x - 58, 538], [x + 58, 538]];
      for (const p of patas) {
        const fin = larga ? p.rod : [p.cad[0] + (p.rod[0] - p.cad[0]) * 0.9, p.cad[1] + (p.rod[1] - p.cad[1]) * 0.9];
        for (const k of [-1, 1]) {
          puntos.push([p.cad[0] + k * 38, p.cad[1] - 6], [fin[0] + k * 36, fin[1]], [fin[0] + k * 30, fin[1] + 24]);
          if (larga) puntos.push([p.tob[0] + k * 50, p.tob[1] - 12], [p.tob[0] + k * 44, p.tob[1] - 2]);
        }
      }
      // el contorno que envuelve todos esos puntos
      puntos.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const giro = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
      const media = (lista) => { const h = []; for (const q of lista) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
      const borde_ = [...media(puntos), ...media([...puntos].reverse())];
      const color = larga ? tela : o.falda === "cuadros" ? "#8c2234" : o.olanes?.[0] ?? "#37323f";
      forma(borde_, color, { sombra: 0.5, grosor: 4 });
      c.save(); c.beginPath(); borde_.forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))); c.closePath(); c.clip();
      if (o.falda === "cuadros") {
        for (let i = -6; i <= 6; i++) linea([[x + i * 26, 530], [x + i * 30, 730]], 9, TINTA, 1, 0.4);
        for (let y = 560; y < 730; y += 36) { linea([[x - 170, y], [x + 170, y]], 9, TINTA, 1, 0.4); linea([[x - 170, y + 9], [x + 170, y + 9]], 2.5, "#e8d098", 1, 0.8); }
      } else if (o.falda === "olanes") {
        const abajo = Math.max(...borde_.map((v) => v[1]));
        [1, 2].forEach((n) => { const y = 540 + ((abajo - 540) * n) / 3; c.fillStyle = o.olanes?.[n] ?? (n === 1 ? "#534c64" : "#37323f"); c.fillRect(0, y, 512, abajo - y + 8); linea([[x - 170, y], [x - 60, y + 7], [x, y], [x + 60, y + 7], [x + 170, y]], 3.5, TINTA, 1, 0.8); });
      } else for (const k of [-1, 0, 1]) linea([[x + k * 22, 546], [x + k * 44, 620], [x + k * 58, 712]], 3.5, o.pliegue ?? "#c04868", 2, 0.7);
      c.restore();
    };
    if (o.falda === "larga") { faldon(); for (const p of patas) calzado(p.tob[0], p.tob[1] + 2, p.giro); }
    else {
      if (cruza) { dibuja([patas[0]]); dibuja([patas[1]]); }
      else { dibuja(patas); if (!perfil) linea([[x, 556], [x + 1, 582], [x, 600]], 3.5, TINTA, 0.5, 0.8); }
      if (o.falda) faldon();
    }
  };
  // la capa cae por detrás de todo el cuerpo
  if (o.capa) mover(() => {
    const y = sentada ? 500 : 640;
    forma([[214, 240], [298, 240], [352, 300], [378, y - 30], [330, y - 2], [296, y - 26], [256, y], [216, y - 26], [182, y - 2], [134, y - 30], [160, 300]], o.capa, { sombra: 0.7, grosor: 4 });
    for (const k of [-1, 1]) linea([[X + k * 44, 262], [X + k * 74, y - 90], [X + k * 96, y - 34]], 4, TINTA, 2, 0.6);
  });
  if (!sentada) piernas();

  /* torso */
  mover(() => {
    const cuerpo = [[222, 246], [184, 264], [196, 318], [210, 380], [196, 442], [256, 450], [316, 442], [302, 380], [316, 318], [328, 264], [290, 246]];
    const solapas = (col) => { for (const k of [-1, 1]) forma([[X + k * 24, 248], [X + k * 44, 260], [X + k * 30, 288], [X + k * 40, 298], [X + k * 5, 362]], col, { sombra: 0.4, grosor: 3 }); };
    const botones = (col, xs, ys) => ys.forEach((y) => xs.forEach((dx) => { punto(X + dx, y, 6.5, TINTA); punto(X + dx, y, 4.5, col); }));
    // cadera
    forma([[200, 416], [312, 416], [318, 456], [256, 474], [194, 456]], o.falda === "larga" ? tela : colorP, { sombra: 0.6, grosor: 3 });
    if (o.torso === "abrigo") {
      forma([[222, 246], [182, 266], [196, 320], [206, 384], [188, sentada ? 440 : 482], [256, sentada ? 450 : 492], [324, sentada ? 440 : 482], [306, 384], [316, 320], [330, 266], [290, 246]], tela);
      forma([[234, 248], [278, 248], [262, 352], [250, 352]], "#8a8494", { sombra: 0.4, grosor: 2.5 });
      solapas("#433e50"); botones("#a8a2b4", [10], [390, 424]);
      for (const k of [-1, 1]) linea([[X + k * 30, 420], [X + k * 56, 412]], 4, TINTA, 1);
    } else if (o.torso === "cuello") {
      forma([[222, 244], [184, 264], [198, 320], [212, 378], [180, 462], [256, 474], [332, 462], [300, 378], [314, 320], [328, 264], [290, 244]], tela);
      forma([[226, 222], [286, 222], [292, 256], [256, 266], [220, 256]], tela, { sombra: 0.5, grosor: 3 });
      linea([[256, 262], [252, 466]], 3, TINTA, 1.5);
      botones("#c0bacc", [-24, 24], [292, 334, 376]);
      forma([[210, 370], [302, 370], [304, 388], [208, 388]], "#17131e", { sombra: 0, grosor: 3 }); forma([[244, 368], [270, 368], [270, 390], [244, 390]], ORO, { sombra: 0, grosor: 3 });
    } else if (o.torso === "playera") {
      forma(cuerpo, tela);
      linea([[228, 248], [256, 262], [284, 248]], 6, TINTA, 1);
      forma([[204, 414], [308, 414], [310, 434], [202, 434]], "#45404f", { sombra: 0.3, grosor: 2.5 });
      for (const k of [-1, 1]) { linea([[X + k * 10, 428], [X + k * 16 + azar() * 4, 492]], 3.5, "#e8e4da", 1.5); punto(X + k * 16, 494, 4, "#e8e4da"); }
    } else if (o.torso === "blusa") {
      forma([[226, 252], [186, 270], [200, 318], [214, 372], [190, 456], [256, 466], [322, 456], [298, 372], [312, 318], [326, 270], [286, 252]], tela, { sombra: 0.4 });
      forma([[228, 250], [284, 250], [276, 274], [256, 282], [236, 274]], PIEL, { sombra: 0.2, grosor: 2.5 });
      linea([[222, 254], [238, 282], [256, 290], [274, 282], [290, 254]], 6, "#17131e", 0.8);
      for (const k of [-1, 1]) { forma([[256, 292], [X + k * 22, 282], [X + k * 22, 304]], "#17131e", { sombra: 0, grosor: 2 }); linea([[256, 294], [X + k * 10, 376]], 3, "#8a8490", 1.5); }
      costura([[212, 352], [256, 358], [300, 352]], "#a8a098", 12, 4);
    } else if (o.torso === "gala") {
      forma([[222, 244], [186, 266], [200, 296], [256, 290], [312, 296], [326, 266], [290, 244]], PIEL, { sombra: 0.3, grosor: 3 });
      forma([[198, 296], [228, 286], [256, 304], [284, 286], [314, 296], [302, 382], [316, 444], [196, 444], [210, 382]], tela);
      forma([[208, 368], [304, 368], [305, 386], [207, 386]], ORO, { sombra: 0.5, grosor: 3 });
      for (let i = 0; i < 16; i++) punto(206 + ((i * 37) % 100), 304 + ((i * 53) % 60), 2.2, "#ffd0dc", 0.8);
    } else if (o.torso === "chaqueta") {
      forma(cuerpo, "#d8d2dc", { sombra: 0.4 });
      // cara de gato estampada en la playera
      forma([[236, 318], [238, 292], [250, 306], [262, 306], [274, 292], [276, 318], [272, 340], [256, 348], [240, 340]], "#17131e", { sombra: 0, grosor: 2 });
      for (const k of [-1, 1]) punto(X + k * 10, 322, 5, "#e8c050");
      c.fillStyle = "#17131e"; c.font = "bold 19px monospace"; c.textAlign = "center"; c.fillText("MIAU", 256, 372);
      for (const k of [-1, 1]) forma([[X + k * 34, 246], [X + k * 72, 264], [X + k * 60, 318], [X + k * 46, 380], [X + k * 58, 418], [X + k * 20, 420], [X + k * 24, 330], [X + k * 20, 270]], tela);
      solapas("#4a4054");
      for (const k of [-1, 1]) linea([[X + k * 30, 344], [X + k * 44, 400]], 3, "#c8c4d4", 0.5);
      forma([[198, 416], [314, 416], [316, 436], [196, 436]], "#17131e", { sombra: 0, grosor: 3 });
    } else {
      forma([[220, 248], [172, 270], [170, 360], [178, 456], [256, 468], [334, 456], [342, 360], [340, 270], [292, 248]], tela);
      forma([[212, 246], [256, 286], [300, 246], [316, 272], [256, 304], [196, 272]], "#665290", { sombra: 0.5, grosor: 3.5 });
      forma([[208, 386], [304, 386], [322, 434], [190, 434]], "#6c5898", { sombra: 0.4, grosor: 3 });
      for (const k of [-1, 1]) { linea([[X + k * 16, 298], [X + k * 20 + azar() * 4, 356]], 3.5, "#ece4f8", 1.5); punto(X + k * 20, 358, 5, "#ece4f8"); }
      costura([[182, 446], [256, 458], [330, 446]], "#c8b8f0", 13, 4);
    }
    // cuello
    if (o.torso !== "cuello" && !soloRopa) forma([[240, 206], [272, 206], [273, 250], [256, 258], [239, 250]], PIEL, { sombra: 0.5, grosor: 2.5 });
    const cy = o.torso === "cuello" ? 252 : 244;
    if (cfg.cuello === "gargantilla" && !soloRopa) { linea([[238, cy - 12], [256, cy - 6], [274, cy - 12]], 8, TINTA, 0.5); punto(256, cy - 2, 4.5, ORO); }
    if (cfg.cuello === "collar" && !soloRopa) { linea([[230, cy + 8], [242, cy + 34], [256, cy + 46], [270, cy + 34], [282, cy + 8]], 3.5, ORO, 0.8); forma(ovalo(256, cy + 54, 9, 12), "#68b8d0", { sombra: 0.3, grosor: 2.5 }); }
    if (cfg.cuello === "bufanda" && !soloRopa) {
      forma([[222, 228], [290, 228], [306, 256], [256, 274], [206, 256]], "#b0303e", { sombra: 0.6, grosor: 3.5 });
      forma([[268, 258], [300, 252], [312, 372], [282, 378]], "#b0303e", { sombra: 0.6, grosor: 3.5 });
      for (const y of [322, 340, 358]) linea([[277 + (y - 322) * 0.1, y], [307, y - 5]], 6, "#e8c888", 0.8);
      for (let i = 0; i < 5; i++) linea([[284 + i * 6, 377], [285 + i * 6, 394]], 3, "#b0303e", 1);
    }

    /* falda */
    if (o.falda === "olanes") [[410, 456, 52, 72, "#37323f"], [448, 496, 62, 84, "#534c64"], [488, 534, 74, 96, "#37323f"]].forEach(([y0, y1, a, b, base], i) => {
      const col = o.olanes?.[i] ?? base;
      if (sentada && y0 > 470) return;
      forma([[X - a, y0], [X + a, y0], [X + b, y1 - 6], [X + b * 0.6, y1 + 5], [X + b * 0.2, y1 - 4], [X - b * 0.2, y1 + 5], [X - b * 0.6, y1 - 4], [X - b, y1 + 3]], col, { sombra: 0.6, grosor: 3 });
    });
    if (o.falda === "cuadros") {
      const p = sentada ? [[200, 412], [312, 412], [350, 478], [256, 490], [162, 478]] : [[204, 412], [308, 412], [348, 528], [256, 540], [164, 528]];
      forma(p, "#8c2234", { sombra: 0.4 });
      c.save(); c.beginPath(); p.forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))); c.clip();
      for (let i = -3; i <= 3; i++) { linea([[256 + i * 18, 412], [256 + i * 31, 545]], 11, TINTA, 1, 0.45); linea([[256 + i * 18 + 10, 412], [256 + i * 31 + 16, 545]], 2.5, "#e8d098", 1, 0.8); }
      for (const y of [442, 484, 520]) { linea([[150, y], [362, y]], 11, TINTA, 1, 0.4); linea([[150, y + 10], [362, y + 10]], 2.5, "#e8d098", 1, 0.8); }
      c.restore(); borde(p, 4, 1.5);
    }
    if (o.falda === "larga" && !sentada) { // sentada, el vestido se dibuja sobre el regazo
      const p = sentada ? [[198, 408], [314, 408], [352, 462], [348, 560], [356, 622], [256, 634], [156, 622], [164, 560], [160, 462]] : [[200, 408], [312, 408], [326, 500], [340, 620], [372, 722], [300, 712], [256, 728], [212, 712], [140, 722], [172, 620], [186, 500]];
      forma(p, tela);
      for (const dx of [-34, 4, 40]) linea([[X + dx * 0.5, 440], [X + dx, 560], [X + dx * 1.5, sentada ? 616 : 704]], 3.5, o.pliegue ?? "#c04868", 2, 0.7);
    }
    if (o.estampa === "estrellas") for (let i = 0; i < 14; i++) { const x = 212 + ((i * 47) % 90), y = 300 + ((i * 83) % (o.falda === "larga" && !sentada ? 370 : 200)), r = 4 + (i % 3) * 2; forma([[x, y - r * 1.6], [x + r * 0.4, y - r * 0.4], [x + r * 1.6, y], [x + r * 0.4, y + r * 0.4], [x, y + r * 1.6], [x - r * 0.4, y + r * 0.4], [x - r * 1.6, y], [x - r * 0.4, y - r * 0.4]], "#fff0b0", { sombra: 0, grosor: 1.5 }); }
    if (o.estampa === "camaron") camaron(c, 256, 340, 30);
    if (cfg.mano === "bolso" && !soloRopa) {
      linea([[196, 268], [172, 340], [158, 420]], 7, "#5a3624", 1);
      forma([[128, 412], [188, 412], [196, 470], [120, 470]], "#7a4630"); forma([[128, 412], [188, 412], [184, 434], [132, 434]], "#5a3624", { sombra: 0.3, grosor: 3 }); punto(158, 434, 5, ORO);
    }
  });

  if (sentada) regazo();

  /* brazos: nacen dentro del hombro, doblan en una sola tela y terminan en una mano con dedos */
  const mano = (m, e, k, col = PIEL) => {
    const ang = Math.atan2(m[1] - e[1], m[0] - e[0]) - Math.PI / 2;
    c.save(); c.translate(m[0], m[1]); c.rotate(ang);
    const dedo = (x0, y0, x1, y1, w) => { for (const [col2, ancho] of [[TINTA, w + 4], [col, w]]) { c.strokeStyle = col2; c.lineWidth = ancho; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + x0 * 0.12, (y0 + y1) / 2, x1, y1); c.stroke(); } };
    dedo(-k * 9, 2, -k * 19, 17, 7); // pulgar
    [[-7.5, 25], [-2.5, 30], [2.5, 29], [7.5, 23]].forEach(([x, largo]) => dedo(x, 10, x * 1.25, largo, 5));
    const palma = new Path2D("M-9 -6 Q-13 6 -10 15 Q0 21 10 15 Q13 5 9 -6 Z");
    c.fillStyle = col; c.strokeStyle = TINTA; c.lineWidth = 2.6; c.stroke(palma); c.fill(palma);
    c.restore();
  };
  if (!soloRopa || true) mover(() => {
    [-1, 1].forEach((k, i) => {
      const h = [X + k * (o.torso === "sudadera" ? 60 : 47), 274], e = pose.codos[i], m = pose.manos[i];
      if (soloRopa && o.manga === "sin") return;
      const grueso = o.torso === "sudadera" ? 40 : o.torso === "abrigo" || o.torso === "cuello" ? 32 : 27;
      const filo = () => linea([[h[0] + k * 16, h[1] + 8], [e[0] + k * 13, e[1] - 6], [m[0] + k * 9 + (e[0] - m[0]) * 0.2, m[1] - 5 + (e[1] - m[1]) * 0.2]], 3, "#a89cc4", 0.8, 0.6);
      if (o.manga === "larga") {
        extremidad(h, e, m, [grueso + 12, grueso + 3, grueso - 8], tela, true, 0.8, true);
        filo();
        const pu = [m[0] + (e[0] - m[0]) * 0.15, m[1] + (e[1] - m[1]) * 0.15];
        extremidad(pu, [(pu[0] + m[0]) / 2, (pu[1] + m[1]) / 2], m, [grueso - 5, grueso - 7, grueso - 10], o.torso === "sudadera" ? "#665290" : "#3a3446", false);
      } else {
        if (!soloRopa) extremidad(h, e, m, [25, 19, 13], PIEL, false, 0.8, true);
        if (o.manga === "corta") extremidad(h, [h[0] + (e[0] - h[0]) * 0.28, h[1] + (e[1] - h[1]) * 0.28], [h[0] + (e[0] - h[0]) * 0.55, h[1] + (e[1] - h[1]) * 0.55], [34, 30, 25], tela, false, 0.72, true);
        if (o.manga === "globo") { forma(ovalo(h[0] + k * 14, h[1] + 12, 26, 28), tela, { sombra: 0.4, grosor: 3.5 }); linea([[h[0] + k * 10, h[1] + 38], [h[0] + k * 26, h[1] + 34]], 5, "#17131e", 0.5); }
      }
      if (soloRopa) return;
      if (pose.v && k > 0) { for (const d of [-1, 1]) miembro([[m[0] + d * 4, m[1] - 2], [m[0] + d * 13, m[1] - 34]], 7, PIEL); forma(ovalo(m[0], m[1] + 4, 12, 13), PIEL, { sombra: 0.2, grosor: 3 }); }
      else mano(m, e, k);
      if (cfg.mano === "reloj") [ORO, "#b0303e", "#68b8d0"].forEach((col, j) => { const q = 0.18 + j * 0.07, x = m[0] + (e[0] - m[0]) * q, y = m[1] + (e[1] - m[1]) * q; linea([[x - 15, y - 3], [x + 15, y + 3]], 5, col, 0.8); });
      if (cfg.mano === "peluche" && k < 0) {
        const [gx, gy] = [m[0] - 6, m[1] + 38];
        forma(ovalo(gx, gy + 24, 23, 26), "#8e8a9e", { sombra: 0.6, grosor: 3 });
        for (const d of [-1, 1]) forma([[gx + d * 24, gy - 2], [gx + d * 22, gy - 32], [gx + d * 6, gy - 20]], "#8e8a9e", { sombra: 0, grosor: 3 });
        forma(ovalo(gx, gy - 4, 27, 23), "#8e8a9e", { sombra: 0.4, grosor: 3 });
        for (const d of [-1, 1]) { punto(gx + d * 10, gy - 6, 7, "#e8c050"); punto(gx + d * 10, gy - 6, 3, TINTA); }
        linea([[gx - 5, gy + 7], [gx, gy + 10], [gx + 5, gy + 7]], 2, TINTA, 0.5);
      }
    });
  });
  if (soloRopa) return;

  /* cabeza */
  mover(() => {
    c.translate(X, 200); c.rotate(pose.cabeza); c.translate(-X, -200);
    const mira = pose.mira ?? 0;
    c.translate(mira * 5, 0);
    if (espalda) {
      forma(ovalo(256, 142, 74, 84), PELO, { sombra: 0.2, grosor: 3.5 });
      mechones(pelo.atras, true);
      mechones(pelo.frente.filter((p) => Math.max(...p.map((v) => v[1])) > 300), true);
    } else {
      forma([[256, 80], [210, 90], [194, 130], [196, 170], [216, 204], [238, 222], [256, 226], [274, 222], [296, 204], [316, 170], [318, 130], [302, 90]], PIEL, { sombra: 0, grosor: 3.5 });
      relleno([[296, 104], [316, 140], [314, 172], [294, 206], [268, 220], [296, 180], [304, 140]], "#c98e92", 0.8, 0.55);
      c.save(); c.translate(mira * 11, 0);
      for (const k of [-1, 1]) {
        const x = X + k * 31;
        linea([[x - 20, 128], [x, 121], [x + 19, 127]], 4, "#1a1016", 1);
        if (cerrados || pose.ojos) linea([[x - 17, 150], [x, 158], [x + 17, 148]], 5, TINTA, 0.8);
        else {
          relleno([[x - 17, 151], [x - 6, 140], [x + 9, 140], [x + 18, 149], [x + 6, 159], [x - 9, 158]], "#f8f2ec", 0.5);
          punto(x, 149, 8.5, "#2a1810"); punto(x, 150, 4, TINTA); punto(x + 3, 146, 2.6, "#fff");
          linea([[x - 19, 149], [x - 6, 137], [x + 10, 137], [x + 19, 146]], 5, TINTA, 0.6);
          linea([[x + k * 18, 145], [x + k * 27, 138]], 3.5, TINTA, 0.5);
        }
        relleno(ovalo(X + k * 38, 184, pose.sonrojo ? 19 : 13, pose.sonrojo ? 11 : 7), "#e8707e", 1, pose.sonrojo ? 0.75 : 0.35);
      }
      linea([[258, 164], [263, 182], [254, 186]], 2.5, "#a4645e", 0.5);
      // lentes
      const marco = (p, col, ancho = 5) => linea([...p, p[0]], ancho, col, 0.6);
      if (cfg.lentes === "suyos") {
        const g = c.createLinearGradient(0, 152, 0, 188); g.addColorStop(0, "#22101a"); g.addColorStop(0.55, "#8a2c30"); g.addColorStop(1, "#eda048");
        for (const k of [-1, 1]) { const p = [[X + k * 8, 156], [X + k * 56, 155], [X + k * 54, 178], [X + k * 44, 188], [X + k * 18, 188], [X + k * 9, 176]]; relleno(p, "#cfe0ff", 0.3, 0.12); marco(p, g, 5.5); linea([[X + k * 7, 155], [X + k * 60, 152]], 7, "#1c0c12", 0.5); linea([[X + k * 22, 165], [X + k * 34, 161]], 2.5, "#fff", 0.5, 0.7); }
        linea([[248, 161], [256, 156], [264, 161]], 4, "#3a1418", 0.5);
      }
      if (cfg.lentes === "redondos") { for (const k of [-1, 1]) { const p = ovalo(X + k * 31, 154, 26, 26); relleno(p, "#cfe0ff", 0.3, 0.12); marco(p, ORO, 4); } linea([[250, 150], [256, 145], [262, 150]], 4, ORO, 0.4); }
      if (cfg.lentes === "sol") { for (const k of [-1, 1]) { forma([[X + k * 6, 138], [X + k * 60, 138], [X + k * 54, 168], [X + k * 30, 174], [X + k * 10, 162]], "#241a2c", { sombra: 0.3, grosor: 4 }); linea([[X + k * 20, 148], [X + k * 34, 145]], 3, "#fff", 0.5, 0.6); } linea([[248, 142], [264, 142]], 6, TINTA, 0.3); }
      if (cfg.lentes === "estrellas") { for (const k of [-1, 1]) { const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 15 : 33; return [X + k * 33 + Math.cos(a) * r, 152 + Math.sin(a) * r]; }); c.beginPath(); p.forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))); c.closePath(); c.fillStyle = "#ff7ab066"; c.fill(); c.strokeStyle = "#ff4a8e"; c.lineWidth = 5; c.stroke(); } linea([[248, 148], [264, 148]], 4, "#ff4a8e", 0.3); }
      c.restore();
      mechones(pelo.frente, false);
    }
    for (const [x, y] of pelo.liga ?? []) forma(ovalo(x, y, 13, 9), "#b82c44", { sombra: 0.3, grosor: 3 });

    /* en la cabeza */
    if (o.orejas) for (const k of [-1, 1]) { forma([[X + k * 78, 96], [X + k * 82, 24], [X + k * 24, 58]], tela, { sombra: 0.5, grosor: 4 }); forma([[X + k * 68, 82], [X + k * 72, 44], [X + k * 40, 62]], "#d67c9e", { sombra: 0.2, grosor: 2 }); }
    if (enCabeza === "boina") { forma([[186, 76], [210, 36], [272, 24], [334, 44], [348, 74], [318, 88], [256, 72], [198, 90]], "#ece6d8", { sombra: 0.5, grosor: 4 }); linea([[272, 24], [280, 8]], 6, "#ece6d8", 0.5); }
    if (enCabeza === "mono") { for (const d of [-1, 1]) forma([[300, 70], [300 + d * 42, 46], [300 + d * 46, 94]], "#c42844", { sombra: 0.4, grosor: 3.5 }); forma(ovalo(300, 70, 11, 13), "#e04460", { sombra: 0, grosor: 3 }); }
    if (enCabeza === "orejas") for (const k of [-1, 1]) { forma([[X + k * 72, 88], [X + k * 66, 28], [X + k * 26, 62]], "#221c28", { sombra: 0.4, grosor: 4 }); forma([[X + k * 62, 74], [X + k * 60, 46], [X + k * 40, 64]], "#da7092", { sombra: 0, grosor: 2 }); }
    if (enCabeza === "flor") { for (let i = 0; i < 6; i++) forma(ovalo(194 + Math.cos(i * 1.05) * 19, 96 + Math.sin(i * 1.05) * 19, 13, 13), "#efe8f0", { sombra: 0.2, grosor: 2.5 }); forma(ovalo(194, 96, 10, 10), "#e8b040", { sombra: 0, grosor: 2.5 }); }
    if (enCabeza === "audifonos") { linea([[178, 142], [180, 76], [214, 46], [256, 40], [298, 46], [332, 76], [334, 142]], 17, TINTA, 0.5); linea([[178, 142], [180, 76], [214, 46], [256, 40], [298, 46], [332, 76], [334, 142]], 10, "#9a94a8", 0.5); for (const x of [176, 336]) forma(ovalo(x, 152, 22, 32), "#cc4a70", { sombra: 0.5, grosor: 4 }); }
  });
}

/* ---------- la figura en la escena: un recorte que siempre mira a la cámara ---------- */
const PERIODO = { habla: 0.898, risa: 0.393, saludo: 0.571, saluda2: 0.698, aplauso: 0.571, baile: 0.898, seis: 0.698, salto: 0.628 };
export function crearElla(escena, cfg = INICIAL) {
  const cuadros = guardaCuadros(AN, AL, 0.75);
  const geo = new THREE.PlaneGeometry(1.3, 1.95);
  geo.translate(0, 0.975 - (23 / AL) * 1.95, 0); // los pies quedan en el suelo
  const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xf4ecf2 }));
  const raiz = new THREE.Group(); raiz.add(malla); escena.add(raiz);
  let t = 0, reloj = 1, parpadeo = 2, vez = 0, giroCara = 0, cambia = 1.5;
  const ella = {
    raiz, malla, cfg: { ...cfg }, postura: "quieta", quieta: 4, interes: null, rumbo: 0, gesto: null, tGesto: 0, sentada: false, camina: false, seria: false,
    vestir(cambio) { Object.assign(ella.cfg, cambio); reloj = 1; },
    hacer(gesto, dura = 2.2) { ella.gesto = gesto; ella.tGesto = 0; ella.dura = dura; reloj = 1; },
    animar(dt, camara) {
      t += dt; ella.tGesto += dt;
      if (ella.gesto && ella.tGesto > ella.dura) ella.gesto = null;
      if ((parpadeo -= dt) < 0) parpadeo = 2 + Math.random() * 3;
      const mira = Math.atan2(camara.position.x - raiz.position.x, camara.position.z - raiz.position.z);
      malla.rotation.y = mira;
      // Sentada, el recorte se acerca a la cámara sobre la misma línea de visión y se encoge en proporción:
      // se ve idéntico, pero ya no hay respaldo, brazo ni asiento que lo atraviese.
      const d = camara.position.distanceTo(raiz.position), k = ella.sentada ? Math.max(0.55, 1 - 0.55 / d) : 1;
      const respira = ella.gesto || ella.camina ? 0 : Math.sin(t * 2) * 0.004;
      malla.position.copy(camara.position).sub(raiz.position).multiplyScalar(1 - k); malla.position.y += respira;
      malla.scale.set((ella.gesto === "giro" ? Math.cos(ella.tGesto * 5) || 0.05 : 1) * k, k, k);
      if ((cambia -= dt) < 0) { // mira a Don Bigotes, a la cámara o a las gradas
        cambia = 1.8 + Math.random() * 2.4;
        const r = Math.random();
        ella.interes = !ella.sentada ? null : r < 0.5 ? 1 : r < 0.75 ? 0 : -1;
      }
      giroCara = ella.interes ?? 0;
      if (!ella.sentada) { ella.postura = "quieta"; ella.quieta = 3; }
      else if ((ella.quieta -= dt) < 0) { // cambia de postura: nunca repite la que trae
        const otras = ["quieta", "cruzada", "columpia", "barbilla", "cabello"].filter((p) => p !== ella.postura);
        ella.postura = otras[Math.floor(Math.random() * otras.length)];
        ella.quieta = ella.postura === "cabello" ? 2.4 : 4 + Math.random() * 3;
      }
      const mueve = ella.sentada && ella.postura !== "quieta";
      if ((reloj += dt) < 1 / (ella.camina || ella.gesto ? 16 : 10)) return;
      reloj = 0; vez++;
      const nombre = ella.gesto ?? (ella.seria ? "seria" : "quieta");
      const periodo = PERIODO[nombre] ?? (ella.camina ? (ella.seria ? 1.257 : 0.785) : mueve ? 1.396 : 0);
      const paso = periodo ? Math.round(((ella.gesto ? ella.tGesto : t) / periodo) * 8) % 8 : 0;
      const dibujo = periodo ? paso % 3 : vez % 3;
      const angulo = Math.atan2(Math.sin(mira - ella.rumbo), Math.cos(mira - ella.rumbo));
      const espalda = !ella.sentada && Math.abs(angulo) > 2, cerrados = !periodo && parpadeo < 0.14;
      const lateral = ella.camina && Math.abs(Math.sin(angulo)) > 0.55 ? -Math.sign(Math.sin(angulo)) : 0;
      const perfil = ella.sentada && Math.abs(Math.sin(angulo)) > 0.6 ? -Math.sign(Math.sin(angulo)) : 0;
      const clave = [...Object.values(ella.cfg), nombre, paso, dibujo, ella.sentada, ella.camina, ella.seria, espalda, cerrados, lateral, giroCara, perfil, ella.postura].join("|");
      const mapa = cuadros(clave, (c) => {
        const pose = posar(nombre, (paso * periodo) / 8, { sentada: ella.sentada, camina: ella.camina, seria: ella.seria, lateral, postura: ella.postura });
        pose.perfil = perfil;
        pose.sentada = ella.sentada; pose.mira ??= giroCara;
        if (!periodo) { pose.dy += (dibujo - 1) * 1.6; pose.cabeza += (dibujo - 1) * 0.008; } // respira
        dibujarElla(c, ella.cfg, pose, { espalda, cerrados, cuadro: dibujo });
      });
      if (malla.material.map !== mapa) { const antes = malla.material.map; malla.material.map = mapa; if (!antes) malla.material.needsUpdate = true; }
    },
  };
  return ella;
}

// recorte de un dibujo para las fotos del vestidor
export function foto(cfg, plano = "cuerpo") {
  const todo = document.createElement("canvas"); todo.width = AN; todo.height = AL;
  dibujarElla(todo.getContext("2d"), { ...INICIAL, ...cfg });
  const [x, y, w, h, fw, fh] = { cuerpo: [96, 20, 320, 748, 128, 300], cabeza: [136, 10, 240, 280, 168, 196], pies: [136, 590, 240, 170, 180, 128], manos: [116, 236, 280, 300, 168, 180] }[plano];
  const l = document.createElement("canvas"); l.width = fw; l.height = fh;
  l.getContext("2d").drawImage(todo, x, y, w, h, 0, 0, fw, fh);
  return l;
}
