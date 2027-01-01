// La apertura del elenco: fichas a golpe de jazz, como un opening de medianoche, y al final la foto de familia.
import { ELENCO, dibujarMiembro } from "./elenco.js";
import { dibujarPresentador } from "./presentador.js";
import { dibujarElla, posar, AN, AL } from "./ella.js";
import * as S from "./sonido.js";
import { acto } from "./actos.js";
import { icono } from "./iconos.js";
import { fondoTeatro } from "./teatro.js";

const PALETAS = [["#d8a22c", "#16131f", "#b8361f"], ["#1f6f6a", "#efe6cc", "#d8a22c"], ["#b8361f", "#efe6cc", "#16131f"], ["#1d2250", "#e9dfc4", "#c9677a"], ["#e9dfc4", "#16131f", "#1f6f6a"]];
const lienzo = (w, h, f) => { const l = document.createElement("canvas"); l.width = w; l.height = h; f(l.getContext("2d")); return l; };
const copia = (origen) => lienzo(origen.width, origen.height, (c) => c.drawImage(origen, 0, 0));
// cada quien posa a su manera y sale a su manera
const POSES = ["saluda", "jarra", "arriba", "cruzado", "senala", "barbilla", "risa", "quieto", "palma2"];
const SALIDAS = ["camina", "salta", "desliza", "asoma", "gira", "marcha"];
const ESTILOS = ["puerta", "telon", "foco", "prensa", "ficha", "tele"];
const FICHAS = [
  { nombre: "Don Bigotes", oficio: "el anfitrión", dato: "Su reloj se detuvo a las 22:10", arte: () => lienzo(512, 640, (c) => dibujarPresentador(c, "senala", 0.3)) },
  { nombre: "Emilia", oficio: "la invitada", dato: "Esta noche el programa es suyo", arte: (cfg) => lienzo(AN, AL, (c) => dibujarElla(c, cfg, posar("paz"))) },
  ...ELENCO.map((g, i) => ({ nombre: g.nombre, oficio: g.oficio, dato: "", arte: () => lienzo(384, 512, (c) => dibujarMiembro(c, i, POSES[(i * 4 + 1) % POSES.length])) })),
];
const artes = new Map();

