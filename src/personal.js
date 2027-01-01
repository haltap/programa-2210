// El personal de la casa: gatos con uniforme y herramienta según su oficio. El público no pasa aquí atrás.
import * as THREE from "three";
import { deFrente } from "./frente.js";
import { dibujarGato } from "./gatos.js";

const T = "#120c16";
const f = (c, d, relleno, g = 5, borde = T) => { const p = new Path2D(d); if (relleno) { c.fillStyle = relleno; c.fill(p); } if (g) { c.strokeStyle = borde; c.lineWidth = g; c.stroke(p); } };
const o = (c, x, y, r, relleno, g = 4, borde = T) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (relleno) { c.fillStyle = relleno; c.fill(); } if (g) { c.strokeStyle = borde; c.lineWidth = g; c.stroke(); } };
const txt = (c, t, x, y, tam, col) => { c.fillStyle = col; c.font = `bold ${tam}px monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y); };
const TORSO = "M160 258L224 258L254 356L260 446L124 446L130 356Z";

// gorra de visera, del color del uniforme
const gorra = (c, col, banda) => { f(c, "M110 122Q118 58 192 56Q266 58 274 122Z", col); f(c, "M110 108H274V126H110Z", banda, 4); f(c, "M134 124Q192 104 250 124Q238 142 192 140Q146 142 134 124Z", "#17101c", 4); };
const gafete = (c, y = 300) => { f(c, `M206 ${y}h30v22h-30z`, "#f4ecdc", 3); f(c, `M211 ${y + 8}h20M211 ${y + 15}h13`, null, 2.5); };
const brazo = (c, k, codo, mano, manga, pelo) => {
  const d = `M${192 + k * 44} 290Q${codo[0]} ${codo[1]} ${mano[0]} ${mano[1]}`;
  f(c, d, null, 36); f(c, d, null, 26, manga); o(c, mano[0], mano[1], 17, pelo, 5);
};

export const OFICIOS = {
  tecnica: { nombre: "Técnica", pelo: "#6e6c7a", ojo: "#7ad8e0", tono: "#23262e", manda: [[[90, 360], [140, 392]], [[300, 340], [250, 300]]],
    ropa(c) { f(c, TORSO, "#23262e"); f(c, "M130 356H256", null, 6, "#ffb030"); txt(c, "TÉCNICA", 192, 400, 22, "#ffb030"); gafete(c); },
    extra(c) { f(c, "M108 150Q108 50 192 48Q276 50 276 150", null, 13, "#17101c"); for (const x of [104, 280]) f(c, `M${x - 18} 138h36v52h-36z`, "#ffb030"); f(c, "M280 184Q276 240 218 246", null, 6); o(c, 216, 246, 9, "#17101c");
      for (const r of [40, 26]) o(c, 124, 408, r, null, 9, "#17101c"); } }, // rollo de cable al hombro
  limpieza: { nombre: "Limpieza", pelo: "#c8a078", ojo: "#8ac850", tono: "#3a7a78", manda: [[[92, 344], [104, 330]], [[290, 364], [124, 374]]],
    ropa(c) { f(c, TORSO, "#3a7a78"); f(c, "M166 300H218L232 446H152Z", "#d8d0c0", 4); f(c, "M166 300L160 262M218 300L224 262", null, 6, "#d8d0c0"); gafete(c, 268); },
    extra(c) { f(c, "M114 112Q192 40 270 112Q192 82 114 112Z", "#c84858"); o(c, 268, 112, 14, "#c84858"); f(c, "M108 160L120 456", null, 15); f(c, "M108 160L120 456", null, 8, "#a87a48");
      for (let i = -4; i <= 4; i++) f(c, `M120 452Q${120 + i * 10} 480 ${120 + i * 13} 504`, null, 7, "#d8d0c0"); } },
  produccion: { nombre: "Producción", pelo: "#3a3642", ojo: "#ffd040", tono: "#7a2c50", manda: [[[88, 352], [150, 380]], [[316, 300], [300, 250]]],
    ropa(c) { f(c, TORSO, "#17141c"); f(c, "M160 258L178 258L170 446H124L130 356Z", "#7a2c50", 4); f(c, "M224 258L206 258L214 446H260L254 356Z", "#7a2c50", 4); f(c, "M174 264L192 320L210 264", null, 5, "#e8c050"); f(c, "M178 316h28v38h-28z", "#f4ecdc", 3); txt(c, "22", 192, 336, 16, "#7a2c50"); },
    extra(c) { f(c, "M120 148Q126 66 192 64Q258 66 264 148", null, 9, "#17101c"); f(c, "M108 138h28v44h-28z", "#3a3644"); f(c, "M120 180Q124 230 170 240", null, 5); o(c, 172, 240, 8, "#ff4a5a");
      f(c, "M110 338h96v104h-96z", "#e8d8b0"); f(c, "M138 330h40v18h-40z", "#8a8494"); for (const y of [368, 388, 408]) f(c, `M124 ${y}h68`, null, 3); txt(c, "GUION", 158, 426, 15, "#7a2c50"); } },
  seguridad: { nombre: "Seguridad", pelo: "#4a4048", ojo: "#d8e060", tono: "#1e2c54", manda: [[[92, 360], [118, 414]], [[320, 344], [292, 372]]],
    ropa(c) { f(c, TORSO, "#1e2c54"); f(c, "M174 260L192 290L210 260", "#d8dce8", 4); f(c, "M192 284l-9 70l9 14l9-14z", "#17101c", 3); f(c, "M128 398H258V418H128Z", "#17101c", 3); f(c, "M180 396h24v24h-24z", "#e8c050", 3);
      f(c, "M150 292l14-8l14 8q-2 26-14 34q-12-8-14-34z", "#e8c050", 3); },
    extra(c) { gorra(c, "#1e2c54", "#17101c"); o(c, 192, 92, 12, "#e8c050"); f(c, "M284 356L372 332L378 392Z", "#fff4b055", 0); f(c, "M268 362h34v22h-34z", "#8a8494"); } },
  vestuario: { nombre: "Vestuario", pelo: "#d8c8a8", ojo: "#b080e0", tono: "#5a3a7a", manda: [[[80, 330], [96, 296]], [[300, 368], [246, 380]]],
    ropa(c) { f(c, TORSO, "#5a3a7a"); f(c, "M150 352H234L244 446H140Z", "#3a2450", 4); for (const x of [160, 180, 200]) o(c, x, 372, 5, "#e8c050", 2); f(c, "M158 266Q140 340 156 420M226 266Q246 340 230 420", null, 11, "#f0d850");
      for (let y = 286; y < 416; y += 16) f(c, `M145 ${y}h12M229 ${y}h12`, null, 2); },
    extra(c) { for (const k of [-1, 1]) o(c, 192 + k * 50, 178, 36, null, 6, "#e8c050"); f(c, "M178 178h28", null, 5, "#e8c050"); f(c, "M72 300Q96 262 120 300", null, 6, "#8a8494"); f(c, "M96 300L52 352H142Z", null, 5, "#8a8494"); f(c, "M58 352Q70 446 40 494H152Q124 446 136 352Z", "#c8486a"); } },
  recepcion: { nombre: "Recepción", pelo: "#b4b0bc", ojo: "#8a70b0", tono: "#6a2030", manda: [[[96, 350], [150, 396]], [[296, 356], [246, 396]]],
    ropa(c) { f(c, TORSO, "#6a2030"); f(c, "M172 258L192 318L212 258Z", "#f4ecdc", 3); f(c, "M176 268l16 10l16-10v20l-16-10l-16 10z", "#17101c", 3); for (const y of [340, 370, 400]) o(c, 192, y, 7, "#e8c050", 3); gafete(c); },
    extra(c) { for (const k of [-1, 1]) o(c, 192 + k * 50, 180, 33, "#ffffff14", 5, "#3a2a20"); f(c, "M176 180h32", null, 5); f(c, "M118 108Q192 60 266 108Q230 96 192 104Q154 96 118 108Z", "#e8e4ee", 4); } },
  botones: { nombre: "Botones", pelo: "#d8883c", ojo: "#6ad07a", tono: "#a8182c", manda: [[[92, 356], [112, 410]], [[318, 312], [300, 268]]],
    ropa(c) { f(c, TORSO, "#a8182c"); for (const y of [296, 332, 368, 404]) for (const x of [172, 212]) o(c, x, y, 7, "#e8c050", 3); f(c, "M160 258Q192 276 224 258", null, 9, "#e8c050"); },
    extra(c) { f(c, "M150 104V58Q192 42 234 58V104Q192 90 150 104Z", "#a8182c"); f(c, "M150 86Q192 72 234 86", null, 8, "#e8c050"); o(c, 300, 268, 26, null, 7, "#e8c050"); f(c, "M300 294v30h14", null, 7, "#e8c050"); } },
};
export const VARIANTES = ["tecnica", "limpieza", "produccion", "seguridad", "vestuario"];

const lienzos = new Map(), texturas = new Map();
export function dibujarPersonal(rol, paso = 0) {
  const clave = rol + paso;
  if (!lienzos.has(clave)) {
    const m = OFICIOS[rol], l = document.createElement("canvas"); l.width = 384; l.height = 512;
    const c = l.getContext("2d"); c.lineJoin = c.lineCap = "round";
    dibujarGato(c, paso, { pelo: m.pelo, ojo: m.ojo, semilla: Object.keys(OFICIOS).indexOf(rol) + 31, pose: "sentado", sinBrazos: true });
    c.lineJoin = c.lineCap = "round";
    m.ropa(c);
    m.manda.forEach(([codo, mano], i) => brazo(c, i ? 1 : -1, codo, [mano[0], mano[1] + paso * 5], m.tono, m.pelo));
    m.extra(c);
    lienzos.set(clave, l);
  }
  return lienzos.get(clave);
}

function textura(rol) {
  if (!texturas.has(rol)) {
    const t = new THREE.CanvasTexture(dibujarPersonal(rol)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    texturas.set(rol, t);
  }
  return texturas.get(rol);
}

// un empleado parado en la escena
export function empleado(padre, rol, alto, x, y, z) {
  alto *= 1.18;
  const geo = new THREE.PlaneGeometry(alto * 0.75, alto); geo.translate(0, alto / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(rol), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, color: 0xece4ec }));
  m.position.set(x, y, z); padre.add(m);
  return deFrente(m, true);
}
