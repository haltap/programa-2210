// El programa «22.10»: camerino, pasillo y camerinos parodia, presentación, entrada lateral, entrevista y cierre.
import { crearGraficos } from "./graficos.js";
import { animarTelas } from "./tela.js";
import { mirarCamara } from "./frente.js";
import * as THREE from "three";
import { crearPlato, CAMERINO, PASILLO, SOFA, MESA_GATO } from "./plato.js";
import { crearElla, foto, dibujarElla, posar, AN, AL, choques, CONJUNTOS, PEINADOS, ZAPATOS, ACCESORIOS } from "./ella.js";
import { ENTRADAS, PUERTA, CENTRO } from "./entradas.js";
import { crearTesoros, hallazgos } from "./tesoros.js";
import { crearGala } from "./gala.js";
import { precalentar } from "./elenco.js";
import { crearAlas, ALAS, secretos } from "./alas.js";
import { crearGlobo } from "./globo.js";
import { analizar, mover, leer, nivel, REMATES, GRADAS } from "./rating.js";
import { revista, blooper } from "./dinamicas.js";
import { crearEventos } from "./eventos.js";
import { crearMapa } from "./mapa.js";
import { puertasDe } from "./pasillo.js";
import { sombra } from "./efectos.js";
import { crearElencoShow } from "./elencoshow.js";
import { crearPortada } from "./portada.js";
import { crearLlegada } from "./llegada.js";
import { crearMundo } from "./mundo.js";
import { reflejo } from "./espejo.js";
import { casco } from "./tinta.js";
import { marco as marcoBrilla, borde as contorno, latir } from "./senas.js";
import { empleado } from "./personal.js";
import { actor, texturaGato } from "./elenco.js";
import { tubo, bola, brillo } from "./tinta.js";
import { halo, reflector } from "./efectos.js";
import { E } from "./edificio.js";
import { P2 } from "./vestibulo.js";
import { icono, poner } from "./iconos.js";
import { PREGUNTAS } from "./preguntas.js";
import { ENTRADILLAS } from "./guion.js";
import * as IA from "./ia.js";
import { enviar as enviarCorreo } from "./correo.js";
import { gradasSegun } from "./gradas.js";
let gradaPensada = null;
import VOZ from "./voz.js";
import * as Habla from "./habla.js";
import * as S from "./sonido.js";

const $ = (s) => document.querySelector(s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
const vertical = matchMedia("(orientation: portrait)");

const render = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
// en teléfono la pantalla es tan densa que con menos puntos se ve igual y pesa bastante menos
const TACTIL = matchMedia("(pointer: coarse)").matches;
render.setPixelRatio(Math.min(devicePixelRatio, TACTIL ? 1.25 : 1.5));
$("#mundo").append(render.domElement);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x0c0703);
const camara = new THREE.PerspectiveCamera(50, 1, 0.05, 80);
function medir() {
  render.setSize(innerWidth, innerHeight);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
}
addEventListener("resize", medir); medir();

await Promise.all(['40px "Special Elite"', '40px "Anton"', '40px "Bangers"', '40px "Rye"', '40px "Limelight"', 'italic 700 30px "Playfair Display"', '500 30px "Caveat"', '900 60px "Playfair Display"', 'italic 500 30px "Playfair Display"'].map((f) => document.fonts.load(f))).catch(() => {});
const plato = crearPlato(escena);
const graficos = crearGraficos(render, escena, camara, escena.children.find((o) => o.isDirectionalLight && o.intensity > 1.2));
graficos.medir(); addEventListener("resize", () => graficos.medir());
const globo = crearGlobo(camara, (quien, texto) => S.balbuceo(texto.length, 0.8 + ([...quien].reduce((a, c) => a + c.charCodeAt(0), 0) % 9) * 0.09));
const alas = crearAlas(escena, globo);
const ella = crearElla(escena);
const presentador = plato.presentador;

let fase = "camerino", lugar = "camerino";
function ponerla(x, z, rumbo = 0) { ella.raiz.position.set(x, 0, z); ella.rumbo = rumbo; }
ponerla(CAMERINO, -0.45);
const pisada = sombra(escena, CAMERINO, -0.45, 0.8, 0.45, 0.1); // su sombra en el piso
let asienta = 0, zancada = 0;

/* ---------- tiempo ---------- */
let tareas = [], tiempo = 0;
const despues = (s, f) => tareas.push({ cuando: tiempo + s, f });
const tramos = [];
function ir(desde, hasta, dura, alLlegar) {
  ella.raiz.position.copy(desde);
  ella.rumbo = Math.atan2(hasta.x - desde.x, hasta.z - desde.z);
  ella.camina = true;
  tramos.push({ desde: desde.clone(), hasta: hasta.clone(), dura, t: 0, paso: 0, alLlegar });
}
// nada se pisa: cada frase espera a que termine la anterior, escrita y dicha. Un toque en el cuadro la adelanta.
let libreto = [];
function decir(texto, quien = "Don Bigotes", antes) {
  libreto.push({ texto, quien, antes });
  if (!decir.ocupado) soltar();
}
function soltar() {
  const linea = libreto.shift();
  if (!linea) return;
  const { texto, quien, antes } = linea, el = $("#frase");
  decir.ocupado = true; antes?.();
  if (["presenta", "entra", "entrevista"].includes(fase)) dicho.push(`${quien}: ${texto}`);
  $("#dialogo").hidden = false; $("#dialogo").classList.remove("listo"); $("#quien").textContent = quien;
  el.textContent = "";
  // él habla de verdad; quien pregunta desde las gradas solo murmura
  let conVoz = false;
  if (quien === "Don Bigotes") { if (!PREGUNTAS.some((p, i) => VOZ[i] && texto.endsWith(p))) conVoz = Habla.hablar(texto); }
  else S.balbuceo(texto.length, 1.25);
  let i = 0, fin = 0;
  const paso = conVoz ? 58 : 40, inicio = performance.now();
  clearInterval(decir.reloj);
  decir.reloj = setInterval(() => {
    const debe = decir.todo ? texto.length : Math.min(texto.length, Math.floor((performance.now() - inicio) / paso));
    if (debe > i) { i = debe; el.textContent = texto.slice(0, i); }
    S.radio(conVoz && Habla.hablando());
    if (quien === "Don Bigotes" && (i < texto.length || Habla.hablando()) && presentador.pose === "quieto") presentador.hacer("habla", 0.5);
    if (i < texto.length || Habla.hablando()) return;
    $("#dialogo").classList.add("listo");
    fin ||= performance.now() + (decir.todo ? 150 : Math.min(2600, 700 + texto.length * 12));
    if (performance.now() < fin) return;
    clearInterval(decir.reloj); decir.reloj = null; decir.ocupado = decir.todo = false; soltar();
  }, 40);
}
function enmudecerLibreto() { libreto = []; clearInterval(decir.reloj); decir.reloj = null; decir.ocupado = decir.todo = false; Habla.callar(); S.radio(false); }
$("#dialogo").addEventListener("click", () => { if (decir.ocupado) { decir.todo = true; Habla.callar(); } });
// nada nuevo empieza mientras él siga escribiendo o hablando: primero que termine, y un respiro
function cuandoCalle(minimo, hacer) {
  let vueltas = 0;
  const mirar = () => { if ((decir.ocupado || libreto.length) && vueltas++ < 200) despues(0.4, mirar); else despues(0.5, hacer); };
  despues(minimo, mirar);
}

