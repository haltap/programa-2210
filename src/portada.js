// La entrada: la fachada del teatro a medianoche, con Don Bigotes en la taquilla y el libro de invitados.
import { dibujarPresentador } from "./presentador.js";

const azar = (n) => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

export function crearPortada() {
  const lienzo = document.querySelector("#fachada"), c = lienzo.getContext("2d");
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
    // edificios vecinos
    for (let i = 0; i < 9; i++) { const x = i * 112 - 20, h = 130 + azar(i + 9) * 150; f.fillStyle = "#171230"; f.fillRect(x, 380 - h, 104, h); for (let y = 390 - h; y < 340; y += 22) for (let k = 0; k < 4; k++) if (azar(i * 91 + y + k) > 0.72) { f.fillStyle = "#e8b860aa"; f.fillRect(x + 12 + k * 23, y, 9, 12); } }
  }

  function pinta(t) {
    c.drawImage(fondo, 0, 0);
    // el teatro: ladrillo, cornisas y dos torres
    rect(62, 92, 600, 380, "#3c1a2c");
    c.strokeStyle = "#1c0a18"; c.lineWidth = 2;
    for (let y = 100; y < 470; y += 16) { c.beginPath(); c.moveTo(62, y); c.lineTo(662, y); c.stroke(); for (let x = 62 + ((y / 16) % 2) * 20; x < 662; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
    for (const x of [62, 622]) { rect(x - 8, 74, 56, 398, "#2a1230"); rect(x - 14, 66, 68, 14, "#b79a5b"); ruta(`M${x - 8} 66L${x + 20} 22L${x + 48} 66Z`, "#1b0e26", 3, "#b79a5b"); }
    rect(50, 88, 624, 12, "#b79a5b"); rect(50, 100, 624, 6, "#6f5f3a");
    // ventanas altas: en una, unos ojos que a veces parpadean
    for (let i = 0; i < 5; i++) {
      const x = 132 + i * 106;
      ruta(`M${x} 176V128q26 -30 52 0v48Z`, i === 3 ? "#0c0714" : "#e8a84a", 4, "#b79a5b");
      if (i !== 3) { rect(x + 24, 110, 4, 66, "#5a2a18"); rect(x, 146, 52, 4, "#5a2a18"); luz(x + 26, 150, 52, "#ffb85022"); }
      else if ((t % 5) > 0.22) for (const k of [-1, 1]) { c.fillStyle = "#ffd040"; c.beginPath(); c.ellipse(x + 26 + k * 10, 150, 6, 4, 0, 0, 7); c.fill(); rect(x + 25 + k * 10, 147, 2, 7, "#17101c"); }
    }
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
    // farolas
    for (const x of [30, 702]) { rect(x - 3, 296, 6, 180, "#17121f"); ruta(`M${x - 14} 296L${x + 14} 296L${x + 9} 268L${x - 9} 268Z`, "#ffe6a8", 3); luz(x, 284, 90, "#ffc86048"); }
    // un gato negro en la azotea, y niebla que pasa
    const cola = Math.sin(t * 1.8) * 12;
    ruta(`M540 88q-2 -32 18 -34l-2 -16l12 9l12 -9l-2 16q18 8 14 34Z`, "#0b0712");
    ruta(`M592 86q30 4 ${26 + cola * 0.3} -30`, null, 7, "#0b0712");
    for (const k of [-1, 1]) { c.fillStyle = "#ffd040"; c.beginPath(); c.arc(566 + k * 7, 60, 2.6, 0, 7); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = ((azar(i) * 1200 + t * (6 + i * 1.5)) % 1200) - 120; luz(x, 478 + azar(i + 4) * 50, 90 + azar(i + 2) * 60, "#b8a8d018"); }
  }

  let antes = 0;
  const bucle = (ms) => {
    if (document.querySelector("#portada").hidden) return; // al entrar deja de dibujarse
    if (ms - antes > 80) { antes = ms; pinta(ms / 1000); }
    requestAnimationFrame(bucle);
  };
  pinta(1); if (!quieto) requestAnimationFrame(bucle);
}
