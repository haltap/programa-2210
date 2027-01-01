// Los tres lugares: el camerino (x=-30), el pasillo (x=-18) y el plató (x=0).
import { espejar } from "./espejo.js";
import { colgarCartel } from "./posters.js";
import { colgarPotro } from "./potros.js";
import { pegarNotas } from "./notas.js";
import { cielo as cieloNocturno, torres } from "./ciudad.js";
import * as THREE from "three";
import { toon, brillo, pieza, caja, bola, tubo, lienzo, tapiz, tablas, ajedrez } from "./tinta.js";
import { dibujarElla, CONJUNTOS, AN, AL } from "./ella.js";
import { actor, ELENCO } from "./elenco.js";
import { empleado } from "./personal.js";
import { crearPresentador } from "./presentador.js";
import { crearPublico } from "./publico.js";
import { halo, sombra, charco, reflector, polvo } from "./efectos.js";
import { dibujarGato, gato2d } from "./gatos.js";
import { decorar } from "./escenografia.js";
import { crearPasillo } from "./pasillo.js";
import { vestirSuyo } from "./atrezzo.js";

const ORO = 0xc9a44c, VINO = 0x6c1e36, MADERA = 0x8a4a26, TINTA = 0x0d0812;
export const CAMERINO = -60, PASILLO = -36;
export const SOFA = new THREE.Vector3(-1.75, 0, 0.35); // donde se sienta ella
export const MESA_GATO = new THREE.Vector3(0.75, 0, -0.55);

