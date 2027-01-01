// Lo que pasa entre preguntas, y el cierre: ruleta, duelo, llamada, su pregunta, revista y blooper.
import { dibujarElla, posar, AN, AL } from "./ella.js";
import { dibujarPresentador } from "./presentador.js";
import * as S from "./sonido.js";

const caja = () => document.querySelector("#juego");
const el = (tag, texto, padre, clase) => { const e = document.createElement(tag); if (texto) e.textContent = texto; if (clase) e.className = clase; padre?.append(e); return e; };
const lamina = (w, h, clase, padre, f) => { const l = el("canvas", "", padre, clase); l.width = w; l.height = h; const c = l.getContext("2d"); c.lineCap = c.lineJoin = "round"; f?.(c); return l; };
const traza = (c, d, relleno, ancho = 5, borde = "#17101c") => { const p = new Path2D(d); if (relleno) { c.fillStyle = relleno; c.fill(p); } if (ancho) { c.strokeStyle = borde; c.lineWidth = ancho; c.stroke(p); } };
// Don Bigotes acompaña cada juego y cambia de cara según cómo vaya
const anfitrion = (padre, cara = "intriga") => {
  const l = lamina(512, 640, "jg-anfitrion", padre);
  l.poner = (p) => { const c = l.getContext("2d"); c.clearRect(0, 0, 512, 640); dibujarPresentador(c, p, 0.4); };
  l.poner(cara); return l;
};
// cada juego es un acto del programa: telón, focos, anfitrión a la izquierda y la jugada a la derecha
function abrir(ceja, titulo, tipo, cara) {
  const c = caja(); c.replaceChildren(); c.hidden = false; c.className = "panel jg-" + tipo;
  const cab = el("header", "", c); el("small", ceja, cab); el("h2", titulo, cab);
  const yo = anfitrion(c, cara), zona = el("div", "", c, "jg-zona");
  return { c, zona, yo };
}
const cerrar = (resolve, r) => { caja().hidden = true; resolve(r); };
const boton = (texto, padre, f, clase) => { const b = el("button", texto, padre, clase); b.type = "button"; b.onclick = f; return b; };
const continuar = (padre, resolve, r) => boton("Volver a la entrevista", padre, () => cerrar(resolve, r), "claro");
const veredicto = (padre, grande, chico) => { const v = el("div", "", padre, "jg-veredicto"); el("b", grande, v); el("span", chico, v); return v; };

