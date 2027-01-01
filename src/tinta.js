// Look de cómic noir: sombreado en bandas, contorno de tinta y rayado en las sombras.
import * as THREE from "three";

const bandas = new THREE.DataTexture(new Uint8Array([34, 88, 178, 255]), 4, 1, THREE.RedFormat);
bandas.needsUpdate = true;

export const TINTA = new THREE.MeshBasicMaterial({ color: 0x07060d, side: THREE.BackSide });
const cache = new Map();

export function calido(color) {
  const c = new THREE.Color(color), hsl = c.getHSL({}, THREE.SRGBColorSpace);
  const h = hsl.h * 360;
  if (hsl.s < 0.06 || h < 180 || h > 345) return color; // verdes, ocres y rojos se quedan
  const nuevo = h < 280 ? 28 : h < 320 ? 20 : 12;
  return c.setHSL(nuevo / 360, Math.min(0.72, hsl.s * 0.9 + 0.08), hsl.l, THREE.SRGBColorSpace).getHex();
}
const hexa = (t) => "#" + calido(t).toString(16).padStart(6, "0");
const clarear = (t) => { const c = new THREE.Color(t), h = c.getHSL({}, THREE.SRGBColorSpace); return "#" + c.setHSL(h.h, h.s, h.l < 0.3 ? h.l * 1.12 : h.l, THREE.SRGBColorSpace).getHexString(); };

export function toon(color, mapa = null) {
  color = calido(color);
  const clave = `${color}|${mapa?.uuid ?? ""}`;
  if (cache.has(clave)) return cache.get(clave);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: bandas, map: mapa });
  if (mapa && !mapa.userData.relieve && mapa.image instanceof HTMLCanvasElement && mapa.image.width <= 512 && mapa.image.height <= 512) {
    const r = relieveDe(mapa.image); r.repeat = mapa.repeat; r.wrapS = mapa.wrapS; r.wrapT = mapa.wrapT; mapa.userData.relieve = r;
  }
  if (mapa?.userData.relieve) { m.normalMap = mapa.userData.relieve; m.normalScale.set(1.4, 1.4); }
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vMundo;
        float azar3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
        float ruido3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(mix(azar3(i),azar3(i+vec3(1,0,0)),f.x), mix(azar3(i+vec3(0,1,0)),azar3(i+vec3(1,1,0)),f.x), f.y),
                     mix(mix(azar3(i+vec3(0,0,1)),azar3(i+vec3(1,0,1)),f.x), mix(azar3(i+vec3(0,1,1)),azar3(i+vec3(1,1,1)),f.x), f.y), f.z); }`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
        float mugre = ruido3(vMundo * 2.6);
        float pincel = ruido3(vMundo * vec3(5., 24., 5.) + mugre * 3.); // brochazos alargados
        gl_FragColor.rgb *= (.76 + .4 * mugre) * (.9 + .2 * smoothstep(.25, .75, pincel));
        float borde = pow(clamp(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 0., 1.), 3.);
        gl_FragColor.rgb += vec3(.22, .12, .02) * step(.45, borde) * .55;
        // oclusión al pie de los muros y de los muebles
        float arriba = abs(dot(normalize(normal), normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)));
        gl_FragColor.rgb *= mix(mix(.62, 1., smoothstep(0., .6, vMundo.y)), 1., max(arriba, step(vMundo.y, -.02)));
        // brillo: lo claro de la textura está más pulido que lo oscuro
        float pulido = .04 + .2 * dot(diffuseColor.rgb, vec3(.299,.587,.114));
        float reflejo = pow(max(dot(reflect(-normalize(vViewPosition), normalize(normal)), normalize(vec3(-.35, .7, .6))), 0.), 18.);
        gl_FragColor.rgb += vec3(1., .86, .66) * reflejo * pulido;
        float luz = dot(gl_FragColor.rgb, vec3(.299,.587,.114));
        float trazo = step(.66, fract((gl_FragCoord.x + gl_FragCoord.y) / 7.));
        float cruce = step(.66, fract((gl_FragCoord.x - gl_FragCoord.y) / 7.));
        gl_FragColor.rgb += vec3(.012, .005, .001) * (1. - smoothstep(0., .1, luz)); // sombras de sepia, nunca negro plano
        gl_FragColor.rgb *= 1. - .62 * trazo * smoothstep(.09, .022, luz) - .5 * cruce * smoothstep(.032, .004, luz);`);
  };
  cache.set(clave, m);
  return m;
}
export const brillo = (color) => new THREE.MeshBasicMaterial({ color });

