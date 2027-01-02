// Las alas de artistas: cuatro camerinos amplios con su parodia gatuna, sus broncas y sus secretos.
import { percheroBarra, banderines, florero } from "./enseres.js";
import { espejar } from "./espejo.js";
import { aro, borde, platica } from "./senas.js";
import * as THREE from "three";
import { deFrente } from "./frente.js";
import { vestir } from "./atrezzo.js";
import { toon, brillo, caja, bola, tubo, lienzo, tapiz, tablas } from "./tinta.js";
import { figura } from "./carteles.js";
import { halo, sombra, charco, polvo } from "./efectos.js";
import { fusionar } from "./fusionar.js";

const ORO = 0xb79a5b, T = "#120c16";
export const secretos = []; // lo que Emilia vio, oyó o se llevó

export const ALAS = [
  { id: "miaurcury", nombre: "Camerino de Freddie Miaurcury", poster: 0, x: -90, muro: ["#4a1c2a", "damasco", "#7a3444"], piso: "#5a2a22", luz: 0xffc080,
    chistes: ["Pedí 64 gatos blancos. Llegaron 63. Así no se puede trabajar.", "Mi contrato dice: nada de leche tibia y ningún ex en primera fila.", "¡Eeee-o!… Nadie contesta. Qué equipo tan frío.", "No es ego, es que el espejo insiste en mirarme.", "Anoche fui humilde once minutos. Nunca más.", "El que la invitó vino a pedirme consejo para impresionarla. Le dije: capa. No me hizo caso.", "Yo tengo 63 gatos que me obedecen. Usted tiene uno solo, pero qué bien amaestrado."],
    chisme: ["Escuchar su llamada", "«¡Sí, Bigotes me debe 22 croquetas desde 1985! ¡Con intereses!»", "Me cuentan que alguien anda preguntando por mis 22 croquetas. Señorita Emilia, ¿algo que declarar?"],
    robo: ["Llevarse la corona", "Nadie la vio. Bueno, la vieron sus 63 gatos.", "Y de paso: a un artista de la casa le falta una corona. Qué casualidad que le queden tan bien los accesorios."] },
  { id: "gatlish", nombre: "Camerino de Billie Gatlish", poster: 2, x: -120, muro: ["#14261c", "rayas", "#2c5a38"], piso: "#242c22", luz: 0x9ad870,
    chistes: ["Estoy componiendo. Parece que duermo porque soy muy profesional.", "Mi productor es mi hermano. Cobra en latas de atún.", "Anoche tuve tres crisis creativas y una de hambre.", "Susurro porque si grito me piden otra.", "Mi ropa es tres tallas más grande para esconder la renta.", "Vi pasar al muchacho con el mandil puesto. Le quedaba perfecto. Demasiado perfecto.", "Usted diga «brinca» y él pregunta desde qué piso. Qué envidia, mi hermano cobra."],
    chisme: ["Despertarla tantito", "«¿Bigotes? Ensaya su risa frente al espejo. Cuarenta minutos. La vi. No se lo diga.»", "Alguien anda diciendo que ensayo mi risa. (risa perfectamente ensayada) Calumnias."],
    robo: ["Tomar su libreta", "Dice: «Canción 9: nadie me preguntó si quería levantarme».", "Por cierto, desapareció una libreta de canciones. Si su próximo disco suena conocido, yo no vi nada."] },
  { id: "badgatito", nombre: "Camerino de Bad Gatito", poster: 3, x: -150, muro: ["#5a2a3a", "abanicos", "#c8607a"], piso: "#3a5a6a", luz: 0xff9a78,
    chistes: ["Esto no es fiesta, es una junta de trabajo sin pantalones. Soy gato: nunca uso.", "La canción dura tres minutos. El perreo, lo que aguante la cadera de Doña Lila.", "Traje mi piscina. El agua no, eso ya sería demasiado compromiso.", "Yo no madrugo: me acuesto muy tarde y coincidimos.", "Si el vecino llama, dígale que es música de meditación.", "¿Mandilón él? No, no. Mandilón con diploma, mi reina. Enmarcado lo tiene.", "Le pregunté al chamaco si venía a la fiesta. Dijo: «déjeme preguntar». Ya sabemos a quién."],
    chisme: ["Quedarse a la fiesta", "«El de la cabina se quedó dormido sobre el botón. Anoche transmitimos tres horas de ronquidos.»", "Me informan que usted estuvo en cierta fiesta de camerino. ¿Bailó? No conteste: tenemos cámaras."],
    robo: ["Ponerse sus lentes", "Con esto ya nadie la reconoce. Casi nadie.", "Bad Gatito reporta que sus lentes de la suerte salieron caminando. Con muy buen paso, por cierto."] },
  { id: "taller", nombre: "Taller de Frida Gatlo y Van Gato", poster: 4, otro: 6, x: -180, muro: ["#1e3a4a", "estrellas", "#3a6a7a"], piso: "#6a4a2a", luz: 0xffd890,
    chistes: ["—Tú pintas puras estrellas mareadas. —Y tú te pintas a ti misma cuarenta veces. —Se llama conocerse.", "—Me falta una oreja para aguantarte. —Te falta desde antes, no me culpes.", "—Mi dolor es más profundo. —El mío vendió menos, gana el mío.", "—¿Quién se acabó el amarillo? —El mismo que se acabó tu paciencia.", "—Posó Bigotes. Sin esmoquin. —Es un gato, no cambia nada… y aun así se tapó.", "—Píntalo con mandil. —¿Al que la invitó? —¿A quién más? —Ya lo hice: salió sonriendo.", "—Él lava los pinceles si ella se lo pide. —Que ella se lo pida, entonces: están asquerosos."],
    chisme: ["Presenciar la bronca", "«¡Yo vi a Bigotes despegarse el bigote para dormir! ¡Es postizo!»", "Circulan rumores infames sobre mi bigote. (se lo acomoda) Es mío. Lo pagué."],
    robo: ["Llevarse el retrato", "Un retrato de Don Bigotes sin bigote. Esto vale oro.", "Señorita… ¿ese lienzo que asoma de su bolsillo soy yo? ¿Sin bigote? Hablemos como adultos."] },
];