/* ---------- el vestidor ---------- */
const look = ella.cfg;
let entrada = "saludo";
const botones = [];
const tiene = (c) => !c.secreto || hallazgos.has(c.secreto);
// la foto de lo que falta: la misma prenda, pintada toda de negro
function pintarSombra(lienzo, falta) {
  if (!lienzo.original) { lienzo.original = document.createElement("canvas"); lienzo.original.width = lienzo.width; lienzo.original.height = lienzo.height; lienzo.original.getContext("2d").drawImage(lienzo, 0, 0); }
  const g = lienzo.getContext("2d");
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height); g.drawImage(lienzo.original, 0, 0);
  if (falta) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "#04020a"; g.fillRect(0, 0, lienzo.width, lienzo.height); }
  g.restore();
}
function marcar() {
  for (const { b, campo, id } of botones) {
    if (campo !== "conjunto") continue;
    const c = CONJUNTOS.find((x) => x.id === id), falta = !tiene(c);
    pintarSombra(b.querySelector("canvas"), falta);
    b.classList.toggle("en-sombra", falta); b.setAttribute("aria-disabled", falta); b.querySelector("span").textContent = falta ? "¿?" : c.nombre; b.title = falta ? "Se desbloquea al encontrar " + c.busca : "";
  }
  for (const m of plato.ropaColgada) m.material.color.setHex(tiene(CONJUNTOS.find((c) => c.id === m.userData.conjunto)) ? 0xcfc4d0 : 0x07040c);
  const no = choques(look);
  for (const { b, campo, id } of botones) {
    const activo = campo === "zapato" ? (look.zapato ?? CONJUNTOS.find((c) => c.id === look.conjunto).zapato) === id : look[campo] === id;
    b.setAttribute("aria-pressed", activo);
    const motivo = no[campo]?.[id];
    b.disabled = !!motivo; if (campo !== "conjunto") b.title = motivo ?? "";
  }
  $("#aviso").textContent = [...new Set(Object.values(no.cabeza))].join(" · ");
}
function vestir(cambio, gesto = "giro") {
  ella.vestir(cambio);
  if (choques(look).cabeza[look.cabeza]) ella.vestir({ cabeza: "nada" });
  if (gesto) ella.hacer(gesto, 1.25);
  marcar();
}
function ponerseConjunto(id) {
  const c = CONJUNTOS.find((x) => x.id === id);
  if (!tiene(c)) { $("#nota").textContent = "Todavía en sombras: encuentre " + c.busca + " para desbloquearlo."; return; }
  vestir({ conjunto: id, zapato: null });
  $("#nota").textContent = c.nombre + ": " + c.nota + ".";
}
function opcion(destino, campo, id, nombre, imagen) {
  const b = document.createElement("button"), s = document.createElement("span");
  b.type = "button"; b.className = imagen ? "foto" : "chip"; s.textContent = nombre;
  if (imagen) b.append(imagen);
  b.append(s);
  b.onclick = () => (campo === "conjunto" ? ponerseConjunto(id) : vestir({ [campo]: id }, campo === "zapato" ? "saluda2" : null));
  $(destino).append(b);
  botones.push({ b, campo, id });
}
for (const c of CONJUNTOS) opcion("#conjuntos", "conjunto", c.id, c.nombre, foto({ conjunto: c.id }));
for (const c of PEINADOS) opcion("#peinados", "peinado", c.id, c.nombre, foto({ peinado: c.id }, "cabeza"));
for (const c of ZAPATOS) opcion("#zapatos", "zapato", c.id, c.nombre, foto({ conjunto: "noche", zapato: c.id }, "pies"));
for (const [campo, grupo] of Object.entries(ACCESORIOS)) {
  const titulo = document.createElement("p"), fila = document.createElement("div");
  titulo.className = "rotulo"; titulo.textContent = grupo.titulo; fila.className = "fila-chips"; fila.id = "a-" + campo;
  $("#extras").append(titulo, fila);
  for (const [id, nombre] of grupo.opciones) opcion("#a-" + campo, campo, id, nombre, foto({ [campo]: id }, campo === "mano" ? "manos" : "cabeza"));
}
for (const [id, e] of Object.entries(ENTRADAS)) {
  const b = document.createElement("button"), n = document.createElement("b"), d = document.createElement("small");
  b.type = "button"; b.dataset.e = id; b.setAttribute("aria-pressed", "false"); n.textContent = e.nombre; d.textContent = e.nota;
  const vista = document.createElement("canvas"); vista.width = 180; vista.height = 200;
  { // cómo se ve esa entrada
    const todo = document.createElement("canvas"); todo.width = AN; todo.height = AL;
    dibujarElla(todo.getContext("2d"), ella.cfg, posar(e.gesto, 0.35));
    const v = vista.getContext("2d"), luz = "#" + e.luces[0].toString(16).padStart(6, "0");
    const g = v.createRadialGradient(90, 60, 10, 90, 90, 150); g.addColorStop(0, luz + "cc"); g.addColorStop(1, "#14102a"); v.fillStyle = g; v.fillRect(0, 0, 180, 200);
    for (let i = 0; i < (e.confeti ? 40 : e.flashes ? 9 : 0); i++) { v.fillStyle = ["#ffd860", "#ff5a96", "#7ad8e0", "#fff"][i % 4]; v.fillRect((i * 67) % 176, (i * 41) % 150, e.flashes ? 4 : 5, e.flashes ? 4 : 8); }
    v.drawImage(todo, 56, 40, 400, 620, 25, 2, 130, 200);
  }
  b.append(vista, n, d);
  b.onclick = () => {
    entrada = id;
    for (const o of $("#entradas").children) o.setAttribute("aria-pressed", o === b);
    ella.seria = !!e.seria; ella.hacer(e.gesto, 2.6);
  };
  $("#entradas").append(b);
}
marcar();
$("#entradas").querySelector('[data-e="saludo"]').setAttribute("aria-pressed", "true");

let seccion = "ropa";
for (const pestana of document.querySelectorAll("#pestanas button")) pestana.onclick = () => {
  seccion = pestana.dataset.de;
  for (const o of document.querySelectorAll("#pestanas button")) o.setAttribute("aria-selected", o === pestana);
  for (const s of document.querySelectorAll(".seccion")) s.hidden = s.dataset.es !== seccion;
  plato.abrirArmario(seccion === "ropa" || seccion === "zapatos");
};
const rayo = new THREE.Raycaster(), dedoEn = new THREE.Vector2();
render.domElement.addEventListener("click", (e) => {
  if (fase !== "camerino" || $("#camerino").hidden || libre) return;
  dedoEn.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  rayo.setFromCamera(dedoEn, camara);
  const toque = rayo.intersectObjects(plato.ropaColgada, false)[0];
  if (toque) ponerseConjunto(toque.object.userData.conjunto);
});

/* ---------- elenco, plano e iconos ---------- */
const show = crearElencoShow($("#elenco"), ella.cfg);
$("#ver-elenco").onclick = () => show.abrir();
const mapa = crearMapa($("#dibujo-plano"));
$("#plano-ver").onclick = () => ($("#plano").hidden = !$("#plano").hidden);
$("#cerrar-plano").onclick = () => ($("#plano").hidden = true);
poner($("#plano-ver"), "plano", "Ver el plano");
poner($("#camara"), "cine", "Cambiar de cámara (ahora: cine)");
poner($("#saltar"), "saltar", "Saltar la entrada");
poner($("#silencio"), "sonido", "Silenciar");
poner($("#pantalla"), "pantalla", "Pantalla completa");
$("#pantalla").hidden = !document.documentElement.requestFullscreen;
$("#pantalla").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.("landscape"))).catch(() => {});
poner($("#cerrar-plano"), "cerrar", "Cerrar el plano");
poner($("#cerrar"), "cerrar", "Volver al plató");
poner($("#enviar"), "enviar", "Responder");
poner($("#grabar"), "micro", "Responder con audio");
poner($("#bajar"), "guardar", "Guardar la portada");
poner($("#antes"), "atras", "Respuestas anteriores");
poner($("#despues"), "sigue", "Más respuestas");
crearPortada();
for (const p of document.querySelectorAll("#episodio [data-hoja]")) p.onclick = () => {
  for (const o of document.querySelectorAll("#episodio [data-hoja]")) o.setAttribute("aria-selected", o === p);
  for (const h of document.querySelectorAll("#episodio .hoja")) h.hidden = h.dataset.es !== p.dataset.hoja;
};
let hoja = 0;
function paginar(paso = 0) { // tres respuestas por hoja, sin barras
  const pares = [...document.querySelectorAll("#episodio dl div")], total = Math.max(1, Math.ceil(pares.length / 3));
  hoja = Math.max(0, Math.min(total - 1, hoja + paso));
  pares.forEach((d, i) => (d.hidden = Math.floor(i / 3) !== hoja));
  $("#pagina").textContent = `${hoja + 1} / ${total}`;
  $("#antes").disabled = hoja === 0; $("#despues").disabled = hoja === total - 1;
}
$("#antes").onclick = () => paginar(-1);
$("#despues").onclick = () => paginar(1);

/* ---------- cámaras ---------- */
let libre = false, corte = 0, tCorte = 0, publicoHasta = 0, encuadre = 0, ladeo = 0, sacude = 0, pedirFoto = false, fotoCorte = null;
const mira = V(CAMERINO, 1.1, -0.4);
const TOMAS = [
  // a → b: travelling; arco: [centro, radio, altura, ángulo inicial, ángulo final]
  { a: V(-0.6, 2.4, 5.6), b: V(0.6, 2.2, 5), mira: V(-0.4, 1.3, -0.8), fov: 50 },
  { arco: [SOFA, 2.5, 1.45, 0.75, -0.25], mira: V(-1.75, 1.05, 0.3), fov: 38 },          // rodea a Emilia
  { a: V(0.2, 1.6, 1.8), b: V(0.9, 1.55, 1.7), mira: V(0.75, 1.4, -0.9), fov: 38 },      // Don Bigotes
  { a: V(-3.4, 0.35, 2.2), b: V(-2.6, 0.5, 2.6), mira: V(-1.4, 1.25, -0.2), fov: 48 },   // contrapicado
  { a: V(-5.4, 1.35, 0.6), b: V(-5.0, 1.4, 1.6), mira: V(0, 1.2, -0.5), fov: 40 },       // lateral
  { a: V(-3.5, 3, 4.2), b: V(2.5, 3.4, 4), mira: V(6.4, 1.2, -2.6), fov: 42 },           // paneo a la banda
  { a: V(-7, 4.6, 4.6), b: V(-5, 5, 6), mira: V(1, 1, -1), fov: 56 },                    // desde el balcón
  { arco: [V(-0.4, 0, -0.4), 7, 4.4, -0.55, 0.55], mira: V(0, 1.4, -2), fov: 58 },       // todo el plató
];
const PEDESTAL_EN = V(0, 0.08, 6.7); // en el pasillo central de las gradas, entre el público
const TOMA_PEDESTAL = { a: V(1.7, 2.5, 2.8), b: V(-0.9, 2.2, 3.4), mira: V(0, 1.75, 6.7), fov: 46 };
const TOMA_PUBLICO = { a: V(2.6, 2.9, 2.4), b: V(-2.6, 2.6, 2.8), mira: V(0, 1.4, 8.4), fov: 58 };
function ponerCamara(pos, objetivo, fov, k) {
  camara.position.lerp(pos, k); mira.lerp(objetivo, k); camara.lookAt(mira);
  camara.fov += (fov - camara.fov) * k; camara.updateProjectionMatrix();
}
const suave = (k) => k * k * (3 - 2 * k);

