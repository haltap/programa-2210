// El camarón de la casa: un solo cuerpo curvo con caparazón en láminas, rostro aserrado,
// ojos hundidos, boca cosida y patas articuladas. Tétrico sin llegar a asustar.
import { figura, linea } from "./grabado.js";

const T = "#140c16";
const azar = (n) => { const s = Math.sin(n * 78.233 + 2.7) * 43758.5453; return s - Math.floor(s); };
const f = (n) => n.toFixed(1);
const camino = (pts, cierra = true) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + (cierra ? "Z" : "");

// el espinazo: de la cabeza (arriba a la derecha) a la cola (abajo a la izquierda)
const ESPINA = [[60, -44], [-6, -96], [-92, -14], [-54, 70]];
const punto = (u) => { const v = 1 - u, k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map((i) => ESPINA.reduce((s, p, j) => s + p[i] * k[j], 0)); };
// p + normal hacia fuera (el lomo) a una distancia d; d negativa va hacia el vientre
const lado = (u, d) => {
  const [x, y] = punto(u), [ax, ay] = punto(Math.max(0, u - 0.01)), [bx, by] = punto(Math.min(1, u + 0.01)), L = Math.hypot(bx - ax, by - ay) || 1;
  let nx = -(by - ay) / L, ny = (bx - ax) / L;
  if (nx * (x - 10) + ny * (y - 20) < 0) { nx = -nx; ny = -ny; }
  return [x + nx * d, y + ny * d];
};
const ancho = (u) => 36 - u * 26 + Math.sin(u * 3.14) * 3;