const letrero = (texto, w, h, px, color = "#d8bd7a") => lienzo(w, h, (c) => {
  c.fillStyle = "#100d1c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b79a5b"; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = color; c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, w / 2, h / 2 + 3, w - 26);
});
const plano = (padre, w, h, textura, x, y, z, ry = 0, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura, ...o })); m.position.set(x, y, z); m.rotation.y = ry; padre.add(m); return m; };

/* lo propio de cada camerino */
const DECOR = {
  miaurcury(g, X) {
    // pared de espejos: una sola luna que sí refleja, partida por montantes dorados
    caja(g, 8.96, 1.72, 0.05, ORO, X, 1.5, -3.95); espejar(plano(g, 8.84, 1.58, null, X, 1.5, -3.92));
    for (let i = 0; i < 4; i++) for (const d of [-0.5, 0.5]) caja(g, 0.07, 1.7, 0.03, ORO, X - 3 + i * 2 + d * 0.3, 1.5, -3.87, 0.006);
    for (let i = 0; i < 12; i++) tubo(g, 0.06, 0.07, 0.24, 0xe9dfc4, X + 2.6 + (i % 4) * 0.18, 0.94 + Math.floor(i / 4) * 0.02, -2.4 + Math.floor(i / 4) * 0.18, 0.008);
    caja(g, 1.1, 0.08, 0.8, 0x5a2a22, X + 2.9, 0.78, -2.2); tubo(g, 0.05, 0.1, 0.74, ORO, X + 2.9, 0.38, -2.2);
    tubo(g, 0.24, 0.28, 0.05, 0x3a3644, X - 1.5, 0.03, -0.3); tubo(g, 0.025, 0.025, 1.46, 0xb89a60, X - 1.5, 0.78, -0.3); // micrófono de pie, con su base
    tubo(g, 0.05, 0.035, 0.2, 0x3a3644, X - 1.5, 1.6, -0.3); bola(g, 0.09, 0xb8b4c4, X - 1.5, 1.76, -0.3);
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

/* ---------- muebles: la cuarta pared y lo que hace de cada cuarto un lugar habitado ---------- */
const TONOS = { miaurcury: [0x8a1c34, 0xe8c050, 0xf4ecdc, "#6a1c2c"], gatlish: [0x2c6a3a, 0x17141f, 0x9ad870, "#1c3a28"], badgatito: [0xe05a70, 0x3a9aa8, 0xe8c050, "#7a2c48"], taller: [0x2a5a9a, 0xd8a840, 0x9a2a40, "#1e4458"] };
const RECORTES = { miaurcury: ["REINA OTRA VEZ", "PIDE 64 GATOS", "¡BIS, BIS!"], gatlish: ["DUERME Y ARRASA", "DISCO SUSURRADO", "NO DESPERTAR"], badgatito: ["FIESTA EN EL 3.º", "VECINOS EN VELA", "ÉXITO DEL VERANO"], taller: ["ESCÁNDALO EN LA GALERÍA", "¿DE QUIÉN ES EL AMARILLO?", "OREJA DESAPARECIDA"] };
function amueblar(g, X, id) {
  const [c1, c2, c3, fondo] = TONOS[id], NOGAL = 0x3a2016, MADERA = 0x6a3a1c;
  const grupo = new THREE.Group(); g.add(grupo);
  const pared = tapiz(fondo, "rayas", "#000000", 10, 5); pared.repeat.set(3, 1.8);
  // la pared del frente, con el hueco de la puerta por donde se entra caminando
  for (const [a, b, y0] of [[-6, -2.92, 0], [-2.92, -1.88, 2.32], [-1.88, 6, 0]]) {
    const t = pared.clone(); t.needsUpdate = true; t.repeat.set((b - a) / 4, (1.8 * (4.4 - y0)) / 4.4);
    const frente = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 4.4 - y0), toon(0xffffff, t)); frente.position.set(X + (a + b) / 2, (4.4 + y0) / 2, 6); frente.rotation.y = Math.PI; g.add(frente);
  }
  // boiserie, rodapié y cornisa en las cuatro paredes; techo con vigas
  for (const [x, z, w, ry] of [[X, -3.97, 12, 0], [X, 5.97, 12, Math.PI], [X - 5.97, 1, 10, Math.PI / 2], [X + 5.97, 1, 10, -Math.PI / 2]]) {
    const lado = new THREE.Group(); lado.position.set(x, 0, z); lado.rotation.y = ry; grupo.add(lado);
    const vano = z === 5.97 ? [1.86, 2.94] : null; // de este lado está la puerta
    for (const [a, b] of vano ? [[-w / 2, vano[0]], [vano[1], w / 2]] : [[-w / 2, w / 2]]) {
      const c = (a + b) / 2, l = b - a;
      caja(lado, l, 0.86, 0.05, MADERA, c, 0.45, 0.02, 0); caja(lado, l, 0.14, 0.1, NOGAL, c, 0.07, 0.04, 0.006); caja(lado, l, 0.07, 0.1, ORO, c, 0.9, 0.04, 0.006);
    }
    for (let i = 0; i < Math.floor(w / 1.1); i++) { const u = -w / 2 + 0.65 + i * 1.1; if (!vano || u + 0.4 < vano[0] || u - 0.4 > vano[1]) caja(lado, 0.8, 0.54, 0.03, NOGAL, u, 0.47, 0.05, 0.006); }
    caja(lado, w, 0.2, 0.14, NOGAL, 0, 4.28, 0.06, 0.008); caja(lado, w, 0.05, 0.17, ORO, 0, 4.16, 0.06, 0);
  }
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), toon(0x1c1018)); techo.rotation.x = Math.PI / 2; techo.position.set(X, 4.4, 1); g.add(techo);
  for (let i = -2; i <= 2; i++) caja(grupo, 0.16, 0.16, 10, NOGAL, X + i * 2.4, 4.32, 1, 0.006);
  tubo(grupo, 0.02, 0.02, 0.7, ORO, X, 4.05, 0.8, 0); tubo(grupo, 0.14, 0.52, 0.34, c1, X, 3.55, 0.8, 0.016); bola(grupo, 0.11, ORO, X, 3.36, 0.8, 0).material = brillo(0xffe8b0); halo(g, X, 3.35, 0.8, 2.2, 0xffc878, 0.4);
  // alfombra propia
  const alfombra = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), toon(0xffffff, lienzo(256, 256, (c) => { const h = (n) => "#" + n.toString(16).padStart(6, "0"); [[128, h(c1)], [112, h(c2)], [102, fondo], [70, h(c3)], [60, h(c1)], [28, h(c2)]].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(128, 128, r, 0, 7); c.fill(); }); c.fillStyle = h(c3); for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(128 + Math.cos(i * 0.262) * 88, 128 + Math.sin(i * 0.262) * 88, 5, 0, 7); c.fill(); } })));
  alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(X, 0.012, 1.2); alfombra.scale.set(1.5, 1, 1); g.add(alfombra);
  // el marco de la puerta por la que entró, con su estrella encima
  for (const d of [-0.6, 0.6]) caja(grupo, 0.12, 2.42, 0.14, ORO, X - 2.4 + d, 1.21, 5.94, 0.012);
  caja(grupo, 1.34, 0.12, 0.16, ORO, X - 2.4, 2.38, 5.94, 0.012);
  plano(g, 0.44, 0.44, letrero("★", 128, 128, 96, "#ffd860"), X - 2.4, 2.72, 5.93, Math.PI);
  // recortes de prensa enmarcados: uno distinto cada uno
  RECORTES[id].forEach((t, i) => {
    const x = X + 0.2 + i * 1.5, y = 2.25 + (i % 2) * 0.35;
    caja(grupo, 1.12, 1.36, 0.06, i % 2 ? NOGAL : ORO, x, y, 5.94, 0.01);
    plano(g, 0.98, 1.22, lienzo(196, 244, (c) => { c.fillStyle = "#e9dfc4"; c.fillRect(0, 0, 196, 244); c.fillStyle = "#1a1018"; c.textAlign = "center"; c.font = '20px "Limelight", serif'; c.fillText("EL MAULLIDO", 98, 26); c.fillRect(10, 34, 176, 3); c.font = '24px "Special Elite", monospace';
      const l = [""]; for (const w of t.split(" ")) { const q = (l.at(-1) + " " + w).trim(); if (c.measureText(q).width > 176) l.push(w); else l[l.length - 1] = q; } l.forEach((q, k) => c.fillText(q, 98, 64 + k * 26));
      c.fillStyle = "#6a5a66"; c.fillRect(24, 132, 148, 74); c.fillStyle = "#1a1018"; c.beginPath(); c.arc(98, 178, 24, 0, 7); c.fill(); c.beginPath(); c.moveTo(76, 168); c.lineTo(76, 138); c.lineTo(94, 156); c.moveTo(120, 168); c.lineTo(120, 138); c.lineTo(102, 156); c.fill(); for (let y2 = 216; y2 < 240; y2 += 8) c.fillRect(20, y2, 156, 2); }), x, y, 5.89, Math.PI);
  });
  // tocador con espejo de focos (pared izquierda) y su banco
  { const x = X - 5.55, z = -0.6; caja(grupo, 0.7, 0.1, 1.7, MADERA, x, 0.86, z, 0.014); for (const d of [-0.74, 0.74]) caja(grupo, 0.62, 0.82, 0.14, NOGAL, x, 0.41, z + d, 0.01);
    for (let i = 0; i < 7; i++) { const h = 0.14 + (i % 3) * 0.07; tubo(grupo, 0.035, 0.05, h, [c1, c2, c3][i % 3], x + 0.1, 0.91 + h / 2, z - 0.6 + i * 0.2, 0.006); bola(grupo, 0.022, ORO, x + 0.1, 0.93 + h, z - 0.6 + i * 0.2, 0.004); }
    tubo(grupo, 0.26, 0.26, 0.12, c1, x + 0.75, 0.5, z, 0.012); tubo(grupo, 0.04, 0.2, 0.44, ORO, x + 0.75, 0.22, z, 0.006);
    caja(grupo, 0.06, 1.16, 1.42, ORO, x - 0.36, 1.58, z, 0.012); espejar(plano(grupo, 1.26, 1.0, null, x - 0.32, 1.58, z, Math.PI / 2));
    for (let i = 0; i < 6; i++) { const bz = z - 0.65 + i * 0.26; bola(grupo, 0.035, 0xfff0c0, x - 0.3, 2.13, bz, 0.004).material = brillo(0xfff0c0); halo(grupo, x - 0.26, 2.13, bz, 0.2, 0xffc870, 0.5); } }
  // perchero de vestuario (pared izquierda, al fondo del cuarto)
  percheroBarra(grupo, grupo, X - 5.45, id === "taller" ? 3.95 : 3.5, 1.5, Math.PI / 2, 0, 1);
  // repisas con premios y recuerdos (pared derecha)
  for (const y of [1.5, 2.15, 2.8]) { caja(grupo, 0.34, 0.06, 2.2, NOGAL, X + 5.8, y, 3.5, 0.008);
    for (let i = 0; i < 6; i++) { const z = 2.6 + i * 0.36, k = (i + Math.round(y * 3)) % 4, x = X + 5.76;
      if (k === 0) { tubo(grupo, 0.09, 0.03, 0.18, ORO, x, y + 0.2, z, 0.008); tubo(grupo, 0.06, 0.07, 0.08, NOGAL, x, y + 0.07, z, 0.006); }
      else if (k === 1) bola(grupo, 0.12, [c1, c2, c3][i % 3], x, y + 0.15, z, 0.01);
      else if (k === 2) { caja(grupo, 0.07, 0.34, 0.22, c3, x, y + 0.2, z, 0.008); caja(grupo, 0.08, 0.26, 0.16, NOGAL, x - 0.01, y + 0.2, z, 0); }
      else for (let j = 0; j < 3; j++) caja(grupo, 0.22, 0.07, 0.24, [c1, c2, c3][j], x, y + 0.07 + j * 0.08, z, 0.005); } }
  // biombo, regalos de admiradores, ramos y silla de artista
  for (let i = 0; i < 3; i++) { const p = caja(grupo, 0.66, 2.1, 0.06, i % 2 ? c1 : c2, X + 4.6 + i * 0.5, 1.07, -3.2 - (i % 2) * 0.24, 0.014); p.rotation.y = i % 2 ? -0.5 : 0.5; bola(grupo, 0.06, ORO, p.position.x, 2.18, p.position.z, 0.006); }
  for (const [x, z, t, col] of [[3.9, 4.9, 0.5, c1], [4.4, 5.3, 0.36, c2], [4.5, 4.6, 0.28, c3], [4.05, 4.95, 0.22, c2]]) { const y = t === 0.22 ? 0.61 : t / 2; caja(grupo, t, t, t, col, X + x, y, z, 0.012); caja(grupo, t + 0.01, t + 0.01, 0.06, ORO, X + x, y, z, 0); caja(grupo, 0.06, t + 0.012, t + 0.012, ORO, X + x, y, z, 0); }
  for (const [x, z] of [[-4.6, -3.2], [5.2, 5.2]]) { tubo(grupo, 0.2, 0.13, 0.55, c2, X + x, 0.28, z, 0.014); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.07; tubo(grupo, 0.008, 0.008, 0.4, 0x2c5c42, X + x + Math.cos(a) * r * 0.5, 0.72, z + Math.sin(a) * r * 0.5, 0); bola(grupo, 0.075, i % 3 ? c1 : c3, X + x + Math.cos(a) * r, 0.9 + (i % 3) * 0.08, z + Math.sin(a) * r, 0.008); } }
  { const x = X + 2.4, z = 4.8; for (const d of [-0.3, 0.3]) for (const e of [-1, 1]) tubo(grupo, 0.025, 0.025, 0.86, MADERA, x + d, 0.42, z, 0.005).rotation.x = e * 0.42; caja(grupo, 0.7, 0.07, 0.5, c1, x, 0.6, z, 0.012); caja(grupo, 0.72, 0.34, 0.05, c1, x, 1.12, z + 0.26, 0.012); for (const d of [-0.32, 0.32]) caja(grupo, 0.05, 0.7, 0.05, MADERA, x + d, 0.95, z + 0.27, 0.005); }
  vestir(grupo, g, X, Object.keys(TONOS).indexOf(id) + 1, [c1, c2, c3]);
  PROPIOS[id](grupo, g, X);
  fusionar(grupo);
}
const PROPIOS = {
  miaurcury(g, sala, X) {
    caja(g, 2.2, 0.28, 1.1, 0x0e0c14, X - 3.2, 0.92, -2.7, 0.02); caja(g, 2.2, 0.9, 0.3, 0x14111c, X - 3.2, 1.2, -3.3, 0.016); for (const d of [-0.95, 0.95]) tubo(g, 0.07, 0.05, 0.8, 0x0e0c14, X - 3.2 + d, 0.4, -2.35, 0.008);
    caja(g, 1.96, 0.05, 0.3, 0xf4ecdc, X - 3.2, 1.08, -2.28, 0.006); for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) caja(g, 0.05, 0.05, 0.18, 0x0e0c14, X - 4.1 + i * 0.106, 1.115, -2.34, 0);
    tubo(g, 0.34, 0.4, 0.9, 0x8a1c34, X + 2.9, 0.45, -2.4 - 0.9, 0.018); tubo(g, 0.18, 0.15, 0.14, 0xe8c050, X + 2.9, 1.0, -3.3, 0.01); for (let i = 0; i < 6; i++) tubo(g, 0.001, 0.04, 0.17, 0xe8c050, X + 2.9 + Math.cos(i * 1.047) * 0.15, 1.14, -3.3 + Math.sin(i * 1.047) * 0.15, 0.004);
    for (let i = 0; i < 8; i++) { const y = i < 4 ? 2.1 : 2.85, z = 2.2 + (i % 4) * 0.62; tubo(g, 0.27, 0.27, 0.03, 0xe8c050, X - 5.93, y, z, 0.01).rotation.z = Math.PI / 2; tubo(g, 0.09, 0.09, 0.04, 0x8a1c34, X - 5.92, y, z, 0).rotation.z = Math.PI / 2; }
    tubo(g, 0.14, 0.52, 1.5, 0x8a1c34, X + 5.2, 1.05, -0.9 - 1.4, 0.02); bola(g, 0.17, 0xf4ecdc, X + 5.2, 1.85, -2.3, 0.012); tubo(g, 0.03, 0.03, 0.4, ORO, X + 5.2, 0.2, -2.3, 0);
  },
  gatlish(g, sala, X) {
    plano(sala, 2.2, 0.7, letrero("no despertar", 512, 160, 66, "#b8f090"), X - 3, 3.05, -3.93); halo(sala, X - 3, 3.05, -3.8, 2.6, 0x8ad860, 0.35);
    for (const [x, z, col] of [[-3.9, 4.6, 0x2c6a3a], [-2.6 + 3.2, 5.1, 0x3a2446]]) { bola(g, 0.5, col, X + x, 0.24, z, 0.02).scale.set(1.15, 0.55, 1.1); bola(g, 0.3, col, X + x, 0.5, z + 0.2, 0.014).scale.set(1.2, 0.8, 0.7); }
    for (let i = 0; i < 26; i++) caja(g, 0.3, 0.045, 0.22, [0x9ad870, 0x2a2630, 0xe9dfc4, 0x3a5a4a][i % 4], X - 0.6 + Math.sin(i * 1.7) * 0.03, 0.05 + (i % 13) * 0.047, -3.5 - (i > 12 ? 0.32 : 0), 0.004).rotation.y = i * 0.13;
    for (const x of [-5.2, 0.9, 5.3]) { tubo(g, 0.006, 0.006, 1, 0x17141f, X + x, 3.85, 4.2, 0); tubo(g, 0.17, 0.11, 0.22, 0x3a2446, X + x, 3.25, 4.2, 0.012); for (let i = 0; i < 9; i++) bola(g, 0.08, i % 2 ? 0x2c6a3a : 0x3a8a4a, X + x + Math.sin(i * 2.2) * 0.17, 3.3 - (i % 5) * 0.13, 4.2 + Math.cos(i * 2.2) * 0.17, 0.006); }
    tubo(g, 0.3, 0.3, 0.1, 0x17141f, X + 3.7, 1.02, -3.0, 0.012); for (const d of [-0.22, 0.22]) bola(g, 0.13, 0x9ad870, X + 3.7 + d, 1.16, -3.0, 0.012);
  },
  badgatito(g, sala, X) {
    const x = X - 4.6, z = 4.7; caja(g, 2.4, 1.05, 0.6, 0x7a4a28, x, 0.52, z, 0.022); caja(g, 2.6, 0.09, 0.76, 0xe8c050, x, 1.08, z, 0.012); for (let i = 0; i < 11; i++) tubo(g, 0.06, 0.06, 1, 0xa87838, x - 1.08 + i * 0.216, 0.52, z - 0.31, 0.006);
    for (let i = 0; i < 24; i++) tubo(g, 0.012, 0.07, 0.5, 0xc8a048, x - 1.15 + i * 0.1, 2.5, z - 0.2, 0.004); caja(g, 2.5, 0.08, 0.7, 0x7a4a28, x, 2.78, z, 0.01); for (const d of [-1.18, 1.18]) tubo(g, 0.04, 0.04, 1.7, 0x7a4a28, x + d, 1.95, z, 0.006);
    for (const d of [-0.6, 0.4]) { tubo(g, 0.09, 0.06, 0.2, 0xffd860, x + d, 1.23, z - 0.1, 0.008); tubo(g, 0.001, 0.12, 0.06, 0xe05a70, x + d + 0.05, 1.42, z - 0.1, 0.005); }
    const tabla = bola(g, 0.5, 0xe05a70, X - 5.65, 1.35, 1.9, 0.02); tabla.scale.set(0.14, 2.6, 0.66); caja(g, 0.02, 2.2, 0.09, 0xf4ecdc, X - 5.56, 1.35, 1.9, 0);
    for (let i = 0; i < 12; i++) { const y = 1.57 + Math.floor(i / 4) * 0.65, zz = 2.5 + (i % 4) * 0.55, col = [0xf4ecdc, 0xe05a70, 0x3a9aa8, 0xe8c050][(i * 3) % 4]; caja(g, 0.3, 0.12, 0.3, col, X + 5.5, y, zz, 0.008); caja(g, 0.2, 0.12, 0.2, col, X + 5.55, y + 0.1, zz + 0.04, 0.006); caja(g, 0.32, 0.04, 0.32, 0x17141f, X + 5.5, y - 0.07, zz, 0); }
    for (let i = 0; i <= 26; i++) { const col = [0xff5a96, 0x40e0d0, 0xffd040][i % 3]; bola(sala, 0.05, col, X - 5.8 + i * 0.446, 3.95 - Math.abs(Math.sin(i * 0.6)) * 0.28, 4.2, 0.004).material = brillo(col); }
  },
  taller(g, sala, X) {
    for (let i = 0; i < 9; i++) { const x = X - 5.3 + i * 0.22, h = 0.8 + (i % 3) * 0.25; const l = caja(g, 0.07, h, 0.9, [0xe9dfc4, 0x2a5a9a, 0x9a2a40, 0xd8a840][i % 4], x, h / 2, -3.2, 0.01); l.rotation.z = -0.16; }
    const x = X - 5.2, z = 2.6; tubo(g, 0.24, 0.17, 0.66, 0x2a5a9a, x, 0.33, z, 0.016); for (let i = 0; i < 9; i++) { const a = i * 2.4, px = x + Math.cos(a) * 0.26, pz = z + Math.sin(a) * 0.26, py = 1.15 + (i % 4) * 0.16; tubo(g, 0.012, 0.012, py - 0.6, 0x2c7a54, px, (py + 0.6) / 2, pz, 0); bola(g, 0.14, 0xf0b828, px, py, pz, 0.01).scale.x = 0.45; bola(g, 0.06, 0x5a3418, px + 0.06, py, pz, 0.005); }
    for (const y of [1.6, 2.3]) { caja(g, 0.3, 0.05, 1.8, 0x6a4a2a, X + 5.82, y, 1.9 + 0.9, 0.006); for (let i = 0; i < 9; i++) { tubo(g, 0.07, 0.07, 0.24, [0x9a2a40, 0x2a5a9a, 0xd8a840, 0x2c7a54][i % 4], X + 5.8, y + 0.15, 2.05 + i * 0.19, 0.008); tubo(g, 0.05, 0.05, 0.04, 0x8a8494, X + 5.8, y + 0.3, 2.05 + i * 0.19, 0.004); } }
    for (const d of [-0.28, 0.28]) tubo(g, 0.03, 0.03, 2.6, 0x8a6a3a, X + d + 4.75, 1.3, 5.75, 0.006); for (let i = 1; i < 8; i++) caja(g, 0.56, 0.04, 0.05, 0x8a6a3a, X + 4.75, i * 0.32, 5.75, 0.004);
    for (let i = 0; i < 40; i++) tubo(g, 0.04 + (i % 4) * 0.025, 0.05 + (i % 4) * 0.025, 0.012, [0x9a2a40, 0x2a5a9a, 0xd8a840, 0x2c7a54][i % 4], X + Math.sin(i * 2.4) * (1 + (i % 7) * 0.6), 0.02 + (i % 3) * 0.002, 1 + Math.cos(i * 1.7) * 3.4, 0);
  },
};

