// Luz dibujada: halos, sombras de contacto, haces y polvo en el aire.
import * as THREE from "three";
import { haz, lienzo } from "./tinta.js";

const disco = (centro, borde) => lienzo(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 2, 64, 64, 63);
  g.addColorStop(0, centro); g.addColorStop(0.35, borde); g.addColorStop(1, "#0000");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});
let luz = null, negro = null;
const LUZ = () => (luz ??= disco("#ffffffff", "#ffffff55"));
const NEGRO = () => (negro ??= disco("#000000ee", "#000000aa"));

export function halo(padre, x, y, z, tam, color, fuerza = 0.5) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: LUZ(), color, transparent: true, opacity: fuerza, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.position.set(x, y, z); s.scale.setScalar(tam); padre.add(s);
  return s;
}
const enSuelo = (padre, x, y, z, w, d, material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); padre.add(m);
  return m;
};
export const sombra = (padre, x, z, w, d, y = 0.09) =>
  enSuelo(padre, x, y, z, w, d, new THREE.MeshBasicMaterial({ map: NEGRO(), transparent: true, opacity: 0.75, depthWrite: false }));
export const charco = (padre, x, z, w, d, color, y = 0.095, fuerza = 0.3) =>
  enSuelo(padre, x, y, z, w, d, new THREE.MeshBasicMaterial({ map: LUZ(), color, transparent: true, opacity: fuerza, blending: THREE.AdditiveBlending, depthWrite: false }));

// haz de reflector: cono que se apaga hacia el suelo
export function reflector(padre, desde, hasta, radio, color, fuerza = 0.16) {
  const dir = new THREE.Vector3().subVectors(hasta, desde), largo = dir.length();
  const geo = new THREE.ConeGeometry(radio, largo, 24, 1, true);
  const m = new THREE.Mesh(geo, haz(color, fuerza));
  m.position.addVectors(desde, hasta).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
  padre.add(m);
  return m;
}
export function polvo(padre, n, caja, color = 0xffe0b0) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) p.set([caja.x + (Math.random() - 0.5) * caja.w, Math.random() * caja.h, caja.z + (Math.random() - 0.5) * caja.d], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: LUZ(), color, size: 0.035, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  padre.add(m);
  return (t) => { m.position.y = Math.sin(t * 0.25) * 0.12; m.position.x = Math.sin(t * 0.13) * 0.1; };
}
