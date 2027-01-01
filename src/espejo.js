// Espejos que reflejan de verdad y cristal por el que se ve.
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

const yo = new THREE.Vector3(), el = new THREE.Vector3();
// en aparatos modestos los reflejos se recortan
export const calidad = { ligera: false, calles: [], cuadro: 0, usado: -1 };
// ella no se ve a sí misma en primera persona, pero los espejos sí deben verla
export const reflejo = { antes: null, despues: null };
let reflejando = false; // un espejo dentro de otro multiplicaría el dibujo sin que se note
// cambia una lámina ya colocada por un reflejo plano; de lejos conserva la última imagen para no pesar
export function espejar(m, geometria = m.geometry, tinte = 0xa8a8c8) {
  const r = new Reflector(geometria, { textureWidth: 384, textureHeight: 512, color: tinte, clipBias: 0.003 });
  r.position.copy(m.position); r.quaternion.copy(m.quaternion); r.scale.copy(m.scale); r.userData.vivo = true;
  r.translateZ(0.032); // por delante del marco: si no, el cristal refleja el contorno negro que tiene justo detrás
  const pintar = r.onBeforeRender;
  let hecho = -1; // como mucho un espejo por cuadro: nunca se redibujan todos a la vez
  r.onBeforeRender = (render, escena, camara) => {
    if (reflejando) return;
    const lejos = camara.getWorldPosition(yo).distanceTo(r.getWorldPosition(el));
    const cada = (lejos < 3.5 ? 3 : lejos < (calidad.ligera ? 6 : 12) ? 8 : 30) * (calidad.ligera ? 2 : 1);
    if (hecho >= 0 && (calidad.cuadro - hecho < cada || calidad.usado === calidad.cuadro)) return;
    hecho = calidad.usado = calidad.cuadro;
    reflejando = true;
    reflejo.antes?.(r, camara); pintar.call(r, render, escena, camara); reflejo.despues?.();
    reflejando = false;
  };
  m.parent.add(r); m.removeFromParent();
  return r;
}
export const ovalo = (rx, ry) => new THREE.CircleGeometry(1, 40).scale(rx, ry, 1);

let brillos = null;
export function cristal(padre, w, h, x, y, z, ry = 0, tono = 0x9ac0f0) {
  if (!brillos) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); g.fillStyle = "#ffffff";
    for (const [a, b] of [[10, 14], [40, 5], [82, 20]]) { g.globalAlpha = 0.6; g.beginPath(); g.moveTo(a, 128); g.lineTo(a + 44, 0); g.lineTo(a + 44 + b, 0); g.lineTo(a + b, 128); g.fill(); }
    brillos = new THREE.CanvasTexture(c);
  }
  for (const m of [new THREE.MeshBasicMaterial({ color: tono, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ map: brillos, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.userData.vivo = true; padre.add(p);
  }
}
