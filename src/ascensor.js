// Las puertas de cada planta: cerradas mientras la cabina no está, con su botón de llamada y su indicador.
import * as THREE from "three";
import { toon, brillo, caja, lienzo } from "./tinta.js";

const ORO = 0xc9a44c, NOGAL = 0x3a2010;
const hoja = (h) => lienzo(128, 384, (c) => {
  const g = c.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "#8a641e"); g.addColorStop(0.45, "#e0b860"); g.addColorStop(1, "#7a5418"); c.fillStyle = g; c.fillRect(0, 0, 128, 384);
  c.strokeStyle = "#1c0e06"; c.lineWidth = 7; c.strokeRect(5, 5, 118, 374); c.lineWidth = 3; c.strokeRect(16, 16, 96, 352);
  c.lineWidth = 4; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(64, 250); c.lineTo(64 + i * 26, 30 + Math.abs(i) * 16); c.stroke(); } // abanico de sol
  c.fillStyle = "#3a1c0a"; c.beginPath(); c.moveTo(64, 214); c.lineTo(92, 252); c.lineTo(64, 290); c.lineTo(36, 252); c.closePath(); c.fill(); c.stroke();
  for (const x of [34, 54, 74, 94]) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x, 366); c.stroke(); }
  c.strokeStyle = "#fff0b050"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = (i * 47) % 120 + 4, y = (i * 91) % 370 + 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y + 26); c.stroke(); }
  if (h) { c.fillStyle = "#1c0e0640"; c.fillRect(0, 340, 128, 44); }
});

export function descansillo(padre, X, y, alto) {
  const g = new THREE.Group(); g.position.set(X, y, 0); padre.add(g);
  const mat = toon(0xffffff, hoja(true));
  const hojas = [-1, 1].map((k) => {
    const m = new THREE.Group(); m.position.set(0.985, 0, 0); g.add(m);
    caja(m, 0.045, alto, 0.93, ORO, 0, alto / 2, 0, 0.01);
    for (const lado of [1, -1]) { const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.89, alto - 0.04), mat); cara.position.set(lado * 0.027, alto / 2, 0); cara.rotation.y = lado * Math.PI / 2; m.add(cara); }
    return { m, k };
  });
  const abrir = (k) => { const s = 1 - k * 0.84; for (const p of hojas) { p.m.scale.z = s; p.m.position.z = p.k * (0.93 - 0.465 * s); } };
  // la placa de llamada: indicador arriba y un botón cuadrado de nácar
  const placa = new THREE.Group(); placa.position.set(1.09, 0, 1.24); g.add(placa);
  caja(placa, 0.05, 0.86, 0.36, ORO, 0, 1.5, 0, 0.014); caja(placa, 0.02, 0.76, 0.27, NOGAL, 0.03, 1.5, 0, 0.006);
  const lamina = document.createElement("canvas"); lamina.width = 128; lamina.height = 96;
  const tex = new THREE.CanvasTexture(lamina); tex.colorSpace = THREE.SRGBColorSpace;
  const tablero = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.19), new THREE.MeshBasicMaterial({ map: tex })); tablero.position.set(0.043, 1.76, 0); tablero.rotation.y = Math.PI / 2; placa.add(tablero);
  const boton = caja(placa, 0.04, 0.11, 0.11, 0xf0e0c0, 0.055, 1.3, 0, 0.012); boton.rotation.x = Math.PI / 4;
  const apagado = boton.material, encendido = brillo(0xffd060);
  let puesto = "";
  const indicar = (piso, flecha, llamado) => {
    boton.material = llamado ? encendido : apagado;
    if (puesto === piso + flecha) return; puesto = piso + flecha;
    const c = lamina.getContext("2d"); c.fillStyle = "#140a10"; c.fillRect(0, 0, 128, 96); c.strokeStyle = "#c9a44c"; c.lineWidth = 5; c.strokeRect(3, 3, 122, 90);
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = '700 44px "Special Elite", monospace'; c.fillStyle = "#ffb040"; c.fillText(piso, 64, flecha ? 64 : 50);
    if (flecha) { c.font = "700 24px sans-serif"; c.fillText(flecha, 64, 24); }
    tex.needsUpdate = true;
  };
  abrir(0); indicar(1, "", false);
  return { abrir, indicar, X, y };
}