export function crearElencoShow(caja, cfg) {
  let reloj = null, turno = 0;
  const arte = (i) => { if (i === 1) return FICHAS[1].arte(cfg); if (!artes.has(i)) artes.set(i, FICHAS[i].arte()); return artes.get(i); };
  const el = (etiqueta, clase, padre, texto) => { const e = document.createElement(etiqueta); e.className = clase; if (texto) e.textContent = texto; padre?.append(e); return e; };
  const boton = (dibujo, nombre, f) => { const b = el("button", "icono"); b.type = "button"; b.innerHTML = icono(dibujo); b.title = nombre; b.setAttribute("aria-label", nombre); b.onclick = f; return b; };
  const parar = () => { clearTimeout(reloj); reloj = null; };
  const cerrar = () => { parar(); S.callar(); caja.hidden = true; };

  function mandos(...botones) {
    const barra = el("div", "op-mandos", caja);
    barra.append(...botones, boton("cerrar", "Cerrar", cerrar));
  }
  function ficha(i, sola = false) {
    parar(); turno = i; caja.replaceChildren();
    const f = FICHAS[i], [fondo, tinta, acento] = PALETAS[i % PALETAS.length];
    const s = el("div", "op " + (i % 2 ? "op-der" : ""), caja);
    s.style.cssText = `--fondo:${fondo};--letra:${tinta};--acento:${acento}`;
    el("div", "op-banda b1", s); el("div", "op-banda b2", s); el("div", "op-trama", s);
    const num = el("b", "op-num", s, String(i + 1).padStart(2, "0"));
    num.setAttribute("aria-hidden", "true");
    // cada quien entra a su manera: puerta, telón, reflector, primera plana, ficha o televisor
    const estilo = i === 0 ? "telon" : i === 1 ? "foco" : ESTILOS[i % ESTILOS.length];
    s.classList.add("es-" + estilo);
    const cuarto = el("div", "op-escena en-" + estilo, s);
    if (estilo === "puerta") {
      const hueco = el("div", "op-hueco", cuarto); el("i", "op-luz", hueco);
      el("div", "op-hoja", hueco).append(el("span", "", null, "★"), el("small", "", null, f.nombre));
      el("div", "op-marquesina", cuarto, "camerino " + (i + 1));
    } else if (estilo === "telon") { el("i", "tl-fondo", cuarto); el("i", "tl-hoja izq", cuarto); el("i", "tl-hoja der", cuarto); el("div", "tl-cenefa", cuarto); }
    else if (estilo === "foco") { el("i", "fc-haz", cuarto); el("i", "fc-piso", cuarto); }
    else if (estilo === "prensa") { el("b", "pr-cabeza", cuarto, "El Maullido"); el("small", "", cuarto, "Edición de las 22:10 · un pescado"); el("strong", "", cuarto, "¡" + f.nombre + " en escena!"); el("i", "pr-columnas", cuarto); }
    else if (estilo === "ficha") { el("div", "fi-placa", cuarto, "SOSPECHOSO N.º " + String(i + 1).padStart(2, "0")); el("i", "fi-flash", cuarto); }
    else { el("i", "tv-estatica", cuarto); el("div", "tv-canal", cuarto, "Canal 22 · en vivo"); }
    const figura = el("div", "op-figura sale-" + SALIDAS[i % SALIDAS.length], s);
    figura.style.setProperty("--giro", ((i * 5) % 9 - 4) + "deg");
    figura.append(acto(i, cfg)); // no posa: hace su número
    const texto = el("div", "op-texto", s);
    el("small", "", texto, `expediente ${i + 1} de ${FICHAS.length}`);
    el("h2", "", texto, f.nombre);
    el("p", "", texto, f.oficio);
    if (f.dato) el("em", "", texto, f.dato);
    el("div", "op-cinta", s, `22.10 · ${f.nombre} · `.repeat(8));
    mandos(boton("rejilla", "Ver a todos", foto));
    const seguir = () => (i + 1 < FICHAS.length ? ficha(i + 1) : foto());
    s.onclick = sola ? foto : seguir; // un toque y pasa a la siguiente
    if (!sola) reloj = setTimeout(seguir, i < 2 ? 3600 : 2600);
  }
  function foto() {
    parar(); caja.replaceChildren();
    const s = el("div", "op-foto", caja);
    el("h2", "", s, "El Elenco de la Noche");
    // foto de familia: cada quien donde quiso ponerse, no en fila de credenciales
    s.style.backgroundImage = `url(${fondoTeatro()})`;
    const r = el("div", "op-familia", s);
    for (let k = 0; k < 3; k++) el("i", "op-grada g" + k, r); // tarimas: nadie flota
    const sitios = []; // tres hileras desiguales, de atrás hacia adelante
    [[8, 57, 26], [7, 28, 30], [7, 1.5, 36]].forEach(([n, suelo, alto], fila) => { for (let k = 0; k < n; k++) sitios.push({ x: 3 + (k + 0.5) * (94 / n) + ((k * 7 + fila * 3) % 5 - 2), y: suelo, alto: alto + ((k * 3 + fila) % 4) - 1, z: fila + 1 }); });
    // Don Bigotes y Emilia van al frente y al centro
    const orden = FICHAS.map((_, i) => i).slice(2); orden.splice(18, 0, 0, 1);
    orden.forEach((i, k) => {
      const q = sitios[k], b = el("button", "op-persona", r); b.type = "button"; b.setAttribute("aria-label", FICHAS[i].nombre);
      b.style.cssText = `left:${q.x}%;bottom:${q.y}%;height:${q.alto * (i < 2 ? 1.1 : 1)}%;z-index:${q.z * 2};animation-delay:${k * 22}ms;--giro:${(k * 7) % 11 - 5}deg`;
      const dibujo = copia(arte(i)); if ((k * 5) % 7 < 3 && i > 1) dibujo.style.scale = "-1 1";
      b.append(dibujo); el("span", "", b, FICHAS[i].nombre); b.onclick = () => ficha(i, true);
    });
    mandos(boton("repetir", "Ver la presentación otra vez", abrir));
  }
  function abrir() {
    parar(); caja.hidden = false; caja.replaceChildren(); S.activar();
    const s = el("div", "op-titulo", caja);
    ["tres", "dos", "uno"].forEach((n, k) => { const t = el("b", "", s, n); t.style.animationDelay = k * 0.25 + "s"; });
    const t = el("h2", "", s, "22.10"); t.style.animationDelay = "0.75s";
    el("p", "", s, "el elenco de la noche").style.animationDelay = "0.9s";
    mandos(boton("saltar", "Saltar a la foto", foto));
    S.musica("jazz", 60);
    reloj = setTimeout(() => ficha(0), 1500);
  }
  return { abrir, cerrar, foto, ficha };
}
