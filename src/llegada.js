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
const ENTRADA = [
  [7, LIMO + 0.2, 0, -0.04, -0.04, ASIENTO],  // dentro: el chofer tras la mampara
  [8.1, LIMO + 0.2, 0, -0.1, -0.02, ASIENTO],
  [8.8, LIMO + 0.25, 0, OESTE - 0.5, -0.2, ASIENTO],  // el minibar
  [10.4, LIMO + 0.25, 0, OESTE, 0.02, ASIENTO],
  [11.6, LIMO - 0.1, 0, OESTE, 0.04, ASIENTO],
  [13.4, F + 6.4, 0, OESTE, 0.2, OJOS],        // en la alfombra, mira el teatro
  [15.2, F + 5, 0, OESTE - 0.55, 0.04, OJOS],  // los fanáticos de un lado
  [17, F + 3.4, 0, OESTE + 0.55, 0.04, OJOS],  // y los del otro
  [19, F + 0.9, 0, OESTE, 0.02, OJOS],         // las puertas abren
  [21.5, E + 8.3, 0, OESTE, 0.08, OJOS],
  [23.5, E + 7.4, 0, OESTE, 0.02, OJOS],       // ya está adentro: el control es suyo
];
const ASCENSOR = [
  [0, E + 1.5, 0, OESTE, 0, OJOS],
  [1.4, E - 0.35, 0, OESTE, 0, OJOS],          // entra
  [3, E - 0.35, 0, ESTE, 0, OJOS],             // y da la vuelta
  [14, CAJA3 - 0.35, 0, ESTE, 0, OJOS],        // de 3 a 14 viaja con la caja
  [16.4, PASILLO - 7.8, 0, ESTE, 0.02, OJOS],
];
const VOCES = {
  entrada: [[0.8, 5.5, "El chofer", "Ya casi, señorita. Agárrese: la esperan más gatos de los que caben."]],
  ascensor: [[4, 9, "Pelusa, el botones", "Segundo piso: producción y vestuario. Si alguien corre con una peluca, no pregunte."], [9.4, 14, "Pelusa, el botones", "Tercero: camerinos y estudio. Su camerino es el de la estrella."]],
};

