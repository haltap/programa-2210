// Detalles vivos: nubes, neblina, la calle mojada que refleja, salpicaduras y la pecera con sus cáusticas.
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { calidad } from "./espejo.js";

const RUIDO = `float az(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float rd(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(az(i), az(i+vec2(1,0)), f.x), mix(az(i+vec2(0,1)), az(i+1.), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a * rd(p); p = p * 2.03 + 17.; a *= .5; } return s; }`;
const VS = "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }";
export const reloj = { value: 0 };
const vivo = (m) => { m.onBeforeRender = () => (reloj.value = performance.now() * 0.001); m.userData.vivo = m.userData.sinChoque = true; return m; };

// cielo pintado con nubes que pasan, con volumen: se iluminan por el lado de la luna
export function cieloConNubes(mapa, ancho) {
  return new THREE.ShaderMaterial({
    uniforms: { mapa: { value: mapa }, t: reloj, ancho: { value: ancho / 34 } }, vertexShader: VS,
    fragmentShader: `uniform sampler2D mapa; uniform float t, ancho; varying vec2 v; ${RUIDO}
      void main(){ vec3 c = texture2D(mapa, v).rgb; vec2 p = vec2(v.x * ancho * 3. + t * .016, v.y * 5.);
        float d = fbm(p + fbm(p * 1.7 - t * .01)); float alto = smoothstep(.48, .78, v.y);
        float nube = smoothstep(.42, .75, d) * alto; float luz = clamp((d - fbm(p + vec2(.12, .16))) * 5. + .35, 0., 1.);
        c = mix(c, mix(vec3(.012,.01,.05), vec3(.22,.16,.36), luz), nube * .85);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment> }`,
  });
}
export function neblina(padre, x, y, z, w, d, color = 0x7a80c8, fuerza = 0.16) {
  const m = vivo(new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: reloj, color: { value: new THREE.Color(color) }, f: { value: fuerza }, e: { value: new THREE.Vector2(w / 5, d / 5) } }, vertexShader: VS,
    fragmentShader: `uniform float t, f; uniform vec3 color; uniform vec2 e; varying vec2 v; ${RUIDO}
      void main(){ float n = fbm(v * e + vec2(t * .07, t * .03) + fbm(v * e * 2. - t * .05));
        float orilla = smoothstep(0., .18, v.x) * smoothstep(1., .82, v.x) * smoothstep(0., .1, v.y) * smoothstep(1., .9, v.y);
        gl_FragColor = vec4(color, smoothstep(.38, .85, n) * orilla * f); }`,
  })));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); padre.add(m);
  return m;
}
// asfalto mojado: reflejo plano deformado por las gotas
export function calleMojada(padre, x, z, w, d) {
  const r = new Reflector(new THREE.PlaneGeometry(w, d), {
    textureWidth: 384, textureHeight: 384, clipBias: 0.003,
    shader: {
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 } },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 w; void main(){ vUv = textureMatrix * vec4(position,1.); w = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 color; uniform float t; varying vec4 vUv; varying vec3 w; ${RUIDO}
        void main(){ vec2 onda = vec2(0.);
          vec2 celda = floor(w.xz * 1.6); vec2 q = fract(w.xz * 1.6) - .5 - (vec2(az(celda), az(celda + 3.)) - .5) * .5;
          float fase = fract(t * .9 + az(celda + 7.)); float r = length(q);
          onda += q / max(r, .001) * sin((r - fase * .5) * 60.) * smoothstep(.07, 0., abs(r - fase * .5)) * (1. - fase) * .012;
          onda += (vec2(fbm(w.xz * 2.2), fbm(w.xz * 2.2 + 9.)) - .5) * .018;
          vec4 p = vUv; p.xy += onda * p.w; vec3 c = texture2DProj(tDiffuse, p).rgb;
          float charco = smoothstep(.36, .62, fbm(w.xz * .45));
          gl_FragColor = vec4(c * color, .14 + .5 * charco);
          #include <tonemapping_fragment>
          #include <colorspace_fragment> }`,
    },
    color: 0xb0b4e0,
  });
  r.material.transparent = true; r.material.depthWrite = false;
  r.rotation.x = -Math.PI / 2; r.position.set(x, 0.007, z); r.userData.vivo = r.userData.sinChoque = true; r.renderOrder = -1;
  const pintar = r.onBeforeRender;
  r.onBeforeRender = (a, b, c) => { r.material.uniforms.t.value = performance.now() * 0.001; pintar.call(r, a, b, c); };
  padre.add(r); calidad.calles.push(r);
  return r;
}
const causticas = (color, fuerza, orilla) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: reloj, color: { value: new THREE.Color(color) } }, vertexShader: VS,
  fragmentShader: `uniform float t; uniform vec3 color; varying vec2 v;
    void main(){ vec2 p = v * 9.; for (int i = 1; i < 4; i++) p += vec2(sin(p.y + t * .7 * float(i)), cos(p.x + t * .6)) * .6 / float(i);
      float c = pow(1. - abs(sin(p.x) * sin(p.y)), 9.); float o = ${orilla ? "smoothstep(.5, .15, distance(v, vec2(.5)))" : "1."};
      gl_FragColor = vec4(color, c * o * ${fuerza.toFixed(2)}); }`,
});
// una pecera de pared con camarones; su luz ondula en el muro y en el piso
export function pecera(padre, x, y, z, ry, { caja, bola }) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; padre.add(g);
  const lamina = (w, h, mat, px, py, pz) => { const m = vivo(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)); m.position.set(px, py, pz); g.add(m); return m; };
  caja(g, 1.36, 0.08, 0.26, 0x5a2c16, 0, -0.4, 0.13); caja(g, 1.36, 0.08, 0.26, 0x5a2c16, 0, 0.4, 0.13);
  for (const k of [-1, 1]) caja(g, 0.06, 0.74, 0.26, 0xc9a44c, k * 0.65, 0, 0.13);
  lamina(1.24, 0.72, new THREE.MeshBasicMaterial({ color: 0x123a62 }), 0, 0, 0.012);
  lamina(1.24, 0.72, causticas(0x6ad8ff, 0.5), 0, 0, 0.02);
  for (let i = 0; i < 26; i++) bola(g, 0.02 + (i % 3) * 0.009, [0x8a7a6a, 0xb8a080, 0x6a8a8a][i % 3], -0.58 + i * 0.046, -0.34 + (i % 2) * 0.012, 0.1 + (i % 3) * 0.03, 0);
  for (let i = 0; i < 9; i++) caja(g, 0.022, 0.16 + (i % 3) * 0.08, 0.012, 0x2a8a5a, -0.5 + (i % 3) * 0.06 + (i > 5 ? 0.86 : i > 2 ? 0.2 : 0), -0.24 + (i % 3) * 0.035, 0.07).rotation.z = Math.sin(i) * 0.25;
  const dibujo = document.createElement("canvas"); dibujo.width = 96; dibujo.height = 64;
  const c = dibujo.getContext("2d"); c.strokeStyle = "#1a0c10"; c.lineWidth = 3; c.fillStyle = "#f08a64";
  for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(64 - i * 9, 28 + i * i * 0.8, 15 - i * 1.6, 13 - i * 1.4, i * 0.25, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = "#fff"; c.beginPath(); c.arc(72, 22, 6, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#1a0c10"; c.beginPath(); c.arc(74, 22, 2.5, 0, 7); c.fill();
  c.beginPath(); c.moveTo(76, 16); c.quadraticCurveTo(60, 0, 20, 6); c.moveTo(78, 20); c.quadraticCurveTo(92, 2, 60, 2); c.stroke();
  const piel = new THREE.CanvasTexture(dibujo); piel.colorSpace = THREE.SRGBColorSpace;
  const nadan = [0, 1, 2].map((i) => lamina(0.24 - i * 0.04, 0.16 - i * 0.027, new THREE.MeshBasicMaterial({ map: piel, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), 0, 0, 0.07 + i * 0.05));
  const burbujas = [...Array(8)].map(() => lamina(0.022, 0.022, new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.6 }), 0, 0, 0.2));
  nadan[0].onBeforeRender = () => {
    const t = (reloj.value = performance.now() * 0.001);
    nadan.forEach((m, i) => { const a = t * (0.25 + i * 0.07) + i * 2.1; m.position.x = Math.sin(a) * 0.44; m.position.y = Math.sin(a * 2.3) * 0.14 + (i - 1) * 0.1; m.scale.x = Math.cos(a) >= 0 ? 1 : -1; });
    burbujas.forEach((m, i) => { const u = (t * 0.18 + i * 0.13) % 1; m.position.set(0.48 + Math.sin(u * 9 + i) * 0.02, -0.34 + u * 0.68, 0.2); });
  };
  const vidrio = lamina(1.24, 0.72, new THREE.MeshBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.1, depthWrite: false }), 0, 0, 0.245);
  vidrio.renderOrder = 2;
  lamina(2.4, 1.8, causticas(0x4ac8ff, 0.16, true), 0, -0.2, 0.03).renderOrder = -1;
  lamina(2, 1.6, causticas(0x4ac8ff, 0.22, true), 0, 0.012 - y, 0.9).rotation.x = -Math.PI / 2;
  return g;
}