export function camaron(c, x, y, r, col = "#f0785a", o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.giro ?? 0); c.scale(o.espejo ? -r / 100 : r / 100, r / 100);
  c.lineJoin = c.lineCap = "round";

  // antenas larguísimas y lacias, y los bigotes cortos
  linea(c, "M88 -62C106 -140 20 -176 -46 -146S-120 -82 -104 -34", col, 2.6);
  linea(c, "M94 -56C150 -126 142 -168 104 -176S62 -152 78 -140", col, 2.6);
  for (let i = 0; i < 4; i++) linea(c, `M${98 + i * 5} ${-46 + i * 3}q${16 + i * 5} ${2 + i * 6} ${14 + i * 2} ${24 + i * 5}`, col, 1.6);

  // patas con rodilla, que cuelgan del vientre
  [0.08, 0.17, 0.27, 0.38, 0.5].forEach((u, i) => {
    const [px, py] = lado(u, -ancho(u) * 0.7), rx = px + 17 - i * 2, ry = py + 16 + (i % 2) * 4, fx = rx - 9 + i, fy = ry + 22 - i * 2;
    figura(c, camino([[px - 4, py], [rx, ry - 3], [fx, fy], [rx - 5, ry + 3], [px + 3, py + 5]]), col, 2.2);
    linea(c, `M${f(fx)} ${f(fy)}l5 7M${f(rx)} ${f(ry)}l7 -2`, col, 1.8);
  });

  // cola: varillas en punta con membrana rasgada
  const [tx, ty] = punto(1);
  for (const [dx, dy] of [[-38, 22], [-18, 40], [8, 42]]) {
    figura(c, `M${f(tx - 5)} ${f(ty - 4)}Q${f(tx + dx * 0.9 - 10)} ${f(ty + dy * 0.4)} ${f(tx + dx)} ${f(ty + dy)}L${f(tx + dx * 0.72 + 2)} ${f(ty + dy * 0.76)}L${f(tx + dx * 0.72 + 10)} ${f(ty + dy * 0.9)}Q${f(tx + dx * 0.3 + 10)} ${f(ty + dy * 0.3)} ${f(tx + 7)} ${f(ty)}Z`, col, 2.8);
    for (const k of [-4, 0, 4]) linea(c, `M${f(tx)} ${f(ty + 2)}L${f(tx + dx * 0.8 + k)} ${f(ty + dy * 0.82 - k * 0.4)}`, T, 1);
  }

  // el cuerpo, de una sola pieza
  const U = [...Array(25)].map((_, i) => i / 24);
  const cuerpo = camino([...U.map((u) => lado(u, ancho(u))), ...[...U].reverse().map((u) => lado(u, -ancho(u) * 0.82))]);
  figura(c, cuerpo, col, 4);
  c.save(); c.clip(new Path2D(cuerpo));
  // láminas del caparazón, montadas una sobre otra
  for (const u of [0.28, 0.4, 0.52, 0.64, 0.76, 0.87]) {
    const a = lado(u, ancho(u) * 1.2), m = lado(u + 0.085, 0), b = lado(u, -ancho(u));
    const s = lado(u + 0.05, ancho(u) * 1.2), n = lado(u + 0.135, 0), t = lado(u + 0.05, -ancho(u));
    c.fillStyle = "rgba(30,4,18,0.34)"; c.fill(new Path2D(`M${a}Q${m} ${b}L${t}Q${n} ${s}Z`));
    linea(c, `M${f(a[0])} ${f(a[1])}Q${f(m[0])} ${f(m[1])} ${f(b[0])} ${f(b[1])}`, T, 3.2);
    c.strokeStyle = "rgba(255,238,214,0.5)"; c.lineWidth = 2; c.beginPath();
    const p = lado(u - 0.025, ancho(u) * 0.86), q = lado(u + 0.04, 2); c.moveTo(...p); c.quadraticCurveTo(...lado(u + 0.04, ancho(u) * 0.5), ...q); c.stroke();
  }
  // pecas, poros y estrías
  for (let i = 0; i < 240; i++) {
    const u = azar(i), d = (azar(i + 300) * 1.8 - 0.8) * ancho(u), [px, py] = lado(u, d);
    c.fillStyle = i % 4 ? "rgba(70,8,20,0.45)" : "rgba(255,230,200,0.5)";
    c.beginPath(); c.ellipse(px, py, 0.5 + azar(i + 9) ** 3 * 3, 0.4 + azar(i + 5) ** 3 * 2, azar(i) * 6, 0, 7); c.fill();
  }
  c.strokeStyle = "rgba(40,6,16,0.4)"; c.lineWidth = 0.9; c.beginPath();
  for (let i = 0; i < 90; i++) { const u = azar(i + 40), a = lado(u, -ancho(u) * 0.75), b = lado(u + 0.02, -ancho(u) * (0.2 + azar(i) * 0.3)); c.moveTo(...a); c.lineTo(...b); }
  c.stroke();
  // la vena oscura del lomo
  c.strokeStyle = "rgba(30,6,30,0.42)"; c.lineWidth = 4.5; c.beginPath(); U.forEach((u, i) => c[i ? "lineTo" : "moveTo"](...lado(u, ancho(u) * 0.48))); c.stroke();
  c.restore();

  // coraza de la cabeza, con el rostro aserrado
  figura(c, "M30 -74Q54 -92 78 -82L90 -94L94 -80L108 -91L110 -77L126 -85L124 -73L154 -76Q128 -62 108 -54Q112 -34 92 -22Q68 -8 44 -18Q52 -46 30 -74Z", col, 4);
  linea(c, "M46 -66Q62 -50 58 -22M74 -82Q96 -70 146 -76", T, 2.4);
  // costura vieja en la coraza
  linea(c, "M40 -70q10 8 16 22", T, 1.8); for (let i = 0; i < 4; i++) linea(c, `M${39 + i * 5} ${-62 + i * 7}l8 -5`, T, 1.6);

  // ojos hundidos, de párpado caído y pupila de alfiler
  for (const [ex, ey, k] of [[62, -58, 1], [90, -53, 0.84]]) {
    c.fillStyle = "rgba(30,4,30,0.62)"; c.beginPath(); c.ellipse(ex, ey + 2, 17 * k, 16 * k, -0.2, 0, 7); c.fill();
    figura(c, `M${f(ex - 12 * k)} ${ey}Q${ex} ${f(ey - 15 * k)} ${f(ex + 13 * k)} ${f(ey - 2)}Q${f(ex + 10 * k)} ${f(ey + 12 * k)} ${f(ex - 2)} ${f(ey + 11 * k)}Q${f(ex - 12 * k)} ${f(ey + 9 * k)} ${f(ex - 12 * k)} ${ey}Z`, "#f2e4b8", 2.6);
    c.fillStyle = T; c.beginPath(); c.ellipse(ex + 3, ey + 2, 2.4 * k, 5.4 * k, 0, 0, 7); c.fill();
    c.fillStyle = "#fffdf0"; c.beginPath(); c.arc(ex + 1.5, ey - 1, 1.4 * k, 0, 7); c.fill();
    figura(c, `M${f(ex - 14 * k)} ${f(ey - 1)}Q${ex} ${f(ey - 19 * k)} ${f(ex + 15 * k)} ${f(ey - 4)}Q${ex} ${f(ey - 7 * k)} ${f(ex - 14 * k)} ${f(ey - 1)}Z`, col, 2.4);
    linea(c, `M${f(ex - 10 * k)} ${f(ey + 16 * k)}q${f(10 * k)} 5 ${f(21 * k)} -2`, T, 1.4);
  }
  // boca cosida
  if (o.boca !== false) { linea(c, "M58 -30Q78 -20 104 -40", T, 2.6); for (let i = 0; i < 6; i++) linea(c, `M${62 + i * 8} ${f(-31 + Math.sin(i * 0.6) * 5 - i * 1.6)}l2 11`, T, 1.8); }
  c.restore();
}