/* primera persona: es la natural; la cámara de cine solo existe en el escenario */
const yo = { pos: V(0, 1.5, 4), giro: Math.PI, alza: 0 }, pisando = new Set(), palanca = { x: 0, y: 0 };
function ponerLibre(si) {
  libre = si;
  if (si && fase === "entrevista") { yo.pos.set(SOFA.x, 1.42, SOFA.z + 0.3); apuntar(Math.atan2(MESA_GATO.x - SOFA.x, -1.46 - SOFA.z)); }
  document.body.classList.toggle("libre", si);
  poner($("#camara"), si ? "libre" : "cine", `Cambiar de cámara (ahora: ${si ? "en primera persona" : "cine"})`);
  dirigir.antes = null; tCorte = 0;
}
$("#camara").onclick = () => ponerLibre(!libre);
{ // la palanca: una bolita que se empuja hacia donde se quiere caminar
  const base = $("#palanca"), bola = $("#bola");
  let dedoP = null;
  const mueve = (e) => {
    const r = base.getBoundingClientRect(), radio = r.width * 0.34;
    let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    const d = Math.hypot(x, y); if (d > radio) { x *= radio / d; y *= radio / d; }
    bola.style.translate = `${x}px ${y}px`; palanca.x = x / radio; palanca.y = -y / radio;
  };
  const suelta = () => { dedoP = null; palanca.x = palanca.y = 0; bola.style.translate = "0 0"; };
  base.onpointerdown = (e) => { e.preventDefault(); dedoP = e.pointerId; base.setPointerCapture?.(e.pointerId); mueve(e); };
  base.onpointermove = (e) => { if (e.pointerId === dedoP) mueve(e); };
  base.onpointerup = base.onpointercancel = base.onlostpointercapture = suelta;
  addEventListener("blur", suelta);
}
const TECLAS = { w: "adelante", a: "izquierda", s: "atras", d: "derecha", arrowup: "adelante", arrowleft: "gira-i", arrowdown: "atras", arrowright: "gira-d" };
addEventListener("keydown", (e) => { if (paseando() && !/TEXTAREA|INPUT/.test(e.target.tagName) && TECLAS[e.key.toLowerCase()]) { pisando.add(TECLAS[e.key.toLowerCase()]); e.preventDefault(); } });
addEventListener("keyup", (e) => pisando.delete(TECLAS[e.key.toLowerCase()]));
addEventListener("blur", () => pisando.clear());
// arrastrar mira hacia donde va el dedo, suave y sin marear: una pasada de lado a lado es media vuelta
let dedo = null;
const meta = { giro: Math.PI, alza: 0 };
const apuntar = (giro, alza = 0) => { yo.giro = meta.giro = giro; yo.alza = meta.alza = alza; };
render.domElement.addEventListener("pointerdown", (e) => (dedo ??= [e.pointerId, e.clientX, e.clientY]));
addEventListener("pointerup", (e) => dedo?.[0] === e.pointerId && (dedo = null));
addEventListener("pointercancel", (e) => dedo?.[0] === e.pointerId && (dedo = null));
addEventListener("pointermove", (e) => {
  if (dedo?.[0] !== e.pointerId || !libre) return;
  meta.giro -= ((e.clientX - dedo[1]) / Math.max(320, innerWidth)) * Math.PI * 1.35;
  meta.alza = THREE.MathUtils.clamp(meta.alza - ((e.clientY - dedo[2]) / Math.max(320, innerHeight)) * 0.7, -0.38, 0.34);
  dedo = [e.pointerId, e.clientX, e.clientY];
});

function dirigir(dt) {
  const k = 1 - Math.exp(-dt * 4), p = ella.raiz.position;
  ella.malla.visible = fase !== "presenta";
  // el encuadre se aparta de lo que tapan los paneles
  const panel = $("#camerino"), lado = !libre && !panel.hidden ? panel.offsetWidth * 0.5 : 0;
  const tira = $("#pasillo-menu");
  const abajo = libre ? 0 : fase === "entrevista" ? $("#abajo").offsetHeight * 0.85 : !tira.hidden ? tira.offsetHeight * 0.4 : 0;
  encuadre += (abajo - encuadre) * k; ladeo += (lado - ladeo) * k;
  camara.setViewOffset(innerWidth, innerHeight, ladeo, encuadre, innerWidth, innerHeight);
  if (libre) {
    const q = 1 - Math.exp(-dt * 14); yo.giro += (meta.giro - yo.giro) * q; yo.alza += (meta.alza - yo.alza) * q;
    if (paseando()) { yo.pos.set(p.x, 1.5 + mundo.suelo, p.z); ella.malla.visible = false; }
    camara.position.copy(yo.pos);
    mira.set(yo.pos.x + Math.sin(yo.giro) * Math.cos(yo.alza), yo.pos.y + Math.sin(yo.alza), yo.pos.z + Math.cos(yo.giro) * Math.cos(yo.alza));
    camara.lookAt(mira); camara.fov = camara.aspect < 1.6 ? 70 : 64; camara.updateProjectionMatrix();
    if (Math.hypot(yo.pos.x - p.x, yo.pos.z - p.z) < 0.7) ella.malla.visible = false;
    return;
  }
  const X = CAMERINO;
  if (fase === "camerino") {
    const E1 = X - 0.1; // ella al centro, delante de su armario
    const cerca = { pelo: [V(E1, 1.55, 2.3), V(E1, 1.45, 0.25), 40], zapatos: [V(E1, 0.8, 2.2), V(E1, 0.28, 0.25), 42], extras: [V(E1, 1.45, 2.7), V(E1, 1.22, 0.25), 42] }[seccion];
    if (cerca) return ponerCamara(...cerca, k);
    return ponerCamara(V(E1, 1.5, 3), V(E1, 1.1, -0.8), camara.aspect < 1.6 ? 62 : 54, k); // por delante del perchero
  }
  if (fase === "saliendo") return ponerCamara(V(PASILLO + 5.5, 1.7, 0), V(PASILLO + 9, 1.3, 0), 60, k * 1.5);
  if (fase === "presenta") {
    const u = Math.min(1, tCorte / 13);
    if (tCorte < 4) return ponerCamara(V(-2 + tCorte, 3.6 - tCorte * 0.3, 7 - tCorte * 0.5), V(0, 1.4, -1), 52, tCorte < 0.1 ? 1 : k);
    return ponerCamara(V(2.2 - u * 1.6, 1.75 - u * 0.2, 2.9 - u * 0.5), V(0.75, 1.38, -0.9), 40, k);
  }
  if (fase === "entra") {
    const tomas = ENTRADAS[entrada].tomas;
    let resto = tCorte, i = 0;
    while (i < tomas.length - 1 && resto > tomas[i][0]) resto -= tomas[i++][0];
    const [dura, a, b, objetivo, fov] = tomas[i];
    const salta = dirigir.antes !== "e" + i; dirigir.antes = "e" + i;
    const donde = a.clone().lerp(b, suave(Math.min(1, resto / dura)));
    const al = objetivo === "ella" ? V(p.x, 1.2, p.z) : objetivo;
    ponerCamara(donde, al, fov, salta ? 1 : k * 2);
    if (sacude > 0 && !calma) { camara.position.x += (Math.random() - 0.5) * sacude * 0.12; camara.position.y += (Math.random() - 0.5) * sacude * 0.12; }
    return;
  }
  if (eventos.activo) { dirigir.antes = "evento"; ponerCamara(eventos.toma.pos, eventos.toma.mira, eventos.toma.fov, k); return; }
  const publico = publicoHasta > tiempo;
  // un solo plano durante la charla: la cámara no salta sola
  const toma = pedestalArriba ? TOMA_PEDESTAL : publico ? TOMA_PUBLICO : TOMAS[corte], u = Math.min(1, tCorte / 6.5);
  const cual = pedestalArriba ? "ped" : publico ? "p" : corte, nuevo = dirigir.antes !== cual;
  if (nuevo && dirigir.antes !== null && !fotoCorte) pedirFoto = true;
  dirigir.antes = cual;
  let donde;
  if (toma.arco) { const [c, r, h, a0, a1] = toma.arco, a = a0 + (a1 - a0) * suave(u); donde = V(c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r); }
  else donde = toma.a.clone().lerp(toma.b, suave(u));
  ponerCamara(donde, toma.mira, toma.fov, nuevo ? 1 : k);
}

/* ---------- recorrer: ella camina libre por su camerino, el pasillo y los de los artistas ---------- */
const PUERTAS = puertasDe(PASILLO);
const PASEOS = ["pasillo", "ala", "vestidor", "vestibulo"]; // las fases en que ella manda
const paseando = () => PASEOS.includes(fase);
const visto = new Set();
let destino = null, cerca = null, pisadas = 0;
function caminar(dt) {
  const p = ella.raiz.position;
  // la palanca solo mueve (adelante, atrás y de lado); hacia dónde, lo apunta el dedo sobre la escena
  meta.giro += (pisando.has("gira-i") - pisando.has("gira-d")) * dt * 2.1;
  const eje = (v) => (Math.abs(v) > 0.2 ? v : 0), tope = (v) => THREE.MathUtils.clamp(v, -1, 1);
  const frente = tope(eje(palanca.y) + pisando.has("adelante") - pisando.has("atras")), lado = tope(eje(palanca.x) + pisando.has("derecha") - pisando.has("izquierda"));
  let dx = Math.sin(yo.giro) * frente - Math.cos(yo.giro) * lado, dz = Math.cos(yo.giro) * frente + Math.sin(yo.giro) * lado, fuerza = Math.min(1, Math.hypot(frente, lado));
  if (frente) meta.alza += (-0.05 - meta.alza) * Math.min(1, dt * 2); // al caminar, la vista se endereza sola
  if (fuerza > 0.08) destino = null;
  else if (destino) { dx = destino.x - p.x; dz = destino.z - p.z; fuerza = 1; if (Math.hypot(dx, dz) < 0.12) { destino = null; fuerza = 0; } }
  else fuerza = 0;
  const largo = Math.hypot(dx, dz);
  ella.camina = fuerza > 0 && largo > 0;
  if (!ella.camina) return;
  const paso = (ENTRADAS[entrada].seria ? 1.7 : 2.4) * dt * fuerza;
  const antesX = p.x, antesZ = p.z, va = mundo.mover(lugar, p, (dx / largo) * paso, (dz / largo) * paso);
  p.x = va.x; p.z = va.z;
  if (va.lugar !== lugar) cruzar(va.lugar);
  if (destino && Math.hypot(p.x - antesX, p.z - antesZ) < paso * 0.2) destino = null; // topó con algo
  ella.rumbo = Math.atan2(dx, dz);
  if ((pisadas += dt) > 0.36) { pisadas = 0; S.paso(lugar === "pasillo" ? "alfombra" : lugar === "vestibulo" ? "marmol" : "madera"); }
}
// tocar el piso para ir hasta allí
const piso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // sube con ella por la escalera
let toque = null;
render.domElement.addEventListener("pointerdown", (e) => (toque = [e.clientX, e.clientY, performance.now()]));
render.domElement.addEventListener("pointerup", (e) => {
  if (!toque || !paseando() || Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 8 || performance.now() - toque[2] > 300) return; // solo un toque seco camina
  dedoEn.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  rayo.setFromCamera(dedoEn, camara);
  const hasta = new THREE.Vector3(); piso.constant = -mundo.suelo;
  if (!rayo.ray.intersectPlane(piso, hasta)) return;
  destino = { x: hasta.x, z: hasta.z };
});

