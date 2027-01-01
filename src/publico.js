// Las gradas y los balcones: cada gato reacciona a su ritmo, en oleadas.
import * as THREE from "three";
import { caja, tubo, bola, brillo, lienzo, pieza, toon } from "./tinta.js";
import { texturaGato, actor, ELENCO } from "./elenco.js";
import { halo, charco, reflector } from "./efectos.js";
import { fusionar } from "./fusionar.js";

const T = "#120c16", ORO = 0xb79a5b, VINO = 0x5e1a30, CAOBA = 0x3a1a24;
const globo = (texto, color) => new THREE.SpriteMaterial({ transparent: true, depthWrite: false, map: lienzo(256, 160, (c) => {
  c.lineJoin = "round";
  const p = new Path2D("M30 20h196q18 0 18 20v62q0 20-18 20h-82l-16 34l-16-34h-82q-18 0-18-20V40q0-20 18-20z");
  c.fillStyle = "#e9dfc4"; c.fill(p); c.strokeStyle = T; c.lineWidth = 7; c.stroke(p);
  c.fillStyle = color; c.font = '700 60px "Caveat", cursive'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, 128, 73, 200);
}) });
const pancarta = (texto, fondo, letra) => lienzo(256, 150, (c) => {
  c.fillStyle = fondo; c.fillRect(0, 0, 256, 150); c.strokeStyle = T; c.lineWidth = 10; c.strokeRect(5, 5, 246, 140);
  c.fillStyle = letra; c.font = '700 66px "Caveat", cursive'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, 128, 80, 226);
});

