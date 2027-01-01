// Los veinte gatos del 22.10, cada uno con su ropa. Se usan de público, banda y equipo.
import * as THREE from "three";
import { deFrente } from "./frente.js";
import { dibujarGato } from "./gatos.js";

const T = "#120c16";
const f = (c, d, relleno, grosor = 5, borde = T) => {
  const p = new Path2D(d);
  if (relleno) {
    c.fillStyle = relleno; c.fill(p);
    c.save(); c.clip(p);
    const g = c.createLinearGradient(90, 40, 300, 460); g.addColorStop(0, "#fff6e028"); g.addColorStop(0.5, "#0000"); g.addColorStop(1, "#0a041470");
    c.fillStyle = g; c.fillRect(0, 0, 384, 512);
    c.strokeStyle = T; c.globalAlpha = 0.3; c.lineWidth = 1.3; c.beginPath();
    for (let x = -500; x < 400; x += 9) { c.moveTo(x, 0); c.lineTo(x + 230, 512); }
    c.stroke(); c.restore();
  }
  if (grosor) { c.strokeStyle = borde; c.lineWidth = grosor; c.stroke(p); }
};
const o = (c, x, y, r, relleno, grosor = 4, borde = T) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (relleno) { c.fillStyle = relleno; c.fill(); } if (grosor) { c.strokeStyle = borde; c.lineWidth = grosor; c.stroke(); } };
const texto = (c, t, x, y, tam, color) => { c.fillStyle = color; c.font = `bold ${tam}px monospace`; c.textAlign = "center"; c.fillText(t, x, y); };
const TORSO = "M164 262L220 262L248 360L256 426L192 444L128 426L136 360Z";