function boton(padre, texto, f, clase = "") {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = texto; b.className = clase; b.onclick = f; padre.append(b);
  return b;
}
function menu(titulo) {
  const m = $("#pasillo-menu"); m.replaceChildren(); m.hidden = false;
  if (titulo) { const p = document.createElement("p"); p.textContent = titulo; m.append(p); }
  return m;
}
const faseDe = (donde) => (donde === "pasillo" ? "pasillo" : donde === "camerino" ? "vestidor" : donde === "vestibulo" ? "vestibulo" : "ala");
function pasear(donde, x, z, rumbo) {
  lugar = donde; fase = faseDe(donde);
  ponerla(x, z, rumbo); destino = null; cerca = null; ella.camina = false; tCorte = 0;
  apuntar(rumbo, -0.08); ponerLibre(true);
  document.body.classList.add("paseo"); $("#pad").hidden = false; $("#camara").hidden = true; $("#dialogo").hidden = true; $("#pasillo-menu").hidden = true;
}
// cruzó una puerta o el ascensor la llevó: sigue caminando, sin cortes
function cruzar(donde) {
  lugar = donde; fase = faseDe(donde); cerca = null; destino = null; $("#pasillo-menu").hidden = true;
  if (alas.salas[donde]) visto.add(donde);
}
const guardar = (id, linea) => { if (!secretos.some((s) => s.id === id)) secretos.push({ id, linea, usado: false }); };
function oirEquipo() {
  guardar("equipo", "Por cierto: el que ande diciendo que me tiño el mechón… es envidia en estado puro.");
  decir("«Don Bigotes se tiñe el mechón. Yo le paso el tinte. No vio nada.»", "Curita, en voz baja");
  visto.add("equipo");
}
let vistas = 0;
function conversar(id) {
  const sala = alas.salas[id], { decir: habla, vida } = sala;
  sala.turno ??= 0;
  const [frase, respuestas] = vida.charla[sala.turno++ % vida.charla.length];
  habla(frase, undefined, undefined, 30); S.paso();
  const r = menu("¿Qué le contesta?");
  for (const [texto, replica] of respuestas) boton(r, texto, () => { habla(replica, undefined, undefined, 9); ella.hacer("risa", 2); S.balbuceo(); cerca = null; }, "claro");
}
// en cada cuarto solo se ofrece lo que tiene a la mano
function opcionesDeSala(id, q) {
  const sala = alas.salas[id], { ala, decir: habla, vida, cosas } = sala, lista = [];
  if (sala.cerca(q)) {
    sala.saludar();
    lista.push(["habla", "Conversar", () => conversar(id)]);
    // el primero es el saludo; los demás salen de uno en uno cuando se los piden
    lista.push(["chiste", "Pedirle un chiste", () => { sala.chiste = (sala.chiste ?? 0) + 1; habla(ala.chistes[sala.chiste % ala.chistes.length], undefined, undefined, 9); ella.hacer("risa", 2); S.reir(); cerca = null; }]);
    const [verbo, oye, reclamo] = ala.chisme;
    if (!secretos.some((s) => s.id === id + "-chisme")) lista.push(["chisme", verbo, () => { habla(oye); guardar(id + "-chisme", reclamo); ella.hacer("risa", 2); S.balbuceo(); cerca = null; }]);
  }
  if (Math.hypot(q.x - (ala.x - 4.4), q.z + 0.6) < 1.6 && !secretos.some((s) => s.id === id + "-robo")) {
    const [toma, nota, reclamo] = ala.robo;
    lista.push(["robo", toma, () => { habla(nota, "Usted, en voz baja", () => new THREE.Vector3(ala.x - 4.4, 1.9, -0.6)); guardar(id + "-robo", reclamo); ella.hacer("pena", 2); S.paso(); cerca = null; }]);
  }
  const i = vida.cosas.findIndex((c) => Math.hypot(q.x - (ala.x + c[1]), q.z - c[3]) < 1.9);
  if (i >= 0) lista.push(["cosa" + i, "Mirar: " + vida.cosas[i][0].toLowerCase(), () => { cosas[i].mirar(); ella.hacer("piensa", 1.6); S.paso(); }]);
  return lista;
}
const PISOS = ["1 · Vestíbulo", "2 · Producción", "3 · Camerinos"];
const pedirLlave = () => {
  if (!conLlave) globo.decir("Pelusa, el botones", "El tres es con llave, señorita. Pídala en recepción: Doña Lila no perdona.", () => new THREE.Vector3(ella.raiz.position.x + Math.sin(yo.giro) * 1.1, ella.raiz.position.y + 1.6, ella.raiz.position.z + Math.cos(yo.giro) * 1.1), 6);
  return conLlave;
};
function entrarDirecto(id, x, z, rumbo) { // para volver del armario: aparece dentro, junto a lo suyo
  mundo.entrarEn(id);
  const w = mundo.aMundo(id, new THREE.Vector3(x, 0, z));
  pasear(id, w.x, w.z, rumbo + mundo.rumboDeSala);
}
function usar(id) {
  senas[id]?.forEach((m) => (m.visible = false));
  if (id === "recepcion") { conLlave = true; hablar("recepcion"); S.cortinilla(); cerca = null; return; }
  if (id === "plato") return salir();
  if (id === "equipo") return oirEquipo();
  if (id === "cambiarse") {
    mundo.reponer(); alas.mostrar(null); lugar = "camerino"; fase = "camerino"; ponerLibre(false); plato.abrirArmario(true);
    document.body.classList.remove("paseo"); $("#pad").hidden = true; $("#pasillo-menu").hidden = true; ponerla(CAMERINO - 0.1, 0.25, 0); $("#camerino").hidden = false; document.body.classList.add("con-panel"); return;
  }
  // atajos de prueba
  if (id === "ascensor") return mundo.ir(3, ella.raiz.position);
  if (id === "volver") { const q = PUERTAS[0]; mundo.enPiso3(); return pasear("pasillo", q.x - 0.6, 0, 1.57); }
  entrarDirecto(id, id === "camerino" ? CAMERINO + 2.9 : alas.salas[id].ala.x - 2.4, id === "camerino" ? 0.9 : 3.6, id === "camerino" ? -2.2 : 3.14);
}
const llegada = crearLlegada({ escena, camara, plato });
const mundo = crearMundo({ plato, alas, llegada, S, pedirLlave: () => pedirLlave() });
const gala = crearGala(plato.lugares.plato);
// nadie habla de golpe: cada quien dice lo suyo cuando ella se acerca
const HABLAN = {
  recepcion: { lugar: "vestibulo", x: E + 5.4, z: -1.6, radio: 1.4, quien: "Doña Lila, en recepción", alto: () => V(E + 5.4, 2.1, -2.9), texto: "Bienvenida, corazón. Su llave es la de la estrella. Y si Don Bigotes le ofrece migajas, diga que ya cenó." },
  pelusa: { lugar: "vestibulo", x: E + 2.2, z: 1.4, radio: 1.3, quien: "Pelusa, el botones", alto: () => V(E + 2.2, 1.6, 1.5), texto: "Yo la llevo. El ascensor de reja hace ruido, pero no ha dejado a nadie entre dos pisos desde el martes." },
  vestidor: { lugar: "camerino", x: CAMERINO + 2.8, z: 1.6, radio: 1.4, quien: "Lupe, la del vestuario", alto: () => mundo.aMundo("camerino", V(CAMERINO + 3.1, 1.45, 2.2)), texto: "El armario está al fondo, por si quiere cambiarse. Cuando esté lista, salga al pasillo y siga las luces rojas." },
};
const dichos = new Set();
const tesoros = crearTesoros({ lobby: llegada.edificio.grupo, pasillo: plato.lugares.pasillo, E, P2, PASILLO });
function recoger(t) {
  tesoros.tomar(t); S.cortinilla(); ella.hacer("risa", 2.2); cerca = null;
  const n = tesoros.hallados.length, todos = n === tesoros.total, premio = CONJUNTOS.find((c) => c.secreto === t.id);
  marcar();
  globo.decir(`Secreto ${n} de ${tesoros.total} · ${t.nombre}`, premio ? `${t.texto} Hay ropa nueva en su armario: «${premio.nombre}».` : t.texto, () => new THREE.Vector3(t.x, t.y + 0.75, t.z), 8, "tesoro");
  if (todos) despues(8, () => { S.aww(); globo.decir("La casa entera", "Los encontró todos. Él apostó a que lo haría: dijo que usted se fija en lo que nadie más ve.", () => new THREE.Vector3(ella.raiz.position.x + Math.sin(yo.giro) * 1.2, ella.raiz.position.y + 1.7, ella.raiz.position.z + Math.cos(yo.giro) * 1.2), 9, "tesoro"); });
}
let conLlave = false;
function hablar(id) { const h = HABLAN[id]; dichos.add(id); globo.decir(h.quien, h.texto, h.alto, 8, id); }
// bordes que parpadean en lo que todavía no ha visto
const senas = {};
const brilla = (id, ...m) => (senas[id] ??= []).push(...m);
for (const q of PUERTAS) { // el filo va en la propia hoja: gira con la puerta
  const h = plato.corredor.hoja(q.id);
  brilla(q.id, h ? marcoBrilla(h.eje, 0.99, 2.3, 0.49, 0, -h.k * 0.05, h.k > 0 ? Math.PI : 0) : marcoBrilla(plato.lugares.pasillo, 1.46, 2.38, PASILLO + 9.22, 1.19, 0, -Math.PI / 2));
}
brilla("cambiarse", marcoBrilla(plato.lugares.camerino, 2.12, 2.42, CAMERINO + 0.32, 1.22, -1.92));
const mozo = empleado(plato.lugares.camerino, "vestuario", 1.2, CAMERINO + 3.1, 0, 2.2);
brilla("vestidor", contorno(mozo));
brilla("recepcion", casco(llegada.edificio.grupo, new THREE.BoxGeometry(2.9, 1.13, 0.84), E + 5.4, 0.565, -2.35, 0.06));
brilla("ascensor", marcoBrilla(llegada.edificio.grupo, 2.08, 2.84, E + 1.07, 1.42, 0, Math.PI / 2));
brilla("pelusa", contorno(llegada.edificio.lobby.pelusa));
// lo que se puede hacer según dónde esté parada: solo aparece lo que tiene al lado
function ofrecer() {
  const p = ella.raiz.position, q = alas.salas[lugar] || lugar === "camerino" ? mundo.aLocal(lugar, p.x, p.z) : p;
  let titulo = null, lista = [];
  if (mundo.viajando) { titulo = "Subiendo y bajando…"; }
  else if (mundo.dentro(p)) {
    titulo = "¿A qué piso?";
    lista = PISOS.map((t, i) => ["piso" + (i + 1), t, () => { if (mundo.dentro(p) && mundo.ir(i + 1, p)) { senas.ascensor?.forEach((m) => (m.visible = false)); cerca = null; } }, i + 1 === mundo.piso]);
  } else if (fase === "ala") lista = opcionesDeSala(lugar, q);
  else {
    const puntos = fase === "pasillo" ? PUERTAS.filter((d) => d.id === "equipo" || d.id === "plato")
      : fase === "vestidor" ? [{ id: "cambiarse", x: CAMERINO + 0.3, z: -0.9, radio: 1.3, texto: "Abrir el armario" }]
      : fase === "vestibulo" && !conLlave && !mundo.suelo ? [{ id: "recepcion", x: E + 5.4, z: -1.6, radio: 1.4, texto: "Pedir su llave" }] : [];
    const hallado = puntos.find((d) => Math.hypot(q.x - d.x, q.z - d.z) < d.radio);
    if (hallado) lista = [[hallado.id, hallado.texto, () => usar(hallado.id)]];
  }
  const t = !titulo && paseando() && tesoros.cerca(lugar, p, lugar === "vestibulo" ? mundo.suelo : 0);
  if (t) lista.unshift(["tesoro-" + t.id, "Recoger: " + t.nombre, () => recoger(t)]);
  if (!titulo && paseando() && mundo.puedeLlamar(lugar, p)) lista.unshift(["llamar", "Llamar el ascensor", () => { mundo.llamar(lugar); cerca = null; }]);
  // los textos largos solo salen si ella decide hablarles
  if (!titulo && !mundo.suelo) for (const [id, h] of Object.entries(HABLAN)) if (h.lugar === lugar && (id !== "recepcion" || conLlave) && Math.hypot(q.x - h.x, q.z - h.z) < h.radio)
    lista.push(["hablar-" + id, "Hablar con " + h.quien.split(",")[0], () => { hablar(id); if (id !== "recepcion") senas[id]?.forEach((m) => (m.visible = false)); }]);
  const clave = lugar + mundo.piso + (titulo ?? "") + lista.map((o) => o[0]).join();
  if (clave === cerca) return;
  cerca = clave;
  if (!titulo && !lista.length) { $("#pasillo-menu").hidden = true; return; }
  const m = menu(titulo);
  for (const [, texto, f, aqui] of lista) boton(m, texto, f, "claro").disabled = !!aqui;
}
// su pase ya lleva su nombre: solo hay que entrar
const completa = () => document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.("landscape")).catch(() => {});
$("#completa").hidden = !document.documentElement.requestFullscreen;
$("#completa").onclick = () => (document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : completa());
addEventListener("fullscreenchange", () => ($("#completa").textContent = document.fullscreenElement ? "Salir de completa" : "Pantalla completa"));
$("#entrar").onclick = () => {
  S.activar(); Habla.despertar(); S.cortinilla(); $("#entrar").disabled = true; completa(); precalentar();
  llegada.abrir(() => {
    $("#plano-ver").hidden = false; mundo.alLlegar();
    pasear("vestibulo", E + 7.4, 0, -Math.PI / 2); // de aquí en adelante camina ella
  });
  $("#portada").hidden = true;
};
$("#listo").onclick = () => {
  S.activar(); $("#camerino").hidden = true; document.body.classList.remove("con-panel"); ella.gesto = null; plato.abrirArmario(false);
  entrarDirecto("camerino", CAMERINO + 0.4, 0.4, 3.14);
};
function salir() {
  $("#pasillo-menu").hidden = true; $("#dialogo").hidden = true; $("#pad").hidden = true; document.body.classList.remove("paseo");
  fase = "saliendo"; destino = null; ponerLibre(false);
  ir(ella.raiz.position.clone(), V(PASILLO + 8.9, 0, 0), 0.8, presentar);
}

