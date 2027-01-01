// Lo que pasa entre preguntas, y el cierre: ruleta, duelo, llamada, su pregunta, revista y blooper.
import { dibujarElla, posar, AN, AL } from "./ella.js";
import { dibujarPresentador } from "./presentador.js";

const caja = () => document.querySelector("#juego");
const el = (tag, texto, padre, clase) => { const e = document.createElement(tag); if (texto) e.textContent = texto; if (clase) e.className = clase; padre?.append(e); return e; };
function abrir(ceja, titulo) {
  const c = caja(); c.replaceChildren(); c.hidden = false;
  el("small", ceja, c); el("h2", titulo, c);
  return c;
}
const cerrar = (resolve, r) => { caja().hidden = true; resolve(r); };
const boton = (texto, padre, f, clase) => { const b = el("button", texto, padre, clase); b.type = "button"; b.onclick = f; return b; };
const continuar = (c, resolve, r) => boton("Volver a la entrevista", c, () => cerrar(resolve, r), "claro");

const RETOS = ["Imite a un gato ofendido", "Cante una línea de su canción", "Venda esta taza como si fuera un tesoro", "Diga un piropo a Don Bigotes", "Describa su día como tráiler de película", "Invente el nombre de su disco"];
export const ruleta = () => new Promise((resolve) => {
  const c = abrir("Entre preguntas", "La ruleta del 22.10");
  el("span", "▼", c, "aguja-ruleta");
  const r = el("canvas", "", c, "ruleta"); r.width = r.height = 320;
  const g = r.getContext("2d"), paso = (Math.PI * 2) / RETOS.length;
  RETOS.forEach((_, i) => {
    g.beginPath(); g.moveTo(160, 160); g.arc(160, 160, 152, i * paso, (i + 1) * paso); g.closePath();
    g.fillStyle = ["#7c2238", "#1b1c38", "#6f5f3a"][i % 3]; g.fill(); g.strokeStyle = "#b79a5b"; g.lineWidth = 3; g.stroke();
    g.save(); g.translate(160, 160); g.rotate((i + 0.5) * paso); g.fillStyle = "#e9dfc4"; g.font = '900 34px "Playfair Display", serif'; g.textAlign = "center"; g.fillText(String(i + 1), 108, 12); g.restore();
  });
  const girar = boton("Girar", c, () => {
    girar.remove();
    const i = Math.floor(Math.random() * RETOS.length);
    // la aguja está arriba (270°): se gira hasta dejar ahí el centro del gajo
    r.style.transform = `rotate(${1440 + 270 - (i + 0.5) * (360 / RETOS.length)}deg)`;
    setTimeout(() => {
      r.remove(); c.querySelector(".aguja-ruleta").remove();
      el("p", RETOS[i], c);
      const t = el("textarea", "", c); t.rows = 2; t.placeholder = "Hágalo aquí, como salga…";
      const f = el("div", "", c, "fila");
      const calificar = (paso) => {
        const puntos = paso ? 3 : Math.min(10, 5 + Math.ceil(t.value.trim().length / 12));
        f.remove(); t.remove(); el("p", `El público califica: ${puntos} de 10`, c);
        continuar(c, resolve, { titulo: "Ruleta: " + RETOS[i], texto: paso ? "Pasó con mucha dignidad." : t.value.trim() || "Lo actuó sin palabras.", sube: puntos - 5 });
      };
      boton("Listo", f, () => calificar(false)); boton("Paso", f, () => calificar(true));
    }, 2700);
  });
});

const PARES = [["Café", "Chocolate"], ["Lluvia", "Sol"], ["Cine", "Concierto"], ["Madrugar", "Desvelarse"], ["Llamada", "Mensaje"]];
const DEL_GATO = [0, 0, 0, 1, 1];
export const duelo = () => new Promise((resolve) => {
  const c = abrir("Duelo contra Don Bigotes", "¿Esto o aquello?");
  el("p", "Cinco pares, cinco segundos cada uno. A ver en qué coinciden.", c);
  const empezar = boton("Aceptar el duelo", c, () => {
    const iguales = []; let i = 0, reloj;
    const ronda = () => {
      c.replaceChildren();
      if (i === PARES.length) {
        el("small", "Resultado", c); el("h2", `Coinciden en ${iguales.length} de ${PARES.length}`, c);
        el("p", iguales.length ? "Comparten: " + iguales.join(", ").toLowerCase() + "." : "En nada. Eso también da para una cita larga.", c);
        continuar(c, resolve, { titulo: "Duelo: ¿esto o aquello?", texto: `Coincidió en ${iguales.length} de 5${iguales.length ? ` (${iguales.join(", ")})` : ""}.`, sube: iguales.length * 2 - 2 });
        return;
      }
      el("small", `${i + 1} de ${PARES.length}`, c);
      const f = el("div", "", c, "fila"), barra = el("div", "", c, "reloj");
      const elegir = (k) => { clearTimeout(reloj); if (k === DEL_GATO[i]) iguales.push(PARES[i][k]); i++; ronda(); };
      PARES[i].forEach((op, k) => boton(op, f, () => elegir(k)));
      barra.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: 5000, fill: "forwards" });
      reloj = setTimeout(() => elegir(-1), 5000);
    };
    empezar.remove(); ronda();
  });
});

export const llamada = (sonar) => new Promise((resolve) => {
  const c = abrir("Llamada al aire", "Línea 2: Taylor Michi");
  sonar?.();
  const p = el("p", "Suena el teléfono del escritorio…", c);
  const f = el("div", "", c, "fila");
  boton("Contestar", f, () => {
    p.textContent = "«Bigotes, te llamo de la gira: dicen que ensayaste tres días cómo saludar a tu invitada. Y que planchaste el moño dos veces.»";
    f.replaceChildren();
    const decir = (texto, sube) => () => { f.remove(); p.textContent = `Usted: «${texto}»`; el("p", "Don Bigotes cuelga con una dignidad que no tiene.", c); continuar(c, resolve, { titulo: "Llamada al aire", texto, sube }); };
    boton("«¡Qué tierno!»", f, decir("¡Qué tierno!", 4));
    boton("«¿Solo dos veces?»", f, decir("¿Solo dos veces? Esperaba tres.", 9));
    boton("«No me consta»", f, decir("A mí no me consta nada.", -4));
  });
});

export const preguntaElla = () => new Promise((resolve) => {
  const c = abrir("Última palabra", "Ahora pregunta usted");
  el("p", "Deje una pregunta para quien la invitó. Queda pendiente para después del programa.", c);
  const t = el("textarea", "", c); t.rows = 3; t.placeholder = "Lo que quiera saber…";
  boton("Dejarla en el aire", c, () => cerrar(resolve, { titulo: "Emilia pregunta", texto: t.value.trim() || "Se la guarda para decirla en persona.", sube: t.value.trim() ? 8 : 0 }));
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
