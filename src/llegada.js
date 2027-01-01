// La llegada, toda en primera persona y sin cortes: limusina, vestíbulo, ascensor, pasillo y su puerta.
import * as THREE from "three";
import { crearEdificio, E, CAJA3, LIMO, P2 } from "./edificio.js";
import { PASILLO } from "./plato.js";
import * as S from "./sonido.js";

const OJOS = 1.55, ASIENTO = 1.44;
const suave = (k) => k * k * (3 - 2 * k);
const tope = (k) => Math.max(0, Math.min(1, k));
const F = E + 10;
const OESTE = -Math.PI / 2, ESTE = Math.PI / 2; // hacia dónde mira

// [segundo, x, z, rumbo, alzada de la vista, altura del ojo]; entre dos marcas se camina con suavidad
const RUTA = [
  [0, LIMO + 0.25, 0, OESTE + 1.35, -0.08, ASIENTO],  // el chofer, tras la mampara
  [2.4, LIMO + 0.25, 0, OESTE + 0.9, -0.06, ASIENTO],
  [4.4, LIMO + 0.25, 0, OESTE - 0.6, -0.26, ASIENTO], // el minibar
  [6, LIMO + 0.25, 0, OESTE, 0.02, ASIENTO],
  [7.6, LIMO - 0.1, 0, OESTE, 0.04, ASIENTO],
  [9.6, F + 6.4, 0, OESTE, 0.2, OJOS],       // de pie en la alfombra, mira el teatro
  [11.4, F + 5, 0, OESTE - 0.55, 0.04, OJOS], // los fanáticos de un lado
  [13.2, F + 3.4, 0, OESTE + 0.55, 0.04, OJOS], // y los del otro
  [15.5, F + 0.9, 0, OESTE, 0.02, OJOS],       // las puertas abren
  [17.5, E + 8.3, 0, OESTE, 0.06, OJOS],
  [20, E + 6.3, -0.3, OESTE - 0.62, -0.02, OJOS], // voltea a la recepción
  [25, E + 5.8, -0.5, OESTE - 1.35, -0.05, OJOS],
  [27.5, E + 4.4, 0, OESTE + 0.25, 0, OJOS],  // sigue a Pelusa
  [30, E + 2, 0, OESTE, 0, OJOS],
  [31.4, E - 0.35, 0, OESTE, 0, OJOS],        // entra al ascensor
  [33, E - 0.35, 0, ESTE, 0, OJOS],           // y da la vuelta
  // de 33 a 44 viaja con la caja; luego sale al pasillo
  [44, CAJA3 - 0.35, 0, ESTE, 0, OJOS],
  [46.5, PASILLO - 8.4, 0, ESTE, 0.02, OJOS],
  [48.5, PASILLO - 7.9, -0.25, ESTE - 0.4, 0, OJOS], // el equipo trabajando
  [50.5, PASILLO - 7.5, 0, ESTE + 0.25, 0, OJOS],
  [52.5, PASILLO - 7.2, 0.1, 0, 0.02, OJOS],   // su puerta
  [54.6, PASILLO - 7.2, 1.35, 0, 0, OJOS],
];
const TOTAL = RUTA.at(-1)[0];
const SUBE = [33, 44]; // el trayecto en el ascensor
const VOCES = [
  [0.4, 5.6, "El chofer", "Son las diez en punto, señorita. La dejo en la puerta: adentro ya preguntan por usted."],
  [9.6, 15, "Un fotógrafo de la acera", "¡Una foto, por favor! ¡Es para el periódico de mañana y para mi mamá!"],
  [17.6, 22.4, "Doña Lila, en recepción", "Bienvenida, corazón. La esperábamos desde las nueve, que aquí la puntualidad es un rumor."],
  [22.4, 27.2, "Doña Lila, en recepción", "Su llave es la de la estrella. Y un consejo: si Don Bigotes le ofrece migajas, diga que ya cenó."],
  [27.4, 33, "Pelusa, el botones", "Yo la llevo. Es el ascensor de reja; hace ruido, pero no ha dejado a nadie entre dos pisos desde el martes."],
  [34, 39, "Pelusa, el botones", "Segundo piso: producción y vestuario. Si alguien corre con una peluca, no pregunte."],
  [39.4, 44, "Pelusa, el botones", "Tercero: camerinos y estudio. ¿Oye eso? Es su público calentando las palmas."],
  [45, 50, "Pelusa, el botones", "Por aquí solo pasa gente de la casa. El de la linterna es seguridad; salúdelo, que se siente solo."],
  [50.4, 54, "Pelusa, el botones", "Su camerino. Cámbiese si gusta, o no: así ya viene muy elegante. Yo aviso que llegó."],
];