/* ---------- presentación y entrada ---------- */
function presentar() {
  const e = ENTRADAS[entrada];
  alas.mostrar(null);
  fase = "presenta"; lugar = "plato"; tCorte = 0; ponerLibre(false); $("#camara").hidden = true; ponerla(PUERTA.x, PUERTA.z, 1.57);
  $("#saltar").hidden = false; $("#vumetro").hidden = false;
  $("#cartel").hidden = false; S.callar(); S.cortinilla(); despues(2.6, () => ($("#cartel").hidden = true));
  gala.telon();
  despues(0.5, () => {
    decir("Buenas noches. Son las 22:10 y esto es… 22.10.", undefined, () => { plato.celebrar(2.4, "aplauso"); S.aplaudir(2.2); });
    decir("Esta noche tengo una invitada que no usa plantillas para nada.", undefined, () => { presentador.hacer("picardia", 2.5); S.reir(); plato.celebrar(2, "risa"); });
    decir(e.presenta, undefined, () => { presentador.hacer(e.seria ? "sorpresa" : "intriga", 3); S.asombro(); plato.celebrar(1.8, "ooh"); });
    decir("Con ustedes… ¡Emilia!", undefined, () => { presentador.hacer("senala", 2); S.redoble(1.4); });
    cuandoCalle(1, () => { S.ovacion(2.5); entrar(); });
  });
}
function entrar() {
  const e = ENTRADAS[entrada], total = e.tomas.reduce((a, t) => a + t[0], 0);
  fase = "entra"; tCorte = 0; dirigir.antes = null; $("#dialogo").hidden = true;
  document.body.classList.add("cine");
  plato.tenir(e.luces[0], !!e.oscuro);
  mover(e.publico === "fiesta" ? 14 : e.publico === "ooh" ? 8 : 6);
  S.musica(e.musica, total);
  plato.celebrar(total, e.publico); if (e.publico === "aplauso") S.aplaudir(3); else if (e.publico === "ooh") S.ooh(); else S.aplaudir(4);
  if (e.confeti) plato.lanzar(CENTRO.x, CENTRO.z, total);
  for (let i = 1; i < total / 0.5; i++) if (e.luces.length > 1) despues(i * 0.5, () => plato.tenir(e.luces[i % e.luces.length]));
  if (e.rotulo) for (let i = 0; i < 4; i++) despues(1 + i * 2, () => { const r = $("#grito"); r.textContent = e.rotulo; r.hidden = false; r.style.animation = "none"; void r.offsetWidth; r.style.animation = ""; despues(1.2, () => (r.hidden = true)); });
  if (e.flashes && !calma) for (let i = 0; i < 9; i++) despues(0.8 + i * 0.9 + Math.random() * 0.4, () => { $("#flash").hidden = false; despues(0.12, () => ($("#flash").hidden = true)); });
  ella.seria = !!e.seria;
  gala.lamina(total);
  for (let i = 1; i < total / 2.2; i++) despues(i * 2.2, () => plato.celebrar(1.6, e.publico, 0.8));
  presentador.atender(ella.raiz.position);
  ir(PUERTA, CENTRO, e.anda, () => {
    ella.rumbo = 0; ella.hacer(e.gesto, total - e.anda + 0.5); presentador.hacer(e.seria ? "sorpresa" : "aplaude", 3);
    if (e.seria) despues(2, () => { plato.celebrar(3, "aplauso"); S.aplaudir(3); });
  });
  if (e.paso) ella.hacer(e.paso, e.anda);
  despues(total - 2.6, () => { decir(e.remate); });
  despues(total, () => {
    document.body.classList.remove("cine"); plato.tenir();
    fase = "sofa"; corte = 0; tCorte = 0; ella.hacer(null, 0);
    ir(ella.raiz.position.clone(), V(SOFA.x, 0, SOFA.z + 0.95), 1.6, () => { ella.rumbo = 0; despues(0.35, sentarse); }); // llega al frente, se da la vuelta y se sienta
  });
}
function sentarse() {
  ella.sentada = true; ella.camina = false; ella.gesto = null; ponerla(SOFA.x, SOFA.z + 0.12, 0.3); asienta = 0.6;
  fase = "entrevista"; lugar = "plato"; corte = 0; tCorte = 0; dirigir.antes = null; ponerLibre(false); $("#camara").hidden = false;
  $("#saltar").hidden = true; $("#grito").hidden = $("#flash").hidden = true; $("#vumetro").hidden = false;
  presentador.atender({ x: SOFA.x });
  decir("Bienvenida, Emilia. Póngase cómoda, que el sofá casi no muerde. Aquí se pregunta, se contesta y, si las gradas se ponen intensas, también preguntan ellas.");
  preguntar(0);
}
$("#saltar").onclick = () => {
  tareas = []; tramos.length = 0; S.callar(); enmudecerLibreto(); $("#anuncio").hidden = $("#gradas").hidden = true; plato.tenir(); document.body.classList.remove("cine");
  $("#cartel").hidden = true; sentarse();
};

