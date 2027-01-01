// Todo se recorre a pie y sin pantallas de carga: dónde se puede pisar, qué estorba, las puertas que
// dejan ver el cuarto de al lado, la escalera, la puerta de cristal y el ascensor que viaja en vivo.
import * as THREE from "three";
import { CAMERINO, PASILLO } from "./plato.js";
import { E, LIMO, P2, CAJA3 } from "./edificio.js";
import { puertasDe } from "./pasillo.js";

const F = E + 10, CUERPO = 0.17;
const caja = (x0, x1, z0, z1) => [x0, x1, z0, z1];
const en = (r, x, z, m = 0) => x >= r[0] - m && x <= r[1] + m && z >= r[2] - m && z <= r[3] + m;
const poste = (x, z, r = 0.22) => caja(x - r, x + r, z - r, z + r);
const recorta = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (k) => k * k * (3 - 2 * k);

/* ---------- los cuartos, en sus propias medidas ---------- */
const P = PASILLO;
const muebles = (X) => [ // lo que comparten los cuartos de los artistas
  caja(X + 4.2, X + 5.1, -0.2, 2), caja(X - 6, X - 4.5, -1.5, 0.3), caja(X - 6, X - 5.1, 2.7, 5.1), caja(X + 5.5, X + 6, 2.4, 4.6),
  caja(X + 4.3, X + 6, -3.9, -2.9), caja(X + 3.5, X + 4.8, 4.4, 5.5), poste(X + 2.4, 4.8, 0.4), poste(X - 4.6, -3.2), poste(X + 5.2, 5.2),
];
const PROPIOS = {
  miaurcury: (X) => [caja(X - 4.3, X - 2.1, -3.5, -2.1), poste(X + 2.9, -3.3, 0.45), poste(X + 5.2, -2.3, 0.45)],
  gatlish: (X) => [caja(X - 4.5, X - 1.3, -2.6, -1.5), poste(X - 3.9, 4.6, 0.55), poste(X + 0.6, 5.1, 0.55)],
  badgatito: (X) => [caja(X - 4.7, X - 2.1, 4.3, 5.1)],
  taller: (X) => [caja(X - 0.8, X + 0.8, -3.6, -2.8), poste(X - 3.2, -2.2, 0.4), poste(X + 3.2, -2.2, 0.4), poste(X - 5.2, 2.6, 0.35)],
};
const camerino = (() => {
  const X = CAMERINO;
  return {
    entrada: [X + 4.2, 0.5], haciaDentro: [-1, 0],
    pisos: [caja(X - 3.95, X + 3.95, -1.6, 3.15)], umbral: caja(X + 3.6, X + 4.7, 0.12, 0.88),
    muebles: [caja(X - 2.5, X - 1.1, -2.4, -1.3), caja(X - 3.9, X - 3.1, -2.2, -1.5), poste(X - 2.85, -1.6, 0.4), caja(X + 2.15, X + 3.85, -2.3, -1.45),
      poste(X + 2.15, -1.5, 0.25), caja(X - 3.35, X - 1.7, 2.55, 3.3), poste(X + 2.4, 2.7, 0.3), caja(X + 3, X + 3.8, 2.75, 3.2), caja(X - 0.55, X + 1.35, 2.75, 3.3), poste(X + 1.7, -1.05, 0.22)],
  };
})();

