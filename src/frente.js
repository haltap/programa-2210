// Los gatos son láminas: cada cuadro se vuelven hacia quien mira, respiran y así nunca se ven de canto.
import * as THREE from "three";

const lista = new Set();
// medidos con rayos: cuánto apartar a cada gato (según dónde está parado) para que no corte muebles ni paredes
const APARTE = {"93.0,-1.9":[0,-0.18],"92.0,-1.9":[0,-0.22],"93.0,1.9":[0,0.11],"96.2,2.6":[-0.04,0.04],"92.0,1.9":[0,0.22],"93.9,1.9":[0.1,0.23],"90.5,-3.1":[0.05,0],"90.5,-4.3":[0.12,0],"92.3,-5.0":[-0.19,0.19],"96.5,-5.0":[-0.19,0.19],"90.5,4.3":[0.08,0],"92.3,5.0":[-0.16,-0.16],"96.5,5.0":[-0.17,-0.17],"95.6,-1.6":[-0.14,-0.14],"98.5,1.4":[0.1,0.01],"6.5,-2.1":[0.08,-0.21],"-10.4,-3.3":[0.32,0.34],"-9.5,-3.9":[0.28,0.31]};
const yo = new THREE.Vector3(), el = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
export function deFrente(m, respira = false) {
  m.userData.gato = true;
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
    if (!m.userData.puesto) { // una sola vez
      m.userData.puesto = true;
      const a = APARTE[el.x.toFixed(1) + "," + el.z.toFixed(1)];
      if (a) { el.x += a[0]; el.z += a[1]; m.position.copy(m.parent.worldToLocal(el.clone())); }
    }
    m.parent.getWorldQuaternion(q); e.setFromQuaternion(q, "YXZ");
    let r = Math.atan2(yo.x - el.x, yo.z - el.z) - e.y;
    const { base, giro } = m.userData;
    if (giro !== undefined) r = base + Math.max(-giro, Math.min(giro, Math.atan2(Math.sin(r - base), Math.cos(r - base))));
    m.rotation.y = r;
    if (m.userData.respira) { const u = m.userData; u.alto ??= m.scale.y; m.scale.y = u.alto * (1 + Math.sin(t * 2.2 + u.fase) * 0.014); }
  }
}
