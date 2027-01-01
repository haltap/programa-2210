// El programa «22.10»: camerino, pasillo y camerinos parodia, presentación, entrada lateral, entrevista y cierre.
import * as THREE from "three";
import { crearPlato, CAMERINO, PASILLO, SOFA, MESA_GATO } from "./plato.js";
import { crearElla, foto, choques, CONJUNTOS, PEINADOS, ZAPATOS, ACCESORIOS } from "./ella.js";
import { ENTRADAS, PUERTA, CENTRO } from "./entradas.js";
import { precalentar } from "./elenco.js";
import { crearAlas, ALAS, secretos } from "./alas.js";
import { analizar, mover, leer, nivel, REMATES } from "./rating.js";
import { ruleta, duelo, llamada, preguntaElla, revista, blooper } from "./dinamicas.js";
import { crearMapa } from "./mapa.js";
import { ESTORBOS } from "./escenografia.js";
import { sombra } from "./efectos.js";
import { crearElencoShow } from "./elencoshow.js";
import { crearPortada } from "./portada.js";
import { icono, poner } from "./iconos.js";
import { PREGUNTAS } from "./preguntas.js";
import VOZ from "./voz.js";
import * as S from "./sonido.js";

const $ = (s) => document.querySelector(s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
const vertical = matchMedia("(orientation: portrait)");

const render = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
render.setPixelRatio(Math.min(devicePixelRatio, 1.5));
$("#mundo").append(render.domElement);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x08070e);
const camara = new THREE.PerspectiveCamera(50, 1, 0.05, 80);
function medir() {
  render.setSize(innerWidth, innerHeight);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
}
addEventListener("resize", medir); medir();

await Promise.all(['40px "Special Elite"', '500 30px "Caveat"', '900 60px "Playfair Display"', 'italic 500 30px "Playfair Display"'].map((f) => document.fonts.load(f))).catch(() => {});
const plato = crearPlato(escena);
const alas = crearAlas(escena);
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
function decir(texto, quien = "Don Bigotes") {
  $("#dialogo").hidden = false; $("#quien").textContent = quien;
  clearInterval(decir.reloj);
  const el = $("#frase"); let i = 0;
  decir.reloj = setInterval(() => { el.textContent = texto.slice(0, ++i); if (i >= texto.length) clearInterval(decir.reloj); }, 20);
  if (quien === "Don Bigotes" && presentador.pose === "quieto") presentador.hacer("habla", Math.min(3.2, texto.length * 0.05));
}