/* ---------- con quién se habla, qué se puede curiosear y dónde está cada cosa ---------- */
const VIDA = {
  miaurcury: {
    artista: "F. Miaurcury",
    charla: [["Llega usted justo a tiempo para admirarme. ¿Qué opina de la capa?", [["Le queda regia", "Regia. Esa es la palabra. Queda usted contratada como mi espejo de repuesto."], ["¿No es mucha capa?", "Nunca es mucha capa. Es poca sala. Que ensanchen el edificio."]]],
      ["Antes de salir hago gárgaras con leche tibia. ¿Usted cómo se quita los nervios?", [["Respiro hondo", "Respirar. Qué técnica tan vanguardista. La robaré y diré que es mía."], ["Cantando", "¡Cantando! Entonces somos rivales. Qué emoción, hacía años que no tenía una."]]],
      ["Dígame la verdad: ¿lo tiene bien entrenado? Porque entró preguntando si a usted le gusta la luz así.", [["Es un mandilón", "Confirmado por la dueña. Eso ya no es chisme, es sentencia. La felicito: ni mis 63 gatos me hacen caso."], ["Es muy lindo conmigo", "Lindo y obediente. Guárdelo, que de esos ya no hacen."]]]],
    cosas: [["El piano", -3.2, 2.0, -2.6, "Tiene las teclas gastadas justo en las notas que más presume."], ["La corona", 2.9, 1.7, -2.4, "Descansa sobre terciopelo y pesa más que su humildad."], ["Los discos", -5.6, 2.7, 3.0, "Siete discos de oro y uno de chocolate, mordido."]],
  },
  gatlish: {
    artista: "Billie Gatlish",
    charla: [["…Hola. Estoy en mi hora de no hacer nada. ¿Quiere no hacer nada conmigo?", [["Me siento un ratito", "Perfecto. Eso. Ni una palabra más. Es la mejor entrevista de mi vida."], ["Tengo programa", "Programa… qué concepto tan despierto. Suerte con eso."]]],
      ["Busco una palabra que rime con «croqueta» y no sea «maleta».", [["«Bragueta»", "No voy a preguntar por qué fue la primera que se le ocurrió. La anoto."], ["«Silueta»", "Silueta… uy. Eso da para canción triste. Le toca un crédito chiquito."]]],
      ["Estoy escribiendo «Balada del mandilón». Va de uno que hace de todo y ni un regalo le dejan dar. ¿Le suena?", [["Me suena muchísimo", "Lo sabía. El coro dice: «sí, mi vida». Cuatro veces. Él lo canta afinado."], ["No sé de quién habla", "(la mira muy despacio) Claro. Yo tampoco. El segundo verso lo plancha él."]]]],
    cosas: [["El teclado", 2.4, 1.7, -3.0, "Una sola tecla tiene cinta adhesiva: «NO, ESTA NO»."], ["Las libretas", -0.6, 1.2, -3.2, "Cien libretas y noventa y nueve empiezan igual: «no quería despertar, pero»."], ["El letrero", -3.0, 3.0, -3.7, "El neón parpadea al ritmo de un ronquido."]],
  },
  badgatito: {
    artista: "Bad Gatito",
    charla: [["¡Epa! Llegó la invitada. En esta casa se entra bailando, son las reglas.", [["Un pasito", "¡Eso! Un pasito vale más que mil entrevistas. Queda en el grupo."], ["No me sé las reglas", "Nadie las sabe. La última la escribí en una servilleta y me la comí."]]],
      ["Estoy armando la lista de esta noche. ¿Algo para llorar o algo para el techo?", [["Para el techo", "Para el techo. Doña Lila ya está sacando los tapones."], ["Para llorar bonito", "Llorar con bajo fuerte. Usted sabe. Usted ha vivido."]]],
      ["Una pregunta seria: si usted le dice «apaga la música», ¿él la apaga?", [["Antes de que termine", "¡Ave María! Mandilón nivel estadio. Le voy a hacer su canción, con perreo y todo."], ["Depende de la canción", "Mentira piadosa. Yo lo vi: la apagó antes de que usted abriera la boca."]]]],
    cosas: [["Los tenis", 5.6, 2.2, 3.2, "Veinte pares. Camina en calcetines."], ["La barra", -3.4, 1.9, 4.4, "La limonada tiene sombrilla, popote y contrato de imagen."], ["La tabla", -5.4, 2.4, 1.9, "Nunca ha tocado el mar. Posa muy bien."]],
  },
  taller: {
    artista: "Frida y Van Gato",
    charla: [["—Usted decide: ¿quién pinta mejor? Y piense bien, que aquí se guarda rencor.", [["Los dos", "—«Los dos». Diplomática. —Cobarde. —Diplomática. La voy a retratar de perfil."], ["Quien me retrate", "—¡Yo la vi primero! —Usted no ve nada sin lentes. —Siéntese, esto va para largo."]]],
      ["—Estamos pintando «El mandilón enamorado». ¿Le ponemos escoba o bolsa de mandado?", [["Las dos cosas", "—¡Las dos! —Qué crueldad. —Qué realismo. —Él ya está posando, y contento."], ["Ninguna, pobrecito", "—Lo defiende. —Eso es peor: ahora lo pintamos con corona y mandil. —Rey del mandado."]]],
      ["—¿De qué color diría que es esta noche?", [["Azul", "—¿Ve? Azul. —Lo dijo por quedar bien con usted."], ["Vino", "—Vino. Por fin alguien con criterio. —O con sed."]]]],
    cosas: [["Los girasoles", -5.2, 1.8, 2.6, "Se voltean hacia quien esté hablando de sí mismo."], ["Los frascos", 5.6, 2.4, 2.8, "El amarillo está vacío y hay huellas que llevan a un culpable."], ["Los lienzos", -4.4, 1.6, -3.2, "Veinte autorretratos. En el último, uno le puso bigote al otro."]],
  },
};