export function crearLlegada({ escena, camara, plato }) {
  const edificio = crearEdificio(escena);
  const caja = document.querySelector("#llegada"), quien = caja.querySelector("small"), frase = caja.querySelector(".voz p"), globo = caja.querySelector(".voz");
  const velo = caja.querySelector(".velo"), piso = caja.querySelector(".piso");
  let t = 0, activa = false, alTerminar = null, hechos = new Set(), dicho = null, andado = 0, antes = null;

  const marca = (s) => {
    let i = RUTA.findIndex((m) => m[0] > s);
    if (i < 0) i = RUTA.length - 1;
    i = Math.max(1, i);
    const a = RUTA[i - 1], b = RUTA[i], k = suave(tope((s - a[0]) / (b[0] - a[0])));
    return a.map((v, n) => v + (b[n] - v) * k);
  };
  // sube 3.6 hasta el segundo, se hunde en el muro, y desde abajo llega al tercero
  const trayecto = (s) => {
    if (s < 34.4) return { x: E, y: 0, cierra: tope((34.4 - s) / 1.1), piso: 1 };
    if (s < 38) return { x: E, y: P2 * suave(tope((s - 34.4) / 3.6)), cierra: 0, piso: s < 36.5 ? 1 : 2 };
    if (s < 40) return { x: E, y: P2 + 3 * tope((s - 38) / 2) ** 2, cierra: 0, piso: 2 };
    return { x: CAJA3, y: -3 * (1 - tope((s - 40) / 2.4)) ** 2, cierra: tope((s - 42.7) / 1.1), piso: s < 41.2 ? 2 : 3 };
  };
  const pasos = [[7.4, () => S.puerta()], [15, () => S.puerta()], [22.6, () => S.cortinilla()], [33.2, () => S.reja()], [34.4, () => S.motor(8)], [42.8, () => S.reja()], [50, () => S.murmullo(0.5)], [53, () => S.puerta()]];

  function poner(s, dt) {
    const viaja = s >= SUBE[0] && s < SUBE[1];
    let [, x, z, rumbo, alza, ojo] = marca(Math.min(s, TOTAL));
    let y = ojo;
    // el ascensor: lleno mientras viaja; antes lo espera abajo y después queda arriba
    const v = trayecto(s);
    if (s < SUBE[0]) { edificio.caja.grupo.position.set(E, 0, 0); edificio.caja.abrir(tope((s - 27) / 1.2)); edificio.caja.marcar(1); }
    else if (viaja) {
      edificio.caja.grupo.position.set(v.x, v.y, 0); edificio.caja.abrir(v.cierra); edificio.caja.marcar(v.piso, v.y !== 0 ? "▲" : "");
      x = v.x - 0.35; z = 0; rumbo = ESTE; y = v.y + OJOS; alza = s > 35 && s < 38 ? -0.05 : 0;
    } else edificio.descansa(), edificio.caja.abrir(1);
    const arriba = s >= 40;
    edificio.encender(!arriba);
    for (const [k, l] of Object.entries(plato.lugares)) l.visible = arriba && k === "pasillo";
    edificio.tercero.visible = arriba;
    plato.iluminar(arriba ? "pasillo" : "");
    // la calle: el auto llega, se abre su puerta y luego se abren las del teatro
    const llega = suave(tope(s / 5.6)), zAuto = -17 * (1 - llega);
    edificio.auto.pos(zAuto); edificio.auto.abrir(suave(tope((s - 6.4) / 1.1)));
    if (s < 6) { z = zAuto; y = ojo + Math.sin(s * 23) * 0.006 * (1 - llega); }
    edificio.puertas.abrir(suave(tope((s - 14.2) / 1.4)) * (1 - tope((s - 19) / 1.5)));
    // Pelusa camina delante
    const p = edificio.lobby.pelusa, k = suave(tope((s - 27) / 3.5));
    p.position.set(E + 2.2 - k * 1.3, Math.abs(Math.sin(s * 9)) * 0.06 * (k > 0 && k < 1 ? 1 : 0), 1.5 - k * 0.75);
    edificio.lobby.brillito.material.opacity = s > 22 && s < 27 ? 0.55 + Math.sin(s * 6) * 0.25 : 0;
    // el balanceo al caminar
    if (antes && !viaja && s >= 7.5) {
      const d = Math.hypot(x - antes[0], z - antes[1]);
      if (d < 0.5) { const previo = andado; andado += d; if (dt > 0 && Math.floor(andado / 0.72) !== Math.floor(previo / 0.72)) S.paso(s < 15.6 ? "calle" : s < 31 ? "marmol" : s < 46 ? "madera" : "alfombra"); }
      y += Math.sin(andado * 8.7) * 0.028 * Math.min(1, d / (dt || 1) / 0.6);
    }
    antes = [x, z];
    camara.clearViewOffset();
    camara.position.set(x, y, z);
    camara.lookAt(x + Math.sin(rumbo) * Math.cos(alza), y + Math.sin(alza), z + Math.cos(rumbo) * Math.cos(alza));
    camara.fov = camara.aspect < 1.6 ? 72 : 64; camara.updateProjectionMatrix();
    plato.corredor.acercar(s > 51.5 ? PASILLO - 7.2 : PASILLO - 20, dt || 1);
    // subtítulos, letrero de piso y la luz de la puerta al final
    const voz = VOCES.find((q) => s >= q[0] && s < q[1]) ?? null;
    if (voz !== dicho) { dicho = voz; globo.hidden = !voz; if (voz) { quien.textContent = voz[2]; frase.textContent = voz[3]; globo.classList.remove("entra"); void globo.offsetWidth; globo.classList.add("entra"); } }
    const cartel = s > 15.6 && s < 19 ? "Piso 1 · Vestíbulo" : s > 36.6 && s < 39.4 ? "Piso 2 · Producción y vestuario" : s > 42.6 && s < 46 ? "Piso 3 · Camerinos y estudio" : "";
    piso.textContent = cartel; piso.classList.toggle("ve", !!cartel);
    velo.style.opacity = Math.max(tope(1 - s / 1.2), tope((s - (TOTAL - 1)) / 0.9));
    velo.classList.toggle("calido", s > TOTAL - 2);
  }

  function terminar() {
    if (!activa) return;
    activa = false; caja.hidden = true; S.callar(); edificio.encender(false); edificio.descansa(); edificio.tercero.visible = true; alTerminar?.();
  }
  caja.querySelector("button").onclick = terminar;

  return {
    edificio,
    get activa() { return activa; },
    abrir(f) { alTerminar = f; t = 0; andado = 0; antes = null; dicho = null; hechos = new Set(); activa = true; caja.hidden = false; S.musica("jazz", TOTAL); S.murmullo(0.05); poner(0, 0); },
    animar(dt, tiempo) {
      t += dt;
      pasos.forEach(([en, f], i) => { if (t >= en && !hechos.has(i)) { hechos.add(i); f(); } });
      S.murmullo(t < 31 ? 0.03 : 0.03 + tope((t - 34) / 16) * 0.42);
      edificio.animar(dt, tiempo);
      poner(t, dt);
      if (t >= TOTAL) terminar();
    },
    terminar,
    ver(s) { activa = true; caja.hidden = false; t = s; antes = null; dicho = null; edificio.animar(0.05, s); poner(s, 0); }, // para revisar un instante
  };
}
