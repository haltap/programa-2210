// Entre preguntas no salta un menú: un empleado trae al estudio el objeto, y se juega sobre el escenario.
import { enviar } from "./correo.js";
import * as THREE from "three";
import { toon, brillo, pieza, caja, tubo, lienzo } from "./tinta.js";
import { empleado } from "./personal.js";
import { RETOS, CORTOS, FONDOS, PARES, DEL_GATO, ICONOS } from "./dinamicas.js";
import * as S from "./sonido.js";

const ORO = 0xc9a44c, NOGAL = 0x3a2010, VINO = 0x8a1c3c, MARFIL = 0xe9dfc4, NEGRO = 0x17131e;
const SITIO = new THREE.Vector3(-0.35, 0, 1.4), FUERA = 6.5;
const suave = (k) => k * k * (3 - 2 * k);
const tabla = (w, h, mapa) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mapa, transparent: true }));

export function crearEventos(escenario, decir, celebrar = () => {}) {
  let tareas = [], activo = false, reloj = 0;
  const vivos = new Set();
  const durante = (seg, f = () => {}) => new Promise((listo) => tareas.push({ t: 0, seg, f, listo }));

  /* ---------- la barra de abajo: solo las opciones, sin tapar el escenario ---------- */
  const panel = document.querySelector("#gradas"), titulo = panel.querySelector("p"), fila = panel.querySelector("div"), letreroGradas = titulo.textContent;
  function elegir(texto, opciones, escribir = null) {
    titulo.textContent = texto; fila.replaceChildren(); panel.hidden = false; panel.classList.add("abajo");
    let campo = null;
    if (escribir) { campo = document.createElement("textarea"); campo.rows = 2; campo.placeholder = escribir; campo.style.cssText = "width:100%;flex-basis:100%"; fila.append(campo); }
    return new Promise((listo) => opciones.forEach((o, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "claro"; b.textContent = o;
      b.onclick = () => { panel.hidden = true; panel.classList.remove("abajo"); titulo.textContent = letreroGradas; listo({ i, texto: campo?.value.trim() ?? "" }); };
      fila.append(b);
    }));
  }

  /* ---------- el carrito que entra y sale ---------- */
  function carrito() {
    const g = new THREE.Group(); g.position.set(FUERA, 0, SITIO.z); escenario.add(g);
    caja(g, 1.0, 0.1, 0.56, NOGAL, 0, 0.18, 0, 0.018); caja(g, 1.04, 0.03, 0.6, ORO, 0, 0.245, 0, 0.006);
    for (const x of [-0.42, 0.42]) for (const z of [-0.22, 0.22]) { caja(g, 0.1, 0.12, 0.08, NEGRO, x, 0.07, z, 0.012); caja(g, 0.03, 0.06, 0.03, ORO, x, 0.14, z, 0.004); }
    for (let i = -3; i <= 3; i++) { const f = caja(g, 0.09, 0.09, 0.015, i % 2 ? VINO : 0x5a1030, i * 0.14, 0.11, 0.3, 0.006); f.rotation.z = Math.PI / 4; }
    return g;
  }
  async function traer(g) {
    activo = true;
    const mozo = empleado(escenario, "produccion", 1.15, FUERA + 0.8, 0, SITIO.z - 0.15);
    let paso = 0;
    await durante(2.4, (k) => { const x = FUERA + (SITIO.x - FUERA) * suave(k); g.position.x = x; g.rotation.z = Math.sin(k * 44) * 0.012; mozo.position.x = x + 0.85; mozo.position.y = Math.abs(Math.sin(k * 30)) * 0.05 * (1 - k);
      if ((paso += 1) % 16 === 0) S.paso(); });
    S.cortinilla();
    durante(1.8, (k) => { mozo.position.x = SITIO.x + 0.85 + k * k * 6; mozo.position.y = Math.abs(Math.sin(k * 26)) * 0.05; }).then(() => mozo.removeFromParent());
  }
  async function llevar(g) {
    await durante(1.6, (k) => { g.position.x = SITIO.x + (FUERA - SITIO.x) * k * k; g.rotation.z = Math.sin(k * 34) * 0.012; });
    g.removeFromParent(); activo = false;
  }

  /* ---------- la rueda ---------- */
  async function ruleta() {
    const g = carrito(), N = RETOS.length, paso = (Math.PI * 2) / N;
    for (const x of [-0.24, 0.24]) { const p = caja(g, 0.07, 1.15, 0.07, NOGAL, x * 0.6, 0.82, -0.08, 0.012); p.rotation.z = x * 0.4; }
    const rueda = new THREE.Group(); rueda.position.set(0, 1.42, 0.02); g.add(rueda);
    const cara = lienzo(512, 512, (c) => {
      RETOS.forEach((_, i) => {
        c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 250, i * paso, (i + 1) * paso); c.closePath(); c.fillStyle = FONDOS[i]; c.fill(); c.strokeStyle = "#140b10"; c.lineWidth = 7; c.stroke();
        c.save(); c.translate(256, 256); c.rotate((i + 0.5) * paso); c.fillStyle = "#fff0cc"; c.font = '38px "Anton", sans-serif'; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(CORTOS[i], 232, 2);
        c.strokeStyle = "#0000003a"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(70 + k * 20, -18); c.lineTo(58 + k * 20, 18); c.stroke(); } c.restore();
      });
      c.fillStyle = "#c9a44c"; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 26 : 56; c[i ? "lineTo" : "moveTo"](256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
    });
    rueda.add(new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ map: cara, color: 0xe8e0e0 })));
    pieza(new THREE.TorusGeometry(0.63, 0.035, 8, 24), toon(ORO), { borde: 0.01, padre: rueda });
    for (let i = 0; i < 12; i++) caja(rueda, 0.045, 0.045, 0.06, 0xfff0c0, Math.cos(i * 0.524) * 0.63, Math.sin(i * 0.524) * 0.63, 0.02, 0.01).material = brillo(0xfff0c0);
    const aguja = pieza(new THREE.ConeGeometry(0.07, 0.2, 3), toon(MARFIL), { y: 2.12, z: 0.08, borde: 0.018, padre: g }); aguja.rotation.z = Math.PI;
    await traer(g);
    decir("Le cuento algo que ya no es secreto: usted a él le gusta. Y como no se deja regalar nada, se puso creativo y le armó todo esto. La rueda también.");
    await elegir("La rueda que él inventó para usted", ["¡Que gire!"]);
    const i = Math.floor(Math.random() * N), meta = Math.PI * 10 + Math.PI / 2 + (i + 0.5) * paso;
    let clavo = 0;
    await durante(3.6, (k) => { rueda.rotation.z = meta * (1 - (1 - k) ** 3.4); const n = Math.floor(rueda.rotation.z / paso); if (n !== clavo) { clavo = n; S.paso(); aguja.rotation.z = Math.PI + 0.35; } else aguja.rotation.z += (Math.PI - aguja.rotation.z) * 0.2; });
    S.asombro(); celebrar(2, "ooh"); decir(`Cayó en «${CORTOS[i].toLowerCase()}»: ${RETOS[i]}.`);
    const r = await elegir(RETOS[i], ["Listo", "Paso"], "Escriba aquí, como salga. Él lo va a leer.");
    const pasa = r.i === 1, puntos = pasa ? 3 : Math.min(10, 5 + Math.ceil(r.texto.length / 12));
    decir(`El público califica: ${puntos} de 10.`); puntos > 6 ? S.ovacion(2.5) : S.aplaudir(1.2); celebrar(puntos > 6 ? 2.5 : 1.4, puntos > 6 ? "fiesta" : "aplauso");
    await durante(2.4);
    await llevar(g);
    return { titulo: "Ruleta: " + RETOS[i], texto: pasa ? "Pasó con mucha dignidad." : r.texto || "Lo actuó sin palabras.", sube: puntos - 5 };
  }

  /* ---------- las dos cartas del duelo ---------- */
  async function duelo() {
    const g = carrito(), iguales = [];
    for (const x of [-0.34, 0.34]) tubo(g, 0.018, 0.018, 0.7, ORO, x, 0.6, -0.06, 0.006);
    const carta = (x) => {
      const l = document.createElement("canvas"); l.width = 256; l.height = 320;
      const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Group(); m.position.set(x, 1.22, 0); g.add(m);
      const marco = caja(m, 0.56, 0.7, 0.025, ORO, 0, 0, -0.02, 0.014); const hoja = tabla(0.5, 0.64, t); m.add(hoja);
      return { m, marco, pintar(op) {
        const c = l.getContext("2d"); c.fillStyle = "#f0e4c8"; c.fillRect(0, 0, 256, 320); c.fillStyle = "#3a2060"; c.fillRect(14, 14, 228, 226);
        c.save(); c.translate(32, 30); c.scale(1.2, 1.2); c.lineCap = c.lineJoin = "round"; ICONOS[op](c); c.restore();
        c.fillStyle = "#2a1208"; c.font = '40px "Bangers", sans-serif'; c.textAlign = "center"; c.fillText(op.toUpperCase(), 128, 292, 232); t.needsUpdate = true; } };
    };
    const cartas = [carta(-0.34), carta(0.34)];
    cartas.forEach((c, i) => c.pintar(PARES[0][i]));
    await traer(g);
    for (let i = 0; i < PARES.length; i++) {
      cartas.forEach((c, k) => { c.pintar(PARES[i][k]); c.marco.material = toon(ORO); c.m.scale.setScalar(1); });
      await durante(0.45, (k) => cartas.forEach((c) => (c.m.rotation.y = (1 - suave(k)) * Math.PI)));
      const r = await elegir(`Duelo ${i + 1} de ${PARES.length}: ¿esto o aquello?`, PARES[i]);
      const suyo = DEL_GATO[i], igual = r.i === suyo;
      if (igual) iguales.push(PARES[i][r.i]);
      cartas[r.i].m.scale.setScalar(1.14); cartas[suyo].marco.material = brillo(0xffd040);
      decir(igual ? `¡Yo también: ${PARES[i][suyo].toLowerCase()}!` : `Yo me quedo con ${PARES[i][suyo].toLowerCase()}.`); igual ? S.ovacion(1.5) : S.ooh(); celebrar(1.8, igual ? "fiesta" : "ooh");
      await durante(1.6);
    }
    decir(iguales.length ? `${iguales.length} de ${PARES.length}. Comparten: ${iguales.join(", ").toLowerCase()}.` : "Cero de cinco. Eso también da para otra charla.");
    await durante(2.6); await llevar(g);
    return { titulo: "Duelo: ¿esto o aquello?", texto: `Coincidió en ${iguales.length} de 5${iguales.length ? ` (${iguales.join(", ")})` : ""}.`, sube: iguales.length * 2 - 2 };
  }

  /* ---------- el teléfono negro ---------- */
  async function llamada() {
    const g = carrito();
    tubo(g, 0.05, 0.09, 0.62, NOGAL, 0, 0.56, 0, 0.01); caja(g, 0.72, 0.06, 0.46, VINO, 0, 0.9, 0, 0.016);
    const tel = new THREE.Group(); tel.position.set(0, 0.93, 0); tel.scale.setScalar(1.35); g.add(tel);
    pieza(new THREE.CylinderGeometry(0.13, 0.22, 0.17, 4), toon(NEGRO), { y: 0.09, borde: 0.018, padre: tel }).rotation.y = Math.PI / 4;
    caja(tel, 0.13, 0.13, 0.02, MARFIL, 0, 0.09, 0.135, 0.008).rotation.set(-0.38, 0, Math.PI / 4);
    for (const x of [-0.09, 0.09]) caja(tel, 0.035, 0.09, 0.05, ORO, x, 0.21, 0, 0.006);
    const auricular = new THREE.Group(); auricular.position.y = 0.27; tel.add(auricular);
    caja(auricular, 0.34, 0.045, 0.06, NEGRO, 0, 0, 0, 0.012); for (const x of [-0.16, 0.16]) caja(auricular, 0.085, 0.07, 0.09, NEGRO, x, -0.03, 0, 0.014);
    await traer(g);
    let suena = true;
    const timbrar = async () => { while (suena) { S.telefono(); await durante(1.4, (k) => (tel.rotation.z = k < 0.6 ? Math.sin(k * 90) * 0.09 : 0)); } tel.rotation.z = 0; };
    timbrar(); decir("Ese teléfono no suena desde la temporada pasada…");
    await elegir("Suena el teléfono negro", ["Contestar"]);
    suena = false;
    await durante(0.5, (k) => { auricular.position.set(-0.22 * k, 0.27 + 0.32 * suave(k), 0.08 * k); auricular.rotation.z = 1.1 * k; });
    decir("Bigotes, dicen que ensayaste tres días cómo saludar a tu invitada. Y que planchaste el moño dos veces.", "Taylor Michi, al teléfono");
    const dichas = [["¡Qué tierno!", 4], ["¿Solo dos veces? Esperaba tres.", 9], ["A mí no me consta nada.", -4]];
    const r = await elegir("¿Qué le contesta?", ["«¡Qué tierno!»", "«¿Solo dos veces?»", "«No me consta»"]);
    const [texto, sube] = dichas[r.i];
    sube > 0 ? S.reir() : S.asombro(); celebrar(2, sube > 0 ? "risa" : "ooh"); decir("Cuelgo con una dignidad que no tengo.");
    await durante(0.5, (k) => { auricular.position.set(-0.22 * (1 - k), 0.27 + 0.32 * (1 - suave(k)), 0.08 * (1 - k)); auricular.rotation.z = 1.1 * (1 - k); });
    await durante(1.8); await llevar(g);
    return { titulo: "Llamada al aire", texto, sube };
  }

  /* ---------- la carta que ella deja ---------- */
  async function preguntaElla() {
    const g = carrito();
    caja(g, 0.46, 0.76, 0.36, VINO, 0, 0.66, 0, 0.02); caja(g, 0.54, 0.09, 0.44, ORO, 0, 1.08, 0, 0.012); caja(g, 0.38, 0.14, 0.3, VINO, 0, 1.18, 0, 0.016); caja(g, 0.26, 0.045, 0.02, NEGRO, 0, 0.92, 0.19, 0);
    const sobre = new THREE.Group(); sobre.position.set(0, 1.46, 0.08); g.add(sobre);
    caja(sobre, 0.42, 0.28, 0.02, MARFIL, 0, 0, 0, 0.012);
    for (const k of [-1, 1]) { const d = caja(sobre, 0.25, 0.008, 0.004, NOGAL, k * 0.1, 0.06, 0.014, 0); d.rotation.z = k * 0.55; }
    caja(sobre, 0.085, 0.085, 0.015, 0xb8263c, 0, -0.01, 0.02, 0.008).rotation.z = Math.PI / 4;
    await traer(g);
    decir("Por una sola vez, el interrogado soy yo. Escriba y selle.");
    const r = await elegir("Su pregunta para quien la invitó", ["Sellar y enviar"], "Lo que quiera saber…");
    await durante(1.2, (k) => { sobre.position.set(0, 1.46 + Math.sin(k * Math.PI) * 0.5 - suave(k) * 0.54, 0.08 + Math.sin(k * Math.PI) * 0.3); sobre.rotation.y = k * Math.PI * 4; sobre.scale.setScalar(1 - k * 0.6); });
    if (r.texto) enviar("22.10 · Emilia le dejó una carta", { "Su carta": r.texto });
    sobre.visible = false; S.asombro(); celebrar(1.8, "ooh"); decir("Sellada. Se entrega después del programa.");
    await durante(2.4); await llevar(g);
    return { titulo: "Emilia pregunta", texto: r.texto || "Se la guarda para decirla en persona.", sube: r.texto ? 8 : 0 };
  }

  return {
    ruleta, duelo, llamada, preguntaElla,
    get activo() { return activo; },
    toma: { pos: new THREE.Vector3(-0.55, 1.75, 4.3), mira: new THREE.Vector3(-0.6, 1.15, 0.7), fov: 46 },
    animar(dt) {
      for (const a of [...tareas]) {
        a.t += dt; const k = Math.min(1, a.t / a.seg); a.f(k);
        if (k >= 1) { tareas.splice(tareas.indexOf(a), 1); a.listo(); }
      }
    },
  };
}