export function crearLlegada({ escena, camara, plato }) {
  const edificio = crearEdificio(escena);
  const caja = document.querySelector("#llegada"), quien = caja.querySelector("small"), frase = caja.querySelector(".voz p"), globo = caja.querySelector(".voz");
  const velo = caja.querySelector(".velo"), piso = caja.querySelector(".piso");
  let t = 0, activa = false, tramo = "entrada", alTerminar = null, hechos = new Set(), dicho = null, andado = 0, antes = null;

  const ruta = () => (tramo === "entrada" ? ENTRADA : ASCENSOR), total = () => ruta().at(-1)[0];
  const marca = (s) => {
    const R = ruta();
    let i = R.findIndex((m) => m[0] > s);
    if (i < 0) i = R.length - 1;
    i = Math.max(1, i);
    const a = R[i - 1], b = R[i], k = suave(tope((s - a[0]) / (b[0] - a[0])));
    return a.map((v, n) => v + (b[n] - v) * k);
  };
  // sube hasta el segundo, se hunde en el muro, y desde abajo llega al tercero (u: segundos de viaje)
  const trayecto = (u) => {
    if (u < 1.4) return { x: E, y: 0, cierra: tope((1.4 - u) / 1.1), piso: 1 };
    if (u < 5) return { x: E, y: P2 * suave(tope((u - 1.4) / 3.6)), cierra: 0, piso: u < 3.5 ? 1 : 2 };
    if (u < 7) return { x: E, y: P2 + 3 * tope((u - 5) / 2) ** 2, cierra: 0, piso: 2 };
    return { x: CAJA3, y: -3 * (1 - tope((u - 7) / 2.4)) ** 2, cierra: tope((u - 9.7) / 1.1), piso: u < 8.2 ? 2 : 3 };
  };
  const PASOS = {
    entrada: [[0.1, () => S.motor(7)], [11, () => S.puerta()], [15, () => S.cortinilla()], [18.6, () => S.puerta()]],
    ascensor: [[0.2, () => S.reja()], [1.4, () => S.motor(8)], [12.8, () => S.reja()]],
  };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  function poner(s, dt) {
    let [, x, z, rumbo, alza, ojo] = marca(Math.min(s, total()));
    let y = ojo, arriba = false, vista = null;
    const p = edificio.lobby.pelusa;
    if (tramo === "entrada") {
      // el auto viene rodando por la carretera y frena frente al teatro
      const k = tope(s / 7), zAuto = -42 * (1 - k) ** 2.2;
      edificio.auto.pos(zAuto); edificio.auto.abrir(suave(tope((s - 10.6) / 1.1)));
      if (s < 3.8) vista = [V3(LIMO + 4 - s * 0.1, 1.05 + s * 0.1, zAuto + 7 - s * 0.6), V3(LIMO, 1.05, zAuto), 50]; // a ras del asfalto, con las ruedas girando
      else if (s < 7) vista = [V3(LIMO + 5.2, 3.4 - (s - 3.8) * 0.35, 9.5 - (s - 3.8) * 0.9), V3(LIMO - 4, 2.1, zAuto * 0.6), 58]; // llega al teatro
      if (s < 12) { z = 0; y = ojo; }
      edificio.puertas.abrir(suave(tope((s - 17.8) / 1.4)) * (1 - tope((s - 22.4) / 1)));
      edificio.caja.grupo.position.set(E, 0, 0); edificio.caja.abrir(1); edificio.caja.marcar(1);
      p.position.set(E + 2.2, 0, 1.4);
      edificio.lobby.brillito.material.opacity = 0;
    } else {
      const u = s - 3, v = trayecto(u);
      edificio.auto.pos(0);
      if (s < 3) { edificio.caja.grupo.position.set(E, 0, 0); edificio.caja.abrir(tope(s / 0.8)); edificio.caja.marcar(1); }
      else if (u < 11) {
        edificio.caja.grupo.position.set(v.x, v.y, 0); edificio.caja.abrir(v.cierra); edificio.caja.marcar(v.piso, v.y !== 0 ? "▲" : "");
        x = v.x - 0.35; z = 0; rumbo = ESTE; y = v.y + OJOS; alza = u > 2 && u < 5 ? -0.05 : 0;
      } else edificio.descansa(), edificio.caja.abrir(1);
      p.position.set(E - 0.2, s > 1.4 && s < 3 ? 0 : -9, 0.55); // Pelusa sube con ella
      arriba = u >= 7;
    }
    edificio.encender(!arriba);
    for (const [k, lu] of Object.entries(plato.lugares)) lu.visible = arriba && k === "pasillo";
    edificio.tercero.visible = arriba;
    plato.iluminar(arriba ? "pasillo" : "");
    // el balanceo al caminar
    if (antes && !vista && (tramo === "ascensor" || s >= 11.6)) {
      const d = Math.hypot(x - antes[0], z - antes[1]);
      if (d < 0.5) { const previo = andado; andado += d; if (dt > 0 && Math.floor(andado / 0.72) !== Math.floor(previo / 0.72)) S.paso(tramo === "ascensor" ? "madera" : s < 19.5 ? "calle" : "marmol"); }
      y += Math.sin(andado * 8.7) * 0.028 * Math.min(1, d / (dt || 1) / 0.6);
    }
    antes = [x, z];
    camara.clearViewOffset();
    if (vista) { camara.position.copy(vista[0]); camara.lookAt(vista[1]); camara.fov = vista[2] + (camara.aspect < 1.6 ? 8 : 0); }
    else {
      camara.position.set(x, y, z);
      camara.lookAt(x + Math.sin(rumbo) * Math.cos(alza), y + Math.sin(alza), z + Math.cos(rumbo) * Math.cos(alza));
      camara.fov = camara.aspect < 1.6 ? 72 : 64;
    }
    camara.updateProjectionMatrix();
    plato.corredor.abrir(null, 0);
    const voz = VOCES[tramo].find((q) => s >= q[0] && s < q[1]) ?? null;
    if (voz !== dicho) { dicho = voz; globo.hidden = !voz; if (voz) { quien.textContent = voz[2]; frase.textContent = voz[3]; globo.classList.remove("entra"); void globo.offsetWidth; globo.classList.add("entra"); } }
    const cartel = tramo === "entrada" ? (s > 20 ? "Piso 1 · Vestíbulo" : "") : s > 5.6 && s < 8.4 ? "Piso 2 · Producción y vestuario" : s > 11.6 ? "Piso 3 · Camerinos y estudio" : "";
    piso.textContent = cartel; piso.classList.toggle("ve", !!cartel);
    velo.style.opacity = tramo === "entrada" ? Math.max(tope(1 - s / 1), tope(1 - Math.abs(s - 7) / 0.4)) : 0; // un fundido al meterse al auto
    velo.classList.remove("calido");
  }

  function empezar(cual, f) {
    tramo = cual; alTerminar = f; t = 0; andado = 0; antes = null; dicho = null; globo.hidden = true; hechos = new Set(); activa = true; caja.hidden = false;
    caja.querySelector("button").textContent = cual === "entrada" ? "Saltar la llegada" : "Saltar el ascensor";
    poner(0, 0);
  }

  function terminar() {
    if (!activa) return;
    activa = false; caja.hidden = true; S.desvanecer(6); edificio.auto.pos(0); edificio.auto.abrir(1); edificio.puertas.abrir(0); edificio.descansa(); edificio.caja.grupo.position.set(E, 0, 0); edificio.caja.abrir(1); edificio.encender(tramo === "entrada"); edificio.tercero.visible = true; alTerminar?.();
  }
  caja.querySelector("button").onclick = terminar;

  return {
    edificio,
    get activa() { return activa; },
    abrir(f) { S.musica("jazz", 24); S.murmullo(0.05); empezar("entrada", f); }, // empieza con el auto todavía lejos, viniendo por la carretera
    subir(f) { empezar("ascensor", f); },
    animar(dt, tiempo) {
      t += dt;
      PASOS[tramo].forEach(([en, f], i) => { if (t >= en && !hechos.has(i)) { hechos.add(i); f(); } });
      S.murmullo(tramo === "entrada" ? 0.04 + tope((t - 11) / 4) * 0.3 * (1 - tope((t - 20) / 2)) : 0.05 + tope(t / 14) * 0.25);
      edificio.animar(dt, tiempo);
      poner(t, dt);
      if (t >= total()) terminar();
    },
    terminar,
    ver(s, cual = "entrada") { tramo = cual; activa = true; caja.hidden = false; t = s; antes = null; dicho = null; edificio.animar(0.05, s); poner(s, 0); }, // para revisar un instante
  };
}