/* ---------- entrevista ---------- */
let n = 0, intentos = 0, audio = null, grabadora = null, desde = 0, borrados = 0, largoAntes = 0, voz = null;
const respuestas = [], extras = [], dudas = [], caras = [];
const dicho = []; // la entrevista entera, tal como se oyó, para el correo
const EXAGERA = { sorpresa: [5, "sorpresa"], contiene: [4.5, "risa contenida"], rie: [4, "carcajada"], incomodo: [3.8, "incomodidad"], picardia: [3, "picardía"], ceja: [2.5, "ceja levantada"], ironia: [2, "ironía"], senala: [2, "señalamiento"], intriga: [1.5, "intriga"], aplaude: [1, "aplauso"] };
const gesticular = (pose, s = 2.6) => { presentador.hacer(pose, s); if (EXAGERA[pose]) caras.push({ pose, n, peso: EXAGERA[pose][0], nombre: EXAGERA[pose][1] }); };
const CHISTES = ["Creo que un gato caminó sobre el teclado. Va de nuevo:", "Eso sonó a interferencia. El público tampoco entendió. Repito:", "Mi traductor de migajas no funcionó. Otra vez:"];
const CORTAS = { "no se": "«No sé» también es respuesta, pero el programa dura más. Inténtelo:", si: "Un «sí» me deja sin programa. Cuénteme un poco más:", no: "Rotundo. Al público le gusta el chisme:", jaja: "La risa se oyó perfecto. Ahora con palabras:" };
function chiste(t) {
  const plano = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  if (CORTAS[plano]) return CORTAS[plano];
  const letras = plano.replace(/[^a-z]/g, "");
  const raro = letras.length < 2 || !/[aeiouy]/.test(letras) || /(.)\1{4,}/.test(letras) || /[^aeiouy]{6,}/.test(letras) || /asdf|sdfg|qwer|zxcv|hjkl/.test(letras);
  return raro ? CHISTES[Math.floor(Math.random() * CHISTES.length)] : null;
}
// él repite algo de lo que ella dijo: cada pregunta, a su manera
const cita = (t) => { if (t.length <= 70) return t.replace(/[.\s]+$/, ""); const c = t.slice(0, 70); return c.slice(0, c.lastIndexOf(" ") > 30 ? c.lastIndexOf(" ") : 70) + "…"; };
const ECOS = [
  (t) => `«${t}». Así la voy a presentar, palabra por palabra. Que conste en el libreto.`,
  (t) => `«${t}»… Vinilo, bájele a la música, que esto se escucha mejor en silencio.`,
  (t) => `«${t}». Lo anoto con tinta, no con lápiz. Esto ya no se borra.`,
  (t) => `«${t}». Queda en cartelera. Yo pongo las palomitas, y no respondo si me las como antes.`,
  (t) => `«${t}». Doña Lila, tome nota, que yo tengo las patas ocupadas.`,
  (t) => `«${t}». Que conste que la servilleta la escribió la fila cuatro. Yo soy inocente.`,
  (t) => `«${t}». Escuche ese silencio: hasta la última fila se quedó quieta.`,
];
const OIDAS = ["(se ajusta el monóculo y escucha hasta el final)", "(manda callar a la banda con una sola ceja)", "(cierra los ojos; nadie sabe si medita o disfruta)"];
// preguntas que se contestan con un «sí» o un «no» (o «cualquiera»): cada una tiene su remate y no se regaña por corta
const CORTITAS = {
  2: { si: [14, "picardia", "fiesta", "¡Se le nota! Cabina, que quede grabado: el caballero es transparente como pecera recién lavada."], no: [2, "intriga", "ooh", "¿Que no se le nota? Que alguien le avise que suba el volumen, porque aquí atrás ya lo oímos todos."] },
  3: { igual: [6, "ceja", "risa", "Cualquiera. Peligrosísimo: acaba de autorizar una de tres horas sobre la vida del atún."] },
  4: { si: [16, "sorpresa", "fiesta", "¡Hay posibilidad! Doña Lila, siéntese. Seguridad, traiga las sales. Esto lo repetimos en el resumen de la semana."], no: [-4, "intriga", "aplauso", "Queda dicho con honestidad, y se respeta. Un buen amigo también merece su aplauso."] },
  5: { si: [-2, "ceja", "risa", "Le importa. Anotado: que el acusado traiga acta de nacimiento y una disculpa bien redactada."], no: [12, "rie", "fiesta", "¡No le importa! El acusado queda absuelto, aunque la cuna se la vamos a seguir vigilando."] },
};
function cortita(i, t) {
  const plano = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/g, " ").trim();
  if (plano.split(/\s+/).length > 4) return null;
  const cual = /^(cualquiera|me da igual|da igual|la que sea)/.test(plano) ? "igual" : /^(no|nop|nel|para nada|claro que no)\b/.test(plano) ? "no" : /^(si+|claro|obvio|por supuesto|sip|tal vez si|creo que si)\b/.test(plano) ? "si" : null;
  return CORTITAS[i]?.[cual] ?? null;
}
function preguntar(i, antes = "") {
  const repite = i === n && antes;
  n = i;
  if (antes) decir(antes); else decir(ENTRADILLAS[n]);
  $("#responder").hidden = true;
  // la hoja para contestar aparece cuando le toca: con la pregunta ya en pantalla
  decir(PREGUNTAS[n], undefined, () => { voz?.pause(); if (VOZ[n]) { voz = new Audio(VOZ[n]); voz.play().catch(() => {}); } $("#responder").hidden = false; });
  $("#numero").textContent = `${n + 1} / ${PREGUNTAS.length}`;
  $("#texto").value = ""; audio = null; $("#escucha").hidden = true; largoAntes = 0;
  if (!repite) { desde = tiempo; borrados = 0; intentos = 0; }
}
$("#texto").oninput = (e) => {
  const largo = e.target.value.length; if (largo < largoAntes) borrados++; largoAntes = largo;
  if (presentador.pose === "quieto") presentador.hacer("intriga", 2);
};
$("#responder").onsubmit = (ev) => {
  ev.preventDefault();
  if (grabadora) return;
  const texto = $("#texto").value.trim(), corta = audio ? null : cortita(n, texto), broma = audio || corta ? null : chiste(texto);
  voz?.pause();
  if (broma && intentos < 2) { intentos++; S.reir(); mover(-6); plato.celebrar(2.2, "risa"); publicoHasta = tiempo + 2.2; tCorte = 0; preguntar(n, broma); gesticular("rie", 1.8); return; }
  const r = analizar(texto, audio);
  if (corta) Object.assign(r, { tema: null, sube: corta[0] });
  else if (r.tema === "plano" && [0, 1, 3].includes(n)) Object.assign(r, { tema: null, sube: 3 }); // un título o un apodo cortos están bien
  respuestas.push({ texto, audio, sube: r.sube, frase: r.frase });
  dudas.push({ n, pregunta: PREGUNTAS[n], segundos: Math.round(tiempo - desde), intentos, peso: tiempo - desde + intentos * 15 + borrados });
  $("#responder").hidden = true; $("#texto").blur();
  dicho.push("Emilia: " + (audio ? "(contestó con un audio)" : texto));
  mover(r.sube);
  ella.interes = 1; ella.hacer("habla", 2.2);
  const eco = audio ? OIDAS[n % OIDAS.length] : ECOS[n % ECOS.length](cita(texto));
  // mientras él repite lo que oyó, Claude piensa la réplica (y la pregunta de las gradas, si toca)
  const pensado = audio || !texto ? null : IA.pedir({ pregunta: PREGUNTAS[n], respuesta: texto, quien: GRADAS[n]?.quien ?? "", anteriores: dudas.slice(0, -1).map((d, i) => ({ pregunta: d.pregunta, respuesta: respuestas[i]?.texto })) });
  gradaPensada = null;
  decir(eco); gesticular(["intriga", "ceja", "picardia", "sorpresa"][n % 4], 2.4);
  const local = fuerte(texto, corta, r);
  if (!local) despues(1.1, () => { const [sonido, gesto] = [[S.asombro, "ooh"], [S.reir, "risa"], [S.ternura, "ooh"], [() => S.aplaudir(1.8), "aplauso"]][n % 4]; sonido(); plato.celebrar(1.8, gesto); });
  cuandoCalle(2.2, async () => {
    const m = corta ? { cara: corta[1], publico: corta[2], lineas: Array(3).fill(corta[3]) } : REMATES[r.tema ?? "otro"] ?? REMATES.otro, ia = await pensado;
    gradaPensada = ia?.gradas ?? null;
    const tono = local || ia?.tono === "fuerte" ? "fuerte" : ia?.tono === "tierno" || r.tema === "dulce" ? "tierno" : "normal";
    const sigue = () => {
    decir(ia?.replica ?? m.lineas[nivel()]); gesticular(m.cara, 4);
    plato.celebrar(3, m.publico, 0.5 + nivel() * 0.4);
    ({ risa: () => { S.reir(); S.aplaudir(1.2); }, ooh: S.ternura, aplauso: () => S.aplaudir(2.5), fiesta: () => S.ovacion(3.5), flashes: () => { S.asombro(); S.aplaudir(1.8); }, abucheo: S.ooh })[m.publico]();
    ella.hacer({ pena: "pena", picante: "pena", secreto: "piensa", risa: "risa", plano: "piensa", usted: "saludo" }[r.tema] ?? "aplauso", 2.2);
    if (tono === "tierno") S.aww();
    publicoHasta = tiempo + 2.4; tCorte = 0;
    cuandoCalle(3.4, () => premio(r));
    };
    if (tono !== "fuerte") return sigue();
    // demasiado fuerte: nadie reacciona, alguien tose y se oyen los grillos
    S.silencioIncomodo(); gesticular("incomodo", 3.6); ella.hacer("pena", 2.6); publicoHasta = tiempo + 3.4; tCorte = 0;
    despues(3.4, sigue);
  });
};
// lo que deja a la sala muda: un «no» rotundo a lo de él, algo doloroso o una declaración de golpe
const fuerte = (t, corta, r) => (n === 4 && corta === CORTITAS[4].no) || r.tema === "pena" || /\b(odio|jam[aá]s|te amo|lo amo|lo quiero|enamorad\w*|no me gusta|no quiero|solo (somos )?amigos|beso|nunca)\b/i.test(t);
function premio(r) {
  const regalo = r.sube >= 7 ? plato.regalar() : null;
  if (!regalo) return reclamar();
  decir(`El público le manda ${regalo}. Ya está en el sofá.`); gesticular("aplaude", 2.2); ella.hacer("saludo", 1.8); S.ovacion(2);
  cuandoCalle(2, reclamar);
}
// lo que vio en el pasillo vuelve en el momento oportuno
function reclamar() {
  const s = n % 2 === 0 || n === PREGUNTAS.length - 2 ? secretos.find((x) => !x.usado) : null;
  if (!s) return siguiente();
  s.usado = true; mover(10);
  decir(s.linea); gesticular("incomodo", 3.4); ella.hacer("pena", 2.6); plato.celebrar(2.8, "flashes"); S.ooh();
  cuandoCalle(3.4, siguiente);
}
// antes de cada cosa nueva, una pantallita avisa qué viene y cuánto falta
const eventos = crearEventos(plato.lugares.plato, (t, q) => decir(t, q), (seg, como) => plato.celebrar(seg, como));
function anunciar(ceja, titulo, texto, seguir) {
  const a = $("#anuncio");
  a.querySelector("small").textContent = ceja; a.querySelector("b").textContent = titulo; a.querySelector("span").textContent = texto;
  a.hidden = false; a.classList.remove("corre"); void a.offsetWidth; a.classList.add("corre");
  $("#dialogo").hidden = true; S.redoble(0.7);
  despues(3.2, () => { a.hidden = true; seguir(); });
}
const ENTRE = {
  1: ["Corte para el azar", "La rueda de él", "Como no se deja regalar nada, le inventaron algo que no se envuelve.", () => eventos.ruleta()],
  3: ["Tensión al rojo vivo", "Que traigan las cartas", "Cinco duelos de gustos. Elija sin pensar, que pensar es trampa.", () => eventos.duelo()],
  4: ["Suena el teléfono negro", "Una llamada a deshoras", "Alguien marcó y se niega a colgar. Acerquen el aparato.", () => eventos.llamada()],
  6: ["Vuelta de tuerca", "Que traigan el buzón", "Por una sola vez, Don Bigotes contesta bajo juramento.", () => eventos.preguntaElla()],
};
// un gato de las gradas levanta la pata
// quien pregunta desde las gradas sube en un pedestal, con su reflector
const pedestal = new THREE.Group(); pedestal.position.set(PEDESTAL_EN.x, -3.2, PEDESTAL_EN.z); pedestal.visible = false; plato.lugares.plato.add(pedestal);
let pedestalArriba = false, preguntona = null, quienPregunta = 0;
tubo(pedestal, 0.5, 0.64, 0.18, 0x2a1830, 0, 0.09, 0); tubo(pedestal, 0.34, 0.42, 0.62, 0x5a1c34, 0, 0.48, 0); tubo(pedestal, 0.54, 0.46, 0.12, 0xc9a44c, 0, 0.84, 0);
for (let i = 0; i < 10; i++) { const a = i * 0.628; bola(pedestal, 0.035, 0xc9a44c, Math.cos(a) * 0.52, 0.86, Math.sin(a) * 0.52, 0).material = brillo(0xffe8a0); }
reflector(pedestal, V(0, 4.6, -0.8), V(0, 0.9, 0), 0.95, 0xffe2a8, 0.2);
halo(pedestal, 0, 1.6, 0.3, 2.6, 0xffc870, 0.3);
function subirPedestal(i) {
  if (preguntona) pedestal.remove(preguntona);
  quienPregunta = i; preguntona = actor(pedestal, i, 1.35, 0, 0.9, -0.04, "saluda");
  preguntona.rotation.y = Math.PI; plato.despejar(true); // de cara al escenario
  pedestalArriba = true; pedestal.visible = true; tCorte = 0; ponerLibre(false);
}
const posarPregunton = (pose) => { preguntona.material.map = texturaGato(quienPregunta, pose); };
function animarPedestal(dt) {
  if (!pedestal.visible) return;
  pedestal.position.y += ((pedestalArriba ? 0 : -3.2) - pedestal.position.y) * Math.min(1, dt * 3.5);
  if (!pedestalArriba && pedestal.position.y < -3) { pedestal.visible = false; plato.despejar(false); }
  preguntona.position.y = 0.9 + Math.abs(Math.sin(tiempo * 5)) * 0.05; preguntona.rotation.z = Math.sin(tiempo * 2.5) * 0.04;
}
function desdeLasGradas(seguir) {
  const previas = respuestas.map((x) => x.texto), ultima = previas.pop();
  const g = gradaPensada ? { ...GRADAS[n], ...gradaPensada } : gradasSegun(GRADAS[n], ultima, previas.reverse(), cita), panel = $("#gradas"), fila = panel.querySelector("div");
  anunciar("Motín en las gradas", "El público toma la palabra", g.quien + " ya levantó la pata y no piensa bajarla.", () => {
    publicoHasta = tiempo + 600; tCorte = 0; plato.celebrar(2, "ooh"); S.ooh(); subirPedestal(g.gato);
    decir(g.pregunta, g.quien); $("#responder").hidden = true;
    fila.replaceChildren();
    for (const [texto, replica, cierre, sube] of g.opciones) boton(fila, texto, () => {
      panel.hidden = true; mover(sube); ella.hacer(sube > 0 ? "risa" : "pena", 2.2); posarPregunton(sube > 0 ? "arriba" : "cruzado");
      extras.push({ titulo: g.pregunta, texto, sube });
      dicho.push("Emilia: " + texto);
      decir(replica, g.quien); plato.celebrar(3, sube > 8 ? "fiesta" : sube > 0 ? "aplauso" : "abucheo"); sube > 0 ? S.aplaudir(2) : S.asombro();
      cuandoCalle(3.5, () => { pedestalArriba = false; publicoHasta = 0; tCorte = 0; decir(cierre); gesticular(sube > 0 ? "aplaude" : "ceja", 2.5); cuandoCalle(2, seguir); });
    }, "claro");
    panel.hidden = false;
  });
}
function siguiente() {
  const juego = ENTRE[n];
  const seguir = () => (n + 1 < PREGUNTAS.length ? preguntar(n + 1) : despedir());
  if (GRADAS[n]) return desdeLasGradas(seguir);
  if (!juego) return seguir();
  const [ceja, titulo, texto, abrir] = juego;
  anunciar(ceja, titulo, texto, () => abrir().then((res) => {
    extras.push(res); mover(res.sube);
    dicho.push(`[${res.titulo}] Emilia: ${res.texto}`);
    gesticular(res.sube > 4 ? "aplaude" : res.sube < 0 ? "ceja" : "ironia", 2.4); plato.celebrar(2.4, res.sube < 0 ? "abucheo" : "aplauso"); res.sube < 0 ? S.asombro() : S.aplaudir(1.4);
    cuandoCalle(1.2, seguir);
  }));
}
$("#grabar").onclick = async () => {
  if (grabadora) return grabadora.stop();
  try {
    voz?.pause(); Habla.callar();
    const flujo = await navigator.mediaDevices.getUserMedia({ audio: true }), trozos = [], inicio = Date.now();
    grabadora = new MediaRecorder(flujo);
    const limite = setTimeout(() => grabadora?.stop(), 60000);
    grabadora.ondataavailable = (ev) => trozos.push(ev.data);
    grabadora.onstop = () => {
      clearTimeout(limite); flujo.getTracks().forEach((t) => t.stop());
      const tipo = grabadora.mimeType; grabadora = null;
      poner($("#grabar"), "micro", "Grabar otra vez"); $("#enviar").disabled = false;
      if (Date.now() - inicio < 1000) return decir("Eso fue un parpadeo. Grabe un poquito más.");
      audio = URL.createObjectURL(new Blob(trozos, { type: tipo }));
      $("#escucha").src = audio; $("#escucha").hidden = false;
    };
    grabadora.start();
    poner($("#grabar"), "alto", "Detener la grabación"); $("#enviar").disabled = true;
  } catch { decir("No pude usar el micrófono. Escríbalo y yo lo leo con voz bonita."); }
};

