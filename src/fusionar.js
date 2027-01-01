// Junta todo lo que no se mueve. Los colores lisos viajan pintados en los vértices, así que caben
// cientos de adornos en una sola malla: más detalle sin más trabajo por cuadro.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { TINTA, toon } from "./tinta.js";

let liso = null, contorno = null;
function materiales() {
  if (liso) return;
  const base = toon(0xffffff);
  liso = base.clone(); liso.onBeforeCompile = base.onBeforeCompile; liso.vertexColors = true;
  contorno = TINTA.clone(); contorno.color.set(0xffffff); contorno.vertexColors = true;
}
const caja = new THREE.Box3(), medida = new THREE.Vector3(), centro = new THREE.Vector3();

export function fusionar(grupo, conTextura = false) { // conTextura: también junta las que comparten un mismo dibujo
  materiales();
  grupo.updateWorldMatrix(true, true);
  const inversa = grupo.matrixWorld.clone().invert(), bolsas = new Map(), hechas = new Set();
  grupo.traverse((o) => {
    if (!o.isMesh || o.userData.vivo || (o.material.map && !conTextura) || o.material.transparent || !o.visible) return;
    const m = o.material, pintable = m === TINTA || (m.isMeshToonMaterial && !m.map && !m.vertexColors);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(inversa.clone().multiply(o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && (k !== "uv" || pintable)) g.deleteAttribute(k);
    let material = m, sombra = false;
    if (pintable) {
      const n = g.attributes.position.count, tono = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) m.color.toArray(tono, i * 3);
      g.setAttribute("color", new THREE.BufferAttribute(tono, 3));
      material = m === TINTA ? contorno : liso;
      if (material === liso) { // los muebles sueltos siguen dando sombra; muros y pisos solo la reciben
        o.geometry.computeBoundingBox(); caja.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); caja.getSize(medida); caja.getCenter(centro);
        sombra = Math.max(medida.x, medida.z) < 3.2 && medida.y < 3 && medida.y > 0.06 && centro.y < 2.6;
      }
    }
    const clave = material.uuid + sombra;
    if (!bolsas.has(clave)) bolsas.set(clave, { material, sombra, geos: [] });
    bolsas.get(clave).geos.push(g);
    hechas.add(o);
  });
  for (const o of hechas) for (const h of [...o.children]) if (!hechas.has(h)) grupo.attach(h);
  for (const o of hechas) o.removeFromParent();
  for (const { material, sombra, geos } of bolsas.values()) {
    const junta = new THREE.Mesh(mergeGeometries(geos), material);
    if (material === liso || material === contorno) {
      junta.userData.sombreado = true; junta.userData.tinta = material === contorno;
      junta.castShadow = sombra; junta.receiveShadow = material === liso;
    }
    grupo.add(junta);
  }
}