// malla con su contorno: una copia un poco mayor vista por dentro
export function pieza(geo, material, { x = 0, y = 0, z = 0, borde = 0.045, padre } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  if (borde) {
    geo.computeBoundingBox();
    const t = geo.boundingBox.getSize(new THREE.Vector3());
    const c = geo.boundingBox.getCenter(new THREE.Vector3());
    const h = new THREE.Mesh(geo, TINTA);
    h.scale.set((t.x + borde) / (t.x || 1), (t.y + borde) / (t.y || 1), (t.z + borde) / (t.z || 1));
    h.position.set(c.x * (1 - h.scale.x), c.y * (1 - h.scale.y), c.z * (1 - h.scale.z));
    h.userData.tinta = true;
    m.add(h);
  }
  padre?.add(m);
  return m;
}
export const caja = (padre, w, h, d, color, x, y, z, borde) =>
  pieza(new THREE.BoxGeometry(w, h, d), typeof color === "object" ? color : toon(color), { x, y, z, borde, padre });
export const bola = (padre, r, color, x, y, z, borde) =>
  pieza(new THREE.OctahedronGeometry(r * 1.15), toon(color), { x, y, z, borde, padre });
export const tubo = (padre, r1, r2, h, color, x, y, z, borde) =>
  pieza(new THREE.CylinderGeometry(r1, r2, h, 10), toon(color), { x, y, z, borde, padre });

// ---------- bordes que brillan (lo que todavía no ha usado) ----------
const late = (m) => {
  m.onBeforeRender = () => { m.material.opacity = 0.6 + 0.4 * Math.sin(performance.now() * 0.004); };
  m.userData.vivo = m.userData.sinChoque = true;
  return m;
};
const luzBorde = (lado) => new THREE.MeshBasicMaterial({ color: 0xffd678, side: lado, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const CASCO = luzBorde(THREE.BackSide), HILO = luzBorde(THREE.FrontSide);
// contorno luminoso de un sólido: una copia algo mayor de la que solo asoma la orilla
export function casco(padre, geo, x = 0, y = 0, z = 0, grosor = 0.04) {
  geo.computeBoundingBox();
  const t = geo.boundingBox.getSize(new THREE.Vector3()), m = late(new THREE.Mesh(geo, CASCO));
  m.scale.set((t.x + grosor) / t.x, (t.y + grosor) / t.y, (t.z + grosor) / t.z);
  m.position.set(x, y, z);
  padre.add(m);
  return m;
}
// aristas luminosas de algo plano o delgado (el papel, los carretes)
export function hilos(padre, geo, radio = 0.006) {
  const p = new THREE.EdgesGeometry(geo, 1).attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 2) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1);
    const m = late(new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, a.distanceTo(b), 5, 1, true), HILO));
    m.position.addVectors(a, b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    padre.add(m);
  }
}
export const aro = (padre, r, tubo, x, y, z) => {
  const m = late(new THREE.Mesh(new THREE.TorusGeometry(r, tubo, 6, 28), HILO));
  m.position.set(x, y, z);
  padre.add(m);
  return m;
};

// ---------- texturas dibujadas ----------
function relieveDe(c, repetir) {
  const { width: w, height: h } = c;
  const origen = c.getContext("2d").getImageData(0, 0, w, h).data;
  const alto = (x, y) => origen[(((y + h) % h) * w + ((x + w) % w)) * 4 + 1] / 255;
  const datos = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = new THREE.Vector3((alto(x - 1, y) - alto(x + 1, y)) * 2, (alto(x, y + 1) - alto(x, y - 1)) * 2, 1).normalize();
    datos.set([n.x * 127 + 128, n.y * 127 + 128, n.z * 127 + 128, 255], ((h - 1 - y) * w + x) * 4);
  }
  const t = new THREE.DataTexture(datos, w, h);
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); }
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
export function lienzo(w, h, dibujar, repetir, relieve = false) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  dibujar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); }
  if (relieve) t.userData.relieve = relieveDe(c, repetir);
  return t;
}
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