export function crearPublico(plato) {
  const gatos = [];
  const fijo = new THREE.Group(); plato.add(fijo); // lo inmóvil, que luego se junta
  const sentar = (x, y, z, i, mirando) => {
    const m = actor(plato, i % ELENCO.length, 0.98, x, y, z);
    m.rotation.y = mirando;
    const n = gatos.length, talla = 0.9 + ((n * 31) % 9) * 0.024;
    m.scale.setScalar(talla);
    gatos.push({ m, i: i % ELENCO.length, y, mirando, fase: (n * 2.39) % 6.28, genio: (n * 37) % 11, demora: ((n * 53) % 17) / 28 + Math.abs(x) * 0.05, ocio: Math.random() * 4, gesto: "quieto", talla, lado: 1 });
  };
  const butaca = (x, piso, z) => {
    caja(fijo, 0.64, 0.5, 0.09, VINO, x, piso + 0.33, z + 0.14, 0.016);
    tubo(fijo, 0.32, 0.32, 0.09, VINO, x, piso + 0.57, z + 0.14, 0.014).rotation.x = Math.PI / 2;
    for (const k of [-1, 1]) caja(fijo, 0.07, 0.24, 0.3, CAOBA, x + k * 0.36, piso + 0.22, z, 0.008);
    bola(fijo, 0.018, ORO, x, piso + 0.72, z + 0.09, 0.004);
  };
  // lámpara de pie de grada: poste, pantalla y charco de luz
  const lampara = (x, y, z) => {
    tubo(fijo, 0.015, 0.03, 0.7, ORO, x, y + 0.35, z, 0.005);
    tubo(fijo, 0.07, 0.13, 0.14, 0x2a1a30, x, y + 0.76, z, 0.01);
    bola(fijo, 0.045, ORO, x, y + 0.7, z, 0).material = brillo(0xffdfa0);
    halo(plato, x, y + 0.7, z, 0.75, 0xffb060, 0.45);
  };
  // cinco gradas con pasillo central, escalones y barandal
  for (let fila = 0; fila < 5; fila++) {
    const z = 6.6 + fila * 1.05, piso = fila * 0.4;
    caja(fijo, 1.2, 0.16 + piso, 0.9, 0x2a1a34, 0, (0.16 + piso) / 2 - 0.08, z + 0.1, 0.01);
    caja(fijo, 0.9, 0.012, 0.9, VINO, 0, piso + 0.012, z + 0.1, 0);
    for (const k of [-1, 1]) {
      caja(fijo, 6.4, 0.2 + piso, 1, 0x1e1634, k * 3.85, (0.2 + piso) / 2 - 0.1, z + 0.12, 0.012);
      caja(fijo, 6.4, 0.07, 0.07, CAOBA, k * 3.85, piso + 0.08, z - 0.39, 0.008);
      caja(fijo, 6.4, 0.018, 0.02, ORO, k * 3.85, piso + 0.12, z - 0.42, 0);
      for (let n = 0; n < 7; n++) halo(plato, k * (1.1 + n * 0.95), piso + 0.02, z - 0.43, 0.22, 0xffb860, 0.5);
      // barandal lateral que sube con las gradas
      tubo(fijo, 0.02, 0.02, 0.62, ORO, k * 0.68, piso + 0.3, z - 0.36, 0.006);
      bola(fijo, 0.045, ORO, k * 0.68, piso + 0.64, z - 0.36, 0.006);
      const tramo = tubo(fijo, 0.016, 0.016, 1.13, ORO, k * 0.68, piso + 0.8, z + 0.16, 0.004); tramo.rotation.x = Math.atan2(1.05, 0.4);
      for (let n = 0; n < 6; n++) { const x = k * (1.2 + n * 1.02); butaca(x, piso, z); sentar(x, piso + 0.06, z, fila * 7 + n * 3 + (k > 0 ? 1 : 0), Math.PI); }
      if (fila % 2 === 0) lampara(k * 7.25, piso, z);
    }
  }
  // dos balcones en dos niveles de molduras, con balaustrada y apliques
  for (const k of [-1, 1]) {
    const alza = k < 0 ? 2.3 : 0; // el izquierdo va en el segundo nivel, sobre la entrada
    caja(fijo, 1.6, 0.18, 7.4, CAOBA, k * 10.4, 2.52 + alza, 1.4, 0.02);
    caja(fijo, 1.45, 0.12, 7.3, VINO, k * 10.45, 2.36 + alza, 1.4, 0.012);
    caja(fijo, 0.05, 0.04, 7.4, ORO, k * 9.59, 2.6 + alza, 1.4, 0);
    caja(fijo, 0.11, 0.09, 7.5, CAOBA, k * 9.62, 3.12 + alza, 1.4, 0.01);
    for (let n = 0; n <= 20; n++) { const z = -2.2 + n * 0.36; tubo(fijo, 0.018, 0.018, 0.48, ORO, k * 9.62, 2.86 + alza, z, 0.004); bola(fijo, 0.04, ORO, k * 9.62, 2.8 + alza, z, 0.005).scale.y = 1.5; }
    for (const z of k < 0 ? [-2, 3.9, 5] : [-2, 2.7, 4.8]) { tubo(fijo, 0.11, 0.15, 2.4 + alza, 0x3a1424, k * 10.9, 1.2 + alza / 2, z, 0.016); tubo(fijo, 0.2, 0.12, 0.18, ORO, k * 10.9, 2.3 + alza, z, 0.012); }
    for (let n = 0; n < 6; n++) sentar(k * 10.3, 2.62 + alza, -1.7 + n * 1.22, 11 + n * 2 + (k > 0 ? 7 : 0), -k * Math.PI / 2);
    for (let n = 0; n < 4; n++) { const z = -1.4 + n * 1.9; bola(fijo, 0.07, ORO, k * 9.55, 2.46 + alza, z, 0.006).material = brillo(0xffdfa0); halo(plato, k * 9.48, 2.44 + alza, z, 0.9, 0xffb060, 0.5); charco(plato, k * 9.4, z, 1.8, 1.4, 0xffb870, 0.03, 0.18); }
  }

  /* ---------- lo que cada quien trae en las patas ---------- */
  const dibujo = (f) => new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, map: lienzo(128, 128, (c) => { c.lineJoin = c.lineCap = "round"; c.strokeStyle = T; c.lineWidth = 5; f(c); }) });
  const traza = (c, d, color) => { const p = new Path2D(d); c.fillStyle = color; c.fill(p); c.stroke(p); };
  const COSAS = [
    dibujo((c) => { for (let i = 0; i < 12; i++) traza(c, `M${36 + ((i * 23) % 56)} ${40 + ((i * 7) % 16)}a10 10 0 1 0 1 0z`, "#f6e6b0"); traza(c, "M30 56h68l-12 66H42z", "#e9dfc4"); for (const x of [42, 64, 86]) traza(c, `M${x - 6} 58h12l-4 62h-6z`, "#b8283c"); }),
    dibujo((c) => { traza(c, "M40 40h48l-8 82H48z", "#7c2238"); traza(c, "M36 34h56v10H36z", "#e9dfc4"); c.beginPath(); c.moveTo(70, 34); c.lineTo(84, 6); c.stroke(); }),
    dibujo((c) => { traza(c, "M48 124V60H40q-8-26 16-24V12q12-10 20 0v40h12q14 30-6 44v28z", "#d8a22c"); c.fillStyle = T; c.font = "900 30px serif"; c.textAlign = "center"; c.fillText("1", 66, 92); }),
    dibujo((c) => { traza(c, "M20 20l90 26-90 30z", "#1f6f6a"); c.beginPath(); c.moveTo(20, 14); c.lineTo(20, 124); c.stroke(); c.fillStyle = "#e9dfc4"; c.font = '20px "Special Elite"'; c.fillText("22.10", 28, 52); }),
    dibujo((c) => { traza(c, "M44 34h40v70H44z", "#17141d"); traza(c, "M50 42h28v50H50z", "#a8d8f0"); }),
    dibujo((c) => { for (let i = 0; i < 7; i++) traza(c, `M${42 + ((i * 19) % 46)} ${28 + ((i * 13) % 34)}a14 14 0 1 0 1 0z`, i % 2 ? "#c8486a" : "#e9dfc4"); traza(c, "M44 70h40L70 124H58z", "#2c5440"); }),
  ];
  const planoCosa = new THREE.PlaneGeometry(0.3, 0.3);
  gatos.forEach((g, n) => {
    if ((n * 7) % 5 > 1) return;
    const m = new THREE.Mesh(planoCosa, COSAS[n % COSAS.length]);
    m.position.set(n % 2 ? 0.2 : -0.2, 0.26, 0.04); m.rotation.z = (n % 3 - 1) * 0.14; g.m.add(m);
  });
  // globos amarrados a las butacas
  const globosAire = [0x9a2a44, 0xd8a840, 0x1f6f6a, 0x7a5aa8, 0xe9dfc4, 0x9a2a44, 0x1f6f6a, 0xd8a840].map((color, i) => {
    const g = new THREE.Group(), k = i % 2 ? 1 : -1; g.position.set(k * (1.5 + (i % 4) * 1.5), 1.9 + ((i * 3) % 5) * 0.32, 7 + (i % 5) * 1.02); plato.add(g);
    bola(g, 0.19, color, 0, 0, 0, 0.02).scale.y = 1.25; tubo(g, 0.004, 0.004, 0.8, 0xb79a5b, 0, -0.64, 0, 0);
    return { g, y: g.position.y, fase: i * 1.7 };
  });

  /* ---------- cordón de terciopelo, palcos del fondo y faldones ---------- */
  for (let i = -7; i <= 7; i++) {
    if (Math.abs(i) < 1) continue;
    const x = i * 1.02 - Math.sign(i) * 0.25;
    tubo(fijo, 0.1, 0.13, 0.05, 0x8a6a34, x, 0.03, 5.95); tubo(fijo, 0.022, 0.022, 0.66, ORO, x, 0.36, 5.95, 0.006); bola(fijo, 0.055, ORO, x, 0.72, 5.95, 0.008);
    if (Math.abs(i) < 7) pieza(new THREE.TorusGeometry(0.51, 0.026, 6, 20, Math.PI), toon(VINO), { x: x + Math.sign(i) * 0.51, y: 0.68, z: 5.95, borde: 0.01, padre: fijo }).rotation.z = Math.PI;
    fijo.children.at(-1).scale.y = 0.3;
  }
  for (const x of [-7.6, -4.2, 4.2, 7.6]) { // palcos: hueco, cortinas, barandal y dos asistentes
    const y = 3.0;
    caja(fijo, 2.3, 1.9, 0.08, 0x12091a, x, y + 0.75, 12.05, 0);
    pieza(new THREE.TorusGeometry(1.15, 0.11, 8, 30, Math.PI), toon(ORO), { x, y: y + 1.7, z: 11.9, borde: 0.016, padre: fijo }).scale.y = 0.55;
    for (const k of [-1, 1]) { tubo(fijo, 0.1, 0.24, 1.2, VINO, x + k * 1.0, y + 1.25, 11.85); tubo(fijo, 0.2, 0.1, 0.65, VINO, x + k * 1.08, y + 0.35, 11.85); bola(fijo, 0.08, ORO, x + k * 0.98, y + 0.68, 11.76, 0.008); }
    caja(fijo, 2.5, 0.16, 0.6, CAOBA, x, y - 0.02, 11.75, 0.016); caja(fijo, 2.5, 0.06, 0.06, ORO, x, y + 0.45, 11.5, 0.006);
    for (let i = 0; i < 9; i++) tubo(fijo, 0.016, 0.016, 0.4, ORO, x - 1.1 + i * 0.275, y + 0.24, 11.5, 0.004);
    for (const k of [-1, 1]) sentar(x + k * 0.45, y + 0.08, 11.78, Math.round(Math.abs(x) * 3) + (k > 0 ? 5 : 2), Math.PI);
    halo(plato, x, y + 1.9, 11.6, 1.4, 0xffb860, 0.4);
  }
  for (const k of [-1, 1]) { // faldones y medallones bajo los balcones
    const alza = k < 0 ? 2.3 : 0;
    for (let i = 0; i < 12; i++) {
      const z = -2 + i * 0.62;
      const f = pieza(new THREE.TorusGeometry(0.28, 0.08, 6, 16, Math.PI), toon(i % 2 ? VINO : 0x4a1228), { x: k * 9.58, y: 2.34 + alza, z, borde: 0.012, padre: fijo }); f.rotation.set(0, Math.PI / 2, Math.PI); f.scale.y = 0.8;
      bola(fijo, 0.045, ORO, k * 9.56, 2.33 + alza, z + 0.31, 0.007);
      if (i % 3 === 1) { tubo(fijo, 0.13, 0.13, 0.04, ORO, k * 9.54, 2.48 + alza, z, 0.008).rotation.z = Math.PI / 2; tubo(fijo, 0.075, 0.075, 0.05, VINO, k * 9.52, 2.48 + alza, z, 0).rotation.z = Math.PI / 2; }
    }
  }
  fusionar(fijo);

  // focos que barren las gradas
  const barridos = [[-6, 0xffc0d8], [0, 0xffe0a8], [6, 0xa8c0ff]].map(([x, color]) => reflector(plato, new THREE.Vector3(x, 7, 6.2), new THREE.Vector3(x, 0.5, 9.4), 1.1, color, 0.1));
  // el gato que vende golosinas sube y baja por el pasillo central
  const vendedor = actor(plato, 1, 0.9, 0, 0.2, 6.6); vendedor.rotation.y = Math.PI;
  const charola = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), COSAS[0]); charola.position.set(0, 0.3, 0.05); vendedor.add(charola);

  const carteles = [["¡Emilia!", "#e9dfc4", "#7c2238", 4], ["22.10", "#1b1c38", "#d8bd7a", 13], ["¡Otra!", "#7c2238", "#f0e6c8", 27], ["te queremos", "#e9dfc4", "#2a4a7a", 44]].map(([texto, f, l, idx]) => {
    const g = gatos[idx], grupo = new THREE.Group(); grupo.position.set(g.m.position.x, g.y + 1.25, g.m.position.z - 0.04); grupo.rotation.y = Math.PI; plato.add(grupo);
    const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.42), new THREE.MeshBasicMaterial({ map: pancarta(texto, f, l), side: THREE.DoubleSide }));
    const palo = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.02), new THREE.MeshBasicMaterial({ color: 0x5a4430 }));
    palo.position.y = -0.36; grupo.add(hoja, palo);
    return { grupo, y: grupo.position.y, fase: idx };
  });
  const textos = { fiesta: ["¡bravo!", "¡eso!", "¡uuuh!"], aplauso: ["¡bravo!", "clap clap", "¡eso!"], risa: ["jajaja", "jijiji", "¡ay, no!"], ooh: ["awww", "ooooh", "qué nervios"], abucheo: ["buuu", "zzz…", "¿y ya?"], flashes: ["¡¿qué?!", "¡foto!", "lo grabé"] };
  const colores = { fiesta: "#7c2238", aplauso: "#7c2238", risa: "#2a4a7a", ooh: "#5a2a6a", abucheo: "#3a3a44", flashes: "#7c2238" };
  const globos = Object.fromEntries(Object.entries(textos).map(([k, v]) => [k, v.map((t) => globo(t, colores[k]))]));
  const vinetas = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(globos.aplauso[0]); s.scale.set(0.62, 0.39, 1); s.visible = false; plato.add(s); return s; });
  const chispas = Array.from({ length: 10 }, () => { const h = halo(plato, 0, 0, 0, 1.3, 0xfff8e8, 0); h.visible = false; return h; });

  let euforia = 0, total = 0, tipo = "aplauso", fuerza = 1;
  return {
    celebrar(s = 2.5, como = "fiesta", ganas = 1) {
      euforia = total = s; tipo = como; fuerza = ganas;
      vinetas.forEach((v, i) => {
        v.material = globos[como][i % 3];
        const g = gatos[Math.floor(Math.random() * gatos.length)];
        v.position.set(g.m.position.x, g.y + 1.2, g.m.position.z - 0.12); // justo sobre su cabeza
        v.userData.sale = 0.15 + i * 0.22 + Math.random() * 0.2;
      });
    },
    despejar(si) { vendedor.visible = !si; }, // el de las golosinas deja libre el pasillo para quien pregunta
    get euforia() { return euforia; },
    animar(dt, t) {
      euforia = Math.max(0, euforia - dt);
      const va = total - euforia;
      for (const p of gatos) {
        let salto = Math.sin(t * 1.3 + p.fase) * 0.012, inclina = Math.sin(t * 0.6 + p.fase) * 0.02;
        const activo = euforia > 0 && va > p.demora && p.genio < 4 + fuerza * 3.5;
        if ((p.ocio -= dt) < 0) { // ocio: parpadear, asomarse, acompañar
          p.ocio = 1.5 + Math.random() * 5; const r = Math.random();
          p.gesto = r < 0.18 ? "risa" : r < 0.26 ? "palma1" : "quieto";
          p.lado = Math.random() < 0.18 ? -1 : 1;
        }
        let pose = p.ocio < 0.18 ? "risa" : p.gesto === "palma1" && p.ocio > 4 ? "palma1" : "quieto";
        if (activo) {
          const palmas = Math.sin(t * (10 + p.genio * 0.6) + p.fase * 3) > 0 ? "palma1" : "palma2";
          if (tipo === "aplauso") pose = palmas;
          if (tipo === "risa") { pose = p.genio % 3 ? "risa" : palmas; salto = Math.abs(Math.sin(t * 13 + p.fase)) * 0.05; inclina = Math.sin(t * 9 + p.fase) * 0.09; }
          if (tipo === "ooh") { pose = p.genio % 3 === 0 ? "palma2" : "quieto"; salto = Math.sin(t * 2.5 + p.fase) * 0.03; inclina = Math.sin(t * 2 + p.fase) * 0.07; }
          if (tipo === "abucheo") { pose = p.genio % 2 ? "risa" : "quieto"; salto = -0.05; inclina = 0.13 * (p.genio % 2 ? 1 : -1); }
          if (tipo === "flashes") { pose = p.genio % 2 ? "arriba" : palmas; salto = Math.abs(Math.sin(t * 5 + p.fase)) * 0.06; }
          if (tipo === "fiesta") { pose = p.genio % 2 ? palmas : "arriba"; salto = Math.abs(Math.sin(t * 7.5 + p.fase)) * 0.19 * fuerza; }
        }
        const respira = 1 + Math.sin(t * 2.2 + p.fase) * 0.018; // respiran, cada quien a su ritmo
        p.m.scale.set(p.lado * p.talla * (2 - respira), p.talla * respira, p.talla);
        p.m.position.y = p.y + salto;
        p.m.rotation.z = inclina;
        const mapa = texturaGato(p.i, pose);
        if (p.m.material.map !== mapa) p.m.material.map = mapa;
      }
      const vivo = euforia > 0 && tipo !== "abucheo";
      const paseo = (t * 0.22) % 2, k = paseo < 1 ? paseo : 2 - paseo; // 0 abajo, 1 arriba
      vendedor.position.z = 6.5 + k * 4.3; vendedor.position.y = Math.floor(k * 4.3 / 1.05) * 0.4 + 0.1 + Math.abs(Math.sin(t * 6)) * 0.05; vendedor.rotation.z = Math.sin(t * 6) * 0.05;
      for (const g of globosAire) { g.g.position.y = g.y + Math.sin(t * 1.4 + g.fase) * 0.08 + (vivo ? Math.abs(Math.sin(t * 5 + g.fase)) * 0.12 : 0); g.g.rotation.z = Math.sin(t * 0.9 + g.fase) * 0.09; }
      barridos.forEach((b, i) => { b.rotation.z = Math.PI + Math.sin(t * (vivo ? 1.8 : 0.4) + i * 2.1) * 0.5; b.material.uniforms.fuerza.value = vivo ? 0.17 : 0.07; });
      for (const c of carteles) { c.grupo.position.y = c.y + (vivo ? Math.abs(Math.sin(t * 6.5 + c.fase)) * 0.14 : 0); c.grupo.rotation.z = Math.sin(t * (vivo ? 5 : 1) + c.fase) * (vivo ? 0.14 : 0.03); }
      vinetas.forEach((v) => (v.visible = euforia > 0.25 && va > v.userData.sale));
      chispas.forEach((h) => {
        const destella = euforia > 0 && tipo === "flashes" && Math.random() < 0.05;
        if (destella) { const g = gatos[Math.floor(Math.random() * gatos.length)]; h.position.set(g.m.position.x, g.y + 0.7, g.m.position.z - 0.15); h.visible = true; h.material.opacity = 1; }
        else if ((h.material.opacity -= dt * 6) <= 0) h.visible = false;
      });
    },
  };
}