/* ---------- el vestidor ---------- */
const look = ella.cfg;
let entrada = null;
const botones = [];
function marcar() {
  const no = choques(look);
  for (const { b, campo, id } of botones) {
    const activo = campo === "zapato" ? (look.zapato ?? CONJUNTOS.find((c) => c.id === look.conjunto).zapato) === id : look[campo] === id;
    b.setAttribute("aria-pressed", activo);
    const motivo = no[campo]?.[id];
    b.disabled = !!motivo; b.title = motivo ?? "";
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
  for (const [id, nombre] of grupo.opciones) opcion("#a-" + campo, campo, id, nombre);
}
for (const [id, e] of Object.entries(ENTRADAS)) {
  const b = document.createElement("button"), n = document.createElement("b"), d = document.createElement("small");
  b.type = "button"; b.dataset.e = id; b.setAttribute("aria-pressed", "false"); n.textContent = e.nombre; d.textContent = e.nota; b.append(n, d);
  b.onclick = () => {
    entrada = id;
    for (const o of $("#entradas").children) o.setAttribute("aria-pressed", o === b);
    ella.seria = !!e.seria; ella.hacer(e.gesto, 2.6);
    $("#listo").disabled = false; $("#listo").textContent = "Salir al pasillo";
  };
  $("#entradas").append(b);
}
marcar();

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
const mapa = crearMapa($("#mini"), $("#dibujo-plano"));
$("#plano-ver").onclick = $("#mini").onclick = () => ($("#plano").hidden = false);
$("#cerrar-plano").onclick = () => ($("#plano").hidden = true);
poner($("#plano-ver"), "plano", "Ver el plano");
poner($("#camara"), "cine", "Cambiar de cámara (ahora: cine)");
poner($("#saltar"), "saltar", "Saltar la entrada");
poner($("#silencio"), "sonido", "Silenciar");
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
const TOMA_PUBLICO = { a: V(2.6, 2.9, 2.4), b: V(-2.6, 2.6, 2.8), mira: V(0, 1.4, 8.4), fov: 58 };
function ponerCamara(pos, objetivo, fov, k) {
  camara.position.lerp(pos, k); mira.lerp(objetivo, k); camara.lookAt(mira);
  camara.fov += (fov - camara.fov) * k; camara.updateProjectionMatrix();
}
const suave = (k) => k * k * (3 - 2 * k);

/* cámara libre: caminar y mirar */
const yo = { pos: V(0, 1.6, 4), giro: Math.PI, alza: 0 }, pisando = new Set();
const limites = () => lugar === "camerino" ? [CAMERINO - 3.8, CAMERINO + 3.8, -1.3, 5] : lugar === "pasillo" ? [PASILLO - 8.5, PASILLO + 8.5, -1.25, 1.25] : lugar === "plato" ? [-10.4, 10.4, -3.8, 11.4] : [alas.salas[lugar].ala.x - 5.4, alas.salas[lugar].ala.x + 5.4, -3.2, 5.5];
function entrarEnSuPiel() {
  if (fase === "entrevista") { yo.pos.set(SOFA.x, 1.42, SOFA.z + 0.3); yo.giro = Math.atan2(MESA_GATO.x - SOFA.x, -0.95 - SOFA.z); yo.alza = 0; return; }
  const d = new THREE.Vector3(); camara.getWorldDirection(d);
  yo.pos.copy(camara.position); yo.pos.y = 1.55; yo.giro = Math.atan2(d.x, d.z); yo.alza = Math.asin(THREE.MathUtils.clamp(d.y, -0.6, 0.6));
}
function ponerLibre(si) {
  libre = si; if (si) entrarEnSuPiel();
  $("#pad").hidden = !si; document.body.classList.toggle("libre", si);
  poner($("#camara"), si ? "libre" : "cine", `Cambiar de cámara (ahora: ${si ? "libre" : "cine"})`);
  dirigir.antes = null; tCorte = 0;
}
$("#camara").onclick = () => ponerLibre(!libre);
for (const b of document.querySelectorAll("#pad button")) {
  b.onpointerdown = (e) => { e.preventDefault(); pisando.add(b.dataset.m); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => pisando.delete(b.dataset.m);
}
const TECLAS = { w: "adelante", a: "izquierda", s: "atras", d: "derecha", arrowup: "adelante", arrowleft: "izquierda", arrowdown: "atras", arrowright: "derecha" };
addEventListener("keydown", (e) => { if (libre && !/TEXTAREA|INPUT/.test(e.target.tagName) && TECLAS[e.key.toLowerCase()]) { pisando.add(TECLAS[e.key.toLowerCase()]); e.preventDefault(); } });
addEventListener("keyup", (e) => pisando.delete(TECLAS[e.key.toLowerCase()]));
addEventListener("blur", () => pisando.clear());
let dedo = null;
render.domElement.addEventListener("pointerdown", (e) => (dedo = [e.clientX, e.clientY]));
addEventListener("pointerup", () => (dedo = null));
addEventListener("pointercancel", () => (dedo = null));
addEventListener("pointermove", (e) => {
  if (!dedo || !libre) return;
  yo.giro += (e.clientX - dedo[0]) * 0.005;
  yo.alza = THREE.MathUtils.clamp(yo.alza + (e.clientY - dedo[1]) * 0.004, -0.7, 0.8);
  dedo = [e.clientX, e.clientY];
});

function dirigir(dt) {
  const k = 1 - Math.exp(-dt * 4), p = ella.raiz.position;
  ella.malla.visible = fase !== "presenta";
  // el encuadre se aparta de lo que tapan los paneles
  const panel = $("#camerino"), lado = !libre && !panel.hidden ? panel.offsetWidth * 0.5 : 0;
  const tira = $("#pasillo-menu");
  const abajo = libre ? 0 : fase === "entrevista" ? $("#abajo").offsetHeight * 0.55 : !tira.hidden ? tira.offsetHeight * 0.5 : 0;
  encuadre += (abajo - encuadre) * k; ladeo += (lado - ladeo) * k;
  camara.setViewOffset(innerWidth, innerHeight, ladeo, encuadre, innerWidth, innerHeight);
  if (libre) {
    const avanza = (pisando.has("adelante") - pisando.has("atras")) * dt * 2.6, cruza = (pisando.has("derecha") - pisando.has("izquierda")) * dt * 2.4;
    const [x0, x1, z0, z1] = limites();
    yo.pos.x = THREE.MathUtils.clamp(yo.pos.x + Math.sin(yo.giro) * avanza - Math.cos(yo.giro) * cruza, x0, x1);
    yo.pos.z = THREE.MathUtils.clamp(yo.pos.z + Math.cos(yo.giro) * avanza + Math.sin(yo.giro) * cruza, z0, z1);
    if (lugar === "plato") for (const [a, b, c, d] of ESTORBOS) { // no se atraviesan los muebles
      const { x, z } = yo.pos;
      if (x > a && x < b && z > c && z < d) { const salidas = [[x - a, a, z], [b - x, b, z], [z - c, x, c], [d - z, x, d]].sort((p, q) => p[0] - q[0]); yo.pos.x = salidas[0][1]; yo.pos.z = salidas[0][2]; }
    }
    camara.position.copy(yo.pos);
    mira.set(yo.pos.x + Math.sin(yo.giro) * Math.cos(yo.alza), yo.pos.y + Math.sin(yo.alza), yo.pos.z + Math.cos(yo.giro) * Math.cos(yo.alza));
    camara.lookAt(mira); camara.fov = 62; camara.updateProjectionMatrix();
    if (Math.hypot(yo.pos.x - p.x, yo.pos.z - p.z) < 0.7) ella.malla.visible = false;
    return;
  }
  const X = CAMERINO;
  if (fase === "camerino") {
    const cerca = { pelo: [V(X, 1.55, 1.5), V(X, 1.45, -0.45), 40], zapatos: [V(X + 0.4, 0.8, 1.4), V(X, 0.28, -0.45), 42], extras: [V(X, 1.45, 2.1), V(X, 1.22, -0.45), 42] }[seccion];
    if (cerca) return ponerCamara(...cerca, k);
    return ponerCamara(V(X + 0.2, 1.5, 3.1), V(X + 0.1, 1.15, -1.1), 52, k);
  }
  if (fase === "pasillo") {
    if (p.x < PASILLO + 1 && !ella.camina) return ponerCamara(V(p.x + 3.2 + Math.sin(tiempo * 0.2) * 0.5, 1.75, 0.9), V(p.x - 0.6, 1.2, -0.2), 58, k);
    return ponerCamara(V(p.x + 2.9, 1.7 + Math.sin(tiempo * 0.4) * 0.2, 0.7), V(p.x - 0.4, 1.15, 0), 56, k * 1.6);
  }
  if (fase === "ala") { const a = alas.salas[lugar].ala; return ponerCamara(V(a.x + Math.sin(tiempo * 0.18) * 1.6, 2.1, 5.4), V(a.x, 1.55, -1.4), 52, k * 1.2); }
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
  const publico = publicoHasta > tiempo;
  if (!publico && tCorte > 6.5) { corte = (corte + 1) % TOMAS.length; tCorte = 0; }
  const toma = publico ? TOMA_PUBLICO : TOMAS[corte], u = Math.min(1, tCorte / 6.5);
  const cual = publico ? "p" : corte, nuevo = dirigir.antes !== cual;
  if (nuevo && dirigir.antes !== null && !fotoCorte) pedirFoto = true;
  dirigir.antes = cual;
  let donde;
  if (toma.arco) { const [c, r, h, a0, a1] = toma.arco, a = a0 + (a1 - a0) * suave(u); donde = V(c.x + Math.sin(a) * r, h, c.z + Math.cos(a) * r); }
  else donde = toma.a.clone().lerp(toma.b, suave(u));
  ponerCamara(donde, toma.mira, toma.fov, nuevo ? 1 : k);
}

/* ---------- del camerino al pasillo ---------- */
$("#entrar").onclick = () => {
  S.activar(); $("#portada").hidden = true; $("#camerino").hidden = false; document.body.classList.add("con-panel");
  $("#camara").hidden = $("#plano-ver").hidden = false;
  document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.("landscape")).catch(() => {});
  precalentar(); setTimeout(() => plato.abrirArmario(true), 500);
};
$("#listo").onclick = () => {
  S.activar(); $("#camerino").hidden = true; document.body.classList.remove("con-panel"); ella.gesto = null;
  fase = lugar = "pasillo"; tCorte = 0; ponerLibre(false);
  camara.position.set(PASILLO - 4, 1.7, 0.75); mira.set(PASILLO - 7.5, 1.15, 0);
  ir(V(PASILLO - 7.4, 0, 0), V(PASILLO - 1, 0, 0), ENTRADAS[entrada].seria ? 5.5 : 4, () => { ella.rumbo = 1.2; menuPasillo(); });
};

const visto = new Set();
function boton(padre, texto, f, clase = "") {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = texto; b.className = clase; b.onclick = f; padre.append(b);
  return b;
}
function menuPasillo() {
  const m = $("#pasillo-menu"); m.replaceChildren(); m.hidden = false;
  const p = document.createElement("p"); p.textContent = "El pasillo. Faltan unos minutos para salir al aire: ¿se asoma a alguna puerta?"; m.append(p);
  for (const a of ALAS) boton(m, a.nombre.replace(/^(Camerino|Taller) de /, ""), () => visitar(a.id), visto.has(a.id) ? "hecho" : "");
  const equipo = boton(m, "Oír al equipo", () => {
    guardar("equipo", "Por cierto: el que ande diciendo que me tiño el mechón… es envidia en estado puro.");
    decir("«Don Bigotes se tiñe el mechón. Yo le paso el tinte. No vio nada.»", "Curita, en voz baja");
    visto.add("equipo"); equipo.classList.add("hecho");
  }, visto.has("equipo") ? "hecho" : "");
  boton(m, "Salir al plató →", () => {
    m.hidden = true; $("#dialogo").hidden = true;
    ir(ella.raiz.position.clone(), V(PASILLO + 7, 0, 0), ENTRADAS[entrada].seria ? 5 : 3.6, presentar);
  }, "claro");
}
const guardar = (id, linea) => { if (!secretos.some((s) => s.id === id)) secretos.push({ id, linea, usado: false }); };
function visitar(id) {
  const { ala, decir: viñeta } = alas.salas[id];
  fase = "ala"; lugar = id; visto.add(id); $("#pasillo-menu").hidden = true; $("#dialogo").hidden = true; ponerLibre(false);
  const antes = ella.raiz.position.clone(), antesRumbo = ella.rumbo;
  alas.mostrar(id);
  ponerla(ala.x - 2.9, 1.5, 0.5); if (id === "gatlish" || id === "badgatito") ponerla(ala.x - 0.4 + (id === "gatlish" ? 2 : -0.2), 1.7, 0.2);
  camara.position.set(ala.x, 2.1, 5.4); mira.set(ala.x, 1.55, -1.4);
  const m = $("#pasillo-menu"); m.replaceChildren(); m.hidden = false;
  const p = document.createElement("p"); p.textContent = ala.nombre; m.append(p);
  const [verbo, oye, reclamo] = ala.chisme, [toma, nota, reclamo2] = ala.robo;
  const a = boton(m, verbo, () => { viñeta(oye); guardar(id + "-chisme", reclamo); ella.hacer("risa", 2); S.ooh(); a.disabled = true; });
  const b = boton(m, toma, () => { viñeta(nota); guardar(id + "-robo", reclamo2); ella.hacer("pena", 2); S.paso(); b.disabled = true; });
  a.disabled = secretos.some((s) => s.id === id + "-chisme"); b.disabled = secretos.some((s) => s.id === id + "-robo");
  boton(m, "← Volver al pasillo", () => { alas.mostrar(null); fase = lugar = "pasillo"; ponerLibre(false); ponerla(antes.x, antes.z, antesRumbo); camara.position.set(antes.x + 3, 1.7, 0.8); mira.set(antes.x, 1.2, 0); menuPasillo(); }, "claro");
}

/* ---------- presentación y entrada ---------- */
function presentar() {
  const e = ENTRADAS[entrada];
  fase = "presenta"; lugar = "plato"; tCorte = 0; ponerLibre(false); ponerla(PUERTA.x, PUERTA.z, 1.57);
  $("#saltar").hidden = false; $("#vumetro").hidden = false;
  $("#cartel").hidden = false; S.callar(); S.cortinilla(); despues(2.6, () => ($("#cartel").hidden = true));
  despues(0.8, () => { decir("Buenas noches. Son las 22:10 y esto es… 22.10."); plato.celebrar(2.4, "aplauso"); S.aplaudir(2.2); });
  despues(4.6, () => { decir("Esta noche tengo una invitada que no usa plantillas para nada."); presentador.hacer("picardia", 2.5); });
  despues(8.4, () => { decir(e.presenta); presentador.hacer(e.seria ? "sorpresa" : "intriga", 3); });
  despues(11.4, () => { decir("Con ustedes… ¡Emilia!"); presentador.hacer("senala", 2); S.redoble(1.4); });
  despues(13, entrar);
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
  fase = "entrevista"; lugar = "plato"; corte = 0; tCorte = 0; dirigir.antes = null; if (libre) entrarEnSuPiel();
  $("#saltar").hidden = true; $("#grito").hidden = $("#flash").hidden = true; $("#vumetro").hidden = false;
  presentador.atender({ x: SOFA.x });
  decir("Bienvenida. Póngase cómoda, que el sofá casi no muerde.");
  despues(3.8, () => preguntar(0));
}
$("#saltar").onclick = () => {
  tareas = []; tramos.length = 0; S.callar(); plato.tenir(); document.body.classList.remove("cine");
  $("#cartel").hidden = true; sentarse();
};

/* ---------- entrevista ---------- */
let n = 0, intentos = 0, audio = null, grabadora = null, desde = 0, borrados = 0, largoAntes = 0, voz = null;
const respuestas = [], extras = [], dudas = [], caras = [];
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
function preguntar(i, antes = "") {
  const repite = i === n && antes;
  n = i;
  decir((antes ? antes + " " : "") + PREGUNTAS[n]);
  voz?.pause(); if (VOZ[n]) { voz = new Audio(VOZ[n]); voz.play().catch(() => {}); }
  $("#responder").hidden = false; $("#numero").textContent = `${n + 1} / ${PREGUNTAS.length}`;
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
  const texto = $("#texto").value.trim(), broma = audio ? null : chiste(texto);
  voz?.pause();
  if (broma && intentos < 2) { intentos++; S.reir(); mover(-6); plato.celebrar(2.2, "risa"); publicoHasta = tiempo + 2.2; tCorte = 0; preguntar(n, broma); gesticular("rie", 1.8); return; }
  const r = analizar(texto, audio);
  respuestas.push({ texto, audio, sube: r.sube, frase: r.frase });
  dudas.push({ n, pregunta: PREGUNTAS[n], segundos: Math.round(tiempo - desde), intentos, peso: tiempo - desde + intentos * 15 + borrados });
  $("#responder").hidden = true; $("#texto").blur();
  mover(r.sube);
  ella.interes = 1; ella.hacer("habla", 2.2);
  decir(audio ? "(escucha su audio con mucha atención)" : "Ajá… ajá…"); gesticular("intriga", 1.8);
  despues(2.2, () => {
    const m = REMATES[r.tema ?? "otro"] ?? REMATES.otro;
    decir(m.lineas[nivel()]); gesticular(m.cara, 3);
    plato.celebrar(3, m.publico, 0.5 + nivel() * 0.4);
    ({ risa: S.reir, ooh: S.ooh, aplauso: () => S.aplaudir(2), fiesta: () => S.aplaudir(3.5), flashes: () => { S.ooh(); S.aplaudir(1.5); }, abucheo: S.ooh })[m.publico]();
    ella.hacer({ pena: "pena", picante: "pena", secreto: "piensa", risa: "risa", plano: "piensa", usted: "saludo" }[r.tema] ?? "aplauso", 2.2);
    publicoHasta = tiempo + 2.4; tCorte = 0;
    despues(3.6, () => premio(r));
  });
};
function premio(r) {
  const regalo = r.sube >= 7 ? plato.regalar() : null;
  if (!regalo) return reclamar();
  decir(`El público le manda ${regalo}. Ya está en el sofá.`); gesticular("aplaude", 2.2); ella.hacer("saludo", 1.8); S.aplaudir(1.6);
  despues(2.8, reclamar);
}
// lo que vio en el pasillo vuelve en el momento oportuno
function reclamar() {
  const s = n % 2 === 0 || n === PREGUNTAS.length - 2 ? secretos.find((x) => !x.usado) : null;
  if (!s) return siguiente();
  s.usado = true; mover(10);
  decir(s.linea); gesticular("incomodo", 3.4); ella.hacer("pena", 2.6); plato.celebrar(2.8, "flashes"); S.ooh();
  despues(5.2, siguiente);
}
const ENTRE = { 1: ruleta, 3: duelo, 4: () => llamada(() => { S.paso(); S.cortinilla(); }), 6: preguntaElla };
function siguiente() {
  const juego = ENTRE[n];
  const seguir = () => (n + 1 < PREGUNTAS.length ? preguntar(n + 1) : despedir());
  if (!juego) return seguir();
  ENTRE[n] && juego().then((res) => {
    extras.push(res); mover(res.sube);
    gesticular(res.sube > 4 ? "aplaude" : res.sube < 0 ? "ceja" : "ironia", 2.4); plato.celebrar(2.4, res.sube < 0 ? "abucheo" : "aplauso"); S.aplaudir(1.4);
    despues(1.6, seguir);
  });
}
$("#grabar").onclick = async () => {
  if (grabadora) return grabadora.stop();
  try {
    voz?.pause();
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
    const mejor = respuestas.reduce((a, b) => (!a || b.sube > a.sube ? b : a), null);
    revista($("#revista canvas"), look, mejor?.frase ?? "Vine, me senté y casi no me mordió el sofá.", nivel());
    const duda = mayor(dudas.filter((d) => d.peso > 4));
    blooper($("#blooper"), { duda, cara: mayor(caras), corte: fotoCorte });
    hoja = 0; paginar(); $("#episodio").hidden = false; $("#dialogo").hidden = true;
  });
}
$("#cerrar").onclick = () => ($("#episodio").hidden = true);
$("#bajar").onclick = () => { const a = document.createElement("a"); a.href = $("#revista canvas").toDataURL("image/png"); a.download = "22.10-portada.png"; a.click(); };
$("#silencio").onclick = () => { const no = S.silenciar(); poner($("#silencio"), no ? "mudo" : "sonido", no ? "Activar el sonido" : "Silenciar"); if (voz) voz.muted = no; };