const RETOS = ["Imite a un gato ofendido", "Cante una línea de su canción", "Venda esta taza como si fuera un tesoro", "Diga un piropo a Don Bigotes", "Describa su día como tráiler de película", "Invente el nombre de su disco"];
const CORTOS = ["MAULLIDO", "CANTE", "VENDA", "PIROPO", "TRÁILER", "SU DISCO"];
const FONDOS = ["#a8263c", "#1f5f5a", "#c8902a", "#3a2a6a", "#b8562a", "#27356a"];
export const ruleta = () => new Promise((resolve) => {
  const { c, zona, yo } = abrir("Entre preguntas", "La ruleta del 22.10", "ruleta", "picardia");
  const rueda = lamina(520, 520, "jg-rueda", zona), g = rueda.getContext("2d");
  const N = RETOS.length, paso = (Math.PI * 2) / N, CX = 260, CY = 268;
  let giro = 0, golpe = 0, luces = 0, viva = true;
  const pinta = () => {
    g.clearRect(0, 0, 520, 520);
    // aro de latón con focos que persiguen
    g.beginPath(); g.arc(CX, CY, 238, 0, 7); g.fillStyle = "#17101c"; g.fill();
    g.beginPath(); g.arc(CX, CY, 228, 0, 7); g.lineWidth = 16; g.strokeStyle = "#b79a5b"; g.stroke();
    g.save(); g.translate(CX, CY); g.rotate(giro);
    for (let i = 0; i < N; i++) {
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 210, i * paso, (i + 1) * paso); g.closePath();
      g.fillStyle = FONDOS[i]; g.fill(); g.lineWidth = 4; g.strokeStyle = "#17101c"; g.stroke();
      g.save(); g.clip(); g.strokeStyle = "#ffffff1c"; g.lineWidth = 3; for (let r = 80; r < 210; r += 26) { g.beginPath(); g.arc(0, 0, r, i * paso, (i + 1) * paso); g.stroke(); } g.restore();
      g.save(); g.rotate((i + 0.5) * paso); g.fillStyle = "#fff0cc"; g.font = '32px "Anton", sans-serif'; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(CORTOS[i], 196, 2); g.restore();
    }
    for (let i = 0; i < N; i++) { const x = Math.cos(i * paso) * 204, y = Math.sin(i * paso) * 204; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = "#e9dfc4"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#17101c"; g.stroke(); }
    g.restore();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, on = (i + Math.floor(luces)) % 3 === 0;
      g.beginPath(); g.arc(CX + Math.cos(a) * 228, CY + Math.sin(a) * 228, on ? 7 : 5, 0, 7); g.fillStyle = on ? "#fff4c8" : "#6f5f3a"; g.shadowColor = "#ffc860"; g.shadowBlur = on ? 18 : 0; g.fill(); g.shadowBlur = 0;
    }
    // centro: la cara de un gato con ojos que miran la aguja
    traza(g, `M${CX - 50} ${CY - 20}L${CX - 54} ${CY - 66}L${CX - 18} ${CY - 46}Q${CX} ${CY - 52} ${CX + 18} ${CY - 46}L${CX + 54} ${CY - 66}L${CX + 50} ${CY - 20}Q${CX + 64} ${CY + 48} ${CX} ${CY + 52}Q${CX - 64} ${CY + 48} ${CX - 50} ${CY - 20}Z`, "#221c2c", 6);
    for (const k of [-1, 1]) { g.beginPath(); g.arc(CX + k * 21, CY - 2, 15, 0, 7); g.fillStyle = "#ffc94a"; g.fill(); g.beginPath(); g.ellipse(CX + k * 21, CY - 7, 3, 9, 0, 0, 7); g.fillStyle = "#17101c"; g.fill(); }
    traza(g, `M${CX - 24} ${CY + 24}Q${CX} ${CY + 44} ${CX + 24} ${CY + 24}`, null, 5, "#e9dfc4");
    // lengüeta que brinca en cada clavo
    g.save(); g.translate(CX, 24); g.rotate(-golpe * 0.6); traza(g, "M-20 -8L20 -8L0 58Z", "#e9dfc4", 6); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fillStyle = "#a8263c"; g.fill(); g.restore();
  };
  const reposo = () => { if (!viva) return; if (!rueda.isConnected) return (viva = false); luces += 0.08; golpe *= 0.82; pinta(); requestAnimationFrame(reposo); };
  requestAnimationFrame(reposo); pinta();
  const lado = el("div", "", zona, "jg-lado");
  el("p", "Seis retos. El que caiga, se cumple.", lado);
  const girar = boton("¡Que gire!", lado, () => {
    girar.remove(); yo.poner("sorpresa");
    const i = Math.floor(Math.random() * N);
    const meta = Math.PI * 2 * 5 + Math.PI * 1.5 - (i + 0.5) * paso, t0 = performance.now(), DURA = 3400;
    let clavo = 0;
    const rodar = () => {
      const k = Math.min(1, (performance.now() - t0) / DURA);
      giro = meta * (1 - Math.pow(1 - k, 3.4));
      const n = Math.floor(giro / paso); if (n !== clavo) { clavo = n; golpe = 1; S.paso(); }
      if (k < 1 && rueda.isConnected) requestAnimationFrame(rodar);
    };
    requestAnimationFrame(rodar);
    setTimeout(() => {
      giro = meta; pinta(); S.ooh(); yo.poner("intriga");
      lado.replaceChildren(); zona.classList.add("elegido");
      const t0 = el("div", "", lado, "jg-carta"); t0.style.setProperty("--tono", FONDOS[i]); el("small", CORTOS[i], t0); el("strong", RETOS[i], t0);
      const t = el("textarea", "", lado); t.rows = 2; t.placeholder = "Hágalo aquí, como salga…";
      const f = el("div", "", lado, "fila");
      const calificar = (pasa) => {
        const puntos = pasa ? 3 : Math.min(10, 5 + Math.ceil(t.value.trim().length / 12));
        const texto = pasa ? "Pasó con mucha dignidad." : t.value.trim() || "Lo actuó sin palabras.";
        f.remove(); t.remove(); yo.poner(puntos > 6 ? "aplaude" : "ceja"); S.aplaudir(puntos > 6 ? 2 : 1);
        veredicto(lado, puntos + "/10", "califica el público");
        continuar(lado, resolve, { titulo: "Ruleta: " + RETOS[i], texto, sube: puntos - 5 });
      };
      boton("Listo", f, () => calificar(false)); boton("Paso", f, () => calificar(true), "claro");
    }, 3600);
  });
});

