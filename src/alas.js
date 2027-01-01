// Las alas de artistas: cuatro camerinos amplios con su parodia gatuna, sus broncas y sus secretos.
import * as THREE from "three";
import { toon, brillo, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { figura } from "./carteles.js";
import { halo, sombra, charco, polvo } from "./efectos.js";

const ORO = 0xb79a5b, T = "#120c16";
export const secretos = []; // lo que Emilia vio, oyó o se llevó

export const ALAS = [
  { id: "miaurcury", nombre: "Camerino de Freddie Miaurcury", poster: 0, x: -90, muro: ["#4a1c2a", "damasco", "#7a3444"], piso: "#5a2a22", luz: 0xffc080,
    chistes: ["Pedí 64 gatos blancos. Llegaron 63. Así no se puede trabajar.", "Mi contrato dice: nada de leche tibia y ningún ex en primera fila.", "¡Eeee-o!… Nadie contesta. Qué equipo tan frío.", "No es ego, es que el espejo insiste en mirarme.", "Anoche fui humilde once minutos. Nunca más."],
    chisme: ["Escuchar su llamada", "«¡Sí, Bigotes me debe 22 croquetas desde 1985! ¡Con intereses!»", "Me cuentan que alguien anda preguntando por mis 22 croquetas. Señorita Emilia, ¿algo que declarar?"],
    robo: ["Llevarse la corona", "Nadie la vio. Bueno, la vieron sus 63 gatos.", "Y de paso: a un artista de la casa le falta una corona. Qué casualidad que le queden tan bien los accesorios."] },
  { id: "gatlish", nombre: "Camerino de Billie Gatlish", poster: 2, x: -120, muro: ["#14261c", "rayas", "#2c5a38"], piso: "#242c22", luz: 0x9ad870,
    chistes: ["Estoy componiendo. Parece que duermo porque soy muy profesional.", "Mi productor es mi hermano. Cobra en latas de atún.", "Anoche tuve tres crisis creativas y una de hambre.", "Susurro porque si grito me piden otra.", "Mi ropa es tres tallas más grande para esconder la renta."],
    chisme: ["Despertarla tantito", "«¿Bigotes? Ensaya su risa frente al espejo. Cuarenta minutos. La vi. No se lo diga.»", "Alguien anda diciendo que ensayo mi risa. (risa perfectamente ensayada) Calumnias."],
    robo: ["Tomar su libreta", "Dice: «Canción 9: nadie me preguntó si quería levantarme».", "Por cierto, desapareció una libreta de canciones. Si su próximo disco suena conocido, yo no vi nada."] },
  { id: "badgatito", nombre: "Camerino de Bad Gatito", poster: 3, x: -150, muro: ["#5a2a3a", "abanicos", "#c8607a"], piso: "#3a5a6a", luz: 0xff9a78,
    chistes: ["Esto no es fiesta, es una junta de trabajo sin pantalones. Soy gato: nunca uso.", "La canción dura tres minutos. El perreo, lo que aguante la cadera de Doña Lila.", "Traje mi piscina. El agua no, eso ya sería demasiado compromiso.", "Yo no madrugo: me acuesto muy tarde y coincidimos.", "Si el vecino llama, dígale que es música de meditación."],
    chisme: ["Quedarse a la fiesta", "«El de la cabina se quedó dormido sobre el botón. Anoche transmitimos tres horas de ronquidos.»", "Me informan que usted estuvo en cierta fiesta de camerino. ¿Bailó? No conteste: tenemos cámaras."],
    robo: ["Ponerse sus lentes", "Con esto ya nadie la reconoce. Casi nadie.", "Bad Gatito reporta que sus lentes de la suerte salieron caminando. Con muy buen paso, por cierto."] },
  { id: "taller", nombre: "Taller de Frida Gatlo y Van Gato", poster: 4, otro: 6, x: -180, muro: ["#1e3a4a", "estrellas", "#3a6a7a"], piso: "#6a4a2a", luz: 0xffd890,
    chistes: ["—Tú pintas puras estrellas mareadas. —Y tú te pintas a ti misma cuarenta veces. —Se llama conocerse.", "—Me falta una oreja para aguantarte. —Te falta desde antes, no me culpes.", "—Mi dolor es más profundo. —El mío vendió menos, gana el mío.", "—¿Quién se acabó el amarillo? —El mismo que se acabó tu paciencia.", "—Posó Bigotes. Sin esmoquin. —Es un gato, no cambia nada… y aun así se tapó."],
    chisme: ["Presenciar la bronca", "«¡Yo vi a Bigotes despegarse el bigote para dormir! ¡Es postizo!»", "Circulan rumores infames sobre mi bigote. (se lo acomoda) Es mío. Lo pagué."],
    robo: ["Llevarse el retrato", "Un retrato de Don Bigotes sin bigote. Esto vale oro.", "Señorita… ¿ese lienzo que asoma de su bolsillo soy yo? ¿Sin bigote? Hablemos como adultos."] },
];

const letrero = (texto, w, h, px, color = "#d8bd7a") => lienzo(w, h, (c) => {
  c.fillStyle = "#100d1c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b79a5b"; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = color; c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, w / 2, h / 2 + 3, w - 26);
});
const viñeta = (texto) => {
  const t = lienzo(768, 256, (c) => {
    c.fillStyle = "#e9dfc4"; c.strokeStyle = T; c.lineWidth = 8;
    const p = new Path2D("M24 12h720q14 0 14 14v174q0 14-14 14H420l-40 34l-14-34H24q-14 0-14-14V26q0-14 14-14z"); c.fill(p); c.stroke(p);
    c.fillStyle = "#1a1018"; c.font = '600 44px "Caveat", cursive'; c.textAlign = "center"; c.textBaseline = "middle";
    const lineas = [""];
    for (const w of texto.split(" ")) { const prueba = (lineas.at(-1) + " " + w).trim(); if (c.measureText(prueba).width > 700) lineas.push(w); else lineas[lineas.length - 1] = prueba; }
    lineas.forEach((l, i) => c.fillText(l, 384, 112 - (lineas.length - 1) * 22 + i * 44));
  });
  return t;
};
const plano = (padre, w, h, textura, x, y, z, ry = 0, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura, ...o })); m.position.set(x, y, z); m.rotation.y = ry; padre.add(m); return m; };

