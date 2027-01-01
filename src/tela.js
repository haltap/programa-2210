// Tela simulada (Verlet): cuelga de su borde de arriba, pesa, y el viento la mueve.
import * as THREE from "three";

const telas = [];
const aLaVista = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
export const animarTelas = (dt) => { for (const [m, f] of telas) if (aLaVista(m)) f(dt); };

export function crearTela(padre, { ancho, alto, mapa, x, y, z, ry = 0, nx = 8, ny = 14, viento = 1, recogida = 0 }) {
  const geo = new THREE.PlaneGeometry(ancho, alto, nx, ny);
  const material = new THREE.MeshToonMaterial({ map: mapa, side: THREE.DoubleSide });
  const malla = new THREE.Mesh(geo, material); malla.position.set(x, y - alto / 2, z); malla.rotation.y = ry; malla.userData.sinChoque = true; malla.userData.vivo = true; padre.add(malla);
  const p = geo.attributes.position, n = p.count, cols = nx + 1;
  // pliegues de partida: así cae con volumen y no como una lámina
  for (let i = 0; i < n; i++) { const u = (i % cols) / nx, v = Math.floor(i / cols) / ny; p.setZ(i, Math.sin(u * Math.PI * 5) * 0.035 * (ancho + 0.3)); if (recogida) p.setX(i, p.getX(i) * (1 - recogida * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.7))); }
  const ahora = Float32Array.from(p.array), antes = Float32Array.from(p.array), reposo = Float32Array.from(p.array);
  const lazos = [];
  const largo = (a, b) => Math.hypot(reposo[a * 3] - reposo[b * 3], reposo[a * 3 + 1] - reposo[b * 3 + 1], reposo[a * 3 + 2] - reposo[b * 3 + 2]);
  for (let i = 0; i < n; i++) { if (i % cols < nx) lazos.push([i, i + 1, largo(i, i + 1)]); if (i + cols < n) lazos.push([i, i + cols, largo(i, i + cols)]); }
  geo.computeVertexNormals();
  let t = 0;
  const mover = (dt) => {
    const h = Math.min(dt, 1 / 30); t += h;
    for (let i = cols; i < n; i++) for (let k = 0; k < 3; k++) {
      const j = i * 3 + k, v = (ahora[j] - antes[j]) * 0.96;
      antes[j] = ahora[j];
      const empuje = k === 1 ? -3.2 : k === 2 ? (Math.sin(t * 2.1 + reposo[i * 3] * 4 + reposo[i * 3 + 1] * 2) + 0.5 * Math.sin(t * 5.3 + i)) * viento : 0;
      ahora[j] += v + empuje * h * h + (reposo[j] - ahora[j]) * (k === 1 ? 0 : 0.012);
    }
    for (let it = 0; it < 3; it++) for (const [a, b, d] of lazos) {
      const dx = ahora[b * 3] - ahora[a * 3], dy = ahora[b * 3 + 1] - ahora[a * 3 + 1], dz = ahora[b * 3 + 2] - ahora[a * 3 + 2], l = Math.hypot(dx, dy, dz) || 1, f = ((l - d) / l) * 0.5;
      const fa = a < cols ? 0 : b < cols ? 2 : 1, fb = b < cols ? 0 : a < cols ? 2 : 1;
      ahora[a * 3] += dx * f * fa; ahora[a * 3 + 1] += dy * f * fa; ahora[a * 3 + 2] += dz * f * fa;
      ahora[b * 3] -= dx * f * fb; ahora[b * 3 + 1] -= dy * f * fb; ahora[b * 3 + 2] -= dz * f * fb;
    }
    p.array.set(ahora); p.needsUpdate = true; geo.computeVertexNormals();
  };
  telas.push([malla, mover]);
  return malla;
}
