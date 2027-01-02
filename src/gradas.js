// Sin conexión, las gradas igual escuchan: preguntan según lo que ella acaba de contestar.
const O = (texto, replica, cierre, sube) => [texto, replica, cierre, sube];
const TEMAS = [
  [/camar[oó]n|marisco|ceviche|pescad/i, "Dijo algo de mariscos y se me alborotaron los bigotes. Si queda un solo camarón en el plato, ¿qué hace usted?", [
    O("Lo comparto", "¡Compartir un camarón! Eso en este teatro se considera declaración.", "Las gradas toman nota con envidia.", 10), O("Me lo como", "Sin titubear. Así se sobrevive en un mundo de gatos.", "Se respeta, pero se le vigila el plato.", 6), O("Lo escondo", "¿Esconderlo? Señorita, usted piensa como nosotros.", "Queda admitida en el gremio.", 8)]],
  [/caf[eé]|chocolate|t[eé] |bebida/i, "Habló de algo para tomar. A esta hora, ¿lo quiere con plática larga o en silencio?", [
    O("Plática larga", "Entonces traiga dos tazas, que aquí sobran temas y falta quien lave.", "Vinilo ya puso la tetera.", 10), O("En silencio", "El silencio compartido. Lo más difícil de ensayar.", "Las gradas se callan por solidaridad.", 8), O("Con algo dulce", "Con pan dulce. Por fin alguien con un plan completo.", "El público aprueba con la boca llena.", 9)]],
  [/m[uú]sica|canci[oó]n|cantar|canto|bail|disco/i, "Algo de música se le escapó. Si esa canción suena en la calle, ¿usted qué hace?", [
    O("La canto", "Cantar en la calle. El vecindario gatuno la recibe como colega.", "Se abre audición en la cornisa.", 9), O("Muevo el pie", "Discreta, pero el pie la delata. Lo vimos todo.", "El pie queda contratado.", 8), O("Me quedo a oírla", "Quedarse quieta por una canción. Eso es escuchar de verdad.", "Alguien en la fila tres suspiró.", 10)]],
  [/pel[ií]cula|cine|serie|libro|leer|historia/i, "Mencionó historias. Cuando una está por acabarse, ¿usted la estira o corre al final?", [
    O("La estiro", "Estirar lo bueno. Los gatos llevamos siglos haciéndolo en los sofás.", "Nadie quiere que esto termine.", 9), O("Corro al final", "¡Impaciente! Yo leo la última página y luego finjo sorpresa.", "Se confiesan varios más.", 7), O("La comento toda", "Con comentarios. Avíseme y le aparto butaca lejos de los dormilones.", "Queda nombrada crítica oficial.", 10)]],
  [/mar\b|playa|viaj|monta[nñ]a|lluvia|noche|estrella|cielo/i, "Nos pintó un paisaje y aquí atrás ya estamos haciendo maletas. ¿Ese plan es a solas o acompañada?", [
    O("Acompañada", "Acompañada. Anoten, que esa palabra vale media temporada.", "Las gradas se miran entre sí.", 10), O("A solas", "A solas también se vale. Mándenos una postal.", "El cartero gato ya se apunta.", 5), O("Depende con quién", "¡Depende! La respuesta que mantiene vivo un programa.", "Queda la intriga en el aire.", 9)]],
  [/com(er|ida)|taco|pizza|pupusa|postre|pan\b|helado|cocin/i, "Habló de comida y despertó a toda la fila. ¿Usted es de las que comparten del plato ajeno?", [
    O("Sí, sin pedir", "Sin pedir. Un delito que aquí celebramos.", "Escondan sus platos.", 9), O("Pido permiso", "Pide permiso. Qué educación tan peligrosa: nadie le va a decir que no.", "Doña Lila aplaude de pie.", 10), O("Jamás", "Cada quien su plato. Frontera clara, corazón tranquilo.", "Se levanta una cerca de servilletas.", 5)]],
  [/dorm|sue[nñ]o|cansad|cama|siesta|desvel/i, "Aquí el gremio es experto en siestas. ¿Cuál es su postura oficial para dormir?", [
    O("Hecha bolita", "En bolita. Impecable. Tiene técnica felina.", "Se le otorga cojín honorario.", 10), O("Estrellada", "Ocupando toda la cama. Ambición pura.", "Nadie se atreve a discutirle.", 8), O("Con el celular", "Con el aparato en la cara. A todos se nos ha caído en la nariz.", "La nariz del público se solidariza.", 7)]],
  [/triste|mal d[ií]a|llor|ansied|miedo|sola\b|estr[eé]s/i, "La escuché bajito y quiero preguntar con cuidado: en un día así, ¿qué le hace más bien?", [
    O("Que me escuchen", "Entonces aquí hay cien pares de orejas, y son orejas grandes.", "Las gradas guardan silencio por usted.", 10), O("Estar tranquila", "Tranquilidad concedida. Nadie maúlla hasta nuevo aviso.", "Hasta Vinilo baja el volumen.", 9), O("Reírme", "Eso se puede arreglar: el conductor usa peluquín en la cola.", "Don Bigotes lo niega todo.", 10)]],
  [/gat|perr|mascota|peluche/i, "¡Habló de animalitos! Con todo respeto a los presentes: ¿quién manda en una casa con mascota?", [
    O("La mascota", "Respuesta correcta. Puede quedarse a vivir.", "Ovación de todo el gremio.", 10), O("Yo", "Eso creen todos los humanos. Adorable.", "Las gradas se ríen en voz alta.", 5), O("Por turnos", "Diplomacia. Se nota que nunca negoció con un gato.", "Se redacta un tratado.", 8)]],
];
const LIBRES = [
  (c) => `De eso de «${c}» me quedé con una duda: ¿lo diría igual si no hubiera tanto público?`,
  (c) => `Eso de «${c}» me lo voy a bordar en un cojín. ¿Es de las cosas que cuenta rápido o de las que se guarda?`,
  (c) => `Con «${c}» me dejó pensando. ¿Hay alguien que ya sepa eso de usted?`,
];
const FINALES = [
  [O("Claro que sí", "Firme y sin pestañear. Así se contesta.", "Las gradas le creen.", 8), O("Solo a algunos", "Lista de invitados reducida. ¿Dónde se apunta uno?", "Se forma fila en el pasillo.", 10), O("No diré más", "Misterio. Se le va a extender la temporada.", "La intriga sube de precio.", 7)],
  [O("La cuento rápido", "Sin rodeos. Me cae bien la gente que no hace esperar.", "El reloj agradece.", 8), O("Me la guardo", "Guardada bajo llave, y la llave en una caja de cartón.", "Nadie la va a encontrar.", 9), O("Depende", "Depende de quién pregunte. Muy bien jugado.", "Quien la invitó toma nota.", 10)],
  [O("Poca gente", "Entonces acabamos de entrar en un club pequeño. Qué honor.", "Se reparten carnés.", 9), O("Ahora ustedes", "Nosotros y nadie más. Bueno, y la señal en vivo.", "Doña Lila jura discreción.", 8), O("Alguien, sí", "Alguien. Con esa palabra tenemos para tres programas.", "Suspiro en las butacas.", 10)],
];

export function gradasSegun(base, respuesta, previas, cita) {
  const dicho = [respuesta, ...previas].find((t) => t && TEMAS.some(([re]) => re.test(t)));
  const tema = dicho && TEMAS.find(([re]) => re.test(dicho));
  if (tema) return { ...base, pregunta: tema[1], opciones: tema[2] };
  if (!respuesta || respuesta.trim().split(/\s+/).length <= 2) return base; // un «sí» no da para repreguntar sobre él
  const i = previas.length % LIBRES.length;
  return { ...base, pregunta: LIBRES[i](cita(respuesta)), opciones: FINALES[i] };
}
