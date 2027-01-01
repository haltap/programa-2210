// Señas para guiar sin hablar de golpe: bordes que parpadean en lo que falta por ver
// y burbujitas sobre las cabezas de quienes platican entre ellos.
import * as THREE from "three";

const ORO = "#ffd76a";
const latiendo = new Set();
export function latir(t) { const o = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.2)); for (const m of latiendo) m.opacity = o; }

const textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const lienzo = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
const brillante = (mapa) => { const m = new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }); latiendo.add(m); return m; };

// el contorno exacto de un recorte: la figura ensanchada en oro, sin su interior
const contornos = new Map();
export function borde(mesh) {
  const img = mesh.material.map.image;
  let mapa = contornos.get(img);
  if (!mapa) {
    const w = img.width, h = img.height;
    mapa = textura(lienzo(w, h, (c) => {
      const r = w * 0.026;
      for (let i = 0; i < 16; i++) c.drawImage(img, Math.cos(i * 0.393) * r, Math.sin(i * 0.393) * r);
      c.globalCompositeOperation = "source-in"; c.fillStyle = ORO; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "destination-out"; c.drawImage(img, 0, 0);
    }));
    contornos.set(img, mapa);
  }
  const m = new THREE.Mesh(mesh.geometry, brillante(mapa));
  mesh.add(m);
  return m;
}

// filo de puerta o de mueble: solo el canto brilla, pegado a su borde, sin sobresalir
export function marco(padre, w, h, x, y, z, ry = 0) {
  const mapa = textura(lienzo(Math.round(w * 160), Math.round(h * 160), (c, W, H) => {
    c.strokeStyle = ORO; c.shadowColor = ORO; c.shadowBlur = 7; c.lineWidth = 4;
    c.strokeRect(3, 3, W - 6, H - 6); c.strokeRect(3, 3, W - 6, H - 6);
  }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), brillante(mapa));
  m.position.set(x, y, z); m.rotation.y = ry; padre.add(m);
  return m;
}

// aro para las cosas pequeñas: siempre de frente
const aroMapa = textura(lienzo(128, 128, (c) => {
  c.strokeStyle = ORO; c.shadowColor = ORO; c.shadowBlur = 14; c.lineWidth = 7; c.setLineDash([20, 11]);
  c.beginPath(); c.arc(64, 64, 46, 0, 7); c.stroke(); c.stroke();
}));
export function aro(padre, x, y, z, lado = 0.6) {
  const m = new THREE.SpriteMaterial({ map: aroMapa, transparent: true, depthWrite: false, depthTest: false, fog: false });
  latiendo.add(m);
  const s = new THREE.Sprite(m); s.scale.set(lado, lado, 1); s.position.set(x, y, z); padre.add(s);
  return s;
}

// burbuja pequeña sobre la cabeza
const burbujas = new Map();
function mapaDe(texto) {
  if (!burbujas.has(texto)) burbujas.set(texto, textura(lienzo(384, 160, (c) => {
    c.font = '700 38px "Caveat", cursive';
    const ancho = Math.min(368, c.measureText(texto).width + 52), x = (384 - ancho) / 2;
    c.fillStyle = "#f4ead2"; c.strokeStyle = "#17101c"; c.lineWidth = 6; c.lineJoin = "round";
    c.beginPath(); c.roundRect(x, 12, ancho, 100, 44); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(172, 110); c.lineTo(186, 150); c.lineTo(214, 110); c.fill(); c.stroke(); c.fillRect(176, 100, 36, 12);
    c.fillStyle = "#17101c"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, 192, 64, ancho - 28);
  })));
  return burbujas.get(texto);
}
export function burbuja(padre, x, y, z, ancho = 1.25) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
  s.scale.set(ancho, ancho * (160 / 384), 1); s.position.set(x, y, z); s.visible = false; padre.add(s);
  return s;
}
// una plática por turnos entre varios: [quién, qué]; entre frase y frase hay silencio
export function platica(padre, cabezas, turnos, cada = 3.4, desfase = 0) {
  const globos = cabezas.map(([x, y, z]) => burbuja(padre, x, y, z));
  return (t) => {
    const u = Math.max(0, (t + desfase) / cada) || 0, [quien, texto] = turnos[Math.floor(u) % turnos.length]; // nunca un turno inexistente: detendría la animación
    globos.forEach((g, i) => {
      g.visible = i === quien && u % 1 < 0.74;
      if (g.visible && g.material.map !== mapaDe(texto)) { g.material.map = mapaDe(texto); g.material.needsUpdate = true; }
    });
  };
}
