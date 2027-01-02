// Cosas escondidas por la casa para que valga la pena curiosear: ponis de trapo (originales), camarones y recuerdos.
import * as THREE from "three";
import { lienzo } from "./tinta.js";
import { halo } from "./efectos.js";
import { camaron } from "./camaron.js";

// un poni de peluche inventado aquí: cabezón, ojos grandes, crin en mechones de tres tonos, cascos y costuras
function poni(c, cuerpo, sombra, crin, crin2, luz, marca) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#1c0e18";
  const pinta = (d, color, ancho = 6) => { const p = new Path2D(d); c.fillStyle = color; c.lineWidth = ancho; c.stroke(p); c.fill(p); return p; };
  const raya = (d, color, ancho = 3) => { c.save(); c.strokeStyle = color; c.lineWidth = ancho; c.stroke(new Path2D(d)); c.restore(); };
  const volumen = (p) => { c.save(); c.clip(p); const g = c.createLinearGradient(60, 20, 200, 240); g.addColorStop(0, "#ffffff55"); g.addColorStop(0.45, "#ffffff00"); g.addColorStop(1, "#1c0a2a66"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.restore(); };
  // cola en rizos
  pinta("M190 146C232 118 256 152 240 184C232 202 246 214 250 212C238 236 204 232 206 204C208 182 226 178 220 164C212 154 200 162 190 172Z", crin);
  raya("M200 150C228 138 244 160 232 184C222 202 228 218 240 220", crin2, 9); raya("M196 160C222 150 230 168 220 184", luz, 5);
  // patas de atrás, luego el cuerpo y las de adelante
  for (const x of [104, 172]) { pinta(`M${x} 176h22v40q-11 10-22 0Z`, sombra); pinta(`M${x - 1} 212h24l2 13q-14 9-28 0Z`, "#4a2a44", 4); }
  volumen(pinta("M80 158C84 130 130 130 158 138C196 130 214 160 200 190C188 210 150 198 130 202C100 208 76 190 80 158Z", cuerpo));
  for (const x of [80, 148]) { volumen(pinta(`M${x} 178C${x} 192 ${x - 2} 214 ${x - 2} 228Q${x + 13} 240 ${x + 30} 228C${x + 28} 212 ${x + 28} 192 ${x + 30} 178Z`, cuerpo)); pinta(`M${x - 3} 226q16 10 34 0l2 14q-19 10-38 0Z`, "#6a3a5c", 4); raya(`M${x + 4} 233q8 3 16 1`, "#ffffff77"); }
  // orejas y cabezota
  pinta("M106 44C108 22 118 10 130 6C138 20 140 36 134 52Z", sombra); pinta("M62 46C52 30 52 16 56 6C72 12 84 24 88 40Z", cuerpo); pinta("M66 38C60 28 60 20 62 16C70 22 76 28 78 36Z", luz, 2);
  volumen(pinta("M40 92C40 52 70 34 100 36C136 38 154 66 148 100C142 134 116 148 96 146C86 154 66 158 46 152C22 146 18 124 30 112C36 106 40 100 40 92Z", cuerpo));
  // ojo grande con pestañas y dos brillos, hocico, sonrisa y chapas
  c.fillStyle = "#fff"; c.lineWidth = 4; const blanco = new Path2D(); blanco.ellipse(80, 90, 19, 24, -0.08, 0, 7); c.stroke(blanco); c.fill(blanco);
  const g = c.createLinearGradient(0, 74, 0, 112); g.addColorStop(0, "#2a1440"); g.addColorStop(1, crin); c.fillStyle = g; c.beginPath(); c.ellipse(77, 93, 13, 18, -0.08, 0, 7); c.fill();
  c.fillStyle = "#140a1c"; c.beginPath(); c.ellipse(76, 92, 7, 10, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(82, 82, 6, 0, 7); c.fill(); c.beginPath(); c.arc(72, 102, 3, 0, 7); c.fill();
  raya("M60 76C68 60 94 60 101 78M62 74l-9-6M68 66l-6-9M78 63l-2-10", "#1c0e18", 4.5);
  c.fillStyle = "#ff6a9a77"; c.beginPath(); c.ellipse(66, 124, 14, 8, 0, 0, 7); c.fill(); c.fillStyle = "#1c0e18"; c.beginPath(); c.ellipse(34, 122, 2.5, 4, 0.4, 0, 7); c.fill();
  raya("M36 138q14 10 28-1", "#1c0e18", 3.5);
  // la crin: copete, melena larga y mechones
  pinta("M74 40C86 4 150 6 162 52C190 66 192 104 172 118C196 132 190 172 160 176C174 156 152 148 140 156C124 164 108 158 106 146C136 140 144 114 136 92C126 66 104 52 74 40Z", crin);
  pinta("M98 24C140 18 166 52 158 84C180 98 176 124 158 130C166 112 148 102 144 90C142 62 126 40 98 24Z", crin2, 4);
  pinta("M74 40C70 16 104 10 124 24C104 26 100 34 104 44C92 40 84 46 78 58C74 52 72 46 74 40Z", crin, 5);
  raya("M92 26C130 28 154 54 150 84M150 112C170 122 174 144 162 158M128 150C140 148 150 150 154 156", luz, 4);
  // costura de peluche, la marca en el anca y un lacito
  c.save(); c.setLineDash([5, 7]); raya("M92 148C110 192 150 190 190 176", "#1c0e1877", 2.5); c.restore();
  marca(c, 172, 166);
  pinta("M106 148L90 138L92 160ZM106 148L124 140L120 162Z", luz, 4); pinta("M100 142h13v12h-13Z", crin, 3);
}
const estrella = (col) => (c, x, y) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, r = i % 2 ? 7 : 17; c[i ? "lineTo" : "moveTo"](x + Math.sin(a) * r, y - Math.cos(a) * r); } c.fill(); };
export const DIBUJOS = {
  canela: (c) => poni(c, "#d7a8e6", "#a878c0", "#f0568c", "#ffb03a", "#ffe6a0", (k, x, y) => camaron(k, x, y, 20)),
  turron: (c) => poni(c, "#fbeac4", "#d8b884", "#2fb4c4", "#9a6ae0", "#c8f6f0", estrella("#f0a830")),
  tinta: (c) => poni(c, "#8a96e0", "#5a66b0", "#332a60", "#e8486a", "#b8c4ff", estrella("#fff0c0")),
  camaron: (c) => camaron(c, 128, 130, 88),
  dorado: (c) => camaron(c, 128, 130, 88, "#f0c040"),
  taza: (c) => { c.strokeStyle = "#1c0e18"; c.lineWidth = 8; c.fillStyle = "#f4ecd8"; const p = new Path2D("M60 90H180V160Q180 206 120 206Q60 206 60 160Z"); c.fill(p); c.stroke(p); c.beginPath(); c.arc(188, 132, 26, -1.3, 1.5); c.stroke(); camaron(c, 118, 150, 36); },
  boleto: (c) => { c.translate(128, 128); c.rotate(-0.2); c.fillStyle = "#f0d890"; c.strokeStyle = "#1c0e18"; c.lineWidth = 7; c.fillRect(-100, -56, 200, 112); c.strokeRect(-100, -56, 200, 112); c.fillStyle = "#7a1c30"; c.textAlign = "center"; c.font = '700 34px "Special Elite", monospace'; c.fillText("VALE POR", 0, -12); c.fillText("UNA PELI", 0, 30); },
  frasco: (c) => { c.strokeStyle = "#1c0e18"; c.lineWidth = 8; c.fillStyle = "#a8e0e888"; const p = new Path2D("M100 50H156V80Q190 96 190 130V200Q190 216 172 216H84Q66 216 66 200V130Q66 96 100 80Z"); c.fill(p); c.stroke(p); c.fillStyle = "#c8902a"; c.fillRect(96, 30, 64, 24); c.strokeRect(96, 30, 64, 24); c.fillStyle = "#f4ecd8"; c.fillRect(98, 118, 60, 74); c.strokeRect(98, 118, 60, 74); c.beginPath(); for (let y = 136; y < 182; y += 14) { c.moveTo(108, y); c.lineTo(148, y); } c.lineWidth = 4; c.stroke(); },
};