/* ---------- cierre ---------- */
const mayor = (lista) => lista.reduce((a, b) => (!a || b.peso > a.peso ? b : a), null);
function despedir() {
  decir("Eso fue 22.10. Gracias por venir, Emilia. ¡Un aplauso!");
  plato.celebrar(6, "fiesta", 1.2); plato.lanzar(SOFA.x, SOFA.z, 6); S.aplaudir(5); S.cortinilla(); ella.hacer("saluda2", 5); corte = 7; tCorte = 0;
  despues(5, () => {
    const dl = $("#episodio dl"); dl.replaceChildren();
    const fila = (a, b) => { const par = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = a; dd.append(b); par.append(dt, dd); dl.append(par); };
    respuestas.forEach((r, i) => {
      if (r.audio) { const a = document.createElement("audio"); a.controls = true; a.src = r.audio; fila(PREGUNTAS[i], a); } else fila(PREGUNTAS[i], r.texto);
    });
    for (const x of extras) fila(x.titulo, x.texto);
    // el episodio completo, para quien la invitó
    const episodio = {};
    respuestas.forEach((r, i) => (episodio[`${i + 1}. ${PREGUNTAS[i]}`] = r.audio ? "(contestó con un audio, que no viaja en el correo)" : r.texto));
    extras.forEach((x, i) => (episodio[`Además ${i + 1}. ${x.titulo}`] = x.texto));
    if (tesoros.hallados.length) episodio["Secretos que encontró"] = `${tesoros.hallados.length} de ${tesoros.total}: ${tesoros.hallados.map((t) => t.nombre).join(", ")}`;
    episodio["Entrevista completa"] = "\n" + dicho.join("\n\n");
    enviarCorreo("22.10 · Lo que respondió Emilia", episodio).then((llego) => ($("#envio").textContent = llego ? "Sus respuestas ya van en camino." : "Sin señal: se enviarán cuando vuelva a abrir esta página."));
    const mejor = respuestas.reduce((a, b) => (!a || b.sube > a.sube ? b : a), null);
    revista($("#revista canvas"), look, mejor?.frase ?? "Vine, me senté y casi no me mordió el sofá.", nivel());
    const duda = mayor(dudas.filter((d) => d.peso > 4));
    blooper($("#blooper"), { duda, cara: mayor(caras), corte: fotoCorte });
    hoja = 0; paginar(); $("#episodio").hidden = false; $("#dialogo").hidden = true;
  });
}
$("#cerrar").onclick = () => ($("#episodio").hidden = true);
$("#bajar").onclick = () => { const a = document.createElement("a"); a.href = $("#revista canvas").toDataURL("image/png"); a.download = "22.10-portada.png"; a.click(); };
$("#silencio").onclick = () => { const no = S.silenciar(); Habla.enmudecer(no); poner($("#silencio"), no ? "mudo" : "sonido", no ? "Activar el sonido" : "Silenciar"); if (voz) voz.muted = no; };

