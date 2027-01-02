// Cosas escondidas por la casa para que valga la pena curiosear: ponis de trapo (originales), camarones y recuerdos.
import * as THREE from "three";
import { lienzo } from "./tinta.js";
import { halo } from "./efectos.js";
import { camaron } from "./camaron.js";

// un poni de peluche inventado aquí: cuerpo, crin de dos colores y su marca en el anca
function poni(c, cuerpo, crin, crin2, marca) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#1c0e18"; c.lineWidth = 7;
  const pinta = (d, color) => { const p = new Path2D(d); c.fillStyle = color; c.fill(p); c.stroke(p); };
  pinta("M188 150C236 128 244 192 214 226C236 172 206 176 192 188Z", crin);
  for (const x of [76, 108, 148, 176]) pinta(`M${x} 176h24v52q-12 10-24 0Z`, cuerpo);
  pinta("M66 160C66 128 200 128 200 166C200 200 66 204 66 160Z", cuerpo);
  pinta("M54 38L70 8L86 36Z", cuerpo);
  pinta("M44 66C52 26 116 26 120 74C126 112 110 150 118 168L76 174C72 140 74 124 60 120C22 122 12 104 22 90C30 76 42 82 44 66Z", cuerpo);
  pinta("M60 34C100 4 152 34 138 84C166 92 158 138 128 148C142 122 118 112 112 96C116 60 92 46 60 34Z", crin);
  pinta("M88 34C122 30 138 62 128 88C122 66 108 52 88 34Z", crin2);
  c.fillStyle = "#1c0e18"; c.beginPath(); c.ellipse(66, 74, 9, 13, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(69, 69, 4, 0, 7); c.fill();
  c.beginPath(); c.arc(30, 97, 3, 0, 7); c.fillStyle = "#1c0e18"; c.fill(); c.beginPath(); c.moveTo(30, 108); c.quadraticCurveTo(44, 118, 54, 108); c.stroke();
  c.fillStyle = "#ff8ab088"; c.beginPath(); c.arc(54, 96, 8, 0, 7); c.fill();
  marca(c, 166, 166);
}
const estrella = (col) => (c, x, y) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, r = i % 2 ? 7 : 17; c[i ? "lineTo" : "moveTo"](x + Math.sin(a) * r, y - Math.cos(a) * r); } c.fill(); };
const DIBUJOS = {
  canela: (c) => poni(c, "#c89ad8", "#f06a9a", "#ffd860", (k, x, y) => camaron(k, x, y, 20)),
  turron: (c) => poni(c, "#f4e2b8", "#5ac0c8", "#a87ae0", estrella("#f0a830")),
  tinta: (c) => poni(c, "#7a86d0", "#2a2450", "#e8506a", estrella("#fff0c0")),
  camaron: (c) => camaron(c, 128, 130, 88),
  dorado: (c) => camaron(c, 128, 130, 88, "#f0c040"),
  taza: (c) => { c.strokeStyle = "#1c0e18"; c.lineWidth = 8; c.fillStyle = "#f4ecd8"; const p = new Path2D("M60 90H180V160Q180 206 120 206Q60 206 60 160Z"); c.fill(p); c.stroke(p); c.beginPath(); c.arc(188, 132, 26, -1.3, 1.5); c.stroke(); camaron(c, 118, 150, 36); },
  boleto: (c) => { c.translate(128, 128); c.rotate(-0.2); c.fillStyle = "#f0d890"; c.strokeStyle = "#1c0e18"; c.lineWidth = 7; c.fillRect(-100, -56, 200, 112); c.strokeRect(-100, -56, 200, 112); c.fillStyle = "#7a1c30"; c.textAlign = "center"; c.font = '700 34px "Special Elite", monospace'; c.fillText("VALE POR", 0, -12); c.fillText("UNA PELI", 0, 30); },
  frasco: (c) => { c.strokeStyle = "#1c0e18"; c.lineWidth = 8; c.fillStyle = "#a8e0e888"; const p = new Path2D("M100 50H156V80Q190 96 190 130V200Q190 216 172 216H84Q66 216 66 200V130Q66 96 100 80Z"); c.fill(p); c.stroke(p); c.fillStyle = "#c8902a"; c.fillRect(96, 30, 64, 24); c.strokeRect(96, 30, 64, 24); c.fillStyle = "#f4ecd8"; c.fillRect(98, 118, 60, 74); c.strokeRect(98, 118, 60, 74); c.beginPath(); for (let y = 136; y < 182; y += 14) { c.moveTo(108, y); c.lineTo(148, y); } c.lineWidth = 4; c.stroke(); },
};

