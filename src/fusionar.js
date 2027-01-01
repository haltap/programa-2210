// Junta todo lo que no se mueve: una sola malla por color. Más adornos sin más trabajo por cuadro.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function fusionar(grupo) {
  grupo.updateWorldMatrix(true, true);
  const inversa = grupo.matrixWorld.clone().invert(), porColor = new Map(), hechas = new Set();
  grupo.traverse((o) => {
    if (!o.isMesh || o.userData.vivo || o.material.map || o.material.transparent || !o.visible) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(inversa.clone().multiply(o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k);
    if (!porColor.has(o.material)) porColor.set(o.material, []);
    porColor.get(o.material).push(g);
    hechas.add(o);
  });
  for (const o of hechas) for (const h of [...o.children]) if (!hechas.has(h)) grupo.attach(h);
  for (const o of hechas) o.removeFromParent();
  for (const [material, geos] of porColor) grupo.add(new THREE.Mesh(mergeGeometries(geos), material));
}