/* ---------- el reflejo ---------- */
const frenteDeElla = { position: new THREE.Vector3() }, normal = new THREE.Vector3(), enEspejo = new THREE.Vector3(), virtual = new THREE.Vector3();
let antesDelEspejo = null;
reflejo.antes = (espejo, ojo) => {
  if (!libre || !paseando()) return;
  antesDelEspejo = [ella.malla.visible, ella.malla.rotation.y];
  espejo.getWorldPosition(enEspejo); espejo.getWorldDirection(normal); ojo.getWorldPosition(virtual);
  virtual.addScaledVector(normal, -2 * normal.dot(virtual.clone().sub(enEspejo))); // el ojo, al otro lado del cristal
  ella.malla.visible = true; ella.malla.rotation.y = Math.atan2(virtual.x - ella.raiz.position.x, virtual.z - ella.raiz.position.z);
  ella.malla.updateMatrixWorld(true);
};
reflejo.despues = () => { if (!antesDelEspejo) return; [ella.malla.visible, ella.malla.rotation.y] = antesDelEspejo; antesDelEspejo = null; ella.malla.updateMatrixWorld(true); };

/* ---------- bucle ---------- */
let cadaPlano = 1;
// de vez en cuando la luz falla un instante: el teatro es viejo
let proximoSusto = 14, susto = 0, proximoMurmullo = 3;
function sustos(dt, piso3) {
  if (calma || !paseando()) { if (susto > 0) { susto = 0; apagar(1); } return; }
  if (tiempo > proximoSusto) { proximoSusto = tiempo + 9 + Math.random() * 11; susto = 0.5 + Math.random() * 0.8; S.chispa?.(); }
  if (susto <= 0) return;
  susto -= dt;
  apagar(susto <= 0 ? 1 : Math.random() < 0.5 ? 0.12 : 0.9);
}
const apagar = (v) => { plato.parpadeo(v); plato.corredor.apagon(v < 0.5); llegada.edificio.parpadeo(v); };
// la música sigue al lugar: la del ascensor crece según lo cerca que esté y la de fondo cambia con cada rincón
function ambientar() {
  const q = ella.raiz.position, cab = llegada.edificio.caja.grupo.position;
  const alto = lugar === "vestibulo" ? mundo.suelo : 0;
  let cerca = 0;
  if (mundo.viajando || (paseando() && mundo.dentro(q))) cerca = 1;
  else if (paseando() && (lugar === "vestibulo" || lugar === "pasillo")) cerca = THREE.MathUtils.clamp(1 - (Math.hypot(q.x - cab.x, q.z - cab.z, alto - cab.y) - 0.9) / 7.5, 0, 1) ** 2 * 0.85;
  S.musicaAscensor(cerca);
  const zona = fase === "entra" || fase === "presenta" ? null
    : lugar === "plato" || lugar === "pasillo" || lugar === "camerino" ? lugar
    : lugar === "vestibulo" ? (q.x > E + 10.15 ? (alto > 3 ? "balcon" : "calle") : alto > 2 ? "planta2" : "vestibulo")
    : "artista";
  S.ambiente(zona, fase === "entrevista" ? 0.55 : 0.85);
}
function avanzar(dt) {
  tiempo += dt; tCorte += dt; sacude = Math.max(0, sacude - dt * 4);
  if (llegada.activa) { // la llegada lleva su propia cámara
    for (const t of tareas.filter((t) => t.cuando <= tiempo)) { tareas.splice(tareas.indexOf(t), 1); t.f(); }
    ella.malla.visible = false; pisada.visible = false; alas.mostrar(null);
    plato.animar(dt, tiempo, camara); llegada.animar(dt, tiempo);
    return;
  }
  pisada.visible = true;
  for (const t of tareas.filter((t) => t.cuando <= tiempo)) { tareas.splice(tareas.indexOf(t), 1); t.f(); }
  for (const m of [...tramos]) {
    m.t += dt; const k = Math.min(1, m.t / m.dura);
    ella.raiz.position.lerpVectors(m.desde, m.hasta, k * 0.6 + suave(k) * 0.4); // arranca y frena con suavidad
    const brinca = fase === "entra" && ENTRADAS[entrada].brinca;
    if ((m.paso += dt) > (brinca ? 0.63 : 0.38)) { m.paso = 0; S.paso(); if (brinca) sacude = 1; }
    if (k >= 1) { tramos.splice(tramos.indexOf(m), 1); ella.camina = false; m.alLlegar?.(); }
  }
  if (paseando()) {
    caminar(dt);
    const cambio = mundo.viajar(dt, ella.raiz.position); if (cambio) cruzar(cambio);
    mundo.paso(dt, lugar, ella.raiz.position);
    ofrecer();
    tesoros.animar(tiempo);
    if ((proximoMurmullo -= dt) < 0) { proximoMurmullo = 2.5 + Math.random() * 4; if (lugar === "pasillo" || (lugar === "vestibulo" && !mundo.suelo)) S.balbuceo(14 + Math.random() * 30, 0.7 + Math.random() * 0.8, 0.03); }
  }
  S.murmullo(lugar === "plato" ? (fase === "entrevista" ? 0.07 : 0.4) : lugar === "pasillo" ? 0.12 + 0.35 * THREE.MathUtils.clamp((ella.raiz.position.x - PASILLO + 9) / 18, 0, 1) : 0.05);
  
  // solo se dibuja el lugar donde está
  // en el piso 3 se ven a la vez el pasillo y el cuarto cuya puerta está abierta
  const piso3 = lugar !== "vestibulo" && lugar !== "plato" && fase !== "camerino";
  for (const [nombre, g] of Object.entries(plato.lugares)) g.visible = nombre === lugar || (piso3 && (nombre === "pasillo" || nombre === mundo.sala));
  plato.iluminar(lugar, piso3);
  llegada.edificio.encender(lugar === "vestibulo"); llegada.edificio.tercero.visible = piso3; llegada.edificio.caja.grupo.visible = lugar !== "plato";
  if (lugar === "vestibulo") llegada.edificio.animar(dt, tiempo);
  llegada.edificio.puertasAscensor(mundo.llamando);
  gala.animar(dt, fase === "entra", ella.raiz.position);
  ambientar();
  sustos(dt, piso3);
  plato.animar(dt, tiempo, camara);
  alas.animar(dt, tiempo, camara);
  // el cuerpo acompaña: rebote al caminar y pequeño desplome al sentarse
  if (ella.camina) zancada += dt * (ella.seria ? 10 : 16);
  asienta = Math.max(0, asienta - dt);
  const u = 1 - asienta / 0.6, golpe = asienta > 0 ? Math.sin(u * 9) * (1 - u) : 0;
  ella.raiz.position.y = (paseando() ? mundo.suelo : 0) + (ella.camina ? Math.abs(Math.sin(zancada)) * 0.03 : 0) + (asienta > 0 ? Math.max(0, 0.16 * (1 - u * 2.5)) : 0);
  ella.raiz.scale.set(1 + golpe * 0.05, 1 - golpe * 0.07, 1);
  pisada.position.set(ella.raiz.position.x, ella.sentada ? 0.1 : lugar === "plato" ? 0.1 : 0.03, ella.raiz.position.z);
  dirigir(dt);
  if (libre && paseando()) { // su cuerpo mira hacia donde ella mira: eso es lo que devuelve el espejo
    if (!ella.camina) ella.rumbo = yo.giro;
    frenteDeElla.position.set(ella.raiz.position.x + Math.sin(ella.rumbo) * 2, 1.4 + mundo.suelo, ella.raiz.position.z + Math.cos(ella.rumbo) * 2);
    ella.animar(dt, frenteDeElla);
  } else ella.animar(dt, camara);
  camara.updateMatrixWorld(); globo.animar(dt); latir(tiempo); animarPedestal(dt); animarTelas(dt); eventos.animar(dt);
  if ((cadaPlano += dt) > 0.12) { cadaPlano = 0; mapa.seguir(lugar, ella.raiz.position.x, ella.raiz.position.z, lugar !== "vestibulo" ? 3 : mundo.suelo > 3 ? 2 : 1); }
}
function pintar() {
  mirarCamara(camara, tiempo);
  graficos.pintar();
  if (pedirFoto) { pedirFoto = false; fotoCorte = render.domElement.toDataURL("image/jpeg", 0.7); }
}
camara.position.set(CAMERINO + 0.2, 1.5, 3.1);
let antes = performance.now();
render.setAnimationLoop((ahora) => { const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; if (vertical.matches) return; avanzar(dt); pintar(); });
$("#carga").hidden = true; $("#entrar").disabled = false;
// para probar sin esperar
window.SHOW = { show, llegada, mundo, mira(g, a = 0) { apuntar(g, a); }, ir(x, z) { destino = { x, z }; }, usar, get donde() { return [lugar, ella.raiz.position.x, ella.raiz.position.z]; }, evento(n) { fase = "entrevista"; lugar = "plato"; sentarse(); tareas = []; return eventos[n](); }, avanzar(s) { for (let i = 0; i < s * 20; i++) avanzar(0.05); pintar(); }, get fase() { return fase; }, get tension() { return leer(); } };

// el reto se contesta abajo: el cuadro de Don Bigotes se sube para que no lo tape
{
  const hoja = $("#gradas"), cuadro = $("#dialogo");
  const acomodar = () => {
    cuadro.style.transform = "";
    if (hoja.hidden || cuadro.hidden || !hoja.classList.contains("abajo")) return;
    const sobra = cuadro.getBoundingClientRect().bottom - hoja.getBoundingClientRect().top + 10;
    if (sobra > 0) cuadro.style.transform = `translateY(${-sobra}px)`;
  };
  const vigia = new ResizeObserver(acomodar); vigia.observe(hoja); vigia.observe(cuadro);
}