const PARES = [["Café", "Chocolate"], ["Lluvia", "Sol"], ["Cine", "Concierto"], ["Madrugar", "Desvelarse"], ["Llamada", "Mensaje"]];
const DEL_GATO = [0, 0, 0, 1, 1];
// un dibujo para cada opción, sobre un lienzo de 160×160
const ICONOS = {
  Café: (c) => { traza(c, "M34 66H110V104Q110 132 72 132Q34 132 34 104Z", "#e9dfc4"); traza(c, "M110 76Q142 76 136 98Q132 112 108 110", null, 8); traza(c, "M26 140H120", null, 8); for (const x of [56, 74, 92]) traza(c, `M${x} 56q-10 -12 0 -22q10 -10 0 -20`, null, 5, "#e9dfc4"); },
  Chocolate: (c) => { traza(c, "M44 22H116V138H44Z", "#6a3420"); for (const y of [50, 80, 110]) traza(c, `M44 ${y}H116`, null, 4); traza(c, "M80 22V138", null, 4); traza(c, "M38 98L122 82V142H38Z", "#c8304c"); },
  Lluvia: (c) => { traza(c, "M38 82Q14 80 24 60Q32 46 50 52Q56 24 88 30Q112 34 112 56Q142 52 140 72Q138 86 118 84Z", "#8a90b8"); for (const x of [48, 76, 104]) traza(c, `M${x} 102q-12 20 0 26q12 -6 0 -26z`, "#68b8d0", 4); },
  Sol: (c) => { for (let i = 0; i < 8; i++) { const a = i * 0.785; traza(c, `M${80 + Math.cos(a) * 46} ${80 + Math.sin(a) * 46}L${80 + Math.cos(a) * 68} ${80 + Math.sin(a) * 68}`, null, 9, "#e8b040"); } c.beginPath(); c.arc(80, 80, 34, 0, 7); c.fillStyle = "#f4c850"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#17101c"; c.stroke(); },
  Cine: (c) => { traza(c, "M30 62H130V132H30Z", "#27243a"); traza(c, "M28 34L126 22L132 50L34 62Z", "#e9dfc4"); for (let x = 44; x < 120; x += 28) traza(c, `M${x} 33l14 -2l-8 26l-14 2z`, "#17101c", 0); traza(c, "M68 82L102 98L68 114Z", "#c8304c"); },
  Concierto: (c) => { traza(c, "M58 112V34L126 22V98", null, 9, "#e9dfc4"); for (const [x, y] of [[46, 114], [114, 100]]) traza(c, `M${x - 16} ${y}a18 14 -20 1 0 32 -6a18 14 -20 1 0 -32 6z`, "#e8708a"); traza(c, "M58 52L126 40", null, 9, "#e9dfc4"); },
  Madrugar: (c) => { traza(c, "M44 112Q44 50 80 48Q116 50 116 112L128 124H32Z", "#e8c050"); traza(c, "M68 128a12 12 0 0 0 24 0", "#e9dfc4"); traza(c, "M80 48V32", null, 8); for (const k of [-1, 1]) traza(c, `M${80 + k * 52} 50q${k * 14} 14 ${k * 12} 34`, null, 6, "#e9dfc4"); },
  Desvelarse: (c) => { traza(c, "M96 22Q48 36 52 86Q58 134 112 136Q80 118 78 84Q76 46 96 22Z", "#f0e6b8"); for (const [x, y, r] of [[118, 48, 9], [128, 92, 6], [34, 52, 6]]) traza(c, `M${x} ${y - r * 1.6}l${r * 0.5} ${r}l${r} ${r * 0.6}l-${r} ${r * 0.6}l-${r * 0.5} ${r}l-${r * 0.5} -${r}l-${r} -${r * 0.6}l${r} -${r * 0.6}z`, "#e9dfc4", 3); },
  Llamada: (c) => { traza(c, "M40 26Q22 40 34 72Q54 120 96 136Q124 146 136 124L108 100L92 112Q68 96 54 68L68 54L52 24Z", "#2e8a80", 6); },
  Mensaje: (c) => { traza(c, "M26 40H134V116H76L50 140V116H26Z", "#e9dfc4", 6); for (const x of [56, 80, 104]) { c.beginPath(); c.arc(x, 78, 8, 0, 7); c.fillStyle = "#c8304c"; c.fill(); } },
};
export const duelo = () => new Promise((resolve) => {
  const { zona, yo } = abrir("Duelo contra Don Bigotes", "¿Esto o aquello?", "duelo", "ceja");
  el("p", "Cinco pares, cinco segundos cada uno. A ver en qué coinciden.", zona);
  const empezar = boton("Aceptar el duelo", zona, () => {
    const iguales = [], marcas = []; let i = 0, reloj;
    const huellas = () => { const m = el("div", "", zona, "jg-marcador"); PARES.forEach((_, k) => el("i", "", m, marcas[k] === undefined ? (k === i ? "ya" : "") : marcas[k] ? "si" : "no")); };
    const ronda = () => {
      zona.replaceChildren(); huellas();
      if (i === PARES.length) {
        yo.poner(iguales.length > 2 ? "picardia" : "incomodo"); S.aplaudir(1.5);
        veredicto(zona, iguales.length + "/" + PARES.length, "coincidencias");
        el("p", iguales.length ? "Comparten: " + iguales.join(", ").toLowerCase() + "." : "En nada. Eso también da para una cita larga.", zona);
        continuar(zona, resolve, { titulo: "Duelo: ¿esto o aquello?", texto: `Coincidió en ${iguales.length} de 5${iguales.length ? ` (${iguales.join(", ")})` : ""}.`, sube: iguales.length * 2 - 2 });
        return;
      }
      yo.poner("intriga");
      const f = el("div", "", zona, "jg-cartas"), mecha = el("div", "", zona, "jg-mecha"), fuego = el("i", "", mecha);
      const cartas = [];
      const elegir = (k) => {
        clearTimeout(reloj); cartas.forEach((x) => (x.disabled = true));
        const igual = k === DEL_GATO[i];
        if (igual) iguales.push(PARES[i][k]);
        marcas[i] = igual; cartas[k]?.classList.add("suya"); cartas[DEL_GATO[i]].classList.add("gato");
        yo.poner(igual ? "sorpresa" : "ironia"); S.paso();
        setTimeout(() => { i++; ronda(); }, 750);
      };
      PARES[i].forEach((op, k) => {
        const b = boton("", f, () => elegir(k), "jg-naipe"); cartas.push(b);
        lamina(160, 160, "", b, ICONOS[op]); el("span", op, b);
        if (!k) el("em", "o", f);
      });
      fuego.animate([{ left: "100%" }, { left: "0%" }], { duration: 5000, fill: "forwards" });
      mecha.animate([{ "--queda": "100%" }, { "--queda": "0%" }], { duration: 5000, fill: "forwards" });
      reloj = setTimeout(() => elegir(-1), 5000);
    };
    empezar.remove(); ronda();
  });
});

// un teléfono de disco que brinca mientras suena
const telefono = (c) => {
  traza(c, "M50 190Q54 120 110 112H210Q266 120 270 190Z", "#8a1e34", 7);
  traza(c, "M40 190H280V214H40Z", "#5a1424", 7);
  c.beginPath(); c.arc(160, 160, 40, 0, 7); c.fillStyle = "#e9dfc4"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#17101c"; c.stroke();
  for (let i = 0; i < 9; i++) { const a = i * 0.62 + 0.5; c.beginPath(); c.arc(160 + Math.cos(a) * 27, 160 + Math.sin(a) * 27, 7, 0, 7); c.fillStyle = "#17101c"; c.fill(); }
  traza(c, "M58 96Q40 60 80 54Q100 52 108 74Q160 58 212 74Q220 52 240 54Q280 60 262 96Q256 112 228 104L214 92Q160 74 106 92L92 104Q64 112 58 96Z", "#17101c", 6, "#b79a5b");
  traza(c, "M60 100q-34 30 -10 56q20 20 -6 34", null, 5, "#b79a5b");
};
export const llamada = (sonar) => new Promise((resolve) => {
  const { zona, yo } = abrir("Llamada al aire", "Línea 2: Taylor Michi", "llamada", "sorpresa");
  sonar?.();
  const aparato = lamina(320, 230, "jg-telefono suena", zona, telefono);
  const lado = el("div", "", zona, "jg-lado");
  const p = el("p", "Suena el teléfono del escritorio…", lado, "jg-globo");
  const f = el("div", "", lado, "fila");
  boton("Contestar", f, () => {
    aparato.classList.remove("suena"); yo.poner("incomodo"); S.paso();
    p.textContent = "«Bigotes, te llamo de la gira: dicen que ensayaste tres días cómo saludar a tu invitada. Y que planchaste el moño dos veces.»";
    f.replaceChildren(); f.className = "jg-respuestas";
    const decir = (texto, sube) => () => {
      f.remove(); p.textContent = `«${texto}»`; p.classList.add("mia"); yo.poner(sube > 5 ? "contiene" : sube > 0 ? "picardia" : "ceja");
      (sube > 0 ? S.reir : S.ooh)(); el("p", "Don Bigotes cuelga con una dignidad que no tiene.", lado);
      continuar(lado, resolve, { titulo: "Llamada al aire", texto, sube });
    };
    boton("«¡Qué tierno!»", f, decir("¡Qué tierno!", 4));
    boton("«¿Solo dos veces?»", f, decir("¿Solo dos veces? Esperaba tres.", 9));
    boton("«No me consta»", f, decir("A mí no me consta nada.", -4));
  });
});

export const preguntaElla = () => new Promise((resolve) => {
  const { zona, yo } = abrir("Última palabra", "Ahora pregunta usted", "ultima", "intriga");
  const carta = el("div", "", zona, "jg-postal");
  el("p", "Deje una pregunta para quien la invitó. Queda pendiente para después del programa.", carta);
  const t = el("textarea", "", carta); t.rows = 3; t.placeholder = "Lo que quiera saber…";
  lamina(120, 120, "jg-lacre", carta, (c) => {
    c.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * 7, r = i % 2 ? 50 : 56; c[i ? "lineTo" : "moveTo"](60 + Math.cos(a) * r, 60 + Math.sin(a) * r); } c.fillStyle = "#8a1e34"; c.fill();
    c.fillStyle = "#e9c880"; c.font = '34px "Anton", sans-serif'; c.textAlign = "center"; c.fillText("22.10", 60, 72);
  });
  const enviar = boton("Dejarla en el aire", zona, () => {
    enviar.disabled = true; carta.classList.add("vuela"); yo.poner("picardia"); S.paso();
    setTimeout(() => cerrar(resolve, { titulo: "Emilia pregunta", texto: t.value.trim() || "Se la guarda para decirla en persona.", sube: t.value.trim() ? 8 : 0 }), 750);
  });
});

