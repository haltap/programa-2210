// La apertura del elenco: fichas a golpe de jazz, como un opening de medianoche, y al final la foto de familia.
import { ELENCO, dibujarMiembro } from "./elenco.js";
import { dibujarPresentador } from "./presentador.js";
import { dibujarElla, posar, AN, AL } from "./ella.js";
import * as S from "./sonido.js";
import { icono } from "./iconos.js";

const PALETAS = [["#d8a22c", "#16131f", "#b8361f"], ["#1f6f6a", "#efe6cc", "#d8a22c"], ["#b8361f", "#efe6cc", "#16131f"], ["#1d2250", "#e9dfc4", "#c9677a"], ["#e9dfc4", "#16131f", "#1f6f6a"]];
const lienzo = (w, h, f) => { const l = document.createElement("canvas"); l.width = w; l.height = h; f(l.getContext("2d")); return l; };
const copia = (origen) => lienzo(origen.width, origen.height, (c) => c.drawImage(origen, 0, 0));
const FICHAS = [
  { nombre: "Don Bigotes", oficio: "el anfitrión", dato: "Su reloj se detuvo a las 22:10", arte: () => lienzo(512, 640, (c) => dibujarPresentador(c, "senala", 0.3)) },
  { nombre: "Emilia", oficio: "la invitada", dato: "Esta noche el programa es suyo", arte: (cfg) => lienzo(AN, AL, (c) => dibujarElla(c, cfg, posar("paz"))) },
  ...ELENCO.map((g, i) => ({ nombre: g.nombre, oficio: g.oficio, dato: g.lema ?? "", arte: () => lienzo(384, 512, (c) => dibujarMiembro(c, i, i % 3 === 0 ? "arriba" : "quieto")) })),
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
    const figura = el("div", "op-figura", s);
    const dibujo = arte(i), sombra = copia(dibujo); sombra.className = "op-sombra";
    figura.append(sombra, copia(dibujo));
    const texto = el("div", "op-texto", s);
    el("small", "", texto, `expediente ${i + 1} de ${FICHAS.length}`);
    el("h2", "", texto, f.nombre);
    el("p", "", texto, f.oficio);
    if (f.dato) el("em", "", texto, f.dato);
    el("div", "op-cinta", s, `22.10 · ${f.nombre} · `.repeat(8));
    mandos(boton("rejilla", "Ver a todos", foto));
    if (!sola) reloj = setTimeout(() => (i + 1 < FICHAS.length ? ficha(i + 1) : foto()), 1500);
  }
  function foto() {
    parar(); caja.replaceChildren();
    const s = el("div", "op-foto", caja);
    el("h2", "", s, "El elenco del 22.10");
    const r = el("div", "op-rejilla", s);
    FICHAS.forEach((f, i) => {
      const b = el("button", "op-cromo", r); b.type = "button";
      b.style.setProperty("--fondo", PALETAS[i % PALETAS.length][0]); b.style.animationDelay = i * 35 + "ms";
      b.append(copia(arte(i))); el("span", "", b, f.nombre); b.onclick = () => ficha(i, true);
    });
    mandos(boton("repetir", "Ver la presentación otra vez", abrir));
  }
  function abrir() {
    parar(); caja.hidden = false; caja.replaceChildren(); S.activar();
    const s = el("div", "op-titulo", caja);
    ["tres", "dos", "uno"].forEach((n, k) => { const t = el("b", "", s, n); t.style.animationDelay = k * 0.45 + "s"; });
    const t = el("h2", "", s, "22.10"); t.style.animationDelay = "1.35s";
    el("p", "", s, "el elenco de esta noche").style.animationDelay = "1.55s";
    mandos(boton("saltar", "Saltar a la foto", foto));
    S.musica("jazz", FICHAS.length * 1.5 + 2.6);
    reloj = setTimeout(() => ficha(0), 2600);
  }
  return { abrir, cerrar, foto, ficha };
}