/* ---------- bucle ---------- */
let cadaPlano = 1;
function avanzar(dt) {
  tiempo += dt; tCorte += dt; sacude = Math.max(0, sacude - dt * 4);
  for (const t of tareas.filter((t) => t.cuando <= tiempo)) { tareas.splice(tareas.indexOf(t), 1); t.f(); }
  for (const m of [...tramos]) {
    m.t += dt; const k = Math.min(1, m.t / m.dura);
    ella.raiz.position.lerpVectors(m.desde, m.hasta, k * 0.6 + suave(k) * 0.4); // arranca y frena con suavidad
    const brinca = fase === "entra" && ENTRADAS[entrada].brinca;
    if ((m.paso += dt) > (brinca ? 0.63 : 0.38)) { m.paso = 0; S.paso(); if (brinca) sacude = 1; }
    if (k >= 1) { tramos.splice(tramos.indexOf(m), 1); ella.camina = false; m.alLlegar?.(); }
  }
  // solo se dibuja el lugar donde está
  for (const [nombre, g] of Object.entries(plato.lugares)) g.visible = nombre === lugar;
  plato.iluminar(lugar);
  plato.animar(dt, tiempo, camara);
  alas.animar(dt, tiempo, camara);
  // el cuerpo acompaña: rebote al caminar y pequeño desplome al sentarse
  if (ella.camina) zancada += dt * (ella.seria ? 10 : 16);
  asienta = Math.max(0, asienta - dt);
  const u = 1 - asienta / 0.6, golpe = asienta > 0 ? Math.sin(u * 9) * (1 - u) : 0;
  ella.raiz.position.y = (ella.camina ? Math.abs(Math.sin(zancada)) * 0.03 : 0) + (asienta > 0 ? Math.max(0, 0.16 * (1 - u * 2.5)) : 0);
  ella.raiz.scale.set(1 + golpe * 0.05, 1 - golpe * 0.07, 1);
  pisada.position.set(ella.raiz.position.x, ella.sentada ? 0.1 : lugar === "plato" ? 0.1 : 0.03, ella.raiz.position.z);
  dirigir(dt);
  ella.animar(dt, camara);
  if ((cadaPlano += dt) > 0.12) { cadaPlano = 0; mapa.seguir(lugar, ella.raiz.position.x, ella.raiz.position.z); }
  $("#mini").hidden = fase === "camerino" || fase === "presenta" || fase === "entra" || !$("#episodio").hidden || libre && innerHeight < 460;
}
function pintar() {
  render.render(escena, camara);
  if (pedirFoto) { pedirFoto = false; fotoCorte = render.domElement.toDataURL("image/jpeg", 0.7); }
}
camara.position.set(CAMERINO + 0.2, 1.5, 3.1);
let antes = performance.now();
render.setAnimationLoop((ahora) => { const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; if (vertical.matches) return; avanzar(dt); pintar(); });
$("#carga").hidden = true; $("#entrar").disabled = false;
// para probar sin esperar
window.SHOW = { avanzar(s) { for (let i = 0; i < s * 20; i++) avanzar(0.05); pintar(); }, get fase() { return fase; }, get tension() { return leer(); } };
