// El plano del edificio, dibujado como lámina de arquitecto: sigue a Emilia y deja su rastro.
const T = (x, y, t, clase = "n") => `<text x="${x}" y="${y}" class="${clase}">${t}</text>`;
const R = (x, y, w, h, clase = "sala", rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${clase}"/>`;
const cota = (x1, y1, x2, y2, t) => `<path d="M${x1} ${y1}L${x2} ${y2}" class="cota"/><path d="M${x1} ${y1}h.1M${x2} ${y2}h.1" class="tope"/>` + (t ? T((x1 + x2) / 2, (y1 + y2) / 2 - 5, t, "c") : "");
const SALAS = { camerino: [30, 170, 130, 150], pasillo: [180, 215, 340, 60], miaurcury: [146, 40, 160, 160], gatlish: [322, 40, 160, 160], badgatito: [146, 290, 160, 160], taller: [322, 290, 160, 160], plato: [540, 40, 300, 420] };
const ALAS_X = { miaurcury: -90, gatlish: -120, badgatito: -150, taller: -180 };
// de las coordenadas del escenario 3D a las del papel
export function enPapel(lugar, x, z) {
  if (lugar === "camerino") return [95 + (x + 60) * 14, 235 + z * 14];
  if (lugar === "pasillo") return [350 + (x + 36) * 18, 245 + z * 18];
  if (lugar === "plato") return [690 + x * 12.8, 160 + z * 23];
  const [sx, sy, w, h] = SALAS[lugar];
  return [sx + w / 2 + (x - ALAS_X[lugar]) * 12, sy + h / 2 + (z - 1) * 14];
}

function lamina() {
  const gradas = [0, 1, 2, 3, 4].map((i) => R(566, 312 + i * 24, 112, 15, "grada") + R(702, 312 + i * 24, 112, 15, "grada") + Array.from({ length: 6 }, (_, k) => `<circle cx="${576 + k * 18}" cy="${319 + i * 24}" r="3.4" class="asiento"/><circle cx="${712 + k * 18}" cy="${319 + i * 24}" r="3.4" class="asiento"/>`).join("")).join("");
  const puerta = (px, py) => `<path d="M${px} ${py}h26" class="vano"/><path d="M${px} ${py}a26 26 0 0 1 26 ${py < 245 ? -26 : 26}" class="cota"/>`;
  const achurado = Object.values(SALAS).map(([a, b, w, h]) => R(a - 4, b - 4, w + 8, h + 8, "muro")).join("");
  return `<svg viewBox="0 0 900 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Plano del edificio">
<style>
.muro{fill:url(#ladrillo);stroke:#6f5f3a;stroke-width:1}.sala{fill:#17172f;stroke:#b79a5b;stroke-width:2.5}.visto{fill:#2b2046}.sombra{fill:#07060d}.mueble{fill:none;stroke:#8a774a;stroke-width:1.2}.lleno{fill:#2a2444;stroke:#8a774a;stroke-width:1.2}.grada{fill:#3a1424;stroke:#b79a5b;stroke-width:.8}.asiento{fill:#b79a5b88}
.vano{stroke:#17172f;stroke-width:4}.cota{fill:none;stroke:#6f5f3a;stroke-width:1}.tope{stroke:#b79a5b;stroke-width:4;stroke-linecap:round}.ruta{fill:none;stroke:#6f5f3a;stroke-width:1.5;stroke-dasharray:3 5}
.huella{fill:none;stroke:#e8708a;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 8}
text{fill:#e9dfc4;text-anchor:middle;font-family:'Special Elite',monospace}.n{font-size:13px}.c{font-size:9px;fill:#a79d86}.t{font-family:'Playfair Display',serif;font-style:italic;font-size:17px;fill:#b79a5b}
.yo{fill:#e8708a;stroke:#fff3e0;stroke-width:2.5}.onda{fill:none;stroke:#e8708a;stroke-width:2;animation:onda 1.4s ease-out infinite}@keyframes onda{from{r:7;opacity:1}to{r:24;opacity:0}}
</style>
<defs><pattern id="ladrillo" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="#6f5f3a" stroke-width="1.5"/></pattern><pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#ffffff0a"/></pattern></defs>
<rect width="900" height="500" fill="url(#p)"/>
${Object.values(SALAS).map(([a, b, w, h]) => R(a + 8, b + 10, w, h, "sombra")).join("")}${achurado}
${Object.entries(SALAS).map(([k, [a, b, w, h]]) => `<rect data-sala="${k}" x="${a}" y="${b}" width="${w}" height="${h}" class="sala"/>`).join("")}
${R(160, 230, 20, 30, "sala")}<path d="M520 245h20" class="vano"/>${R(520, 232, 20, 26, "sala")}
${puerta(213, 215)}${puerta(389, 215)}${puerta(213, 275)}${puerta(389, 275)}
${R(44, 182, 62, 16, "lleno")}${R(108, 292, 42, 20, "lleno", 6)}${R(40, 248, 16, 42, "mueble")}${R(122, 182, 26, 14, "mueble")}
${R(440, 222, 34, 14, "lleno")}${R(200, 262, 20, 9, "mueble")}
${R(170, 60, 70, 22, "mueble")}${R(346, 150, 60, 30, "lleno", 8)}<circle cx="190" cy="380" r="26" class="lleno"/>${R(340, 330, 20, 30, "mueble")}${R(440, 330, 20, 30, "mueble")}
<circle cx="686" cy="160" r="46" class="mueble"/><circle cx="686" cy="160" r="38" class="mueble"/><path d="M686 160l-20-14M686 160l30-18" class="cota"/>
${R(648, 158, 40, 22, "lleno", 8)}<path d="M674 124q26 26 52 0l-6-12q-20 18-40 0z" class="lleno"/>
<circle cx="772" cy="104" r="34" class="lleno"/><circle cx="772" cy="104" r="26" class="mueble"/>${R(786, 188, 20, 72, "lleno")}${R(548, 54, 54, 30, "mueble")}${R(580, 96, 44, 30, "lleno", 14)}
${R(548, 112, 20, 170, "grada")}${R(812, 112, 20, 170, "grada")}${gradas}
<path d="M540 172v48" class="vano"/>
${T(95, 240, "Camerino")}${T(95, 256, "de Emilia")}${T(330, 249, "Pasillo")}${T(478, 262, "AL AIRE", "c")}
${T(226, 112, "F. Miaurcury")}${T(402, 78, "Billie Gatlish")}${T(226, 426, "Bad Gatito")}${T(402, 416, "Taller Frida")}${T(402, 432, "y Van Gato")}
${T(690, 30, "Estudio principal", "t")}${T(686, 222, "piso de reloj · 22:10", "c")}${T(772, 108, "Los Bigotes", "c")}${T(796, 272, "Café y migajas", "c")}${T(575, 50, "Cabina", "c")}${T(700, 106, "Don Bigotes", "c")}${T(666, 192, "sofá", "c")}${T(602, 114, "piano", "c")}
${T(558, 296, "balcón", "c")}${T(822, 296, "balcón", "c")}${T(690, 446, "cinco gradas", "c")}${T(566, 200, "entrada", "c")}
${cota(30, 340, 160, 340, "9 m")}${cota(146, 28, 306, 28, "12 m")}${cota(180, 206, 304, 206, "18 m")}${cota(540, 484, 840, 484, "23 m")}
<path d="M95 245H524Q540 245 540 225L540 196H640" class="ruta"/><path d="M226 245V180M402 245V180M226 245V312M402 245V312" class="ruta"/>
<polyline class="huella" points=""/>
<g class="marca"><circle class="onda" r="7"/><circle class="yo" r="7"/></g>
${T(66, 62, "22.10", "t")}${T(66, 80, "planta baja", "c")}
</svg>`;
}

export function crearMapa(mini, grande) {
  mini.innerHTML = lamina(); grande.innerHTML = lamina();
  const planos = [mini, grande].map((c) => ({ marca: c.querySelector(".marca"), huella: c.querySelector(".huella"), raiz: c }));
  let tramos = [[]], antes = null;
  return {
    seguir(lugar, x, z) {
      const p = enPapel(lugar, x, z).map(Math.round);
      if (antes && antes.lugar === lugar && antes.x === p[0] && antes.y === p[1]) return;
      const puntos = tramos.at(-1);
      // al cruzar una puerta el rastro se une por el pasillo, sin atravesar muros
      if (antes && antes.lugar !== lugar) {
        const ala = ALAS_X[lugar] ? lugar : ALAS_X[antes.lugar] ? antes.lugar : null;
        if (ala) { const [sx, , w] = SALAS[ala], cx = sx + w / 2 - 14; if (lugar === ala) puntos.push([cx, 245], p); else puntos.push([cx, 245]); }
        else if (lugar === "plato") puntos.push([524, 245], [540, 225], [540, 196]);
        planos.forEach(({ raiz }) => raiz.querySelector(`[data-sala="${lugar}"]`)?.classList.add("visto"));
      }
      puntos.push(p);
      if (puntos.length > 500) puntos.splice(0, 50);
      antes = { lugar, x: p[0], y: p[1] };
      const txt = puntos.map((q) => q.join(",")).join(" ");
      for (const { marca, huella } of planos) { marca.setAttribute("transform", `translate(${p[0]} ${p[1]})`); huella.setAttribute("points", txt); }
    },
  };
}
