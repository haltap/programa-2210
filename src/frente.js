// Los gatos son láminas: cada cuadro se vuelven hacia quien mira, respiran y así nunca se ven de canto.
import * as THREE from "three";

const lista = new Set();
const yo = new THREE.Vector3(), el = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
export function deFrente(m, respira = false) {
  m.userData.fase = lista.size * 1.7; m.userData.respira = respira; lista.add(m);
  return m;
}
const aLaVista = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
export function mirarCamara(camara, t) {
  camara.getWorldPosition(yo);
  for (const m of lista) {
    if (!m.parent) { lista.delete(m); continue; }
    if (!aLaVista(m)) continue;
    m.getWorldPosition(el);
    m.parent.getWorldQuaternion(q); e.setFromQuaternion(q, "YXZ");
    m.rotation.y = Math.atan2(yo.x - el.x, yo.z - el.z) - e.y;
    if (m.userData.respira) { const u = m.userData; u.alto ??= m.scale.y; m.scale.y = u.alto * (1 + Math.sin(t * 2.2 + u.fase) * 0.014); }
  }
}
