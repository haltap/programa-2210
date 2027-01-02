// La entrada a la entrevista: el telón, un cañón de luz que la sigue por el escenario, chispas a sus pies y la placa con su nombre.
import * as THREE from "three";

export function crearGala(plato) {
  const g = new THREE.Group(); g.visible = false; plato.add(g);
  const luz = (color, opacidad) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.85, 5, 24, 1, true), luz(0xffe2a0, 0.13)); haz.position.y = 2.5; g.add(haz);
  const ruedo = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 40), luz(0xffd070, 0.6)); ruedo.rotation.x = -Math.PI / 2; ruedo.position.y = 0.025; g.add(ruedo);
  const chispas = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.014 + (i % 3) * 0.006), luz([0xffe8a0, 0xff8ab0, 0x9ae0ff][i % 3], 0.95)); g.add(m); return m; });
  let t = 0, relojes = [];
  const pone = (id, en, dura) => { relojes.push(setTimeout(() => { const e = document.getElementById(id); e.hidden = true; void e.offsetWidth; e.hidden = false; relojes.push(setTimeout(() => (e.hidden = true), dura * 1000)); }, en * 1000)); };
  return {
    telon() { relojes.forEach(clearTimeout); relojes = []; pone("telon", 0, 3.2); },
    lamina(total) { pone("lamina", Math.max(1, total * 0.45), Math.min(4, total * 0.5)); },
    animar(dt, entrando, donde) {
      g.visible = entrando;
      if (!entrando) return;
      t += dt; g.position.set(donde.x, 0, donde.z);
      ruedo.scale.setScalar(1 + Math.sin(t * 5) * 0.08); haz.material.opacity = 0.11 + Math.sin(t * 7) * 0.025;
      chispas.forEach((m, i) => { const k = (t * (0.35 + (i % 5) * 0.06) + i * 0.137) % 1, a = i * 2.4 + t * 0.9, r = 0.45 + (i % 4) * 0.14; m.position.set(Math.cos(a) * r, k * 2.6, Math.sin(a) * r); m.scale.setScalar(Math.sin(k * Math.PI)); m.rotation.y = t * 3 + i; });
    },
  };
}