function mancha(c, x, y, r, color) {
  c.fillStyle = color; c.beginPath();
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283, k = r * (0.5 + azar());
    c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  c.closePath(); c.fill(); c.strokeStyle = "#14101c"; c.lineWidth = 3; c.stroke();
}
export const paredGastada = (base, parche) => lienzo(1024, 512, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  c.fillStyle = "#0000001c";
  for (let x = 0; x < w; x += 48) c.fillRect(x, 0, 20, h);
  for (let i = 0; i < 12; i++) mancha(c, azar() * w, azar() * h, 14 + azar() * 34, parche);
  for (let i = 0; i < 9; i++) { // carteles torcidos
    c.save(); c.translate(60 + azar() * (w - 120), 130 + azar() * 190); c.rotate((azar() - 0.5) * 0.3);
    c.fillStyle = "#cfc4a6"; c.fillRect(-28, -36, 56, 72); c.strokeStyle = "#14101c"; c.strokeRect(-28, -36, 56, 72);
    c.fillStyle = "#2a2233"; c.fillRect(-20, -28, 40, 10);
    for (let y = -10; y < 30; y += 9) c.fillRect(-20, y, 24 + azar() * 16, 3);
    c.restore();
  }
  c.strokeStyle = "#14101c99"; c.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const x = azar() * w, y = h - azar() * azar() * 200; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y - 20); c.stroke(); }
});
export const ladrillo = (base, repetir) => lienzo(256, 256, (c) => {
  c.fillStyle = "#12101f"; c.fillRect(0, 0, 256, 256);
  for (let f = 0; f < 8; f++) for (let x = -1; x < 4; x++) {
    c.fillStyle = base; c.fillRect(x * 80 + (f % 2) * 40 + 3, f * 32 + 3, 74, 26);
    c.fillStyle = `rgba(0,0,0,${azar() * 0.35})`; c.fillRect(x * 80 + (f % 2) * 40 + 3, f * 32 + 3, 74, 26);
  }
}, repetir, true);
export const tablas = (base, repetir) => lienzo(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  c.fillStyle = "#14101c";
  for (let y = 0; y < 256; y += 32) { c.fillRect(0, y, 256, 3); c.fillRect((y * 7) % 256, y, 3, 32); }
  c.strokeStyle = "#14101c66";
  for (let i = 0; i < 90; i++) { const x = azar() * 256, y = azar() * 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + azar() * 30, y); c.stroke(); }
}, repetir, true);
export const ajedrez = (a, b, repetir) => lienzo(128, 128, (c) => {
  c.fillStyle = a; c.fillRect(0, 0, 128, 128);
  c.fillStyle = b; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64);
  c.fillStyle = "#14101c"; c.fillRect(0, 0, 128, 3); c.fillRect(0, 64, 128, 3); c.fillRect(0, 0, 3, 128); c.fillRect(64, 0, 3, 128);
}, repetir, true);

// ---------- luz visible: conos de farola y rayos de ventana ----------
export function haz(color, fuerza = 0.35) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { color: { value: new THREE.Color(color) }, fuerza: { value: fuerza } },
    vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: "uniform vec3 color; uniform float fuerza; varying vec2 v; void main(){ gl_FragColor = vec4(color, fuerza * pow(max(v.y, 0.), 1.6)); }",
  });
}

// papel tapiz sin carteles rotos: cada zona con su motivo
export const tapiz = (base, motivo, tono, columnas, filas, tam) => conMedida(tam, lienzo(1024, 512, (c, w, h) => {
  base = clarear(hexa(base)); tono = clarear(hexa(tono));
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  const px = w / columnas, py = h / filas;
  c.strokeStyle = c.fillStyle = tono; c.lineWidth = 2.5;
  if (motivo === "rayas") for (let i = 0; i < columnas; i++) { c.globalAlpha = 0.45; c.fillRect(i * px, 0, px * 0.42, h); c.globalAlpha = 1; c.fillRect(i * px + px * 0.66, 0, 2, h); }
  for (let f = 0; f <= filas; f++) for (let k = 0; k <= columnas; k++) {
    const x = k * px + (f % 2) * (px / 2), y = f * py;
    if (motivo === "abanicos") for (const r of [0.92, 0.64, 0.36]) { c.beginPath(); c.moveTo(x - (px / 2) * r, y + py / 2); c.lineTo(x - (px / 4) * r, y + py / 2 - py * r * 0.7); c.lineTo(x, y + py / 2 - py * r * 0.9); c.lineTo(x + (px / 4) * r, y + py / 2 - py * r * 0.7); c.lineTo(x + (px / 2) * r, y + py / 2); c.stroke(); }
    if (motivo === "damasco") {
      for (const k2 of [1, 0.6]) { c.beginPath(); c.moveTo(x, y - py * 0.42 * k2); c.quadraticCurveTo(x + px * 0.12, y - py * 0.08, x + px * 0.34 * k2, y); c.quadraticCurveTo(x + px * 0.12, y + py * 0.08, x, y + py * 0.42 * k2); c.quadraticCurveTo(x - px * 0.12, y + py * 0.08, x - px * 0.34 * k2, y); c.quadraticCurveTo(x - px * 0.12, y - py * 0.08, x, y - py * 0.42 * k2); c.stroke(); }
      c.fillRect(x - 3, y - 7, 6, 14);
    }
    if (motivo === "estrellas") {
      const r = (k + f) % 3 ? 4 : 9;
      c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(x + Math.cos((i * Math.PI) / 4) * (i % 2 ? r * 0.35 : r), y + Math.sin((i * Math.PI) / 4) * (i % 2 ? r * 0.35 : r)); c.fill();
    }
  }
}));

// tam = [ancho, alto] en metros que ocupa un lienzo; los muros ajustan sus UV a eso
function conMedida(tam, textura) {
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.userData.tam = tam;
  return textura;
}