/* portada de revista con su atuendo y su mejor frase */
export function revista(lienzo, cfg, frase, nivel) {
  const c = lienzo.getContext("2d"), W = 600, H = 800;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14152e"); g.addColorStop(0.65, "#3a1e3a"); g.addColorStop(1, "#0d0b18");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#b79a5b22"; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; c.beginPath(); c.moveTo(300, 360); c.lineTo(300 + Math.cos(a) * 600, 360 + Math.sin(a) * 600); c.stroke(); }
  c.textAlign = "center"; c.fillStyle = "#e9dfc4"; c.font = '900 170px "Playfair Display", serif'; c.fillText("22.10", W / 2, 165);
  const figura = document.createElement("canvas"); figura.width = AN; figura.height = AL;
  dibujarElla(figura.getContext("2d"), cfg, posar("paz"));
  c.drawImage(figura, 75, 100, 450, 675);
  c.strokeStyle = "#b79a5b"; c.lineWidth = 3; c.strokeRect(14, 14, W - 28, H - 28); c.lineWidth = 1; c.strokeRect(22, 22, W - 44, H - 44);
  c.fillStyle = "#08070ee0"; c.fillRect(40, 588, W - 80, 172); c.strokeRect(40, 588, W - 80, 172);
  c.fillStyle = "#b79a5b"; c.font = '15px "Special Elite", monospace'; c.fillText(["LA INVITADA TRANQUILA", "LA NOCHE SE PUSO BUENA", "EL EPISODIO AL ROJO VIVO"][nivel], W / 2, 614);
  c.fillStyle = "#e9dfc4"; c.font = 'italic 500 27px "Playfair Display", serif';
  const lineas = [""];
  for (const p of `«${frase.slice(0, 110)}»`.split(" ")) { const prueba = (lineas.at(-1) + " " + p).trim(); if (c.measureText(prueba).width > W - 130) lineas.push(p); else lineas[lineas.length - 1] = prueba; }
  lineas.slice(0, 3).forEach((l, i) => c.fillText(l, W / 2, 652 + i * 33, W - 110));
  c.fillStyle = "#c9677a"; c.font = '700 30px "Caveat", cursive'; c.fillText("Emilia", W / 2, 750);
}