// lo encontrado se recuerda entre visitas: de ahí sale la ropa que se desbloquea
const MEMORIA = "22.10-secretos";
export const hallazgos = new Set((() => { try { return JSON.parse(localStorage.getItem(MEMORIA)) ?? []; } catch { return []; } })());

// dónde está cada uno (coordenadas del mundo), y qué dice al encontrarlo
export function crearTesoros({ lobby, pasillo, E, P2, PASILLO }) {
  const lista = [
    ["canela", lobby, "vestibulo", E + 2.2, 0.42, -7.2, "Poni Canela", "Vive debajo de la escalera. Su marca es un camarón y no piensa explicarlo."],
    ["camaron", lobby, "vestibulo", E + 8.9, 0.5, 7.4, "Camarón de peluche", "Remedio de emergencia para días pesados. Abrácelo dos veces y repita si persiste."],
    ["frasco", lobby, "vestibulo", E + 9.2, 0.4, 5.4, "Un mensaje en un frasco", "«Si está leyendo esto, ya exploró más que él buscando las llaves. Se le quiere en esta casa.»"],
    ["turron", lobby, "vestibulo", E + 12.9, P2 + 0.62, -3.1, "Poni Luna Turrón", "Se escapó al balcón a ver las luces. Dice que desde aquí todo se ve menos complicado."],
    ["dorado", lobby, "vestibulo", E + 10.6, P2 + 0.75, 3.3, "El Camarón Dorado", "Solo aparece ante quien sabe mirar. Don Bigotes lleva años buscándolo y va a fingir que no le duele."],
    ["tinta", lobby, "vestibulo", E + 2.3, P2 + 0.55, 5.2, "Poni Tinta", "Se esconde entre las maletas. Anota todo lo bonito que oye y hoy ya va por la segunda hoja."],
    ["boleto", lobby, "vestibulo", E + 8.7, P2 + 0.7, -6.9, "Boleto para el cine", "Vale por una película. La que sea, o la que usted quiera: él ya dijo que sí antes de saber cuál."],
    ["taza", pasillo, "pasillo", PASILLO - 5.4, 0.6, 1.1, "La taza del camarón", "Todavía está tibia. Alguien la dejó lista por si usted llegaba con frío."],
  ].map(([id, padre, lugar, x, y, z, nombre, texto]) => {
    const dibujo = lienzo(512, 512, (c) => { c.scale(2, 2); DIBUJOS[id](c); });
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dibujo, transparent: true, alphaTest: 0.08 })); m.position.set(x, y, z); m.scale.setScalar(0.52); padre.add(m);
    const luz = halo(padre, x, y, z - 0.01, 0.95, 0xffd080, 0.42);
    const hallado = hallazgos.has(id); m.visible = luz.visible = !hallado;
    return { id, lugar, x, y, z, nombre, texto, m, luz, hallado };
  });
  return {
    total: lista.length,
    get hallados() { return lista.filter((t) => t.hallado); },
    cerca(lugar, p, alto) { return lista.find((t) => !t.hallado && t.lugar === lugar && Math.hypot(p.x - t.x, p.z - t.z) < 1.4 && Math.abs(alto - (t.y - 0.6)) < 1.2); },
    tomar(t) { t.hallado = true; hallazgos.add(t.id); try { localStorage.setItem(MEMORIA, JSON.stringify([...hallazgos])); } catch {} t.m.visible = t.luz.visible = false; },
    animar(s) { lista.forEach((t, i) => { if (t.hallado) return; t.m.position.y = t.y + Math.sin(s * 2 + i) * 0.04; t.m.material.rotation = Math.sin(s * 1.4 + i * 2) * 0.09; t.luz.material.opacity = 0.34 + Math.sin(s * 3 + i) * 0.14; }); },
  };
}