// medidas del gato: cabeza 98–260, ojos en (143,178) y (241,178), tronco 244–446
export const ELENCO = [
  { nombre: "Tuno", oficio: "el rockero", gato: ["#3a3642", "#c8a83c"], ropa: (c) => { f(c, TORSO, "#221c26"); f(c, "M192 268V440", null, 4, "#b8b4c4"); f(c, "M150 262L192 292L176 320ZM234 262L192 292L208 320Z", "#3a3242"); f(c, "M160 108L150 40L180 92L188 22L206 90L232 34L224 106Z", "#c8243c"); for (const x of [150, 170, 214, 234]) o(c, x, 396, 5, "#c8c4d4", 2); } },
  { nombre: "Miga", oficio: "la chef", gato: ["#c8a078", "#6a9a70"], ropa: (c) => { f(c, TORSO, "#ece8e0"); for (const y of [300, 334, 368]) for (const x of [174, 210]) o(c, x, y, 6, "#3a3640", 2); f(c, "M128 108Q92 86 124 56Q126 18 176 34Q204 6 240 34Q296 22 282 68Q306 98 254 112Z", "#f4f0e8"); f(c, "M128 106H254V128H128Z", "#e4e0d8"); f(c, "M158 262L192 282L226 262L214 300L170 300Z", "#c8304c"); } },
  { nombre: "Cosmo", oficio: "el astronauta", gato: ["#8a8698", "#5a9ac8"], ropa: (c) => { f(c, TORSO, "#d8dce4"); f(c, "M164 320H220V376H164Z", "#8a94a8"); o(c, 178, 338, 7, "#e85060", 2); o(c, 204, 338, 7, "#60c870", 2); f(c, "M174 358H212", null, 6, "#f0d060"); o(c, 192, 176, 132, null, 11, "#c8d4e8"); f(c, "M100 110Q140 58 200 56", null, 9, "#ffffffaa"); f(c, "M118 262Q192 300 266 262L262 296Q192 332 122 296Z", "#9aa4b8"); } },
  { nombre: "Parche", oficio: "el pirata", gato: ["#b8702c", "#c8c040"], ropa: (c) => { f(c, TORSO, "#5a1e28"); f(c, "M136 360H248V386H136Z", "#c89830"); f(c, "M86 130Q192 12 298 130Q192 96 86 130Z", "#1c1820"); o(c, 192, 78, 14, "#ece8e0"); f(c, "M174 98L210 72M174 72L210 98", null, 6, "#ece8e0"); o(c, 241, 176, 40, "#17121a"); f(c, "M205 158L108 124M276 158L300 130", null, 6); o(c, 96, 226, 13, null, 5, "#e8c050"); } },
  { nombre: "Doña Lila", oficio: "la abuelita", gato: ["#b4b0bc", "#8a70b0"], ropa: (c) => { f(c, TORSO, "#6a4a78"); f(c, "M120 286Q192 260 264 286L230 380L192 352L154 380Z", "#b8a0c8"); for (const x of [143, 241]) o(c, x, 184, 48, null, 6, "#d8b45a"); f(c, "M189 180Q192 168 195 180", null, 5, "#d8b45a"); o(c, 192, 78, 44, "#d8d4dc"); f(c, "M150 66Q192 46 234 66M160 94Q192 78 224 94", null, 3, "#9a94a4"); f(c, "M150 44L244 108", null, 7, "#8a5a34"); } },
  { nombre: "Flow", oficio: "el rapero", gato: ["#4a4458", "#e0a030"], ropa: (c) => { f(c, TORSO, "#1e6a5a"); texto(c, "22", 192, 418, 44, "#f0e8d0"); f(c, "M148 270Q192 372 236 270", null, 9, "#e8c050"); o(c, 192, 334, 19, "#e8c050"); f(c, "M110 124Q112 52 192 52Q272 52 274 124Z", "#c8304c"); f(c, "M240 112Q312 100 320 130Q280 128 262 134Z", "#a82440"); } },
  { nombre: "Pirueta", oficio: "la bailarina", gato: ["#e0d8d0", "#d870a0"], ropa: (c) => { f(c, "M162 262H222L228 390H156Z", "#e888b0"); for (const [y, a] of [[394, 104], [412, 88]]) f(c, `M156 378H228L${192 + a} ${y + 18}Q${192 + a / 2} ${y + 34} 192 ${y + 18}Q${192 - a / 2} ${y + 34} ${192 - a} ${y + 18}Z`, "#f4b0ccdd", 4); o(c, 192, 76, 36, "#3a2030"); f(c, "M152 108Q192 90 232 108", null, 10, "#e888b0"); } },
  { nombre: "Don Chucho", oficio: "el mariachi", gato: ["#8a6444", "#c89830"], ropa: (c) => { f(c, TORSO, "#17141c"); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) o(c, 192 + k * (42 + i * 3), 296 + i * 28, 6, "#e0c060", 2); f(c, "M160 262L192 284L224 262L224 300L192 286L160 300Z", "#c8243c"); f(c, "M30 132Q192 62 354 132Q300 166 192 130Q84 166 30 132Z", "#1c1820"); f(c, "M124 120Q140 22 192 20Q244 22 260 120Q192 96 124 120Z", "#1c1820"); f(c, "M44 136Q192 92 340 136M132 100Q192 78 252 100", null, 7, "#e0c060"); } },
  { nombre: "Curita", oficio: "la enfermera", gato: ["#d8c8b0", "#4aa0a0"], ropa: (c) => { f(c, TORSO, "#a8e0d8"); f(c, "M180 326H204V344H222V368H204V386H180V368H162V344H180Z", "#d83a4c", 4); f(c, "M130 108L146 58H238L254 108Z", "#f4f0ec"); f(c, "M182 70H202V80H212V96H202V106H182V96H172V80H182Z", "#d83a4c", 3); f(c, "M150 268Q120 360 186 366", null, 7, "#3a3a4a"); o(c, 190, 366, 12, "#c8c4d4"); } },
  { nombre: "Abra", oficio: "el mago", gato: ["#2a2630", "#a8e050"], ropa: (c) => { f(c, "M164 262L220 262L300 446L192 470L84 446Z", "#3a2270"); f(c, "M174 270H210L222 440H162Z", "#17121e"); for (const [x, y] of [[130, 420], [256, 400], [236, 330], [150, 340]]) o(c, x, y, 6, "#f0e070", 0); f(c, "M96 122L192 0L288 122Q192 96 96 122Z", "#3a2270"); for (const [x, y] of [[192, 52], [160, 88], [226, 82]]) o(c, x, y, 8, "#f0e070", 2); } },
  { nombre: "Rampa", oficio: "el patinador", gato: ["#6e6c7a", "#60b0e0"], ropa: (c) => { f(c, TORSO, "#d8702c"); f(c, "M134 360H250M140 396H244", null, 14, "#17141c"); f(c, "M108 128Q108 52 192 50Q276 52 276 128Z", "#3a70c0"); f(c, "M108 112H276V134H108Z", "#2a5490"); f(c, "M62 448Q54 468 80 472H302Q330 468 322 448Z", "#c8304c"); o(c, 96, 486, 13, "#e8e4dc"); o(c, 288, 486, 13, "#e8e4dc"); } },
  { nombre: "Polvo", oficio: "el vaquero", gato: ["#c89858", "#8a6030"], ropa: (c) => { f(c, TORSO, "#8a3a2c"); for (const k of [-1, 1]) f(c, `M${192 + k * 28} 262L${192 + k * 62} 280L${192 + k * 58} 424L${192 + k * 20} 430Z`, "#6a4428"); o(c, 150, 340, 14, "#e8c050"); f(c, "M168 262L192 306L216 262Z", "#d83a4c"); f(c, "M56 112Q100 150 192 118Q284 150 328 112Q300 100 262 112Q252 34 220 48Q192 66 164 48Q132 34 122 112Q84 100 56 112Z", "#7a5030"); } },
  { nombre: "Majestad", oficio: "la reina", gato: ["#e8dcc0", "#a050c0"], ropa: (c) => { f(c, "M160 262H224L296 450H88Z", "#6a1e6a"); f(c, "M146 270Q192 316 238 270L232 250Q192 278 152 250Z", "#f4f0e8"); for (const x of [164, 192, 220]) o(c, x, 280, 4, "#17121a", 0); f(c, "M118 112L110 38L150 78L192 24L234 78L274 38L266 112Z", "#e8c050"); for (const [x, y, col] of [[150, 96, "#d83a4c"], [192, 90, "#4ac0d0"], [234, 96, "#60c870"]]) o(c, x, y, 9, col, 3); } },
  { nombre: "Marejada", oficio: "el marinero", gato: ["#a8a4b0", "#3a80c0"], ropa: (c) => { f(c, TORSO, "#ece8e0"); for (const y of [318, 352, 386, 418]) f(c, `M140 ${y}H244`, null, 12, "#2c4a80"); f(c, "M146 262L192 318L238 262L252 292L192 340L132 292Z", "#2c4a80"); f(c, "M118 108Q124 46 192 46Q260 46 266 108Z", "#f4f0e8"); f(c, "M114 100H270V122H114Z", "#2c4a80"); o(c, 192, 78, 13, "#e8c050"); } },
  { nombre: "Pincel", oficio: "la pintora", gato: ["#b85a48", "#60a860"], ropa: (c) => { f(c, TORSO, "#e8dcc0"); for (const [x, y, col] of [[170, 330, "#d83a4c"], [214, 372, "#3a80c0"], [176, 408, "#e8b040"], [210, 310, "#60a860"]]) o(c, x, y, 14, col, 0); f(c, "M100 116Q110 42 210 46Q300 54 292 104Q200 86 100 116Z", "#2c2a3a"); f(c, "M196 50L204 26", null, 9); f(c, "M280 300L340 220", null, 9, "#8a5a34"); f(c, "M340 220L356 190L326 206Z", "#d83a4c"); } },
  { nombre: "Chispa", oficio: "la bombera", gato: ["#d88838", "#c85030"], ropa: (c) => { f(c, TORSO, "#a8262c"); f(c, "M134 350H250M138 402H246", null, 13, "#f0d850"); f(c, "M98 132Q100 36 192 34Q284 36 286 132L318 150H66Z", "#c8303a"); f(c, "M164 62H220L212 108H172Z", "#f0d850"); texto(c, "22", 192, 96, 30, "#17121a"); } },
  { nombre: "Siesta", oficio: "el dormilón", gato: ["#6a84a8", "#e8d070"], ropa: (c) => { f(c, TORSO, "#4a5a8a"); for (const [x, y] of [[160, 310], [222, 340], [176, 380], [216, 412]]) f(c, `M${x} ${y}q14 6 6 20q18-2 14-20q-8-8-20 0z`, "#f0e0a0", 2); f(c, "M112 120Q150 30 270 60Q330 90 320 210L296 206Q292 112 236 106Z", "#c8485c"); f(c, "M108 112H264V134H108Z", "#ece8e0"); o(c, 310, 222, 22, "#ece8e0"); } },
  { nombre: "Vinilo", oficio: "la DJ", gato: ["#2e2a3a", "#ff70b0"], ropa: (c) => { f(c, TORSO, "#17141c"); o(c, 192, 362, 42, "#2a2634"); o(c, 192, 362, 28, null, 3, "#5a546a"); o(c, 192, 362, 13, "#ff5a96"); f(c, "M92 172Q96 44 192 42Q288 44 292 172", null, 17, "#8af0e0"); for (const x of [90, 294]) f(c, `M${x - 24} 142h48v74h-48z`, "#ff5a96"); } },
  { nombre: "El Santito", oficio: "el luchador", gato: ["#9a6a4a", "#f0f0f0"], ropa: (c) => { f(c, TORSO, "#2a2a6a"); f(c, "M136 376H248V402H136Z", "#e8c050"); o(c, 192, 389, 18, "#e8c050"); f(c, "M100 180Q96 96 192 92Q288 96 284 180Q286 250 192 258Q98 250 100 180Z", "#c8ccd8"); for (const k of [-1, 1]) f(c, `M${192 + k * 14} 168Q${192 + k * 60} 118 ${192 + k * 90} 176Q${192 + k * 50} 214 ${192 + k * 14} 168Z`, "#17121a", 7, "#c8303a"); for (const k of [-1, 1]) o(c, 192 + k * 50, 176, 9, "#f4f0e8", 0); f(c, "M192 96L180 150H204Z", "#c8303a", 3); } },
  { nombre: "Capa", oficio: "la heroína", gato: ["#5a5266", "#f0c040"], ropa: (c) => { f(c, "M150 262Q60 340 70 462L140 420ZM234 262Q324 340 314 462L244 420Z", "#c8303a"); f(c, TORSO, "#2a5aa0"); f(c, "M166 306H218L192 360Z", "#f0c040"); texto(c, "G", 192, 336, 30, "#a8262c"); f(c, "M96 158Q144 130 192 162Q240 130 288 158Q292 216 240 214L192 192L144 214Q92 216 96 158Z", null, 14, "#c8303a"); } },
];