const MURMULLOS = {
  miaurcury: [[0, "♪ mi mi miii ♪"], [0, "ring… ring…"], [0, "ejem."]],
  gatlish: [[0, "zzz…"], [0, "…croqueta…"], [0, "mmm."]],
  badgatito: [[0, "♪ pum pum ♪"], [0, "¡dale!"], [0, "♪ miau-miau ♪"]],
  taller: [[0, "Más azul."], [1, "Más yo."], [0, "Ya vas."], [1, "¿Perdón?"]],
};

export function crearAlas(escena, globo) {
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
      if (k < 0) continue; // a la izquierda ya está el espejo del tocador
      caja(g, 0.06, 1.7, 1.2, ORO, x, 1.9, z, 0.012);
      espejar(plano(g, 1.04, 1.54, null, x - k * 0.02, 1.9, z, -Math.PI / 2));
      for (let i = 0; i < 5; i++) for (const d of [-0.68, 0.68]) bola(g, 0.035, ORO, x - k * 0.06, 1.25 + i * 0.33, z + d, 0.004).material = brillo(0xffe8b0);
      halo(g, x - k * 0.2, 1.9, z, 1.6, 0xffd890, 0.25);
    }
    for (let i = 0; i <= 30; i++) { const x = X - 5.8 + i * 0.386; bola(g, 0.04, ORO, x, 3.25 - Math.abs(Math.sin(i * 0.5)) * 0.2, -3.9, 0.004).material = brillo(0xffdfa0); }
    // sofá
    caja(g, 2.2, 0.4, 0.9, 0x3a2446, X + 4.4, 0.3, 0.9).rotation.y = -Math.PI / 2; caja(g, 2.2, 0.7, 0.24, 0x3a2446, X + 4.9, 0.8, 0.9).rotation.y = -Math.PI / 2;
    DECOR[a.id](g, X);
    banderines(g, X - 5.9, 3.55, 1, Math.PI / 2, 9); banderines(g, X + 5.9, 3.55, 1, -Math.PI / 2, 9); banderines(g, X, 3.6, 5.9, Math.PI, 10.5);
    for (const [fx, fz] of [[-3.75, 5.6], [-1.05, 5.6], [5.55, 5.55], [-5.55, -3.55]]) florero(g, g, X + fx, 0, fz);
    amueblar(g, X, a.id);
    // los artistas, grandes y activos
    const artistas = [a.poster, a.otro].filter((i) => i !== undefined).map((i, n, todos) => {
      const cuadros = [0, 1, 2].map((k) => { const t = new THREE.CanvasTexture(figura(i, k, a.id === "gatlish" && k < 2)); t.colorSpace = THREE.SRGBColorSpace; return t; });
      const geo = new THREE.PlaneGeometry(1.65, 2.2); geo.translate(0, 1.1, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cuadros[0], transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: 0xe8e0e4 }));
      const x = X + (todos.length > 1 ? (n ? 1.35 : -1.35) : 0.4);
      m.position.set(x, a.id === "gatlish" ? 0.55 : 0, a.id === "gatlish" ? -2 : -1.5);
      if (a.id === "gatlish") m.position.x = X - 2.2;
      if (a.id === "badgatito") m.position.x = X + 0.6;
      g.add(m); deFrente(m); sombra(g, m.position.x, m.position.z, 1.4, 0.9, 0.02);
      return { m, cuadros, x: m.position.x, y: m.position.y, n };
    });
    // utilería de producción común: perchero, guiones y estuche
    percheroBarra(g, g, X - 4.7, 0.5, 0.85, -Math.PI / 4, 0, 4);
    for (let i = 0; i < 6; i++) caja(g, 0.3, 0.012, 0.4, 0xe9dfc4, X + 3.6 + (i % 2) * 0.04, 0.5 + i * 0.014, -2.6, 0.004).rotation.y = i * 0.2;
    caja(g, 0.5, 0.48, 0.5, 0x4a2a20, X + 3.6, 0.24, -2.6, 0.012);
    charco(g, X, -1.4, 5, 3, a.luz, 0.03, 0.16);
    const motas = polvo(g, 70, { x: X, z: -1, w: 10, h: 3.4, d: 6 });
    const vida = VIDA[a.id], cabeza = new THREE.Vector3();
    let saludado = false;
    const halos = artistas.map((p) => borde(p.m));
    // solos o entre ellos, en burbujitas: nadie le habla hasta que se acerca
    const alto = a.id === "gatlish" ? 1.75 : 2.5;
    const murmullo = platica(g, artistas.map((p) => [p.x + (a.id === "gatlish" ? -0.8 : 0), alto, p.m.position.z]), MURMULLOS[a.id], 3.4);
    const boca = () => cabeza.set(artistas[0].m.position.x, a.id === "gatlish" ? 1.45 : 2.25, artistas[0].m.position.z);
    const decir = (texto, quien = vida.artista, donde = boca, s = 8) => { const aqui = new THREE.Vector3(); globo.decir(quien, texto, () => g.localToWorld(aqui.copy(donde())), s, "ala"); };
    const saludar = () => { if (saludado) return; saludado = true; decir(a.chistes[0], undefined, undefined, 7); };
    animables.push((dt, t, camara) => {
      if (!g.visible) return;
      motas(t);
      murmullo(t);
      for (const [k, p] of artistas.entries()) halos[k].visible = p.m.visible && !saludado;
      for (const p of artistas) {
        p.m.material.map = p.cuadros[Math.floor(t * 6 + p.n) % 3];
        if (a.id === "miaurcury") { p.m.rotation.z = Math.sin(t * 2.4) * 0.09; p.m.position.y = Math.abs(Math.sin(t * 2.4)) * 0.08; }
        if (a.id === "gatlish") { p.m.rotation.z = 1.25 + Math.sin(t * 0.8) * 0.03; }
        if (a.id === "badgatito") { p.m.position.y = Math.abs(Math.sin(t * 5)) * 0.18; p.m.rotation.z = Math.sin(t * 5) * 0.08; }
        if (a.id === "taller") { const empuja = Math.max(0, Math.sin(t * 3 + p.n * Math.PI)); p.m.position.x = p.x + (p.n ? -1 : 1) * empuja * 0.35; p.m.rotation.z = (p.n ? 1 : -1) * empuja * 0.12; }
      }
    });
    const puntos = new Map();
    const cosas = vida.cosas.map(([nombre, x, y, z, texto]) => { const v = new THREE.Vector3(X + x, y, z); const senal = aro(g, X + x, y, z, 0.7); return { nombre, mirar: () => { senal.visible = false; decir(texto, nombre, () => v, 7); } }; });
    salas[a.id] = { grupo: g, ala: a, decir, vida, cosas, saludar, cerca: (p) => artistas.some((q) => Math.hypot(p.x - q.m.position.x, p.z - q.m.position.z) < 3) };
  }
  return {
    salas,
    // solo se ve y se ilumina el camerino en el que está
    mostrar(id) {
      if (globo.de === "ala") globo.quitar();
      for (const [k, s] of Object.entries(salas)) s.grupo.visible = k === id;
      const a = salas[id]?.ala;
      luces.forEach((l, i) => { l.intensity = a ? (i ? 7 : 12) : 0; l.visible = !!a; if (a) { l.color.setHex(i ? 0x8a8ad8 : a.luz); l.position.set(a.x + (i ? -3 : 1), 3, i ? 2 : -0.5).applyMatrix4(salas[id].grupo.matrixWorld); } l.visible = true; });
    },
    animar(dt, t, camara) { for (const f of animables) f(dt, t, camara); },
  };
}