/* lo propio de cada camerino */
const DECOR = {
  miaurcury(g, X) {
    for (let i = 0; i < 5; i++) { const x = X - 4 + i * 2; caja(g, 0.9, 1.7, 0.05, ORO, x, 1.5, -3.95); plano(g, 0.76, 1.56, lienzo(64, 128, (c) => { const k = c.createLinearGradient(0, 0, 64, 128); k.addColorStop(0, "#5a4a70"); k.addColorStop(1, "#241a30"); c.fillStyle = k; c.fillRect(0, 0, 64, 128); }), x, 1.5, -3.9); }
    for (let i = 0; i < 12; i++) tubo(g, 0.06, 0.07, 0.24, 0xe9dfc4, X + 2.6 + (i % 4) * 0.18, 0.94 + Math.floor(i / 4) * 0.02, -2.4 + Math.floor(i / 4) * 0.18, 0.008);
    caja(g, 1.1, 0.08, 0.8, 0x5a2a22, X + 2.9, 0.78, -2.2); tubo(g, 0.05, 0.1, 0.74, ORO, X + 2.9, 0.38, -2.2);
    tubo(g, 0.025, 0.025, 1.9, 0xb89a60, X - 1.5, 0.95, -0.3).rotation.z = 0.25; bola(g, 0.14, 0x3a3644, X - 1.74, 1.9, -0.3);
    // sus cosas de escenario, sin comparsas: fundas, partituras y el micrófono de pie
    for (let i = 0; i < 3; i++) { caja(g, 0.9, 0.5, 0.5, [0x2a1a2a, 0x3a2030, 0x1c2438][i], X - 3.9 + i * 0.5, 0.26 + (i % 2) * 0.5, 2.3); for (const d of [-0.32, 0.32]) caja(g, 0.04, 0.52, 0.52, ORO, X - 3.9 + i * 0.5 + d, 0.26 + (i % 2) * 0.5, 2.3, 0.004); }
  },
  gatlish(g, X) {
    caja(g, 3.2, 0.5, 2, 0x2c4a30, X - 2.4, 0.35, -2.2); caja(g, 3.2, 1.2, 0.2, 0x1c3020, X - 2.4, 0.9, -3.3); for (const k of [-0.8, 0.5]) caja(g, 0.8, 0.22, 0.5, 0x8ac870, X - 2.4 + k, 0.7, -2.8, 0.02);
    for (let i = 0; i < 16; i++) { const a = i * 2.4; bola(g, 0.09, i % 2 ? 0x9ad870 : 0x2a2630, X + 2.6 + Math.sin(a) * 1.1, 0.09, -1 + Math.cos(a) * 1.1, 0.012).scale.y = 0.5; }
    for (const x of [X - 4.3, X + 4.3]) { tubo(g, 0.18, 0.18, 0.5, 0x2a3a2a, x, 1.2, -3.4); bola(g, 0.16, 0x9ad870, x, 1.55, -3.4, 0).material = brillo(0xb8f090); halo(g, x, 1.55, -3.3, 2.2, 0x8ad860, 0.4); }
    caja(g, 1.5, 0.12, 0.6, 0x17141f, X + 2.4, 0.9, -3); for (let i = 0; i < 14; i++) caja(g, 0.08, 0.02, 0.4, i % 2 ? 0xe9dfc4 : 0x17141f, X + 1.78 + i * 0.095, 0.975, -2.9, 0);
  },
  badgatito(g, X) {
    tubo(g, 1.5, 1.4, 0.45, 0x3a7a9a, X - 2.4, 0.22, -1.6, 0.03); tubo(g, 1.35, 1.35, 0.04, 0x7ac8d8, X - 2.4, 0.46, -1.6, 0);
    for (const [dx, col] of [[-0.5, 0xd8607a], [0.6, 0xd8bd7a]]) { const d = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 24), toon(col)); d.rotation.x = Math.PI / 2; d.position.set(X - 2.4 + dx, 0.52, -1.5); g.add(d); }
    for (const x of [X - 4.4, X + 4.4]) { tubo(g, 0.1, 0.16, 2.6, 0x7a4a28, x, 1.3, -2.8); for (let i = 0; i < 6; i++) { const h = bola(g, 0.4, 0x2c5c42, x + Math.cos(i * 1.05) * 0.55, 2.65, -2.8 + Math.sin(i * 1.05) * 0.55, 0.02); h.scale.set(1.5, 0.22, 0.5); h.rotation.y = -i * 1.05; } }
    for (const x of [X + 1.9, X + 3.4]) { caja(g, 0.8, 1.5, 0.6, 0x17141f, x, 0.75, -3.4); for (const y of [0.45, 1.05]) tubo(g, 0.24, 0.24, 0.05, 0x3a3548, x, y, -3.07).rotation.x = Math.PI / 2; }
    for (let i = 0; i < 12; i++) tubo(g, 0.045, 0.035, 0.16, [0xe05a70, 0xe8c050, 0x50c8b0][i % 3], X + 1 + (i % 6) * 0.22, 0.86 + Math.floor(i / 6) * 0.02, 1.7 + Math.floor(i / 6) * 0.24, 0.006);
    caja(g, 1.6, 0.08, 0.8, 0x3a2a20, X + 1.55, 0.74, 1.8); for (const d of [-0.7, 0.7]) caja(g, 0.08, 0.72, 0.6, 0x2a1a14, X + 1.55 + d, 0.36, 1.8);
  },
  taller(g, X) {
    for (const [dx, tono] of [[-3.2, ["#1c2c6a", "#e8c850"]], [3.2, ["#1e5a4a", "#c83a54"]]]) {
      for (const k of [-0.3, 0.3]) tubo(g, 0.03, 0.03, 1.6, 0x7a5a34, X + dx + k, 0.78, -2.2, 0.006).rotation.z = k * 0.3;
      plano(g, 0.9, 1.1, lienzo(180, 220, (c) => { c.fillStyle = tono[0]; c.fillRect(0, 0, 180, 220); c.strokeStyle = tono[1]; c.lineWidth = 7; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc((i * 71) % 180, (i * 47) % 220, 8 + (i % 4) * 6, i, i + 3.6); c.stroke(); } }), X + dx, 1.5, -2.14);
    }
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.4 + (i % 5) * 0.5; tubo(g, 0.06 + (i % 3) * 0.03, 0.08 + (i % 3) * 0.03, 0.02, [0x9a2a40, 0x2a5a9a, 0xd8a840, 0x2c7a54][i % 4], X + Math.sin(a) * r * 2, 0.02, -0.4 + Math.cos(a) * r, 0); }
    caja(g, 1.6, 0.08, 0.7, 0x6a4a2a, X, 0.8, -3.2); for (let i = 0; i < 9; i++) tubo(g, 0.05, 0.05, 0.18, [0x9a2a40, 0x2a5a9a, 0xd8a840][i % 3], X - 0.64 + i * 0.16, 0.93, -3.2, 0.008);
  },
};

