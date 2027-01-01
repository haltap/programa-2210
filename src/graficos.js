// El acabado de la imagen: sombras suaves, resplandor en lo encendido, mapeo de tonos y viñeta.
// Si el aparato no da abasto, se apaga solo y queda la imagen directa.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { calidad } from "./espejo.js";

const ACABADO = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 } },
  vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t; varying vec2 v;
    void main(){ vec4 c = texture2D(tDiffuse, v); vec2 d = v - .5;
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3. - 2. * c.rgb), .18);             // curva de película
      float luz = dot(c.rgb, vec3(.299,.587,.114));
      // una sola temperatura: todo se tiñe de ámbar, ocre y marrón; solo el verde oscuro se le escapa
      vec3 sepia = luz < .42 ? mix(vec3(.022,.009,.002), vec3(.56,.32,.095), luz / .42) : mix(vec3(.56,.32,.095), vec3(1.,.9,.64), (luz - .42) / .58);
      float verde = clamp((c.g - max(c.r, c.b * .92)) * 9., 0., 1.);
      float frio = clamp(max(c.b - c.r, c.b - c.g * 1.15) * 4., 0., 1.); // azules, violetas y magentas
      c.rgb = mix(c.rgb, sepia, (.34 + .46 * frio) * (1. - .85 * verde));
      c.rgb = mix(c.rgb, c.rgb * c.rgb * 1.5, .13 * (1. - smoothstep(.08, .4, luz))); // sombras duras
      c.rgb *= 1. - .52 * smoothstep(.13, .62, dot(d, d));                          // esquinas casi negras
      c.rgb += (fract(sin(dot(v * 913. + fract(t), vec2(12.9898,78.233))) * 43758.5453) - .5) * .022; // grano
      gl_FragColor = c; }`,
};

export function crearGraficos(render, escena, camara, principal) {
  render.toneMapping = THREE.NeutralToneMapping; render.toneMappingExposure = 1.06;
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  if (principal) {
    principal.castShadow = true;
    const s = principal.shadow; s.mapSize.set(1024, 1024); s.radius = 4; s.bias = -0.0015; s.normalBias = 0.03;
    Object.assign(s.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 }); s.camera.updateProjectionMatrix();
    escena.add(principal.target);
  }
  const blanco = new THREE.Vector2();
  render.getDrawingBufferSize(blanco);
  const destino = new THREE.WebGLRenderTarget(blanco.x, blanco.y, { samples: 2, type: THREE.HalfFloatType });
  const compositor = new EffectComposer(render, destino);
  compositor.addPass(new RenderPass(escena, camara));
  compositor.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: ACABADO.vertexShader, fragmentShader: "uniform sampler2D tDiffuse; varying vec2 v; void main(){ gl_FragColor = min(texture2D(tDiffuse, v), vec4(1.15)); }" })); // sin esto, los faros sumados deslumbran toda la pantalla
  const resplandor = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.26, 0.35, 0.94);
  compositor.addPass(resplandor);
  compositor.addPass(new OutputPass());
  const acabado = new ShaderPass(ACABADO); compositor.addPass(acabado);

  // quién proyecta sombra: muebles y personajes; techos, muros y pisos solo la reciben
  const caja = new THREE.Box3(), medida = new THREE.Vector3(), centro = new THREE.Vector3(), mira = new THREE.Vector3();
  function repartir() {
    escena.traverse((o) => {
      if (!o.isMesh || o.userData.sombreado || o.userData.tinta) return;
      o.userData.sombreado = true;
      const m = o.material;
      if (!m || (m.transparent && !m.alphaTest) || m.isShaderMaterial || m.isMeshBasicMaterial && !m.alphaTest) return;
      o.geometry.computeBoundingBox(); caja.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); caja.getSize(medida); caja.getCenter(centro);
      o.receiveShadow = !m.isMeshBasicMaterial;
      o.castShadow = Math.max(medida.x, medida.z) < 3.2 && medida.y < 3 && centro.y < 2.6 && medida.y > 0.06;
    });
  }

  let cuadro = 0, lento = 0, directo = false, antes = performance.now();
  return {
    medir() { compositor.setPixelRatio(render.getPixelRatio()); compositor.setSize(innerWidth, innerHeight); },
    pintar() {
      const ahora = performance.now(), dt = ahora - antes; antes = ahora;
      if (cuadro++ % 90 === 0) repartir();
      if (cuadro > 120 && dt < 500) lento = Math.max(0, lento + (dt > 42 ? 1 : -1));
      if (lento > 40) { // primero se quitan sombras y reflejo de la calle; si aún cuesta, el acabado
        if (calidad.ligera) directo = true;
        calidad.ligera = true; lento = 0; principal && (principal.castShadow = false); calidad.calles.forEach((r) => (r.visible = false)); render.setPixelRatio(1); render.setSize(innerWidth, innerHeight); this.medir();
      }
      if (principal) {
        camara.getWorldDirection(mira);
        principal.target.position.set(camara.position.x + mira.x * 3, 0, camara.position.z + mira.z * 3);
        principal.position.set(principal.target.position.x - 2, 7, principal.target.position.z + 4);
      }
      if (directo) return render.render(escena, camara);
      acabado.uniforms.t.value = ahora * 0.001;
      compositor.render();
    },
  };
}