export function crearMundo({ plato, alas, llegada, S, pedirLlave }) {
  const edificio = llegada.edificio, cabina = edificio.caja;
  const PUERTAS = puertasDe(PASILLO).filter((p) => p.id !== "equipo" && p.id !== "plato");
  const artista = (id) => {
    const X = alas.salas[id].ala.x;
    return { entrada: [X - 2.4, 6], haciaDentro: [0, -1], pisos: [caja(X - 5.4, X + 5.4, -3.6, 5.8)], umbral: caja(X - 2.78, X - 2.02, 5.4, 6.5), muebles: [...muebles(X), ...PROPIOS[id](X)] };
  };
  const CUARTOS = { camerino, ...Object.fromEntries(Object.keys(alas.salas).map((id) => [id, artista(id)])) };
  const grupoDe = (id) => (id === "camerino" ? plato.lugares.camerino : alas.salas[id].grupo);

  let sala = null, mano = 0, nivel = "bajo", suelo = 0, piso = 1, abierta = 1, viaje = null, frontal = 0;

  /* ---------- colocar el cuarto justo detrás de su puerta ---------- */
  const puertaDe = (id) => PUERTAS.find((p) => p.id === id);
  function colocar(id) {
    const c = CUARTOS[id], puerta = puertaDe(id), g = grupoDe(id), k = Math.sign(puerta.z);
    const [hx, hz] = c.haciaDentro, giro = Math.atan2(0, k) - Math.atan2(hx, hz);
    g.rotation.set(0, giro, 0);
    const local = new THREE.Vector3(c.entrada[0], 0, c.entrada[1]).applyAxisAngle(new THREE.Vector3(0, 1, 0), giro);
    g.position.set(puerta.x - local.x, 0, k * 1.72 - local.z);
    g.updateMatrixWorld(true);
    sala = id;
    alas.mostrar(id === "camerino" ? null : id);
    plato.moverLuces(id === "camerino" ? g.matrixWorld : null);
  }
  // para cambiarse se trabaja en sus medidas propias, sin girar
  function reponer() {
    const g = plato.lugares.camerino; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); plato.moverLuces(null); sala = null;
  }
  const aMundo = (id, v) => grupoDe(id).localToWorld(v);
  const aLocal = (id, x, z) => grupoDe(id).worldToLocal(new THREE.Vector3(x, 0, z));

  /* ---------- dónde se puede estar ---------- */
  const cajaEnMundo = (id, r) => {
    const a = aMundo(id, new THREE.Vector3(r[0], 0, r[2])), b = aMundo(id, new THREE.Vector3(r[1], 0, r[3]));
    return caja(Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z));
  };
  const cabX = () => cabina.grupo.position.x;
  const cabinaAqui = (p) => !viaje && piso === p && abierta > 0.6;
  const enCabina = (x, z, p) => {
    const X = p === 3 ? CAJA3 : E;
    return piso === p && Math.abs(x - X) < 0.86 && Math.abs(z) < 0.86;
  };

  function zonas(lugar, x) {
    const pisos = [], estorbos = [];
    const ascensor = (p) => {
      const X = p === 3 ? CAJA3 : E;
      if (enCabina(x, 0, p)) pisos.push(caja(X - 0.62, X + 0.72, -0.64, 0.64));
      if (cabinaAqui(p)) pisos.push(caja(X + 0.5, X + 1.5, -0.55, 0.55));
    };
    if (viaje) { const X = cabX(); return { pisos: [caja(X - 0.62, X + 0.62, -0.64, 0.64)], estorbos }; }
    if (lugar === "vestibulo") {
      if (nivel === "bajo") {
        ascensor(1);
        pisos.push(caja(E + 1.1, E + 9.75, -6.1, 6.1));
        if (frontal > 0.6) pisos.push(caja(E + 9.5, E + 10.5, -0.82, 0.82));
        pisos.push(caja(E + 10.25, E + 17.2, -1.12, 1.12));
        const R = E + 5.4;
        estorbos.push(caja(R - 1.35, R + 1.35, -3.8, -1.93), poste(E + 2.2, 1.35, 0.24), poste(E + 8.7, -4.2, 0.24), poste(E + 1.3, 2.35, 0.3), poste(E + 1.3, -2.35, 0.3),
          caja(E + 5, E + 6.8, 5.2, 6.1), caja(E + 7.1, E + 7.9, 3.4, 5.4), poste(E + 5.8, 4.4, 0.45), poste(E + 4.4, 5.4, 0.18), poste(E + 4.2, 3.9), poste(E + 9.3, 5.9), poste(E + 9.3, -5.9), poste(E + 9.35, 1.9), poste(E + 9.35, -1.9),
          caja(E + 7.5, E + 8.5, 5.6, 6.1), caja(E + 7.5, E + 8.5, -6.1, -5.6), caja(E + 1.1, E + 6.35, -5.5, -4.4));
        for (const cx of [E + 3.4, E + 7.9]) for (const k of [-1, 1]) estorbos.push(poste(cx, k * 3.55, 0.33));
      } else if (nivel === "escalera") pisos.push(caja(E + 1.2, E + 6.7, -5.28, -4.62));
      else {
        ascensor(2);
        pisos.push(caja(E + 1.05, E + 1.75, -5.3, -2.2), caja(E + 1.05, E + 6.7, -2.4, 2.4));
        estorbos.push(caja(E + 4.5, E + 6.2, 1.75, 2.4), caja(E + 2.3, E + 4.3, -2.4, -2.05), caja(E + 4.6, E + 6.4, -2.4, -2.1), caja(E + 2.8, E + 4.3, 1.95, 2.4));
      }
    } else if (lugar === "pasillo") {
      ascensor(3);
      pisos.push(caja(P - 9.45, P + 8.9, -1.52, 1.52));
      for (const [dx, z, rx, rz] of [[0.95, 1.47, 0.2, 0.16], [1.31, 1.47, 0.2, 0.16], [1.67, 1.47, 0.2, 0.16], [3.9, 1.38, 0.36, 0.2], [7, -1.42, 0.35, 0.2], [8.5, -1.42, 0.28, 0.2], [4.3, 1.32, 0.6, 0.16],
        [-6.2, 1.36, 0.3, 0.2], [7.9, -1.28, 0.4, 0.2], [1.5, -1.34, 0.28, 0.2], [-3.6, 1.38, 0.56, 0.18], [-3.6, -1.36, 0.26, 0.18], [-0.75, -1.36, 0.26, 0.18], [-0.6, -1.42, 0.28, 0.16], [6.9, 1.36, 0.26, 0.14]])
        estorbos.push(caja(P + dx - rx, P + dx + rx, z - rz, z + rz));
      for (const [dx, z] of [[-8.4, 1.25], [-8.4, -1.25], [8.4, 1.25], [4.1, -1.35], [-1.1, 1.3], [7, -1.3], [-6.1, 1.16], [0.15, -1.2], [7.9, 0.98], [-2.9, -1.22], [5, -1.24], [1.2, 1.16]]) estorbos.push(poste(P + dx, z, 0.13));
    }
    // la puerta abierta y el cuarto que hay detrás
    if (sala && (lugar === "pasillo" || lugar === sala)) {
      const c = CUARTOS[sala], puerta = puertaDe(sala), k = Math.sign(puerta.z);
      if (mano > 0.6) pisos.push(caja(puerta.x - 0.36, puerta.x + 0.36, k > 0 ? 1.1 : -2.5, k > 0 ? 2.5 : -1.1));
      if (lugar === sala) { pisos.push(...c.pisos.map((r) => cajaEnMundo(sala, r)), cajaEnMundo(sala, c.umbral)); estorbos.push(...c.muebles.map((r) => cajaEnMundo(sala, r))); }
    }
    return { pisos, estorbos };
  }
  const libre = (z, x, y) => z.pisos.some((r) => en(r, x, y)) && !z.estorbos.some((r) => en(r, x, y, CUERPO));

  /* ---------- un paso: si topa, resbala por el borde ---------- */
  function mover(lugar, p, dx, dz) {
    const z = zonas(lugar, p.x);
    if (!libre(z, p.x, p.z)) z.estorbos = z.estorbos.filter((r) => !en(r, p.x, p.z, CUERPO)); // nunca se queda atorada
    let x = p.x, y = p.z;
    const meta = [[p.x + dx, p.z + dz], [p.x + dx, p.z], [p.x, p.z + dz]].find(([a, b]) => libre(z, a, b));
    if (meta) [x, y] = meta;
    // la escalera: se entra por el primer escalón y se sale por el descanso de arriba
    if (lugar === "vestibulo") {
      if (nivel === "bajo" && y > -5.45 && y < -4.45 && x < E + 6.5 && p.x >= E + 6.3) { nivel = "escalera"; y = recorta(y, -5.25, -4.65); }
      else if (nivel === "bajo" && !meta && p.x >= E + 6.3 && p.x < E + 7.2 && dx < 0 && p.z > -5.7 && p.z < -4.2) { nivel = "escalera"; x = E + 6.34; y = recorta(p.z, -5.25, -4.65); }
      else if (nivel === "escalera" && x > E + 6.45) nivel = "bajo";
      else if (nivel === "escalera" && x < E + 1.45) nivel = "alto";
      else if (nivel === "alto" && x > E + 1.5 && y < -4.4) nivel = "escalera";
    }
    // cruzar una puerta cambia de cuarto
    let nuevo = lugar;
    if (sala && (lugar === "pasillo" || lugar === sala)) {
      const k = Math.sign(puertaDe(sala).z);
      if (lugar === "pasillo" && y * k > 1.78) nuevo = sala;
      else if (lugar === sala && y * k < 1.5) nuevo = "pasillo";
    }
    return { x, z: y, lugar: nuevo };
  }

  /* ---------- puertas, cristal, ascensor y altura ---------- */
  function paso(dt, lugar, p) {
    if (lugar === "vestibulo") {
      suelo = nivel === "bajo" ? 0 : nivel === "alto" ? P2 : recorta((E + 6.4 - p.x) / 4.95, 0, 1) * P2;
      const cerca = nivel === "bajo" && Math.abs(p.z) < 2 && p.x > E + 7.8 && p.x < E + 12.2;
      const antes = frontal; frontal += ((cerca ? 1 : 0) - frontal) * Math.min(1, dt * 2.6);
      if (antes < 0.08 && frontal >= 0.08) S.puerta();
      edificio.puertas.abrir(suave(frontal));
    } else if (!viaje) suelo = 0;
    // las puertas de los camerinos: se abre la que tiene delante
    if (lugar === "pasillo") {
      const cerca = PUERTAS.find((q) => Math.abs(p.x - q.x) < 0.85 && p.z * Math.sign(q.z) > 0.35);
      if (cerca && cerca.id !== sala && mano < 0.08) { colocar(cerca.id); S.puerta(); }
      const quiere = cerca && cerca.id === sala ? 1 : 0;
      if (quiere && mano < 0.08 && mano + dt > 0) S.paso();
      mano += (quiere - mano) * Math.min(1, dt * 4);
      if (sala && !cerca && mano < 0.02) { mano = 0; if (sala !== "camerino") alas.mostrar(null); sala = null; }
    } else if (sala && lugar === sala) {
      const c = CUARTOS[sala], l = aLocal(sala, p.x, p.z);
      const quiere = Math.hypot(l.x - c.entrada[0], l.z - c.entrada[1]) < 1.6 ? 1 : 0;
      mano += (quiere - mano) * Math.min(1, dt * 4);
    }
    plato.corredor.abrir(sala, mano);
    ascensor(dt, lugar, p);
  }

  function ascensor(dt, lugar, p) {
    if (viaje) return;
    const p1 = lugar === "pasillo" ? 3 : lugar === "vestibulo" ? (nivel === "alto" ? 2 : nivel === "bajo" ? 1 : 0) : 0;
    const X = p1 === 3 ? CAJA3 : E;
    const dentro = p1 && enCabina(p.x, p.z, p1);
    const cerca = p1 && Math.hypot(p.x - (X + 1.1), p.z) < 2.1;
    if (cerca && piso !== p1 && !dentro) { piso = p1; abierta = 0; cabina.grupo.position.set(X, p1 === 2 ? P2 : 0, 0); cabina.marcar(p1); }
    const quiere = (cerca && piso === p1) || dentro ? 1 : 0;
    const antes = abierta;
    abierta = recorta(abierta + (quiere ? dt : -dt) / 0.9, 0, 1);
    if (antes === 0 && abierta > 0) S.reja();
    cabina.abrir(suave(abierta));
  }

  // el viaje, en vivo: ella sigue dentro, mirando lo que quiera
  function ir(destino, p) {
    if (viaje || destino === piso) return false;
    if (destino === 3 && !pedirLlave()) return false;
    viaje = { de: piso, a: destino, t: 0, dura: Math.abs(destino - piso) > 1 ? 5 : 3.6, sonado: false };
    S.reja();
    return true;
  }
  const alturaDe = (n) => (n === 2 ? P2 : 0);
  // devuelve el cambio de lugar si el viaje cruza entre el edificio y el pasillo
  function viajar(dt, p) {
    if (!viaje) return null;
    const v = viaje; v.t += dt;
    const cierra = 1, abre = v.t - cierra - v.dura;
    abierta = v.t < cierra ? Math.max(0, abierta - dt / 0.8) : abre > 0 ? Math.min(1, abre / 0.9) : 0;
    if (v.t >= cierra && !v.sonado) { v.sonado = true; S.motor(v.dura); }
    const k = recorta((v.t - cierra) / v.dura, 0, 1);
    let y, X = cabX(), cambio = null;
    if (v.a === 3 || v.de === 3) {
      const baja = v.de === 3, mitad = k >= 0.5, u = mitad ? (k - 0.5) * 2 : k * 2;
      y = baja ? (mitad ? alturaDe(v.a) + 3 * (1 - suave(u)) : -3 * suave(u)) : (mitad ? -3 * (1 - suave(u)) : alturaDe(v.de) + 3 * suave(u));
      const nueva = (baja ? !mitad : mitad) ? CAJA3 : E;
      if (nueva !== X) { p.x += nueva - X; X = nueva; cambio = nueva === CAJA3 ? "pasillo" : "vestibulo"; }
    } else y = alturaDe(v.de) + (alturaDe(v.a) - alturaDe(v.de)) * suave(k);
    cabina.grupo.position.set(X, y, 0); cabina.abrir(suave(abierta));
    const marca = k < 0.5 ? v.de : v.a;
    cabina.marcar(k > 0 && k < 1 ? Math.round(v.de + (v.a - v.de) * k) : marca, k > 0 && k < 1 ? (v.a > v.de ? "▲" : "▼") : "");
    suelo = y;
    if (abre >= 0.9) {
      piso = v.a; nivel = piso === 2 ? "alto" : "bajo"; viaje = null; abierta = 1; suelo = alturaDe(piso);
      cabina.grupo.position.set(piso === 3 ? CAJA3 : E, suelo, 0); cabina.marcar(piso); S.cortinilla();
    }
    return cambio;
  }

  // como queda todo cuando ella entra por primera vez al teatro
  function alLlegar() {
    nivel = "bajo"; suelo = 0; piso = 1; abierta = 1; viaje = null; frontal = 0; mano = 0;
    cabina.grupo.position.set(E, 0, 0); cabina.abrir(1); cabina.marcar(1);
  }
  function enPiso3() { piso = 3; nivel = "bajo"; suelo = 0; viaje = null; abierta = 0; cabina.grupo.position.set(CAJA3, 0, 0); cabina.abrir(0); cabina.marcar(3); }

  return {
    mover, paso, viajar, ir, colocar, reponer, alLlegar, enPiso3, aMundo, aLocal,
    entrarEn(id) { colocar(id); mano = 1; },
    get suelo() { return suelo; }, get sala() { return sala; }, get piso() { return piso; }, get viajando() { return !!viaje; },
    get nivel() { return nivel; }, get rumboDeSala() { return sala ? grupoDe(sala).rotation.y : 0; },
    dentro: (p) => !viaje && enCabina(p.x, p.z, piso),
  };
}