export function crearAlas(escena) {
  const salas = {}, animables = [];
  const luces = [0, 1].map(() => { const l = new THREE.PointLight(0xffc890, 0, 12, 1.4); l.visible = false; escena.add(l); return l; });
  for (const a of ALAS) {
    const g = new THREE.Group(); g.visible = false; escena.add(g); const X = a.x;
    const pared = (w, x, z, ry) => { const t = tapiz(a.muro[0], a.muro[1], a.muro[2], 10, 5); t.repeat.set(w / 4, 4.4 / 2.4); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 4.4), toon(0xffffff, t)); m.position.set(x, 2.2, z); m.rotation.y = ry; g.add(m); };
    pared(12, X, -4, 0); pared(10, X - 6, 1, Math.PI / 2); pared(10, X + 6, 1, -Math.PI / 2);
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), toon(0xffffff, tablas(a.piso, [8, 7]))); suelo.rotation.x = -Math.PI / 2; suelo.position.set(X, 0, 1); g.add(suelo);
    caja(g, 12, 0.14, 0.08, ORO, X, 1.0, -3.96, 0.008);
    plano(g, 4.4, 0.55, letrero(a.nombre.toUpperCase(), 1024, 128, 52), X, 3.65, -3.9);
    for (const k of [-1, 1]) {
      const z = k < 0 ? -0.6 : 0.2, x = X + k * 5.93;
      caja(g, 0.06, 1.7, 1.2, ORO, x, 1.9, z, 0.012); caja(g, 0.07, 1.54, 1.04, 0x3a3a6a, x - k * 0.02, 1.9, z, 0);
      for (let i = 0; i < 5; i++) for (const d of [-0.68, 0.68]) bola(g, 0.035, ORO, x - k * 0.06, 1.25 + i * 0.33, z + d, 0.004).material = brillo(0xffe8b0);
      halo(g, x - k * 0.2, 1.9, z, 1.6, 0xffd890, 0.25);
    }
    for (let i = 0; i <= 30; i++) { const x = X - 5.8 + i * 0.386; bola(g, 0.04, ORO, x, 3.25 - Math.abs(Math.sin(i * 0.5)) * 0.2, -3.9, 0.004).material = brillo(0xffdfa0); }
    // sofá
    caja(g, 2.2, 0.4, 0.9, 0x3a2446, X + 4.4, 0.3, 0.9).rotation.y = -Math.PI / 2; caja(g, 2.2, 0.7, 0.24, 0x3a2446, X + 4.9, 0.8, 0.9).rotation.y = -Math.PI / 2;
    DECOR[a.id](g, X);
    // los artistas, grandes y activos
    const artistas = [a.poster, a.otro].filter((i) => i !== undefined).map((i, n, todos) => {
      const cuadros = [0, 1, 2].map((k) => { const t = new THREE.CanvasTexture(figura(i, k, a.id === "gatlish" && k < 2)); t.colorSpace = THREE.SRGBColorSpace; return t; });
      const geo = new THREE.PlaneGeometry(1.65, 2.2); geo.translate(0, 1.1, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cuadros[0], transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: 0xe8e0e4 }));
      const x = X + (todos.length > 1 ? (n ? 1.35 : -1.35) : 0.4);
      m.position.set(x, a.id === "gatlish" ? 0.55 : 0, a.id === "gatlish" ? -2 : -1.5);
      if (a.id === "gatlish") m.position.x = X - 2.2;
      if (a.id === "badgatito") m.position.x = X + 0.6;
      g.add(m); sombra(g, m.position.x, m.position.z, 1.4, 0.9, 0.02);
      return { m, cuadros, x: m.position.x, y: m.position.y, n };
    });
    // utilería de producción común: perchero, guiones y estuche
    for (const d of [-0.6, 0.6]) tubo(g, 0.022, 0.022, 1.7, ORO, X - 4.7 + d * 0.5, 0.85, 0.9 + d * 0.5, 0.006);
    for (let i = 0; i < 5; i++) tubo(g, 0.06, 0.2, 0.9, [0xc8486a, 0x2e5a56, 0xd8a840, 0x74629f, 0xe9dfc4][i], X - 4.9 + i * 0.1, 1.15, 0.6 + i * 0.15, 0.012).scale.x = 0.5;
    for (let i = 0; i < 6; i++) caja(g, 0.3, 0.012, 0.4, 0xe9dfc4, X + 3.6 + (i % 2) * 0.04, 0.5 + i * 0.014, -2.6, 0.004).rotation.y = i * 0.2;
    caja(g, 0.5, 0.48, 0.5, 0x4a2a20, X + 3.6, 0.24, -2.6, 0.012);
    const chiste = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5 }));
    chiste.position.set(X + 0.4, 2.72, -1.5); g.add(chiste);
    const textos = a.chistes.map(viñeta);
    charco(g, X, -1.4, 5, 3, a.luz, 0.03, 0.16);
    const motas = polvo(g, 70, { x: X, z: -1, w: 10, h: 3.4, d: 6 });
    let n = 0, cambia = 0;
    const decir = (texto) => { chiste.material.map = viñeta(texto); chiste.material.needsUpdate = true; cambia = 7; };
    animables.push((dt, t, camara) => {
      if (!g.visible) return;
      motas(t);
      if ((cambia -= dt) < 0) { cambia = 5; chiste.material.map = textos[n++ % textos.length]; chiste.material.needsUpdate = true; }
      chiste.lookAt(camara.position.x, 2.6, camara.position.z);
      for (const p of artistas) {
        p.m.material.map = p.cuadros[Math.floor(t * 6 + p.n) % 3];
        if (a.id === "miaurcury") { p.m.rotation.z = Math.sin(t * 2.4) * 0.09; p.m.position.y = Math.abs(Math.sin(t * 2.4)) * 0.08; }
        if (a.id === "gatlish") { p.m.rotation.z = 1.25 + Math.sin(t * 0.8) * 0.03; }
        if (a.id === "badgatito") { p.m.position.y = Math.abs(Math.sin(t * 5)) * 0.18; p.m.rotation.z = Math.sin(t * 5) * 0.08; }
        if (a.id === "taller") { const empuja = Math.max(0, Math.sin(t * 3 + p.n * Math.PI)); p.m.position.x = p.x + (p.n ? -1 : 1) * empuja * 0.35; p.m.rotation.z = (p.n ? 1 : -1) * empuja * 0.12; }
      }
    });
    salas[a.id] = { grupo: g, ala: a, decir };
  }
  return {
    salas,
    // solo se ve y se ilumina el camerino en el que está
    mostrar(id) {
      for (const [k, s] of Object.entries(salas)) s.grupo.visible = k === id;
      const a = salas[id]?.ala;
      luces.forEach((l, i) => { l.intensity = a ? (i ? 7 : 12) : 0; l.visible = !!a; if (a) { l.color.setHex(i ? 0x8a8ad8 : a.luz); l.position.set(a.x + (i ? -3 : 1), 3, i ? 2 : -0.5); } });
    },
    animar(dt, t, camara) { for (const f of animables) f(dt, t, camara); },
  };
}