// dónde está cada uno (coordenadas del mundo), y qué dice al encontrarlo
export function crearTesoros({ lobby, pasillo, E, P2, PASILLO }) {
  const lista = [
    ["canela", lobby, "vestibulo", E + 2.2, 0.42, -7.2, "Poni Canela", "Vive debajo de la escalera. Su marca es un camarón y no piensa explicarlo."],
    ["camaron", lobby, "vestibulo", E + 8.9, 0.5, 7.4, "Camarón de peluche", "Remedio de emergencia para días pesados. Abrácelo dos veces y repita si persiste."],
    ["frasco", lobby, "vestibulo", E + 11.2, 0.4, 5.4, "Un mensaje en un frasco", "«Si está leyendo esto, ya exploró más que él buscando las llaves. Se le quiere en esta casa.»"],
    ["turron", lobby, "vestibulo", E + 12.9, P2 + 0.62, -3.1, "Poni Luna Turrón", "Se escapó al balcón a ver las luces. Dice que desde aquí todo se ve menos complicado."],
    ["dorado", lobby, "vestibulo", E + 10.6, P2 + 0.75, 3.3, "El Camarón Dorado", "Solo aparece ante quien sabe mirar. Don Bigotes lleva años buscándolo y va a fingir que no le duele."],
    ["tinta", lobby, "vestibulo", E + 2.3, P2 + 0.55, 5.2, "Poni Tinta", "Se esconde entre las maletas. Anota todo lo bonito que oye y hoy ya va por la segunda hoja."],
    ["boleto", lobby, "vestibulo", E + 8.7, P2 + 0.7, -6.9, "Boleto para el cine", "Vale por una película. La que sea, o la que usted quiera: él ya dijo que sí antes de saber cuál."],
    ["taza", pasillo, "pasillo", PASILLO - 5.4, 0.6, 1.1, "La taza del camarón", "Todavía está tibia. Alguien la dejó lista por si usted llegaba con frío."],
  ].map(([id, padre, lugar, x, y, z, nombre, texto]) => {
    const dibujo = lienzo(256, 256, DIBUJOS[id]);
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dibujo, transparent: true, alphaTest: 0.08 })); m.position.set(x, y, z); m.scale.setScalar(0.52); padre.add(m);
    const luz = halo(padre, x, y, z - 0.01, 0.95, 0xffd080, 0.42);
    return { id, lugar, x, y, z, nombre, texto, m, luz, hallado: false };
  });
  return {
    total: lista.length,
    get hallados() { return lista.filter((t) => t.hallado); },
    cerca(lugar, p, alto) { return lista.find((t) => !t.hallado && t.lugar === lugar && Math.hypot(p.x - t.x, p.z - t.z) < 1.4 && Math.abs(alto - (t.y - 0.6)) < 1.2); },
    tomar(t) { t.hallado = true; t.m.visible = t.luz.visible = false; },
    animar(s) { lista.forEach((t, i) => { if (t.hallado) return; t.m.position.y = t.y + Math.sin(s * 2 + i) * 0.04; t.m.material.rotation = Math.sin(s * 1.4 + i * 2) * 0.09; t.luz.material.opacity = 0.34 + Math.sin(s * 3 + i) * 0.14; }); },
  };
}
