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
  document.querySelector("#nivel").textContent = ["lomo quieto", "bigote alerta", "¡al rojo vivo!"][nivel()];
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
  picante: { cara: "picardia", publico: "fiesta", lineas: [
    "Anotado. Con lápiz, por si se arrepiente antes del corte comercial. Aunque le advierto que aquí los cortes nunca llegan.",
    "Uy. Alguien en esta sala acaba de sentirse aludido, y no voy a mirar a la fila tres porque soy un profesional. Ya miré.",
    "Eso no se dice a esta hora… se dice exactamente a esta hora. Doña Lila, tápese las orejas, que usted tiene la presión delicada."] },
  pena: { cara: "contiene", publico: "risa", lineas: [
    "No me estoy riendo. Es alergia. Una alergia muy específica a las historias que su protagonista cuenta con esa cara.",
    "Su secreto está a salvo conmigo, con las gradas completas y con el señor de la cámara dos, que es chismosísimo.",
    "Qué oso tan elegante. Lo vamos a repetir en cámara lenta, con violines, y después otra vez porque me quedé con ganas."] },
  secreto: { cara: "sorpresa", publico: "flashes", lineas: [
    "Vaya. Eso no venía en mis tarjetas, y mire que traigo tarjetas hasta para los temblores. Déjeme respirar tantito.",
    "¡Cabina! Dígame que eso quedó grabado. Porque si no quedó, le voy a pedir que lo repita igualito, con la misma pausa.",
    "Con una confesión así me renuevan el programa otros diez años. Le debo el techo, las croquetas y probablemente el bigote."] },
  risa: { cara: "rie", publico: "risa", lineas: [
    "Je. Tiene gracia, y yo cobro por tenerla, así que esto es competencia desleal en mi propio escritorio.",
    "Cuidado, que si hace reír más me quita la silla, y es la única que no cojea. La otra la tiene Pelusa.",
    "Me reí tanto que se me despegó un bigote. Digo, se me movió. Está perfectamente sujeto. Siguiente tema."] },
  dulce: { cara: "intriga", publico: "ooh", lineas: [
    "Qué bonito. Casi parezco sensible. No lo cuente afuera, que tengo una reputación de gato duro que mantener.",
    "Siga, que Doña Lila ya sacó el pañuelo, y cuando ella saca el pañuelo perdemos la recepción toda la tarde.",
    "Con eso derrite hasta al de utilería, que no siente nada desde 1998. Mírelo: está fingiendo que se le metió pelusa al ojo."] },
  antojo: { cara: "ceja", publico: "aplauso", lineas: [
    "Buen gusto. El mío termina en migajas, pero reconozco un plan cuando lo escucho, y ese tiene sobremesa.",
    "Eso suena a plan. ¿Con quién? No, no me diga. Bueno, dígame. Es por el rigor periodístico, nada más.",
    "Así que se le conquista por el estómago. Tome nota quien tenga que tomarla, porque yo no la voy a repetir."] },
  usted: { cara: "senala", publico: "aplauso", lineas: [
    "¿Yo? Continúe, por favor, este es mi tema favorito y casi nunca me lo sacan sin que yo lo sugiera tres veces.",
    "Me está coqueteando con el programa, y el programa se deja. Yo no respondo: respondo por conducto de mi representante.",
    "Cuidado, señorita: me sonrojo debajo de todo este pelaje, y el maquillista ya se fue a cenar."] },
  plano: { cara: "incomodo", publico: "abucheo", lineas: [
    "Ah. Bueno. Qué… concisa. Tenía preparada una repregunta larguísima y no sé ni dónde ponerla.",
    "He visto croquetas con más chisme. Deme aunque sea un detallito: el color, la hora, el nombre del culpable.",
    "El público pagó boleto. Bueno, no pagó, pero hizo fila, y hacer fila siendo gato es un sacrificio enorme."] },
  otro: { cara: "ironia", publico: "aplauso", lineas: [
    "Claro, claro. Como todo el mundo, es decir, como nadie. Me gusta que lo diga tan tranquila.",
    "Interesante. Aunque lo que no dijo me interesa más, y sospecho que a la fila cuatro también.",
    "Usted sabe perfectamente lo que está haciendo, y me preocupa, porque yo todavía no."] },
};

// las gradas también preguntan: cada respuesta de Emilia tiene su réplica
export const GRADAS = {
  0: { gato: 3, quien: "Parche, fila dos", pregunta: "¡Yo, yo! Con todo respeto, señorita: si entra a un cuarto con veinte cajas de cartón, ¿en cuál se mete primero?", opciones: [
    ["En la más chica", "Sabia. En la chica nadie la encuentra y además abriga. Retiro mis dudas sobre usted.", "Esa es la respuesta de alguien que ha vivido.", 7],
    ["En todas", "¡En todas! Anoten: la invitada no conoce la moderación. La apoyo al cien por ciento.", "Se lleva el programa y las cajas.", 9],
    ["En ninguna", "¿En ninguna? …Voy a necesitar un momento. Seguridad, tráigame un vaso de leche.", "Acaba de romper un corazón de cartón.", -3],
  ] },
  2: { gato: 4, quien: "Doña Lila, que subió de recepción", pregunta: "Corazón, una preguntita de abuela: cuando alguien la quiere hacer reír y no le sale, ¿usted qué hace?", opciones: [
    ["Me río igual", "Eso es tener buen corazón. Quien lo intentó se va a dormir contento, y eso no se compra.", "Doña Lila aprueba. Es muy difícil que Doña Lila apruebe.", 9],
    ["Le digo que fue malísimo", "Honesta. Cruel, pero honesta. Así educaba yo a mis nietos y mírelos: uno es mimo.", "Don Bigotes guarda sus chistes bajo llave.", 4],
    ["Cuento uno peor", "¡Ay, qué bonito! Así nadie se queda solo con su chiste malo. Eso es compañerismo.", "Se anuncia torneo de chistes malos el próximo jueves.", 10],
  ] },
  5: { gato: 17, quien: "Vinilo, la DJ de la fila cuatro", pregunta: "Última de las gradas: si esta noche tuviera canción de salida, ¿cómo la pongo? ¿Lenta, para bailar o de película?", opciones: [
    ["Lenta", "Va lenta. Bajo las luces, atenúo el público y le aviso al de los violines que no se duerma.", "Suspiro general en las gradas.", 7],
    ["Para bailar", "¡Eso! Subo el bajo y que tiemblen los balcones. Si se cae un candil, no fui yo.", "Las gradas ya están de pie.", 10],
    ["De película", "De película, con créditos y todo. Y al final una escena extra, por si quiere volver.", "Aplauso con lagrimita.", 9],
  ] },
};
