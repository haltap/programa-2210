# 22.10
Un programa de medianoche donde usted es la invitada. Misma estética: noche, luz cálida, gatos dibujados; tétrico, sin llegar a terror.

## Cómo se vive (ya construido)
1. **Portada** y botón "Pasar al camerino".
2. **Camerino.** Ella es un dibujo 2D (`src/ella.js`). Armario que se abre y pestañas de Ropa (7), Peinado (9, con wolfcut, corto y bob), Zapatos (8), Extras y Entrada.
3. **Pasillo** largo con puertas, carteles, máquina de golosinas, gatos del equipo y el letrero AL AIRE.
4. **Presentación.** Cortinilla, el gato presentador la anuncia, redoble.
5. **Entrada.** Seis estilos con cámara, luz, música y reacción propias (`src/entradas.js`): bailando, 6-7, saltando, seria, saludando y como diva. Se puede saltar.
6. **Entrevista.** Dos vistas:
   - *Como en la tele:* la cámara va por el plató (general, ella, presentador, desde la mesa, a ras de suelo, la ciudad) y corta al público cuando reacciona.
   - *Con sus ojos:* sentada, arrastra para mover solo la cabeza.
7. **Su episodio.** Repasa sus respuestas.

## Elenco y mapa
Don Bigotes (`src/presentador.js`) y 20 gatos con vestuario propio (`src/elenco.js`), visibles en "Conozca al elenco". Plató con tarima de banda, barra de café, cabina de control, dos balcones, cinco gradas y entrada con arco de focos.

## Preguntas (cambiarlas por las suyas, en `src/programa.js`)
1. ¿Cómo quiere que la presente esta noche?
2. ¿Qué canción pondría ahora mismo?
3. Algo pequeño que le arregle un mal día.
4. Si tuviera su propio programa, ¿de qué hablaría?
5. ¿Café, cine o comida? ¿Y por qué?
6. ¿Qué pregunta quisiera que le hicieran y nadie le hace?
7. Antes de irnos, deje un mensaje para quien la está escuchando.

## Respuestas sin sentido
Teclazos ("asdfgh"), una sola letra, solo números, o "no sé", "sí", "jaja": el presentador hace un chiste, el público se ríe y se repite la pregunta. Al tercer intento se acepta.
**Límite:** no detecta una respuesta fuera de tema; para eso haría falta un modelo de IA en un servidor.

## Audio
Botón "Grabar audio": máximo 60 segundos, se puede escuchar y repetir antes de responder. Falta probarlo en un teléfono real.

## Falta
1. **Envío.** Hoy no se envía ni se guarda nada. Al final irá un botón "Enviar" con un aviso claro: las respuestas le llegan a usted por correo (web3forms) y los audios se suben a Cloudinary; quien tenga el enlace puede oírlos.
2. **Guardar el avance** por si se cierra la página.
3. **Publicar** en su propio sitio de Cloudflare.
4. **Probar** en Android y iPhone.

## Ideas
- Usted graba las preguntas con su voz.
- Una llamada al aire de la florista o el detective entre preguntas.
- Ella le hace una pregunta de vuelta al final.
- Casete de recuerdo con su mejor frase.

## Probarlo en la computadora
Desde esta carpeta: `python -m http.server 8772 --bind 127.0.0.1` y abrir http://127.0.0.1:8772/
(La carpeta `ejemplo/` es el primer boceto.)

## Versión "medianoche" (horizontal)
- Solo horizontal; interfaz editorial; vúmetro de tensión (`src/rating.js`, ahí están los remates).
- Camerinos parodia y secretos (`src/alas.js`), plano (`src/mapa.js`).
- Juegos entre preguntas, revista y corte del director (`src/dinamicas.js`).
- Preguntas en `src/preguntas.js`. Su voz: abrir `grabar.html`, descargar `voz.js` y reemplazar `src/voz.js`.
- Pendiente: enviar las respuestas (hoy no se envía nada), publicar, probar en un teléfono real.