/* tres cuadros del corte del director */
export function blooper(destino, { duda, cara, corte }) {
  destino.replaceChildren();
  const cuadro = (medio, texto) => { const f = el("figure", "", destino); f.append(medio); el("figcaption", texto, f); };
  const titubeo = el("canvas"); titubeo.width = 300; titubeo.height = 168;
  const g = titubeo.getContext("2d"); g.fillStyle = "#1b1c38"; g.fillRect(0, 0, 300, 168); g.fillStyle = "#b79a5b"; g.textAlign = "center"; g.font = '900 90px "Playfair Display", serif'; g.fillText(duda ? String(duda.n + 1) : "–", 150, 115);
  cuadro(titubeo, duda ? `Titubeó en: «${duda.pregunta}» (${duda.segundos} s${duda.intentos ? `, ${duda.intentos} vueltas` : ""})` : "No titubeó ni una vez.");
  const gesto = el("canvas"); gesto.width = 512; gesto.height = 640;
  dibujarPresentador(gesto.getContext("2d"), cara?.pose ?? "quieto", 0.3, 0);
  cuadro(gesto, cara ? `Su cara más exagerada: ${cara.nombre}, en la pregunta ${cara.n + 1}` : "Don Bigotes mantuvo la compostura.");
  const foto = el("img"); foto.alt = "Cambio de cámara"; if (corte) foto.src = corte;
  cuadro(foto, corte ? "El instante en que la cámara cambió de ángulo" : "La cámara no alcanzó a cambiar.");
}
