// La entrada: la fachada del teatro a medianoche, con Don Bigotes en la taquilla y el libro de invitados.
import { dibujarPresentador } from "./presentador.js";

const azar = (n) => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

export function crearFachada(lienzo) {
  const c = lienzo.getContext("2d");
  const W = 960, H = 540;
  lienzo.width = W; lienzo.height = H;
  const gato = document.createElement("canvas"); gato.width = 512; gato.height = 640;
  const g = gato.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ruta = (d, relleno, ancho = 0, borde = "#0d0812") => { const p = new Path2D(d); if (relleno) { c.fillStyle = relleno; c.fill(p); } if (ancho) { c.lineWidth = ancho; c.strokeStyle = borde; c.stroke(p); } };
  const rect = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const luz = (x, y, r, color) => { const d = c.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, color); d.addColorStop(1, "#0000"); c.fillStyle = d; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const texto = (t, x, y, fuente, color, brillo = 0, sombra = color) => { c.font = fuente; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = sombra; c.shadowBlur = brillo; c.fillStyle = color; c.fillText(t, x, y); c.shadowBlur = 0; };

  // lo que no cambia se dibuja una sola vez
  const fondo = document.createElement("canvas"); fondo.width = W; fondo.height = H;
  {
    const f = fondo.getContext("2d");
    const cielo = f.createLinearGradient(0, 0, 0, 300); cielo.addColorStop(0, "#080718"); cielo.addColorStop(1, "#3a2252");
    f.fillStyle = cielo; f.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { f.fillStyle = `rgba(255,240,220,${0.2 + azar(i) * 0.6})`; f.fillRect(azar(i + 1) * W, azar(i + 2) * 170, 1.6, 1.6); }
    f.fillStyle = "#f2e6bc"; f.shadowColor = "#f2e6bc"; f.shadowBlur = 40; f.beginPath(); f.arc(875, 66, 30, 0, 7); f.fill(); f.shadowBlur = 0;
    f.fillStyle = "#dccf9c"; for (const [x, y, r] of [[866, 60, 7], [884, 76, 5], [880, 54, 3]]) { f.beginPath(); f.arc(x, y, r, 0, 7); f.fill(); }
    // nubes que cruzan la luna
    for (const [x, y, w] of [[780, 82, 150], [905, 104, 110], [240, 44, 210], [560, 30, 160]]) for (let i = 0; i < 7; i++) { f.fillStyle = "#6a4a8a1c"; f.beginPath(); f.ellipse(x + (azar(i + x) - 0.5) * w, y + (azar(i + y) - 0.5) * 14, w * 0.28, 9 + azar(i) * 8, 0, 0, 7); f.fill(); }
    // la ciudad lejana
    for (let i = 0; i < 22; i++) { const x = i * 46 - 10, h = 190 + azar(i + 40) * 130; f.fillStyle = "#241a44"; f.fillRect(x, 400 - h, 42, h); if (i % 3 === 0) { f.fillRect(x + 20, 386 - h, 2, 16); f.fillStyle = "#ff5a78"; f.fillRect(x + 19, 383 - h, 4, 4); } f.fillStyle = "#c8a0d844"; for (let y = 410 - h; y < 340; y += 17) for (let k = 0; k < 3; k++) if (azar(i * 57 + y + k) > 0.8) f.fillRect(x + 7 + k * 12, y, 4, 6); }
    // edificios vecinos
    for (let i = 0; i < 9; i++) { const x = i * 112 - 20, h = 130 + azar(i + 9) * 150; f.fillStyle = "#171230"; f.fillRect(x, 380 - h, 104, h); for (let y = 390 - h; y < 340; y += 22) for (let k = 0; k < 4; k++) if (azar(i * 91 + y + k) > 0.72) { f.fillStyle = "#e8b860aa"; f.fillRect(x + 12 + k * 23, y, 9, 12); } }
  }

  function pinta(t) {
    c.drawImage(fondo, 0, 0);
    // un árbol pelado que se mece apenas
    const rama = (x, y, ang, largo, grosor, n) => { if (!n) return; const a = ang + Math.sin(t * 0.7 + n + x * 0.05) * 0.015, x2 = x + Math.cos(a) * largo, y2 = y + Math.sin(a) * largo; c.strokeStyle = "#0b0714"; c.lineWidth = grosor; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + 5, (y + y2) / 2, x2, y2); c.stroke(); rama(x2, y2, a - 0.55, largo * 0.74, grosor * 0.68, n - 1); rama(x2, y2, a + 0.42, largo * 0.68, grosor * 0.62, n - 1); };
    c.lineCap = "round"; rama(748, 478, -1.72, 78, 13, 6);
    // el teatro: ladrillo, cornisas y dos torres
    rect(62, 92, 600, 380, "#3c1a2c");
    c.strokeStyle = "#1c0a18"; c.lineWidth = 2;
    for (let y = 100; y < 470; y += 16) { c.beginPath(); c.moveTo(62, y); c.lineTo(662, y); c.stroke(); for (let x = 62 + ((y / 16) % 2) * 20; x < 662; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
    for (const x of [62, 622]) { rect(x - 8, 74, 56, 398, "#2a1230"); rect(x - 14, 66, 68, 14, "#b79a5b"); ruta(`M${x - 8} 66L${x + 20} 22L${x + 48} 66Z`, "#1b0e26", 3, "#b79a5b"); }
    rect(50, 88, 624, 12, "#b79a5b"); rect(50, 100, 624, 6, "#6f5f3a");
    for (let i = 0; i < 130; i++) rect(62 + Math.floor(azar(i) * 15) * 40, 106 + Math.floor(azar(i + 7) * 22) * 16, 38, 14, i % 3 ? "#5a26381f" : "#12060e4d");
    // hiedra seca en la esquina
    for (let i = 0; i < 70; i++) { const y = 470 - i * 4.6, x = 668 - azar(i + 3) * (52 - i * 0.5) + Math.sin(i * 0.4) * 7; c.fillStyle = i % 4 ? "#1e3a30" : "#2c5040"; c.beginPath(); c.ellipse(x, y, 7, 4.4, azar(i) * 6, 0, 7); c.fill(); }
    // gatos de piedra vigilando en las torres
    for (const x of [82, 642]) { ruta(`M${x - 15} 66q-3 -22 9 -27l-5 -15l10 8l12 -8l-4 16q12 6 9 26Z`, "#6a5f7a", 2.5); for (const k of [-1, 1]) { c.fillStyle = "#ffd040"; c.beginPath(); c.arc(x + k * 4.5, 42, 1.8, 0, 7); c.fill(); } }
    // ventanas altas: en una, unos ojos que a veces parpadean
    for (let i = 0; i < 5; i++) {
      const x = 132 + i * 106;
      ruta(`M${x} 176V128q26 -30 52 0v48Z`, i === 3 ? "#0c0714" : "#e8a84a", 4, "#b79a5b");
      if (i !== 3) { rect(x + 24, 110, 4, 66, "#5a2a18"); rect(x, 146, 52, 4, "#5a2a18"); luz(x + 26, 150, 52, "#ffb85022"); }
      else if ((t % 5) > 0.22) for (const k of [-1, 1]) { c.fillStyle = "#ffd040"; c.beginPath(); c.ellipse(x + 26 + k * 10, 150, 6, 4, 0, 0, 7); c.fill(); rect(x + 25 + k * 10, 147, 2, 7, "#17101c"); }
    }
    // cortinas y una silueta que pasa tras el vidrio
    for (let i = 0; i < 5; i++) if (i !== 3) { const x = 132 + i * 106; ruta(`M${x + 2} 130q14 16 6 44h-6ZM${x + 50} 130q-14 16 -6 44h6Z`, "#8a1e34"); }
    { const x = 132 + 106 + 26 + Math.sin(t * 0.35) * 34; c.save(); c.beginPath(); c.rect(240, 130, 48, 44); c.clip(); ruta(`M${x - 13} 178q-2 -22 7 -26l-2 -11l7 6l8 -6l-1 11q10 6 8 26Z`, "#2a1018"); c.restore(); }
    // letrero vertical en la torre
    rect(20, 118, 36, 176, "#0d0a1c"); c.strokeStyle = "#b79a5b"; c.lineWidth = 3; c.strokeRect(20, 118, 36, 176); rect(56, 134, 8, 4, "#b79a5b"); rect(56, 270, 8, 4, "#b79a5b");
    [..."TEATRO"].forEach((letra, i) => texto(letra, 38, 138 + i * 27, '22px "Anton", sans-serif', (Math.floor(t * 3) % 9) === i ? "#5a3a4a" : "#ffb0c8", 12, "#ff3a78"));
    // la marquesina con el 22.10 en neón (un foco flaquea)
    ruta("M104 196L620 196L648 306L76 306Z", "#16102a", 6, "#b79a5b");
    ruta("M120 208L604 208L626 294L98 294Z", "#0d0a1c", 2, "#6f5f3a");
    const falla = !quieto && (Math.sin(t * 31) > 0.96 && Math.sin(t * 2.3) > 0.4);
    texto("22.10", 362, 252, '92px "Anton", sans-serif', falla ? "#8a4a62" : "#ffd8e4", falla ? 0 : 28, "#ff3a78");
    texto("PROGRAMA DE", 180, 238, '15px "Special Elite", monospace', "#e9c880"); texto("MEDIANOCHE", 180, 260, '15px "Special Elite", monospace', "#e9c880");
    texto("ESTA NOCHE", 545, 238, '15px "Special Elite", monospace', "#e9c880"); texto("EMILIA", 545, 264, '24px "Anton", sans-serif', "#fff0cc", 10, "#ffb02a");
    for (let i = 0; i < 48; i++) {
      const arriba = i < 24, k = (i % 24) / 23, x = arriba ? 108 + k * 508 : 82 + k * 560, y = arriba ? 200 : 302, on = (i + Math.floor(t * 5)) % 4 !== 0;
      c.fillStyle = on ? "#fff0b8" : "#6a5a3a"; c.beginPath(); c.arc(x, y, on ? 4.2 : 3.4, 0, 7); c.fill(); if (on) luz(x, y, 14, "#ffc86055");
    }
    // toldo de franjas con borde de ondas y columnas de piedra
    for (let i = 0; i < 20; i++) { const x = 82 + i * 28; ruta(`M${x} 308h28v14q-14 16 -28 0Z`, i % 2 ? "#8a1e34" : "#e9dfc4", 1.5); }
    for (const x of [74, 230, 296, 418, 482, 638]) { rect(x, 326, 12, 146, "#7a6a80"); rect(x - 3, 322, 18, 8, "#b79a5b"); rect(x - 3, 466, 18, 8, "#b79a5b"); rect(x + 3, 332, 2, 132, "#4a3a54"); }
    // puertas del teatro con luz por la rendija
    for (const x of [96, 500]) {
      rect(x, 332, 128, 140, "#b79a5b"); rect(x + 6, 338, 56, 134, "#4a1424"); rect(x + 66, 338, 56, 134, "#4a1424");
      for (const dx of [14, 74]) { c.fillStyle = "#e8a84a"; c.beginPath(); c.arc(x + dx + 20, 376, 16, 0, 7); c.fill(); c.strokeStyle = "#b79a5b"; c.lineWidth = 4; c.stroke(); }
      rect(x + 62, 338, 4, 134, "#ffd890"); luz(x + 64, 470, 70, "#ffb85038");
    }
    // carteles
    for (const [x, t1, t2, color] of [[240, "LOS", "BIGOTES", "#1f5f5a"], [424, "NO", "PARPADEE", "#27356a"]]) {
      rect(x, 340, 64, 96, "#c9a44c"); rect(x + 4, 344, 56, 88, color);
      ruta(`M${x + 14} 392L${x + 14} 362L${x + 26} 372L${x + 38} 372L${x + 50} 362L${x + 50} 392Q${x + 32} 412 ${x + 14} 392Z`, "#17101c");
      for (const k of [-1, 1]) { c.fillStyle = "#ffc94a"; c.beginPath(); c.arc(x + 32 + k * 9, 385, 4.5, 0, 7); c.fill(); }
      texto(t1, x + 32, 414, '10px "Special Elite", monospace', "#f0e6cc"); texto(t2, x + 32, 425, '10px "Special Elite", monospace', "#f0e6cc");
    }
    // la taquilla, con Don Bigotes dentro
    ruta("M312 472V356q50 -46 100 0v116Z", "#1a0c20", 7, "#b79a5b");
    g.clearRect(0, 0, 512, 640);
    const cada = t % 9;
    dibujarPresentador(g, cada < 2 ? "picardia" : cada < 4 ? "habla" : "quieto", t, 0, (t % 3.7) < 0.12);
    c.save(); c.beginPath(); c.rect(318, 320, 88, 124); c.clip(); luz(362, 396, 70, "#ffb02a40"); c.drawImage(gato, 297, 330, 130, 162); c.restore();
    c.fillStyle = "#a8c8e81a"; ruta("M322 366L352 344L330 444L322 444Z", "#a8c8e826");
    rect(304, 442, 116, 12, "#b79a5b"); rect(312, 454, 100, 20, "#4a1424"); texto("TAQUILLA", 362, 465, '13px "Special Elite", monospace', "#ffd890");
    // escalones, cordón y banqueta
    rect(0, 472, W, 68, "#15101f"); rect(70, 472, 584, 8, "#5a3a4a"); rect(52, 480, 620, 8, "#3a2434");
    for (const x of [236, 300, 424, 488]) { rect(x - 2, 462, 4, 44, "#c9a44c"); c.fillStyle = "#e8c870"; c.beginPath(); c.arc(x, 460, 5, 0, 7); c.fill(); }
    ruta("M236 466Q268 486 300 466M424 466Q456 486 488 466", null, 5, "#8a1e34");
    luz(362, 500, 220, "#ffb85026");
    // la calle mojada refleja el neón
    for (let i = 0; i < 26; i++) { const y = 492 + (i % 8) * 6, x = 110 + azar(i + 60) * 500 + Math.sin(t * 1.6 + i) * 6; rect(x, y, 22 + azar(i) * 46, 2, ["#ff5a9655", "#ffc86048", "#a8b8ff33"][i % 3]); }
    // reja de hierro con puntas
    for (const [x0, x1] of [[0, 40], [682, 960]]) { rect(x0, 446, x1 - x0, 4, "#0b0712"); for (let x = x0 + 8; x < x1; x += 17) { rect(x, 434, 3, 46, "#0b0712"); ruta(`M${x - 3} 436l4.5 -11l4.5 11Z`, "#0b0712"); } }
    // murciélagos de papel
    for (let i = 0; i < 4; i++) { const x = ((t * (26 + i * 9) + i * 260) % 1100) - 70, y = 40 + i * 17 + Math.sin(t * 2 + i) * 9, a = Math.sin(t * 11 + i) * 6; ruta(`M${x} ${y}q6 ${-6 - a} 14 ${-a}q-5 0 -6 4q-4 -3 -8 1q-4 -4 -8 -1q-1 -4 -6 -4q8 ${a - 6} 14 ${a}Z`, "#0b0712"); }
    // farolas
    for (const x of [702]) { rect(x - 3, 296, 6, 180, "#17121f"); ruta(`M${x - 14} 296L${x + 14} 296L${x + 9} 268L${x - 9} 268Z`, "#ffe6a8", 3); luz(x, 284, 90, "#ffc86048"); }
    // un gato negro en la azotea, y niebla que pasa
    const cola = Math.sin(t * 1.8) * 12;
    ruta(`M540 88q-2 -32 18 -34l-2 -16l12 9l12 -9l-2 16q18 8 14 34Z`, "#0b0712");
    ruta(`M592 86q30 4 ${26 + cola * 0.3} -30`, null, 7, "#0b0712");
    for (const k of [-1, 1]) { c.fillStyle = "#ffd040"; c.beginPath(); c.arc(566 + k * 7, 60, 2.6, 0, 7); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = ((azar(i) * 1200 + t * (6 + i * 1.5)) % 1200) - 120; luz(x, 478 + azar(i + 4) * 50, 90 + azar(i + 2) * 60, "#b8a8d018"); }
  }

  return pinta;
}

export function crearPortada() {
  const pinta = crearFachada(document.querySelector("#fachada"));
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let antes = 0;
  const bucle = (ms) => {
    if (document.querySelector("#portada").hidden) return; // al entrar deja de dibujarse
    if (ms - antes > 80) { antes = ms; pinta(ms / 1000); }
    requestAnimationFrame(bucle);
  };
  pinta(1); if (!quieto) requestAnimationFrame(bucle);
}
