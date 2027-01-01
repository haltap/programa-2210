// El vúmetro de tensión: lee cada respuesta y decide cuánto se calienta el programa.
let valor = 48;
const aguja = () => document.querySelector("#aguja");

const marcas = document.querySelector("#vumetro .marcas");
for (let i = 0; i <= 10; i++) {
  const a = Math.PI * (1 - i / 10), l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  l.setAttribute("x1", 60 + Math.cos(a) * 41); l.setAttribute("y1", 62 - Math.sin(a) * 41);
  l.setAttribute("x2", 60 + Math.cos(a) * 36); l.setAttribute("y2", 62 - Math.sin(a) * 36);
  marcas.append(l);
}

export const leer = () => valor;
export const nivel = () => (valor < 35 ? 0 : valor < 68 ? 1 : 2);
export function mover(cuanto) {
  if (cuanto > 0 && valor > 68) cuanto *= 0.45; // arriba cuesta más subir
  valor = Math.max(4, Math.min(100, valor + cuanto));
  aguja().style.transform = `rotate(${-90 + valor * 1.8}deg)`;
  document.querySelector("#nivel").textContent = ["frío", "tibio", "al rojo"][nivel()];
  document.querySelector("#vumetro").setAttribute("aria-valuenow", Math.round(valor));
}
mover(0);

const llano = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const TEMAS = [
  ["picante", /beso|amor|cita|novi|guapo|guapa|crush|ex\b|celos|enamor|coquet|abrazo|noche|cama|deseo|atrev|caliente/],
  ["pena", /pena|verguenza|oso\b|llor|ridicul|penos|nervio/],
  ["secreto", /secreto|confie|nadie sabe|nunca le|la verdad|jur/],
  ["risa", /jaja|jeje|xd|chiste|risa|gracios/],
  ["dulce", /mama|papa|abuel|gato|perro|familia|amig|feliz|casa|cancion|llover|lluvia/],
  ["antojo", /cafe|cine|comida|pizza|taco|chocolate|helado|palomita|pan\b|sushi/],
  ["usted", /usted|bigotes|presentador|tu programa|su programa/],
];
export function analizar(texto, audio) {
  if (audio) return { tema: "secreto", sube: 14, frase: "(lo dijo en voz alta)" };
  const t = llano(texto), tema = TEMAS.find(([, r]) => r.test(t))?.[0] ?? null;
  const palabras = texto.trim().split(/\s+/).length;
  let sube = palabras <= 2 ? -14 : palabras < 6 ? -3 : Math.min(10, 2 + palabras / 3);
  if (/[!¡?¿]/.test(texto)) sube += 3;
  if (tema === "picante" || tema === "secreto") sube += 12;
  else if (tema) sube += 4;
  return { tema: sube < -5 ? "plano" : tema, sube, frase: texto };
}

/* lo que contesta Don Bigotes: cara, reacción del público y tres grados de atrevimiento */
export const REMATES = {
  picante: { cara: "picardia", publico: "fiesta", lineas: ["Anotado. Con lápiz, por si se arrepiente.", "Uy. Alguien en esta sala acaba de sentirse aludido.", "Eso no se dice a esta hora… se dice exactamente a esta hora."] },
  pena: { cara: "contiene", publico: "risa", lineas: ["No me estoy riendo. Es alergia.", "Su secreto está a salvo conmigo y con las gradas completas.", "Qué oso tan elegante. Lo vamos a repetir en cámara lenta."] },
  secreto: { cara: "sorpresa", publico: "flashes", lineas: ["Vaya. Eso no venía en mis tarjetas.", "¡Cabina! Dígame que eso quedó grabado.", "Con una confesión así me renuevan el programa otros diez años."] },
  risa: { cara: "rie", publico: "risa", lineas: ["Je. Tiene gracia, y yo cobro por tenerla.", "Cuidado, que si hace reír más me quita el escritorio.", "Me reí tanto que se me despegó un bigote. Digo, se me movió."] },
  dulce: { cara: "intriga", publico: "ooh", lineas: ["Qué bonito. Casi parezco sensible.", "Siga, que Doña Lila ya sacó el pañuelo.", "Con eso derrite hasta al de utilería, que no siente nada desde 1998."] },
  antojo: { cara: "ceja", publico: "aplauso", lineas: ["Buen gusto. El mío termina en migajas.", "Eso suena a plan. ¿Con quién? No, no me diga. Bueno, dígame.", "Así que se le conquista por el estómago. Tome nota quien tenga que tomarla."] },
  usted: { cara: "senala", publico: "aplauso", lineas: ["¿Yo? Continúe, este es mi tema favorito.", "Me está coqueteando con el programa, y el programa se deja.", "Cuidado, señorita: me sonrojo debajo de todo este pelaje."] },
  plano: { cara: "incomodo", publico: "abucheo", lineas: ["Ah. Bueno. Qué… concisa.", "He visto croquetas con más chisme.", "El público pagó boleto. Bueno, no pagó, pero igual."] },
  otro: { cara: "ironia", publico: "aplauso", lineas: ["Claro, claro. Como todo el mundo. Nadie.", "Interesante. Lo que no dijo me interesa más.", "Usted sabe lo que está haciendo, y me preocupa."] },
};