const plano = (padre, w, h, textura, x, y, z, ry = 0, opciones = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura, ...opciones }));
  m.position.set(x, y, z); m.rotation.y = ry; padre.add(m); return m;
};
const letrero = (texto, w, h, color, fondo, px) => lienzo(w, h, (c) => {
  c.fillStyle = fondo; c.fillRect(0, 0, w, h);
  c.strokeStyle = "#c9a44c"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
  c.font = `${px}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  c.shadowColor = color; c.shadowBlur = 24; c.fillStyle = color; c.fillText(texto, w / 2, h / 2 + 4, w - 30);
});

export function crearPlato(escena) {
  const lugares = { camerino: new THREE.Group(), pasillo: new THREE.Group(), plato: new THREE.Group() };
  for (const g of Object.values(lugares)) escena.add(g);
  const { camerino, pasillo, plato } = lugares;
  const animables = [];
  let abrirArmario, ropaColgada;

  /* ---------- camerino ---------- */
  {
    const X = CAMERINO;
    const pared = (color, motivo, tono, w, h, x, y, z, ry) => {
      const t = tapiz(color, motivo, tono, 10, 5); t.repeat.set(w / 4, h / 2.4);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, t)); m.position.set(x, y, z); m.rotation.y = ry; camerino.add(m);
    };
    pared("#5a2a56", "damasco", "#8a4a78", 9, 3.8, X, 1.9, -2.42, 0);
    pared("#3e2450", "rayas", "#6a3a70", 8, 3.8, X - 4.2, 1.9, 1.5, Math.PI / 2);
    // del lado de la puerta la pared se parte en tres, para entrar caminando
    pared("#3e2450", "rayas", "#6a3a70", 2.48, 3.8, X + 4.2, 1.9, -1.26, -Math.PI / 2);
    pared("#3e2450", "rayas", "#6a3a70", 4.52, 3.8, X + 4.2, 1.9, 3.24, -Math.PI / 2);
    pared("#3e2450", "rayas", "#6a3a70", 1, 1.46, X + 4.2, 3.07, 0.48, -Math.PI / 2);
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(9, 8.4), toon(0xffffff, tablas("#6a3a34", [6, 6]))); suelo.rotation.x = -Math.PI / 2; suelo.position.set(X, 0, 1.7); camerino.add(suelo);
    caja(camerino, 6, 0.12, 0.05, ORO, X, 1.02, -2.39, 0.006); // moldura
    caja(camerino, 6, 0.96, 0.04, 0x2e1a34, X, 0.48, -2.4, 0);
    for (let x = -2.4; x <= 2.4; x += 0.6) caja(camerino, 0.44, 0.66, 0.02, 0x3e2446, X + x, 0.5, -2.37, 0.006);
    // alfombra redonda
    for (const [r, col, y] of [[1.25, VINO, 0.012], [1.05, 0xc9a44c, 0.018], [0.98, 0x3a2050, 0.024], [0.45, VINO, 0.03]]) tubo(camerino, r, r, 0.012, col, X, y, -0.45, 0).scale.z = 0.72;

    // tocador con espejo de focos, a la izquierda
    const TX = X - 1.72;
    caja(camerino, 1.25, 0.08, 0.55, MADERA, TX, 0.82, -2.1);
    for (const k of [-1, 1]) caja(camerino, 0.28, 0.8, 0.45, 0x6a3420, TX + k * 0.46, 0.4, -2.12);
    for (const k of [-1, 1]) for (const y of [0.58, 0.3]) bola(camerino, 0.025, ORO, TX + k * 0.46, y, -1.87, 0.006);
    caja(camerino, 0.96, 1.12, 0.08, ORO, TX, 1.66, -2.34);
    espejar(plano(camerino, 0.82, 0.98, lienzo(208, 248, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#4a4470"); g.addColorStop(0.5, "#24243e"); g.addColorStop(1, "#4a3458"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#ffffff30"; c.lineWidth = 10; c.beginPath(); c.moveTo(24, 150); c.lineTo(100, 30); c.moveTo(60, 190); c.lineTo(118, 104); c.stroke(); c.fillStyle = "#ff9ac0"; c.font = '700 32px "Caveat", cursive'; c.textAlign = "center"; c.fillText("usted puede ♡", 108, 224); }), TX, 1.66, -2.29));
    const foco = (x, y, z) => { bola(camerino, 0.042, ORO, x, y, z, 0.006).material = brillo(0xfff0c0); halo(camerino, x, y, z + 0.05, 0.26, 0xffc870, 0.55); };
    for (let i = 0; i < 5; i++) for (const k of [-1, 1]) foco(TX + k * 0.48, 1.2 + i * 0.23, -2.27);
    for (let i = 0; i < 4; i++) foco(TX - 0.3 + i * 0.2, 2.24, -2.27);
    for (const [dx, h, col] of [[-0.46, 0.17, VINO], [-0.35, 0.11, 0x2e5a56], [-0.25, 0.2, 0x8a6aa0]]) { tubo(camerino, 0.032, 0.042, h, col, TX + dx, 0.86 + h / 2, -2.02, 0.01); bola(camerino, 0.018, ORO, TX + dx, 0.88 + h, -2.02, 0.006); }
    for (let i = 0; i < 3; i++) tubo(camerino, 0.018, 0.018, 0.11, [0xc8304c, 0x8a1c34, 0xd86a80][i], TX - 0.06 + i * 0.07, 0.915, -1.93, 0.006);
    tubo(camerino, 0.09, 0.065, 0.22, 0x3a5a8a, TX + 0.42, 0.97, -2.08);
    for (let i = 0; i < 9; i++) bola(camerino, 0.058, [0xc8486a, 0xd8a840, 0xe8e0d0][i % 3], TX + 0.42 + Math.sin(i * 2.4) * 0.12, 1.15 + (i % 4) * 0.05, -2.08 + Math.cos(i * 2.4) * 0.06, 0.01);
    tubo(camerino, 0.2, 0.18, 0.09, VINO, TX + 0.1, 0.5, -1.55); tubo(camerino, 0.03, 0.09, 0.46, ORO, TX + 0.1, 0.23, -1.55);
    sombra(camerino, TX, -1.9, 1.6, 1, 0.04);

    /* el armario */
    const AX = X + 0.32, AZ = -2.2, ANCHO = 2.04, CEREZO = 0x6a2c26, CLARO = 0x8a3e2e;
    caja(camerino, ANCHO, 2.3, 0.05, 0x24121c, AX, 1.2, AZ - 0.17, 0); // fondo
    for (const k of [-1, 1]) caja(camerino, 0.08, 2.4, 0.42, CEREZO, AX + k * ANCHO / 2, 1.2, AZ);
    caja(camerino, ANCHO + 0.16, 0.12, 0.48, CEREZO, AX, 2.44, AZ); caja(camerino, ANCHO + 0.3, 0.05, 0.54, ORO, AX, 2.52, AZ);
    caja(camerino, ANCHO, 0.12, 0.42, CEREZO, AX, 0.06, AZ);
    pieza(new THREE.CircleGeometry(0.4, 2, 0, Math.PI), toon(CEREZO), { x: AX, y: 2.54, z: AZ + 0.2, borde: 0, padre: camerino });
    plano(camerino, 0.5, 0.18, letrero("ARMARIO", 420, 150, "#ffd890", "#2a1018", 74), AX, 2.66, AZ + 0.22);
    caja(camerino, ANCHO, 0.04, 0.4, CLARO, AX, 0.5, AZ); caja(camerino, ANCHO, 0.04, 0.4, CLARO, AX, 2.02, AZ);
    tubo(camerino, 0.016, 0.016, ANCHO - 0.1, ORO, AX, 1.86, AZ + 0.02, 0.006).rotation.z = Math.PI / 2;
    halo(camerino, AX, 1.96, AZ + 0.1, 1.9, 0xffb868, 0.22);
    // zapatos abajo y cajas arriba
    [0x0d0b12, 0xe4e0d8, 0xb02438, 0x8a1c38, 0x14101a, 0xd0789a].forEach((col, i) => { for (const d of [-0.055, 0.055]) bola(camerino, 0.052, col, AX - 0.82 + i * 0.33 + d, 0.57, AZ + 0.06, 0.01).scale.set(0.85, 0.8, 1.6); });
    for (let i = 0; i < 3; i++) caja(camerino, 0.46, 0.2, 0.3, [0x8a4430, 0x2e5a56, 0x74629f][i], AX - 0.6 + i * 0.6, 2.15, AZ, 0.016);
    for (let i = 0; i < 3; i++) caja(camerino, 0.47, 0.035, 0.31, 0xe8dcc0, AX - 0.6 + i * 0.6, 2.24, AZ, 0.004);
    // sus conjuntos colgados, en chico: se tocan para ponérselos
    const prendas = [];
    CONJUNTOS.forEach((c, i) => {
      const x = AX - 0.84 + i * 0.28;
      const t = lienzo(AN, AL, (g) => dibujarElla(g, { conjunto: c.id, cuello: "nada", mano: "nada" }, { manos: [[176, 450], [336, 450]], codos: [[172, 366], [340, 366]], pies: [[226, 722], [286, 722]], dy: 0, lado: 0, cabeza: 0 }, { soloRopa: true }));
      t.repeat.set(340 / AN, 520 / AL); t.offset.set(86 / AN, c.falda === "larga" ? 20 / AL : 40 / AL);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.76), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, color: 0xcfc4d0 }));
      m.position.set(x, 1.47, AZ - 0.03 + i * 0.012); m.userData.conjunto = c.id; camerino.add(m);
      const gancho = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16, Math.PI * 1.5), toon(ORO)); gancho.position.set(x, 1.88, AZ + 0.02); camerino.add(gancho);
      prendas.push(m);
    });
    // interior forrado, luz propia y dos cajones con tiradores
    caja(camerino, ANCHO - 0.1, 1.44, 0.02, 0x4a1030, AX, 1.28, AZ - 0.135, 0);
    for (let i = 0; i < 9; i++) bola(camerino, 0.012, ORO, AX - 0.88 + i * 0.22, 1.97, AZ + 0.17, 0).material = brillo(0xfff0c0);
    for (const k of [-1, 1]) { caja(camerino, 0.04, 1.46, 0.04, ORO, AX + k * 0.96, 1.27, AZ + 0.18, 0.005); halo(camerino, AX + k * 0.86, 1.4, AZ + 0.12, 0.7, 0xffc880, 0.35); }
    for (const k of [-1, 1]) { caja(camerino, 0.9, 0.3, 0.03, CLARO, AX + k * 0.48, 0.3, AZ + 0.23, 0.006); caja(camerino, 0.24, 0.03, 0.03, ORO, AX + k * 0.48, 0.3, AZ + 0.255, 0); }
    // dos puertas de fuelle, con espejo de humo: se pliegan contra los costados, sin salir hacia ella
    const puertas = [-1, 1].map((k) => [0, 1, 2, 3].map((n) => {
      const eje = new THREE.Group(); camerino.add(eje);
      const w = ANCHO / 8;
      caja(eje, w - 0.008, 1.5, 0.03, CEREZO, 0, 0, 0, 0.008);
      caja(eje, w - 0.08, 1.34, 0.012, n % 2 ? 0x5a4a78 : 0x4a3a68, 0, 0, 0.02, 0.004);
      for (const y of [0.56, -0.56]) caja(eje, w - 0.08, 0.025, 0.016, ORO, 0, y, 0.026, 0);
      if (n === 3) bola(eje, 0.026, ORO, -k * 0.08, 0, 0.05, 0.006);
      return { eje, k, n, w };
    })).flat();
    const plegar = (a) => {
      for (const { eje, k, n, w } of puertas) {
        const ang = a * 1.36 * (n % 2 ? -1 : 1), ancho = w * Math.cos(ang);
        eje.position.set(AX + k * (ANCHO / 2 - 0.04 - Math.abs(ancho) * (n + 0.5)), 1.27, AZ + 0.22 + Math.sin(Math.abs(ang)) * w * 0.5);
        eje.rotation.y = k * ang;
      }
    };
    plegar(0);
    let abierto = 0, quiere = 0;
    abrirArmario = (si = true) => (quiere = si ? 1 : 0);
    ropaColgada = prendas;
    animables.push((dt) => {
      abierto += (quiere - abierto) * Math.min(1, dt * 3);
      plegar(abierto);
    });

    // rincón de descanso: ventana a la ciudad, sillón, neverita, trofeos y espejo de pie
    plano(camerino, 1.5, 1.2, lienzo(300, 240, (c) => { const g = c.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, "#0c0a22"); g.addColorStop(1, "#43215a"); c.fillStyle = g; c.fillRect(0, 0, 300, 240); c.fillStyle = "#ece0c0"; c.beginPath(); c.arc(226, 52, 24, 0, 7); c.fill(); for (let i = 0; i < 7; i++) { const h = 60 + ((i * 53) % 90); c.fillStyle = "#1a1234"; c.fillRect(i * 44, 240 - h, 36, h); c.fillStyle = "#ffd070"; for (let y = 248 - h; y < 232; y += 16) for (let x = i * 44 + 6; x < i * 44 + 30; x += 12) if ((x * y) % 3) c.fillRect(x, y, 5, 8); } c.strokeStyle = "#c9a44c"; c.lineWidth = 12; c.strokeRect(6, 6, 288, 228); c.lineWidth = 6; c.beginPath(); c.moveTo(150, 0); c.lineTo(150, 240); c.stroke(); }), X + 3.1, 2.15, -2.37);
    halo(camerino, X + 3.1, 2.2, -2.3, 2, 0x8a9aff, 0.18);
    caja(camerino, 1.5, 0.34, 0.7, 0x2e5a62, X + 3, 0.3, -1.85); caja(camerino, 1.5, 0.62, 0.2, 0x2e5a62, X + 3, 0.72, -2.15);
    for (const k of [-1, 1]) caja(camerino, 0.2, 0.62, 0.72, 0x244850, X + 3 + k * 0.76, 0.42, -1.85);
    for (const [dx, col] of [[-0.4, 0xc8486a], [0.35, 0xd8a840]]) caja(camerino, 0.34, 0.3, 0.12, col, X + 3 + dx, 0.66, -1.98).rotation.z = dx * 0.5;
    caja(camerino, 0.62, 0.95, 0.55, 0xd8d0c8, X - 3.5, 0.48, -1.9); caja(camerino, 0.04, 0.3, 0.04, 0x8a8494, X - 3.24, 0.62, -1.6);
    for (let n = 0; n < 3; n++) { const y = 2.02 + (n % 2) * 0.5, x = X - 3.7 + n * 0.5; caja(camerino, 0.42, 0.04, 0.22, MADERA, x, y, -2.28); tubo(camerino, 0.08, 0.04, 0.16, ORO, x, y + 0.17, -2.28); tubo(camerino, 0.035, 0.06, 0.06, ORO, x, y + 0.06, -2.28, 0.008); }
    caja(camerino, 0.78, 1.95, 0.08, ORO, X - 2.85, 1.05, -1.6).rotation.y = 0.45;
    const espejo = espejar(plano(camerino, 0.64, 1.8, lienzo(128, 360, (c) => { const g = c.createLinearGradient(0, 0, 128, 360); g.addColorStop(0, "#514a7c"); g.addColorStop(0.5, "#242440"); g.addColorStop(1, "#4a3458"); c.fillStyle = g; c.fillRect(0, 0, 128, 360); c.strokeStyle = "#ffffff35"; c.lineWidth = 9; c.beginPath(); c.moveTo(16, 210); c.lineTo(104, 60); c.stroke(); }), X - 2.83, 1.05, -1.55, 0.45));
    sombra(camerino, X + 3, -1.7, 2, 1.1, 0.04);
    vestirSuyo(camerino, X);
    // el marco de la puerta, con su estrella encima
    for (const d of [-0.56, 0.56]) caja(camerino, 0.14, 2.42, 0.12, ORO, X + 4.18, 1.21, 0.5 + d);
    caja(camerino, 0.16, 0.12, 1.26, ORO, X + 4.18, 2.38, 0.5);
    plano(camerino, 0.6, 0.3, letrero("★ 22.10 ★", 360, 176, "#ffd890", "#1a1020", 62), X + 4.14, 2.64, 0.5, -Math.PI / 2);
    plano(camerino, 0.98, 0.27, letrero("CAMERINO DE EMILIA", 640, 176, "#ff8ab0", "#241022", 60), X - 1.72, 2.56, -2.36);
    halo(camerino, X - 1.72, 2.56, -2.3, 1.2, 0xff5a96, 0.28);
    // guirnalda de focos
    for (let i = 0; i <= 22; i++) {
      const x = X - 2.4 + i * 0.218, y = 3.08 - Math.abs(Math.sin(i * 0.571)) * 0.16;
      const col = [0xffd890, 0xff9ac0, 0xa8c8ff][i % 3];
      bola(camerino, 0.03, ORO, x, y, -2.33, 0.004).material = brillo(col); halo(camerino, x, y, -2.28, 0.2, col, 0.6);
    }
    // tocadiscos con discos, planta y el gato maquillista
    sombra(camerino, X, -0.45, 1.1, 0.8, 0.045); charco(camerino, X, -0.4, 2.6, 2, 0xffc890, 0.05, 0.2);
    reflector(camerino, new THREE.Vector3(X, 3.5, 0.2), new THREE.Vector3(X, 0, -0.45), 0.85, 0xffd8a0, 0.1);
    const motas = polvo(camerino, 90, { x: X, z: -0.8, w: 3.5, h: 3, d: 2.5 }); animables.push((dt, t) => motas(t));
    caja(camerino, 0.62, 0.5, 0.5, MADERA, X - 2.1, 0.25, -1.5);
    tubo(camerino, 0.2, 0.2, 0.02, 0x14101c, X - 2.1, 0.52, -1.5); tubo(camerino, 0.065, 0.065, 0.022, 0xc8486a, X - 2.1, 0.525, -1.5);
    for (let i = 0; i < 4; i++) caja(camerino, 0.035, 0.36, 0.36, [0x2e5a56, 0x8a6aa0, 0xd8a840, VINO][i], X - 1.72 + i * 0.05, 0.19, -1.5).rotation.z = -0.12;
    tubo(camerino, 0.2, 0.15, 0.36, 0x8a4430, X + 2.15, 0.18, -1.5);
    for (let i = 0; i < 9; i++) bola(camerino, 0.17, i % 2 ? 0x2c543e : 0x24463a, X + 2.15 + Math.sin(i * 2.3) * 0.18, 0.5 + (i % 5) * 0.13, -1.5 + Math.cos(i * 1.7) * 0.13, 0.016).scale.set(0.55, 1.5, 0.45);

    // de espaldas al tocador también hay cuarto: pared, techo, carteles y sus cosas
    pared("#4a2250", "damasco", "#7a4070", 9, 3.8, X, 1.9, 3.4, Math.PI);
    const techo = new THREE.Mesh(new THREE.PlaneGeometry(9, 8.4), new THREE.MeshBasicMaterial({ color: 0x1c1024 })); techo.rotation.x = Math.PI / 2; techo.position.set(X, 3.72, 1.7); camerino.add(techo);

    colgarCartel(camerino, 6, 0.76, X - 2.4, 1.9, 3.36, Math.PI);
    colgarCartel(camerino, 7, 0.72, X - 4.15, 1.85, 0.4, Math.PI / 2);
    colgarCartel(camerino, 8, 0.72, X + 4.15, 1.9, -0.9, -Math.PI / 2);
    colgarPotro(camerino, 0, 0.82, X + 2.25, 1.9, 3.36, Math.PI);
    colgarPotro(camerino, 1, 0.66, X - 4.15, 1.85, 1.9, Math.PI / 2);
    colgarPotro(camerino, 2, 0.66, X + 4.15, 1.9, 1.9, -Math.PI / 2);
    pegarNotas(camerino, 22, [[X - 1.5, 1.62, 3.37, Math.PI], [X - 4.17, 1.42, -0.5, Math.PI / 2], [X - 4.17, 2.02, 2.75, Math.PI / 2], [X + 4.17, 1.38, 2.62, -Math.PI / 2]]);
    // perchero con vestidos y sombreros
    const PZ = 3.05;
    for (const k of [-1, 1]) { tubo(camerino, 0.022, 0.022, 1.75, ORO, X + 0.4 + k * 0.8, 0.88, PZ); tubo(camerino, 0.14, 0.16, 0.04, ORO, X + 0.4 + k * 0.8, 0.02, PZ); }
    tubo(camerino, 0.018, 0.018, 1.62, ORO, X + 0.4, 1.74, PZ).rotation.z = Math.PI / 2;
    [0x8a1c3c, 0x2a2a6a, 0xd8a840, 0x1c5a52, 0xc8486a, 0x14101c].forEach((col, i) => { const x = X - 0.25 + i * 0.26; tubo(camerino, 0.07, 0.19, 0.95, col, x, 1.18, PZ).scale.z = 0.4; tubo(camerino, 0.006, 0.006, 0.08, ORO, x, 1.7, PZ); });
    for (const [x, col] of [[-0.5, 0x2a1830], [0.5, 0x8a4430], [1.2, 0x2c543e]]) { tubo(camerino, 0.17, 0.17, 0.03, col, X + x, 2.62, 3.22); tubo(camerino, 0.09, 0.11, 0.14, col, X + x, 2.7, 3.22); }
    // diván, mesita con ramo y tarjeta, maleta y bombillas
    caja(camerino, 1.5, 0.3, 0.62, VINO, X - 2.5, 0.33, 2.9); caja(camerino, 1.5, 0.5, 0.16, 0x6a1c34, X - 2.5, 0.68, 3.18); bola(camerino, 0.16, 0xd8a840, X - 3.05, 0.6, 2.95).scale.set(1, 0.7, 0.8);
    tubo(camerino, 0.3, 0.3, 0.04, MADERA, X + 2.4, 0.62, 2.7); tubo(camerino, 0.04, 0.12, 0.6, ORO, X + 2.4, 0.31, 2.7); tubo(camerino, 0.08, 0.05, 0.2, 0x3a5a8a, X + 2.4, 0.74, 2.7);
    for (let i = 0; i < 14; i++) bola(camerino, 0.06, [0xc8486a, 0xe8e0d0, 0xff9ac0, 0xd8a840][i % 4], X + 2.4 + Math.sin(i * 2.4) * 0.15, 0.94 + (i % 4) * 0.055, 2.7 + Math.cos(i * 2.4) * 0.11, 0.01);
    plano(camerino, 0.3, 0.19, letrero("Rómpase una pata", 360, 228, "#27245a", "#f0e6d0", 38), X + 2.22, 0.75, 2.45, Math.PI);
    caja(camerino, 0.7, 0.42, 0.28, 0x8a4430, X + 3.4, 0.21, 2.95); caja(camerino, 0.72, 0.06, 0.3, 0xc9a44c, X + 3.4, 0.3, 2.95, 0.006);
    for (let i = 0; i <= 30; i++) { const x = X - 3.9 + i * 0.26, y = 3.38 - Math.abs(Math.sin(i * 0.63)) * 0.2, col = [0xffd890, 0xff9ac0, 0xa8c8ff][i % 3]; bola(camerino, 0.028, ORO, x, y, 3.3, 0.004).material = brillo(col); halo(camerino, x, y, 3.24, 0.18, col, 0.55); }
    sombra(camerino, X - 2.5, 2.9, 1.9, 0.9, 0.045); charco(camerino, X, 2.4, 3, 2, 0xffb0c8, 0.05, 0.18);
    // candil
    tubo(camerino, 0.012, 0.012, 0.5, ORO, X, 3.45, 1.1); tubo(camerino, 0.36, 0.12, 0.1, ORO, X, 3.16, 1.1);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; bola(camerino, 0.04, ORO, X + Math.cos(a) * 0.34, 3.22, 1.1 + Math.sin(a) * 0.34, 0.004).material = brillo(0xfff0c0); halo(camerino, X + Math.cos(a) * 0.34, 3.24, 1.1 + Math.sin(a) * 0.34, 0.24, 0xffc870, 0.5); }
  }

  /* ---------- pasillo ---------- */
  const corredor = crearPasillo(pasillo, PASILLO, animables);

  /* ---------- plató ---------- */
  caja(plato, 30, 0.2, 24, 0x221830, 0, -0.1, 3, 0);
  tubo(plato, 4.2, 4.2, 0.08, 0x3a2446, -0.3, 0.02, 0, 0.02);
  tubo(plato, 3.55, 3.55, 0.012, ORO, -0.3, 0.062, 0, 0);
  // el piso es un reloj detenido a las 22:10
  const reloj = (W, numeros) => lienzo(W, W, (c) => {
    const m = W / 2, g = c.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, "#5a3262"); g.addColorStop(1, "#2a1638");
    c.fillStyle = g; c.beginPath(); c.arc(m, m, m - 2, 0, 7); c.fill();
    c.strokeStyle = "#d8b45a"; c.lineCap = "round";
    for (const r of [0.97, 0.9, 0.34]) { c.lineWidth = W / 220; c.beginPath(); c.arc(m, m, m * r, 0, 7); c.stroke(); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; c.lineWidth = i % 5 ? W / 400 : W / 120; c.beginPath(); c.moveTo(m + Math.sin(a) * m * 0.9, m - Math.cos(a) * m * 0.9); c.lineTo(m + Math.sin(a) * m * (i % 5 ? 0.86 : 0.81), m - Math.cos(a) * m * (i % 5 ? 0.86 : 0.81)); c.stroke(); }
    c.fillStyle = "#e8c878"; c.font = `${W / 14}px "Special Elite", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
    if (numeros) ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = (i / 12) * 6.283; c.fillText(n, m + Math.sin(a) * m * 0.72, m - Math.cos(a) * m * 0.72); });
    const aguja = (a, largo, grosor) => { c.lineWidth = grosor; c.strokeStyle = "#f6e4b0"; c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.sin(a) * m * largo, m - Math.cos(a) * m * largo); c.stroke(); };
    aguja(((10 + 10 / 60) / 12) * 6.283, 0.48, W / 50); aguja((10 / 60) * 6.283, 0.74, W / 80);
    c.fillStyle = "#c8304c"; c.beginPath(); c.arc(m, m, W / 40, 0, 7); c.fill();
  });
  const piso = new THREE.Mesh(new THREE.CircleGeometry(3.45, 64), toon(0xffffff, reloj(1024, true)));
  piso.rotation.x = -Math.PI / 2; piso.position.set(-0.3, 0.075, 0); plato.add(piso);
  plano(plato, 28, 12, cieloNocturno(), 0, 4.6, -8.4);
  plano(plato, 26, 8.6, torres(11, 560, 0), 0, 3.7, -7.6, 0, { transparent: true });
  plano(plato, 23, 7.8, torres(47, 500, 1), 0, 2.9, -6.6, 0, { transparent: true, alphaTest: 0.35 });
  plano(plato, 20, 7.5, torres(29, 400, 2), 0, 2.3, -5.6, 0, { transparent: true, alphaTest: 0.35 });
  // barandal del ventanal, en primer término de la vista
  caja(plato, 18, 0.07, 0.07, ORO, 0, 0.9, -5.1, 0.006);
  for (let i = -30; i <= 30; i++) tubo(plato, 0.018, 0.018, 0.86, 0x1a1426, i * 0.3, 0.45, -5.1, 0.004);
  for (const x of [-4.6, -0.2, 4.4]) caja(plato, 0.18, 7.4, 0.18, 0x1a1020, x, 3.7, -5.25, 0.012); // montantes del ventanal
  for (const k of [-1, 1]) { // cortinas
    for (let i = 0; i < 9; i++) tubo(plato, 0.36, 0.42, 7.6, i % 2 ? VINO : 0x55182c, k * (9.6 + i * 0.55), 3.8, -5 + i * 0.09, 0.02);
    caja(plato, 0.24, 7.4, 0.3, ORO, k * 9.2, 3.7, -5.2);
  }
  caja(plato, 20, 0.6, 0.3, 0x55182c, 0, 7.3, -5);
  const aplausos = plano(plato, 1.7, 0.46, letrero("APLAUSOS", 512, 140, "#ffd890", "#241018", 76), 4.6, 4.6, -4.6);
  const rotulo = plano(plato, 1.9, 0.8, letrero("22.10", 512, 216, "#ff6a96", "#140a18", 150), -1.4, 4.1, -5.2);
  rotulo.scale.setScalar(1.7);
  // escritorio curvo de madera con franjas
  const franja = (r, y, alto, color) => { const m = pieza(new THREE.CylinderGeometry(r, r, alto, 40, 1, false, -1.15, 2.3), toon(color), { y, borde: 0.014, padre: plato }); m.position.x = 0.75; m.position.z = -1.35; m.scale.z = 0.62; return m; };
  for (let i = 0; i < 6; i++) franja(1.5 - (i % 2) * 0.025, 0.08 + i * 0.13, 0.11, i % 2 ? 0x74391c : MADERA);
  franja(1.6, 0.9, 0.08, 0xa86a34); franja(1.61, 0.955, 0.015, ORO);
  // sillón del presentador, micrófono, taza, casete y marco
  caja(plato, 0.8, 1.5, 0.18, 0x1a141e, MESA_GATO.x, 0.9, -1.55);
  // micrófono antiguo: base, horquilla y cápsula con rejilla
  tubo(plato, 0.09, 0.11, 0.03, 0x1a141e, 0.2, 0.98, -0.62);
  tubo(plato, 0.014, 0.014, 0.16, 0xa8a2b0, 0.2, 1.07, -0.62, 0.008);
  bola(plato, 0.075, 0xa8a2b0, 0.2, 1.24, -0.62, 0.012).scale.set(0.9, 1.35, 0.7);
  for (let i = -2; i <= 2; i++) caja(plato, 0.11 - Math.abs(i) * 0.012, 0.008, 0.01, 0x2a2630, 0.2, 1.24 + i * 0.032, -0.562, 0);
  tubo(plato, 0.075, 0.07, 0.17, 0x14101c, 1.55, 1.05, -0.65);
  plano(plato, 0.11, 0.09, letrero("22.10", 128, 104, "#ffd0e0", "#14101c", 40), 1.55, 1.05, -0.572);
  caja(plato, 0.28, 0.05, 0.18, 0xd8c69a, 1.15, 0.99, -0.45);
  // sofá de la invitada: capitonado, con brazos enrollados y patas doradas. El asiento es corto
  // para que ella se siente al borde sin que ninguna esquina la atraviese.
  const AZUL = 0x2a4a6a, AZUL2 = 0x203a56;
  caja(plato, 1.5, 0.22, 0.56, AZUL, SOFA.x, 0.25, SOFA.z - 0.18, 0.02);
  for (const k of [-1, 1]) caja(plato, 0.72, 0.1, 0.52, AZUL2, SOFA.x + k * 0.37, 0.39, SOFA.z - 0.17, 0.014);
  caja(plato, 1.56, 0.62, 0.2, AZUL, SOFA.x, 0.68, SOFA.z - 0.5, 0.02);
  tubo(plato, 0.13, 0.13, 1.62, AZUL2, SOFA.x, 1.02, SOFA.z - 0.5, 0.02).rotation.z = Math.PI / 2;
  for (let f = 0; f < 2; f++) for (let i = 0; i < 6 - f; i++) bola(plato, 0.022, ORO, SOFA.x - 0.55 + i * 0.22 + f * 0.11, 0.62 + f * 0.2, SOFA.z - 0.39, 0.006);
  for (const k of [-1, 1]) {
    caja(plato, 0.2, 0.4, 0.62, AZUL, SOFA.x + k * 0.84, 0.35, SOFA.z - 0.2, 0.02);
    tubo(plato, 0.15, 0.15, 0.66, AZUL2, SOFA.x + k * 0.86, 0.6, SOFA.z - 0.2, 0.018).rotation.x = Math.PI / 2;
    bola(plato, 0.07, ORO, SOFA.x + k * 0.86, 0.6, SOFA.z + 0.14, 0.01).scale.z = 0.4;
    for (const dz of [-0.48, 0.06]) tubo(plato, 0.045, 0.025, 0.15, ORO, SOFA.x + k * 0.8, 0.075, SOFA.z + dz, 0.008);
  }
  caja(plato, 0.34, 0.3, 0.14, VINO, SOFA.x - 0.52, 0.58, SOFA.z - 0.32, 0.02).rotation.z = 0.2;
  caja(plato, 0.3, 0.27, 0.13, 0xd8a840, SOFA.x + 0.55, 0.57, SOFA.z - 0.33, 0.018).rotation.z = -0.24;
  // mesita con su taza, plantas y candilejas
  tubo(plato, 0.28, 0.28, 0.04, MADERA, -3.15, 0.55, 0.45); tubo(plato, 0.03, 0.12, 0.52, ORO, -3.15, 0.28, 0.45);
  tubo(plato, 0.06, 0.055, 0.13, 0x14101c, -3.15, 0.64, 0.45);
  for (const [x, z] of [[-4.4, -1.6], [3.9, -1.3]]) { tubo(plato, 0.3, 0.22, 0.5, 0x8a4430, x, 0.25, z); for (let i = 0; i < 9; i++) bola(plato, 0.22, i % 2 ? 0x2c543e : 0x24463a, x + Math.sin(i * 2.3) * 0.25, 0.65 + (i % 5) * 0.14, z + Math.cos(i * 1.7) * 0.18, 0.02).scale.set(0.6, 1.4, 0.5); }
  for (let i = -6; i <= 6; i++) bola(plato, 0.06, ORO, i * 0.55 - 0.3, 0.08, 3.55 - Math.abs(i) * 0.16, 0.008).material = brillo(0xffd890);

  const obsequios = new THREE.Group(); plato.add(obsequios);
  const REGALOS = [
    (x) => { for (let i = 0; i < 6; i++) bola(obsequios, 0.06, 0x9a2a40, x + Math.sin(i * 2.4) * 0.07, 0.86 + (i % 3) * 0.04, SOFA.z - 0.36, 0.008); tubo(obsequios, 0.05, 0.015, 0.3, 0xe9dfc4, x, 0.66, SOFA.z - 0.36, 0.008); },
    (x) => { tubo(obsequios, 0.07, 0.06, 0.13, 0xe9dfc4, x, 0.76, SOFA.z + 0.05, 0.01); tubo(obsequios, 0.1, 0.1, 0.015, 0xb79a5b, x, 0.69, SOFA.z + 0.05, 0.006); },
    (x) => actor(obsequios, 0, 0.42, x, 0.62, SOFA.z - 0.12),
    (x) => { tubo(obsequios, 0.16, 0.16, 0.02, 0x100c16, x, 0.84, SOFA.z - 0.34, 0.01).rotation.x = 1.35; tubo(obsequios, 0.05, 0.05, 0.03, 0x9a2a40, x, 0.84, SOFA.z - 0.34, 0).rotation.x = 1.35; },
    (x) => { caja(obsequios, 0.22, 0.16, 0.16, 0x2a4a6a, x, 0.72, SOFA.z - 0.05, 0.012); caja(obsequios, 0.23, 0.03, 0.17, 0xb79a5b, x, 0.72, SOFA.z - 0.05, 0); },
    (x) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; bola(obsequios, 0.035, 0xd8bd7a, x + Math.sin(a) * 0.08, 0.86 + Math.cos(a) * 0.08, SOFA.z - 0.34, 0.006); } bola(obsequios, 0.05, 0xd8bd7a, x, 0.86, SOFA.z - 0.34, 0.006); },
  ];
  let dados = 0;
  const regalar = () => { if (dados >= REGALOS.length) return null; const x = SOFA.x + [0.52, -0.55, 0.28, -0.3, 0.66, 0.05][dados]; REGALOS[dados](x); return ["unas rosas", "un café", "un gatito de peluche", "un disco", "una caja con listón", "una estrella"][dados++]; };

  const presentador = crearPresentador(plato, MESA_GATO.x, 0.3, -0.98);

  /* ---------- banda, entrada, bar, cabina y paredes ---------- */
  const banda = [];
  // tarima de la banda
  tubo(plato, 2.3, 2.5, 0.3, 0x2c1a3a, 6.4, 0.15, -2.6, 0.03); tubo(plato, 2.32, 2.32, 0.04, ORO, 6.4, 0.31, -2.6, 0);
  for (const [i, dx, dz, alto] of [[17, 0, -0.9, 1.3], [0, -1.35, 0, 1.25], [7, 1.35, 0.1, 1.3], [3, 0.1, 0.5, 1.2]]) banda.push(actor(plato, i, alto, 6.4 + dx, 0.32, -2.6 + dz));
  tubo(plato, 0.34, 0.34, 0.34, VINO, 6.5, 0.66, -1.72).rotation.x = Math.PI / 2; tubo(plato, 0.28, 0.28, 0.02, 0xe8e0d0, 6.5, 0.66, -1.54, 0.006).rotation.x = Math.PI / 2;
  for (const k of [-1, 1]) { tubo(plato, 0.014, 0.014, 0.8, 0x8a8494, 6.5 + k * 0.55, 0.72, -1.9, 0.004); tubo(plato, 0.22, 0.22, 0.014, ORO, 6.5 + k * 0.55, 1.14, -1.9, 0.008).rotation.z = k * 0.2; }
  for (const x of [4.5, 8.4]) { caja(plato, 0.7, 1.3, 0.5, 0x17141f, x, 0.95, -3.4); for (const y of [0.68, 1.22]) tubo(plato, 0.2, 0.2, 0.04, 0x3a3548, x, y, -3.14, 0.01).rotation.x = Math.PI / 2; }
  plano(plato, 2.2, 0.62, letrero("LOS BIGOTES", 560, 160, "#a8c8ff", "#14142a", 66), 6.4, 3.1, -4.9);
  halo(plato, 6.4, 3.1, -4.8, 2.6, 0x6a8aff, 0.3);
  // entrada de artistas por un costado: bambalinas, arco de focos y pasarela
  const lado = new THREE.Group(); lado.position.set(-10.9, 0, 1.1); lado.rotation.y = Math.PI / 2; plato.add(lado);
  for (let i = 0; i < 2; i++) caja(lado, 2.4 - i * 0.3, 0.1, 1.5 - i * 0.4, 0x2e1c38, 0, 0.05 + i * 0.1, 0.4 - i * 0.2, 0.012);
  for (const k of [-1, 1]) {
    caja(lado, 0.3, 3.4, 0.35, 0x3a1424, k * 1.15, 1.7, 0); caja(lado, 0.34, 0.08, 0.39, ORO, k * 1.15, 3.4, 0);
    for (let i = 0; i < 4; i++) tubo(lado, 0.16, 0.2, 3.3, i % 2 ? VINO : 0x3a1424, k * (1.45 + i * 0.25), 1.65, -0.05 + (i % 2) * 0.08, 0.014);
  }
  pieza(new THREE.TorusGeometry(1.15, 0.17, 10, 28, Math.PI), toon(0x3a1424), { x: 0, y: 3.4, z: 0, borde: 0.02, padre: lado });
  plano(lado, 2, 3.4, lienzo(200, 340, (c) => { const g = c.createRadialGradient(100, 200, 10, 100, 200, 190); g.addColorStop(0, "#e8a868"); g.addColorStop(0.4, "#5a2a50"); g.addColorStop(1, "#12081a"); c.fillStyle = g; c.fillRect(0, 0, 200, 340); }), 0, 1.7, -0.2);
  const arco = [];
  for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI, x = -Math.cos(a) * 1.15, y = 3.4 + Math.sin(a) * 1.15; bola(lado, 0.055, ORO, x, y, 0.2, 0.006).material = brillo(0xfff0c0); arco.push(halo(lado, x, y, 0.28, 0.34, 0xffc060, 0.7)); }
  plano(lado, 1.7, 0.42, letrero("ENTRADA", 520, 130, "#ffd890", "#141022", 76), 0, 3.2, 0.22);
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.25), toon(0x5e1a30)); camino.rotation.x = -Math.PI / 2; camino.position.set(-7.4, 0.09, 1.1); plato.add(camino);
  for (const z of [0.45, 1.75]) { caja(plato, 6.6, 0.02, 0.03, ORO, -7.4, 0.1, z, 0); for (let i = 0; i < 6; i++) { const x = -10 + i * 1.15; halo(plato, x, 0.14, z, 0.26, 0xffb860, 0.6); } }
  // barra de café con su barista
  caja(plato, 0.7, 1.05, 2.8, 0x74391c, 8.2, 0.52, 2.8); caja(plato, 0.84, 0.08, 2.94, 0xa86a34, 8.2, 1.08, 2.8);
  empleado(plato, "produccion", 1.35, 8.85, 0.3, 2.6).rotation.y = -Math.PI / 2;
  for (let i = 0; i < 4; i++) { tubo(plato, 0.06, 0.05, 0.12, [0xece8e0, 0xc8486a][i % 2], 8.05, 1.18, 1.8 + i * 0.55); tubo(plato, 0.18, 0.18, 0.08, 0x7a1e38, 7.35, 0.75, 1.8 + i * 0.7); tubo(plato, 0.03, 0.12, 0.7, ORO, 7.35, 0.36, 1.8 + i * 0.7); }
  plano(plato, 1.9, 0.52, letrero("CAFÉ Y MIGAJAS", 620, 170, "#8af0e0", "#0e1c20", 62), 9.4, 2.15, 2.8, -Math.PI / 2);
  actor(plato, 5, 1.15, 7.35, 0.4, 3.9);
  // cabina de control, en alto
  caja(plato, 3.2, 1.9, 0.5, 0x24183a, -10.2, 4.9, -3.9).rotation.y = 0.6;
  const cabina = new THREE.Group(); cabina.position.set(-10.04, 4.9, -3.66); cabina.rotation.y = 0.6; plato.add(cabina);
  plano(cabina, 2.8, 1.5, lienzo(320, 170, (c) => { c.fillStyle = "#10283a"; c.fillRect(0, 0, 320, 170); for (let i = 0; i < 24; i++) { c.fillStyle = ["#ff5a96", "#8af04a", "#ffd040", "#6ac8ff"][i % 4]; c.fillRect(14 + i * 12.6, 140, 7, 14); } for (let i = 0; i < 3; i++) { c.fillStyle = "#6aa0d0"; c.fillRect(20 + i * 100, 24, 82, 54); c.fillStyle = "#123"; c.fillRect(26 + i * 100, 30, 70, 42); } }), 0, 0, 0.02);
  empleado(cabina, "tecnica", 1.1, -0.5, -0.72, 0.06); empleado(cabina, "produccion", 1.05, 0.6, -0.72, 0.07);
  plano(plato, 1.4, 0.4, letrero("EN VIVO", 420, 130, "#ff4a5a", "#240a10", 74), -9.6, 6.2, -3.3, 0.6);
  // paredes laterales con carteles y apliques
  for (const k of [-1, 1]) {
    const t = tapiz("#2c1e44", "estrellas", "#5a4478", 10, 5); t.repeat.set(5, 3);
    const muro = new THREE.Mesh(new THREE.PlaneGeometry(22, 8), toon(0xffffff, t)); muro.position.set(k * 11.4, 4, 4); muro.rotation.y = -k * Math.PI / 2; plato.add(muro);
    for (let n = 0; n < 4; n++) {
      halo(plato, k * 11.2, 5.9, -1.5 + n * 2.9, 1.1, 0xffb860, 0.4);
    }
    for (const [x, z] of [[k * 8.6, -4.2], [k * 9.4, 6]]) { tubo(plato, 0.34, 0.26, 0.56, 0x8a4430, x, 0.28, z); for (let i = 0; i < 11; i++) bola(plato, 0.28, i % 2 ? 0x2c543e : 0x24463a, x + Math.sin(i * 2.3) * 0.3, 0.75 + (i % 6) * 0.19, z + Math.cos(i * 1.7) * 0.22, 0.022).scale.set(0.55, 1.5, 0.45); }
  }
  // cámara de televisión con su operador
  for (const k of [-1, 0, 1]) tubo(plato, 0.018, 0.018, 1.05, 0x3a3644, 4.5 + k * 0.18, 0.5, 4.7 + (k ? 0 : 0.18), 0.006).rotation.z = k * 0.2;
  empleado(plato, "tecnica", 1.25, 5.4, 0, 4.9);
  empleado(plato, "seguridad", 1.3, -8.7, 0, 5.4);
  const equipo = new THREE.Group(); equipo.position.set(4.5, 1.12, 4.7); equipo.rotation.y = 2.4; plato.add(equipo);
  caja(equipo, 0.32, 0.26, 0.48, 0x24202c, 0, 0, 0);
  tubo(equipo, 0.1, 0.08, 0.18, 0x14101c, 0, 0, 0.32).rotation.x = Math.PI / 2;
  bola(equipo, 0.03, 0xff3050, 0.1, 0.16, 0.12, 0.006).material = brillo(0xff3050);
  // estructura de luces
  for (const y of [6.2, 6.45]) caja(plato, 18, 0.05, 0.05, 0x8a8494, 0, y, -1.6, 0.008);
  for (let i = -16; i <= 16; i++) caja(plato, 0.03, 0.32, 0.03, 0x8a8494, i * 0.54, 6.32, -1.6, 0).rotation.z = i % 2 ? 0.7 : -0.7;
  for (const x of [-6.6, -3.6, -1.75, 0.75, 2.9, 6.4]) {
    tubo(plato, 0.1, 0.19, 0.3, 0x24202c, x, 6, -1.5).rotation.x = -0.4;
    bola(plato, 0.09, ORO, x, 5.86, -1.45, 0).material = brillo(0xffe2a0);
  }
  // detalles del escritorio: foto enmarcada y flores
  colgarCartel(plato, 11, 0.9, 11.25, 2.3, 1.2, -Math.PI / 2);
  tubo(plato, 0.05, 0.035, 0.13, 0x3a5a8a, 1.85, 1.02, -0.75);
  for (const [dx, dy, col] of [[-0.04, 0.11, 0xc8486a], [0.04, 0.13, 0xd8a840], [0, 0.18, 0xe8e0d0]]) bola(plato, 0.04, col, 1.85 + dx, 1.02 + dy, -0.75, 0.008);
  

  /* ---------- luz y remates ---------- */
  const titilan = [];
  // marquesina del escritorio
  for (let i = 0; i <= 18; i++) {
    const a = -1.1 + (i / 18) * 2.2, x = 0.75 + Math.sin(a) * 1.63, z = -1.35 + Math.cos(a) * 1.63 * 0.62;
    bola(plato, 0.027, ORO, x, 0.86, z, 0.004).material = brillo(0xfff0c0);
    titilan.push({ h: halo(plato, x, 0.86, z + 0.02, 0.17, 0xffc060, 0.7), fase: i });
  }
  // candilejas
  for (let i = -6; i <= 6; i++) titilan.push({ h: halo(plato, i * 0.55 - 0.3, 0.12, 3.57 - Math.abs(i) * 0.16, 0.38, 0xffb860, 0.55), fase: i * 2 });
  // estrellas y ventanas que parpadean sobre la ciudad
  for (let i = 0; i < 80; i++) titilan.push({ h: halo(plato, -9 + ((i * 2.37) % 18), 3.4 + ((i * 0.83) % 3.6), -5.32, 0.09 + (i % 4) * 0.03, i % 3 ? 0xfff0c8 : 0xa8c8ff, 0.8), fase: i * 3.1 });
  halo(plato, -1.4, 4.1, -5, 4.4, 0xff4a86, 0.35); halo(plato, 5.2, 6.2, -5.2, 1.8, 0xfff0c8, 0.45);
  // telón superior en ondas con flecos
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.92, o = pieza(new THREE.TorusGeometry(0.47, 0.15, 8, 18, Math.PI), toon(i % 2 ? VINO : 0x55182c), { x, y: 7.15, z: -4.8, borde: 0.02, padre: plato });
    o.rotation.z = Math.PI; o.scale.y = 0.75;
    bola(plato, 0.07, ORO, x + 0.46, 7.1, -4.7); tubo(plato, 0.012, 0.05, 0.28, ORO, x + 0.46, 6.9, -4.7, 0.008);
  }
  // sombras y luz sobre el piso
  sombra(plato, SOFA.x, SOFA.z - 0.05, 2.5, 1.5, 0.082); sombra(plato, 0.75, -0.9, 3.9, 2.2, 0.083); sombra(plato, -3.15, 0.45, 0.9, 0.9, 0.084);
  charco(plato, SOFA.x, SOFA.z + 0.5, 2.6, 2, 0xffc080, 0.09, 0.26); charco(plato, 0.75, 0, 3, 2, 0xffa0c0, 0.091, 0.18);
  const haces = [[-3.6, 0xffd8a0, [-2.4, 0.4]], [-1.75, 0xffe0b0, [SOFA.x, SOFA.z]], [0.75, 0xffc8e0, [0.75, -0.9]], [2.9, 0xa8c0ff, [1.8, 0.6]]]
    .map(([x, col, [hx, hz]]) => reflector(plato, new THREE.Vector3(x, 5.9, -1.45), new THREE.Vector3(hx, 0, hz), 0.8, col, 0.15));
  const motas = polvo(plato, 320, { x: 0, z: 1, w: 18, h: 6, d: 11 });
  animables.push((dt, t) => {
    motas(t);
    for (const l of titilan) l.h.material.opacity = 0.38 + 0.36 * Math.abs(Math.sin(t * 1.7 + l.fase));
    haces.forEach((h, i) => (h.material.uniforms.fuerza.value = 0.13 + 0.035 * Math.sin(t * 0.7 + i * 1.8)));
  });

  animables.push(decorar(plato));

  const publico = crearPublico(plato);

  // confeti para las entradas
  const N = 260, dondeC = new Float32Array(N * 3), tonos = new Float32Array(N * 3), caer = [];
  for (let i = 0; i < N; i++) { const c = new THREE.Color([0xff5a96, 0x6ac8ff, 0xffd060, 0x8af04a, 0xf6ead0][i % 5]); tonos.set([c.r, c.g, c.b], i * 3); }
  const geoC = new THREE.BufferGeometry(); geoC.setAttribute("position", new THREE.BufferAttribute(dondeC, 3)); geoC.setAttribute("color", new THREE.BufferAttribute(tonos, 3));
  const confeti = new THREE.Points(geoC, new THREE.PointsMaterial({ size: 0.09, vertexColors: true })); confeti.visible = false; plato.add(confeti);
  let lluvia = 0;
  const lanzar = (x, z, s = 5) => { lluvia = s; confeti.visible = true; for (let i = 0; i < N; i++) { dondeC.set([x + (Math.random() - 0.5) * 4, 3 + Math.random() * 3.5, z + (Math.random() - 0.5) * 3], i * 3); caer[i] = 0.5 + Math.random(); } };
  animables.push((dt, t) => {
    for (let i = 0; i < arco.length; i++) arco[i].material.opacity = 0.35 + 0.5 * Math.abs(Math.sin(t * 3 - i * 0.4));
    if (!confeti.visible) return;
    for (let i = 0; i < N; i++) { if (dondeC[i * 3 + 1] > 0.1) { dondeC[i * 3 + 1] -= caer[i] * dt; dondeC[i * 3] += Math.sin(t * 4 + i) * dt * 0.4; } }
    geoC.attributes.position.needsUpdate = true;
    if ((lluvia -= dt) < 0) confeti.visible = false;
  });
  for (let i = -20; i <= 20; i++) tubo(plato, 0.34, 0.36, 7, i % 2 ? 0x3a1830 : 0x2c1228, i * 0.57, 3.5, 12.4, 0.012);
  plano(plato, 4.6, 1.1, letrero("NUESTRO PÚBLICO", 840, 200, "#ff8ab0", "#1c0c1c", 78), 0, 4.4, 11.95, Math.PI);
  for (let i = 0; i <= 60; i++) bola(plato, 0.06, ORO, -9 + i * 0.3, 5.6 - Math.abs(Math.sin(i * 0.4)) * 0.4, 11.95, 0.006).material = brillo([0xffd890, 0xff9ac0, 0xa8c8ff][i % 3]);

  /* ---------- luces ---------- */
  const cielo = new THREE.HemisphereLight(0x8a66e8, 0x1c0830, 1.0); escena.add(cielo);
  const contra = new THREE.DirectionalLight(0x6a48e0, 0.85); contra.position.set(3, 3, -4); escena.add(contra);
  const principal = new THREE.DirectionalLight(0xffc4a0, 1.6); principal.position.set(-2, 5, 4); escena.add(principal);
  const sala = [], porLugar = { camerino: [], pasillo: [], plato: [] };
  for (const [x, y, z, color, f] of [[-1.7, 2.8, 1, 0xffb870, 5], [6.4, 2.8, -1, 0x6a8aff, 5], [-9, 2.6, 1.4, 0xffb070, 5], [1, 2.8, 0.4, 0xffc890, 4], [CAMERINO - 1.7, 2.3, -1.1, 0xffd8a0, 4], [CAMERINO + 2.8, 2.4, -0.8, 0xffb880, 4], [PASILLO, 2.8, 0, 0xffc080, 5], [PASILLO + 5.5, 2.6, 0, 0xff6a96, 4], [PASILLO - 5.5, 2.6, 0, 0x8a9aff, 4]]) {
    const l = new THREE.PointLight(color === 0x6a8aff || color >> 16 < 200 ? 0xd89038 : color, f * 1.3, 7, 1.6); l.position.set(x, y, z); escena.add(l);
    porLugar[x > -20 ? "plato" : x > PASILLO - 12 ? "pasillo" : "camerino"].push(l);
    if (x > -20) sala.push([l, l.color.clone(), f * 1.25]);
  }
  animables.push((dt, t, camara) => {
    presentador.animar(dt, camara);
    banda.forEach((g, i) => { g.position.y = 0.32 + Math.abs(Math.sin(t * (publico.euforia > 0 ? 7 : 2) + i * 1.3)) * 0.06; g.rotation.y = Math.atan2(camara.position.x - g.position.x, camara.position.z - g.position.z); });
    publico.animar(dt, t);
    aplausos.material.color.setScalar(publico.euforia > 0 && Math.sin(t * 10) > 0 ? 1.25 : 0.4);
    rotulo.material.color.setScalar(0.9 + Math.sin(t * 2.4) * 0.1);
  });

  return {
    lugares,
    abrirArmario, ropaColgada,
    presentador,
    lanzar, regalar, corredor,
    // solo se calculan las luces del lugar donde está: la mitad de trabajo por píxel
    // en el piso de camerinos las luces se quedan todas puestas, para que abrir una puerta no dé tirón
    iluminar(lugar, piso3 = false) {
      for (const [k, ls] of Object.entries(porLugar)) for (const l of ls) l.visible = piso3 ? k !== "plato" : k === lugar;
    },
    moverLuces(m) { for (const l of porLugar.camerino) { l.userData.casa ??= l.position.clone(); l.position.copy(l.userData.casa); if (m) l.position.applyMatrix4(m); } },
    parpadeo(cuanto) { for (const l of [...porLugar.pasillo, ...porLugar.camerino]) { l.userData.fuerza ??= l.intensity; l.intensity = l.userData.fuerza * cuanto; } },
    // tiñe la sala; sin argumentos vuelve a la normalidad
    tenir(color = null, oscuro = false) {
      cielo.intensity = oscuro ? 0.28 : 1.05; principal.intensity = oscuro ? 0.35 : 1.6; contra.intensity = oscuro ? 1.4 : 0.9;
      for (const [l, propio, f] of sala) { if (color === null) l.color.copy(propio); else l.color.setHex(color); l.intensity = oscuro ? f * 0.25 : f; }
    },
    celebrar: publico.celebrar,
    despejar: publico.despejar,
    animar: (dt, t, camara) => animables.forEach((f) => f(dt, t, camara)),
  };
}