const bases = new Map();
// un cuadro de un gato vestido. pose: quieto | palma1 | palma2 | arriba | risa
// cada pose son dos brazos: [codo, mano] del derecho; el izquierdo es su espejo salvo que se indique
const BRAZOS = {
  quieto: [[[286, 352], [262, 408]]],
  risa: [[[292, 340], [250, 356]]],
  palma1: [[[284, 362], [242, 336]]],
  palma2: [[[276, 364], [208, 334]]],
  arriba: [[[316, 292], [330, 196]]],
  saluda: [[[318, 288], [326, 190]], [[98, 352], [122, 408]]],
  jarra: [[[322, 344], [258, 388]]],
  cruzado: [[[300, 372], [150, 340]], [[88, 352], [226, 356]]],
  senala: [[[296, 330], [350, 288]], [[98, 352], [122, 408]]],
  barbilla: [[[300, 356], [222, 268]], [[108, 372], [214, 366]]],
};
export function dibujarMiembro(c, i, pose = "quieto", cuadro = 0) {
  const m = ELENCO[i], [pelo, ojo] = m.gato;
  c.lineJoin = c.lineCap = "round";
  const cerrados = pose === "risa", clave = i + "-" + cuadro + "-" + cerrados;
  if (!bases.has(clave)) {
    const b = document.createElement("canvas"); b.width = 384; b.height = 512;
    const g = b.getContext("2d", { willReadFrequently: true });
    dibujarGato(g, cuadro, { pelo, ojo, semilla: i + 1, pose: "sentado", sinBrazos: true }, cerrados);
    m.ropa(g);
    const [r, v, a, alfa] = g.getImageData(156, 390, 1, 1).data; // la manga toma el color de su ropa
    bases.set(clave, { lienzo: b, manga: alfa > 200 ? `rgb(${r},${v},${a})` : pelo });
  }
  const { lienzo, manga } = bases.get(clave);
  c.drawImage(lienzo, 0, 0);
  if (pose === "sinBrazos") return;
  const [der, izq] = BRAZOS[pose] ?? BRAZOS.quieto;
  for (const [k, par] of [[-1, izq], [1, der]]) {
    const codo = par ? par[0] : [384 - der[0][0], der[0][1]], mano = par ? par[1] : [384 - der[1][0], der[1][1]];
    const d = `M${192 + k * 42} 292Q${codo[0]} ${codo[1]} ${mano[0]} ${mano[1]}`;
    f(c, d, null, 34); f(c, d, null, 25, manga);
    f(c, d, null, 5, "#ffffff22");
    o(c, mano[0], mano[1], 17, pelo, 5);
    for (const dx of [-6, 5]) f(c, `M${mano[0] + dx} ${mano[1] + 7}v8`, null, 3);
  }
}

const hechos = new Map();
export function texturaGato(i, pose = "quieto") {
  const clave = `${i}-${pose}`;
  if (!hechos.has(clave)) {
    const grande = document.createElement("canvas"); grande.width = 384; grande.height = 512;
    dibujarMiembro(grande.getContext("2d"), i, pose);
    const l = document.createElement("canvas"); l.width = 240; l.height = 320; // basta para verlos de lejos
    l.getContext("2d").drawImage(grande, 0, 0, 240, 320);
    const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    hechos.set(clave, t);
  }
  return hechos.get(clave);
}

// un gato con su pancarta en alto: el cartón, los brazos y las patas van en el mismo dibujo, así nunca se separan
export function texturaCartel(i, texto, fondo, letra) {
  const m = ELENCO[i], [pelo] = m.gato;
  const l = document.createElement("canvas"); l.width = 384; l.height = 640;
  const c = l.getContext("2d"); c.lineJoin = c.lineCap = "round";
  c.translate(0, 128); dibujarMiembro(c, i, "sinBrazos"); c.translate(0, -128);
  const manga = bases.get(i + "-0-false").manga;
  f(c, "M22 22H362V140H22Z", fondo, 9);
  c.fillStyle = letra; c.font = '700 74px "Caveat", cursive'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, 192, 84, 316);
  for (const k of [-1, 1]) {
    const d = `M${192 + k * 42} 420Q${192 + k * 190} 350 ${192 + k * 146} 150`, x = 192 + k * 146;
    f(c, d, null, 34); f(c, d, null, 25, manga); f(c, d, null, 5, "#ffffff22");
    o(c, x, 140, 20, pelo, 5); for (const dx of [-8, 0, 8]) f(c, `M${x + dx} 126v14`, null, 3); // los dedos abrazan el borde
  }
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// las poses del público se preparan poco a poco, antes de que haga falta aplaudir
export function precalentar() {
  const cola = [];
  for (const pose of ["palma1", "palma2", "arriba", "risa"]) for (let i = 0; i < ELENCO.length; i++) cola.push([i, pose]);
  const uno = () => { if (cola.length) { texturaGato(...cola.shift()); setTimeout(uno, 60); } };
  setTimeout(uno, 300);
}

// un gato del elenco parado en la escena; mira a la cámara
export function actor(padre, i, alto, x, y, z, pose = "quieto") {
  alto *= 1.16; // los gatos, de buena estatura
  const geo = new THREE.PlaneGeometry(alto * 0.75, alto); geo.translate(0, alto / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texturaGato(i, pose), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, color: 0xe8dee8 }));
  m.position.set(x, y, z); padre.add(m);
  return deFrente(m);
}
