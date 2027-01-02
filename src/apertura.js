// La apertura del elenco, como el opening de una serie de medianoche: cortes al compás, siluetas,
// neón, lluvia y letras enormes. Se pinta en un solo lienzo que mide la pantalla, así nada se corta.
const NEON = [["#e89a2c", "#1f7a52", "#170c04"], ["#ffd06a", "#b8461c", "#1c0e05"], ["#c9701c", "#ffd890", "#120a03"], ["#2a8a5c", "#e8a83c", "#08140d"], ["#b8461c", "#ffc850", "#160a04"]]; // ámbar, ocre, cobre y verde
const GOLPE = 0.4; // segundos por pulso de la música

const lim = (v) => Math.max(0, Math.min(1, v));
const frena = (k) => 1 - (1 - lim(k)) ** 4;
const rebota = (k) => { const t = lim(k) - 1; return 1 + t * t * (2.7 * t + 1.7); };
const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export function apertura(caja, { fichas, arte, alTerminar, alPulso, alCorte }) {
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lienzo = document.createElement("canvas");
  lienzo.className = "op-cine"; lienzo.setAttribute("aria-label", "Apertura: el elenco de la noche"); caja.append(lienzo);
  const c = lienzo.getContext("2d");
  let W = 0, H = 0, u = 1, dpr = 1;
  const medir = () => {
    dpr = Math.min(1.5, devicePixelRatio || 1); W = caja.clientWidth || innerWidth; H = caja.clientHeight || innerHeight;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); u = Math.min(W / 16, H / 9);
  };
  medir(); addEventListener("resize", medir);

  const sombras = new Map();
  const silueta = (i, color) => {
    const clave = i + color;
    if (!sombras.has(clave)) {
      const o = arte(i), l = document.createElement("canvas"); l.width = o.width >> 1; l.height = o.height >> 1;
      const g = l.getContext("2d"); g.drawImage(o, 0, 0, l.width, l.height); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, l.width, l.height);
      sombras.set(clave, l);
    }
    return sombras.get(clave);
  };
  // un personaje: dos sombras de neón corridas y el dibujo encima, con los pies en (x, y)
  const figura = (i, x, y, alto, a, b, corre = 1, giro = 0, espejo = false) => {
    const o = arte(i), ancho = (alto * o.width) / o.height, d = alto * 0.022 * corre;
    c.save(); c.translate(x, y); c.rotate(giro); if (espejo) c.scale(-1, 1);
    c.globalAlpha = 0.9; c.drawImage(silueta(i, a), -ancho / 2 - d * 2.2, -alto + d, ancho, alto); c.drawImage(silueta(i, b), -ancho / 2 + d * 2.2, -alto - d, ancho, alto);
    c.globalAlpha = 1; c.drawImage(o, -ancho / 2, -alto, ancho, alto);
    c.restore();
  };
  // un texto que siempre cabe: si no, se encoge
  const letrero = (texto, x, y, px, max, { fuente = "Limelight", color = "#fff", sombra = null, alinear = "left", borde = null } = {}) => {
    c.save(); c.font = `${px}px "${fuente}", serif`;
    const w = c.measureText(texto).width; if (w > max) c.font = `${(px * max) / w}px "${fuente}", serif`;
    c.textAlign = alinear; c.textBaseline = "middle"; c.lineJoin = "round";
    if (sombra) { c.fillStyle = sombra; c.fillText(texto, x + px * 0.09, y + px * 0.09); }
    if (borde) { c.strokeStyle = borde; c.lineWidth = px * 0.16; c.strokeText(texto, x, y); }
    c.fillStyle = color; c.fillText(texto, x, y); c.restore();
  };
  const franja = (x0, x1, ancho, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + ancho, 0); c.lineTo(x1 + ancho, H); c.lineTo(x1, H); c.fill(); };
  const velocidad = (t, color, n = 40) => {
    c.strokeStyle = color;
    for (let i = 0; i < n; i++) { const y = azar(i) * H, x = ((azar(i + 90) * W * 2 + t * W * (1.4 + azar(i + 7))) % (W * 1.6)) - W * 0.3; c.lineWidth = 1 + azar(i + 3) * 3; c.globalAlpha = 0.15 + azar(i + 5) * 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - W * (0.08 + azar(i + 2) * 0.16), y); c.stroke(); }
    c.globalAlpha = 1;
  };
  const puntos = (x, y, w, h, color, paso) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = color; c.lineWidth = Math.max(1, paso * 0.22); for (let i = -h; i < w; i += paso * 0.8) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.stroke(); } c.restore(); }; // rayado de tinta
  const ciudad = (t, fondo, luz) => {
    c.fillStyle = fondo; c.fillRect(0, 0, W, H);
    // rejilla en fuga y dos hileras de edificios que pasan
    c.strokeStyle = luz; c.lineWidth = 1.5; c.globalAlpha = 0.35;
    for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * u * 0.3, H * 0.68); c.lineTo(W / 2 + i * u * 2.6, H); c.stroke(); }
    for (let j = 0; j < 7; j++) { const k = ((j / 7 + t * 0.7) % 1) ** 2, y = H * 0.68 + k * H * 0.32; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.globalAlpha = 1;
    for (const [vel, alto, tono, paso] of [[0.08, 0.42, "#ffffff12", 1.7], [0.2, 0.3, "#000000a8", 2.3]]) {
      const ancho = u * paso, corre = (t * W * vel) % ancho;
      for (let i = -1; i * ancho < W + ancho; i++) {
        const n = i + Math.floor((t * W * vel) / ancho), h = H * alto * (0.45 + azar(n * 3 + paso) * 0.75), x = i * ancho - corre;
        c.fillStyle = tono; c.fillRect(x, H * 0.68 - h, ancho * 0.86, h);
        c.fillStyle = azar(n) > 0.5 ? luz : "#ffd23f"; for (let v = 0; v < 6; v++) if (azar(n * 7 + v) > 0.45) c.fillRect(x + ancho * (0.14 + (v % 3) * 0.24), H * 0.68 - h + u * (0.3 + Math.floor(v / 3) * 0.5), ancho * 0.1, u * 0.16);
      }
    }
  };
  const lluvia = (t) => { c.strokeStyle = "#cfe6ff"; c.lineWidth = 1; c.globalAlpha = 0.28; for (let i = 0; i < 90; i++) { const x = azar(i + 40) * W * 1.2, y = (azar(i) * H + t * H * (1.6 + azar(i + 1))) % H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - u * 0.12, y + u * 0.6); c.stroke(); } c.globalAlpha = 1; };

  /* ---------- las escenas ---------- */
  const cuenta = (t) => {
    const n = Math.min(2, Math.floor(t / GOLPE)), k = (t % GOLPE) / GOLPE;
    c.fillStyle = ["#b8461c", "#1f7a52", "#e8a83c"][n]; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.rotate((1 - frena(k * 2)) * 0.5); c.scale(1.9 - frena(k * 1.6), 1.9 - frena(k * 1.6));
    letrero(String(3 - n), 0, 0, H * 0.72, W * 0.8, { color: "#160a04", alinear: "center" }); c.restore();
  };
  const titulo = (t, d) => {
    ciudad(t, "#160c05", "#e89a2c"); velocidad(t, "#b8461c", 26);
    const k = rebota(t / 0.5), tiembla = calma || t > 0.5 ? 0 : (azar(Math.floor(t * 60)) - 0.5) * u * 0.4;
    c.save(); c.translate(W / 2 + tiembla, H * 0.4); c.scale(k, k);
    for (const [dx, col] of [[-u * 0.14, "#1f7a52"], [u * 0.14, "#b8461c"], [0, "#fff3d0"]]) letrero("22.10", dx, 0, H * 0.4, W * 0.8, { color: col, alinear: "center" });
    c.restore();
    c.fillStyle = "#ffd23f"; c.fillRect(W / 2 - (W * 0.36) * frena((t - 0.45) * 3), H * 0.66, W * 0.72 * frena((t - 0.45) * 3), u * 0.9);
    if (t > 0.6) letrero("EL ELENCO DE LA NOCHE", W / 2, H * 0.66 + u * 0.46, u * 0.55, W * 0.68, { color: "#12061f", alinear: "center" });
    // tres siluetas cruzan corriendo, como en los créditos de antes
    for (let i = 0; i < 3; i++) figura(2 + i * 3, -u * 2 + ((t - 0.5 - i * 0.22) / (d - 0.7)) * (W + u * 5), H * 0.99 - Math.abs(Math.sin(t * 12 + i)) * u * 0.25, H * 0.24, "#e89a2c", "#1f7a52", 2.5, 0.08);
    lluvia(t);
  };
  // presentación estelar: media pantalla de color, figura enorme y el nombre que entra de golpe
  const estrella = (i, t, d, n) => {
    const [a, b, fondo] = NEON[n % NEON.length], f = fichas[i], lado = n % 2 ? -1 : 1, acerca = 1 + t * 0.035;
    ciudad(t + i, fondo, b);
    c.save(); c.translate(W / 2, H / 2); c.scale(lado, 1); c.translate(-W / 2, -H / 2);
    const k = frena(t / 0.35);
    franja(W * (1.1 - 0.62 * k), W * (0.98 - 0.72 * k), W * 0.7, a); franja(W * (1.05 - 0.66 * k), W * (0.93 - 0.76 * k), u * 0.35, "#fff3d0"); franja(W * (0.99 - 0.69 * k), W * (0.87 - 0.79 * k), u * 0.18, b);
    puntos(W * 0.5, H * 0.45, W * 0.5, H * 0.55, "#00000040", u * 0.36);
    c.restore();
    velocidad(t, "#ffffff", 22);
    const x = W * (0.5 + lado * (0.22 + (1 - frena(t / 0.4)) * 0.6));
    { const o = arte(i), alto = H * 1.6, ancho = (alto * o.width) / o.height; c.globalAlpha = 0.22; c.drawImage(silueta(i, b), x - lado * W * 0.1 - lado * t * u * 0.5 - ancho / 2, H * 1.55 - alto, ancho, alto); c.globalAlpha = 1; } // su sombra gigante detrás
    figura(i, H > W * 1.1 ? W * (0.5 + (1 - frena(t / 0.4)) * 0.8 * lado) : x, H > W * 1.1 ? H * 0.64 : H * 1.02, (H > W * 1.1 ? Math.min(H * 0.58, W * 1.25) : H * 0.9) * acerca, a, b, 1 + (1 - k) * 4, (1 - k) * 0.22 * lado, false);
    const alta = H > W * 1.1; if (alta) { c.fillStyle = "#0a0610cc"; c.fillRect(0, H * 0.62, W, H * 0.36); }
    const xt = lado > 0 ? W * 0.05 : W * 0.95, al = lado > 0 ? "left" : "right", entra = (x0, r) => x0 - lado * (1 - rebota((t - r) / 0.35)) * W * 0.6, max = alta ? W * 0.9 : W * 0.46, alt = alta ? Math.min(H * 0.6, W * 1.1) : H, sube = alta ? H * 0.46 : 0;
    letrero(String(n + 1).padStart(2, "0"), entra(xt, 0), sube + alt * 0.27, alt * 0.2, max, { color: "transparent", borde: a, alinear: al });
    const palabras = f.nombre.toUpperCase().split(" "), filas = palabras.length > 2 ? [palabras.slice(0, -1).join(" "), palabras.at(-1)] : palabras;
    filas.forEach((p, j) => letrero(p, entra(xt, 0.06 + j * 0.07), sube + alt * (0.42 + j * 0.17), alt * 0.17, max, { color: "#fff3d0", sombra: b, borde: "#0a0610", alinear: al }));
    const yo = sube + alt * (0.42 + filas.length * 0.17);
    c.fillStyle = "#0a0610"; const ancho = max * frena((t - 0.22) * 4); c.fillRect(lado > 0 ? xt - u * 0.1 : xt + u * 0.1 - ancho, yo - u * 0.36, ancho, u * 0.72);
    if (t > 0.34) letrero(f.oficio.toUpperCase().slice(0, Math.floor((t - 0.34) * 90)), lado > 0 ? xt + u * 0.1 : xt - u * 0.1, yo, (alta ? 1.5 : 1) * u * 0.42, max - u * 0.3, { fuente: "Special Elite", color: a, alinear: al });
    if (f.dato && t > 0.8) letrero("“" + f.dato + "”", xt, yo + u * 0.8, (alta ? 1.5 : 1) * u * 0.36, max, { fuente: "Special Elite", color: "#fff3d0", borde: "#0a0610", alinear: al });
    lluvia(t);
  };
  // tres a la vez: viñetas inclinadas que caen una detrás de otra
  const tercia = (lista, t, d, n) => {
    c.fillStyle = "#05030c"; c.fillRect(0, 0, W, H);
    if (H > W * 1.1) return pila(lista, t, n);
    const w = W / lista.length, sesgo = u * 0.9 * (n % 2 ? -1 : 1);
    lista.forEach((i, j) => {
      const [a, b, fondo] = NEON[(n + j) % NEON.length], k = frena((t - j * GOLPE * 0.5) / 0.28);
      if (k <= 0) return;
      const x = j * w, dy = (1 - k) * H * (j % 2 ? 1 : -1);
      c.save(); c.translate(0, dy);
      c.beginPath(); c.moveTo(x + sesgo + 5, 0); c.lineTo(x + w + sesgo - 5, 0); c.lineTo(x + w - sesgo - 5, H); c.lineTo(x - sesgo + 5, H); c.closePath();
      c.save(); c.clip();
      c.fillStyle = j % 2 ? fondo : a; c.fillRect(x - u, 0, w + u * 2, H);
      c.globalAlpha = 0.5; franja(x + w * 0.2 + Math.sin(t * 3 + j) * u * 0.4, x - w * 0.1, w * 0.4, b); c.globalAlpha = 1;
      puntos(x - u, H * 0.4, w + u * 2, H * 0.6, "#00000038", u * 0.34);
      velocidad(t + j, "#ffffff", 8);
      figura(i, x + w / 2, H * 1.03 + Math.abs(Math.sin((t + j * 0.13) * (Math.PI / GOLPE))) * u * 0.18, Math.min(H * 0.82, w * 1.75) * (1 + t * 0.05), j % 2 ? a : "#fff3d0", b, 1.2, Math.sin(t * 5 + j * 2) * 0.03, j === 2);
      c.restore();
      c.strokeStyle = "#fff3d0"; c.lineWidth = 3; c.stroke();
      const y = H * (j % 2 ? 0.9 : 0.1);
      c.fillStyle = "#0a0610"; c.fillRect(x + w * 0.06, y - u * 0.52, w * 0.88, u * 1.04);
      letrero(fichas[i].nombre.toUpperCase(), x + w / 2, y - u * 0.14, u * 0.52, w * 0.82, { color: "#fff3d0", alinear: "center" });
      letrero(fichas[i].oficio, x + w / 2, y + u * 0.3, u * 0.28, w * 0.82, { fuente: "Special Elite", color: a, alinear: "center" });
      c.restore();
    });
  };
  const pila = (lista, t, n) => {
    const h = H / lista.length;
    lista.forEach((i, j) => {
      const [a, b, fondo] = NEON[(n + j) % NEON.length], k = frena((t - j * GOLPE * 0.5) / 0.28);
      if (k <= 0) return;
      const y = j * h, dx = (1 - k) * W * (j % 2 ? 1 : -1), izq = j % 2 === 0;
      c.save(); c.translate(dx, 0); c.beginPath(); c.rect(0, y + 3, W, h - 6); c.clip();
      c.fillStyle = j % 2 ? fondo : a; c.fillRect(0, y, W, h);
      puntos(W * 0.4, y, W * 0.6, h, "#00000038", u * 0.6); velocidad(t + j, "#ffffff", 8);
      figura(i, W * (izq ? 0.28 : 0.72), y + h * 1.12, h * 1.08, j % 2 ? a : "#fff3d0", b, 1.2, Math.sin(t * 5 + j * 2) * 0.03);
      const x = izq ? W * 0.95 : W * 0.05, al = izq ? "right" : "left";
      letrero(fichas[i].nombre.toUpperCase(), x, y + h * 0.42, h * 0.18, W * 0.44, { color: "#fff3d0", borde: "#0a0610", alinear: al });
      letrero(fichas[i].oficio, x, y + h * 0.62, h * 0.1, W * 0.44, { fuente: "Special Elite", color: "#fff3d0", borde: "#0a0610", alinear: al });
      c.restore();
    });
  };
  // todos de golpe, antes de la foto
  const final = (t) => {
    ciudad(t, "#170c04", "#e89a2c"); velocidad(t, "#ffd890", 30);
    const n = fichas.length, filas = 2, porFila = Math.ceil(n / filas);
    for (let i = 0; i < n; i++) { const f = Math.floor(i / porFila), k = rebota((t - i * 0.025) / 0.3); if (k > 0) figura(i, ((i % porFila) + 0.5) * (W / porFila) + f * u * 0.25, H * (0.66 + f * 0.32) + (1 - k) * H * 0.4, Math.min(H * 0.34, (W / porFila) * 1.6), NEON[i % 5][0], NEON[i % 5][1], 0.7); }
    c.fillStyle = "#0a0610"; c.fillRect(0, H * 0.05, W * frena(t * 3), u * 1.5);
    letrero("ESTA NOCHE, A LAS 22:10", W / 2, H * 0.05 + u * 0.75, u * 0.9, W * 0.9 * frena(t * 3) + 1, { color: "#ffd23f", alinear: "center" });
  };

  /* ---------- otras maneras de presentarse, para que ninguna se repita seguida ---------- */
  const vertical = () => H > W * 1.1;
  const rectangulo = (x, y, w, h, relleno, filo = "#140b06", g = u * 0.12) => { c.fillStyle = relleno; c.fillRect(x, y, w, h); c.strokeStyle = filo; c.lineWidth = g; c.strokeRect(x, y, w, h); };
  const retrato = (i, x, y, w, h, fondo, llena = 1.5) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = fondo; c.fillRect(x, y, w, h); puntos(x, y + h * 0.35, w, h * 0.65, "#00000050", u * 0.3); const o = arte(i), ancho = w * llena, alto = (ancho * o.height) / o.width; c.drawImage(o, x + (w - ancho) / 2, y + h * 0.06, ancho, alto); c.restore(); };
  // el tablero del detective: foto con tachuela, hilo rojo y sello
  const expediente = (i, t) => {
    const f = fichas[i], alta = vertical();
    c.fillStyle = "#5a3a1c"; c.fillRect(0, 0, W, H);
    for (let k = 0; k < 420; k++) { c.fillStyle = k % 2 ? "#00000040" : "#ffd8902a"; c.fillRect(azar(k) * W, azar(k + 500) * H, 3, 3); }
    for (let k = 0; k < 5; k++) { c.save(); c.translate(W * (0.1 + azar(k + 20) * 0.8), H * (0.1 + azar(k + 30) * 0.8)); c.rotate((azar(k) - 0.5) * 0.7); rectangulo(-u * 1.2, -u * 0.8, u * 2.4, u * 1.6, "#c8b080"); for (let l = 0; l < 5; l++) { c.fillStyle = "#5a4020"; c.fillRect(-u, -u * 0.55 + l * u * 0.25, u * (1.2 + azar(k * 7 + l) * 0.8), u * 0.06); } c.restore(); }
    const pw = alta ? W * 0.62 : H * 0.62, ph = pw * 1.18, px = alta ? W * 0.5 : W * 0.28, py = alta ? H * 0.34 : H * 0.5, cae = rebota(t / 0.4);
    c.save(); c.translate(px, py - (1 - cae) * H); c.rotate(-0.07 + (1 - cae) * 0.5);
    c.fillStyle = "#00000066"; c.fillRect(-pw / 2 + u * 0.3, -ph / 2 + u * 0.3, pw, ph);
    rectangulo(-pw / 2, -ph / 2, pw, ph, "#f0e2bc");
    retrato(i, -pw / 2 + u * 0.25, -ph / 2 + u * 0.25, pw - u * 0.5, ph - u * 1.5, "#3a2412");
    letrero(f.nombre, 0, ph / 2 - u * 0.62, u * 0.75, pw * 0.9, { fuente: "Caveat", color: "#140b06", alinear: "center" });
    rectangulo(-u * 0.25, -ph / 2 - u * 0.25, u * 0.5, u * 0.5, "#b8261c"); c.restore();
    const tx = alta ? W * 0.5 : W * 0.72, ty = alta ? H * 0.68 : H * 0.36;
    c.strokeStyle = "#c0281c"; c.lineWidth = u * 0.07; c.beginPath(); c.moveTo(px, py - ph / 2); c.lineTo(px + (tx - px) * frena((t - 0.25) * 2.5), py - ph / 2 + (ty - u - py + ph / 2) * frena((t - 0.25) * 2.5)); c.stroke();
    const ancho = alta ? W * 0.86 : W * 0.42, entra = (1 - frena((t - 0.2) * 3)) * W;
    c.save(); c.translate(entra, 0); rectangulo(tx - ancho / 2, ty - u, ancho, u * 3.6, "#e4d2a4");
    letrero("EXPEDIENTE " + String(i + 1).padStart(2, "0"), tx, ty - u * 0.35, u * 0.5, ancho * 0.9, { fuente: "Special Elite", color: "#8a2414", alinear: "center" });
    letrero(f.nombre.toUpperCase(), tx, ty + u * 0.65, u * 1.15, ancho * 0.9, { fuente: "Rye", color: "#140b06", alinear: "center" });
    letrero(f.oficio.slice(0, Math.max(0, Math.floor((t - 0.45) * 60))), tx, ty + u * 1.75, u * 0.52, ancho * 0.9, { fuente: "Special Elite", color: "#3a2412", alinear: "center" }); c.restore();
    if (t > 0.8) { const k = 2 - frena((t - 0.8) * 6); c.save(); c.translate(tx + ancho * 0.18, ty + u * 3.4); c.rotate(-0.2); c.scale(k, k); c.globalAlpha = 0.85; c.strokeStyle = "#b8261c"; c.lineWidth = u * 0.14; c.strokeRect(-u * 2.6, -u * 0.6, u * 5.2, u * 1.2); letrero("SIN COARTADA", 0, 0, u * 0.7, u * 4.8, { fuente: "Special Elite", color: "#b8261c", alinear: "center" }); c.restore(); }
  };
  // la marquesina de un cine viejo, con sus focos corriendo
  const marquesina = (i, t) => {
    const f = fichas[i], alta = vertical();
    c.fillStyle = "#140b05"; c.fillRect(0, 0, W, H);
    for (let k = 0; k < 2; k++) { const x = k ? W : 0, s2 = k ? -1 : 1, abre = frena(t * 2); c.save(); c.translate(x - s2 * abre * W * 0.16, 0); c.scale(s2, 1); for (let p = 0; p < 6; p++) { c.fillStyle = p % 2 ? "#5a1c0c" : "#842c12"; c.fillRect(p * W * 0.05, 0, W * 0.05, H); } c.restore(); }
    c.fillStyle = "#ffd89022"; c.beginPath(); c.moveTo(W * 0.5 + Math.sin(t * 2) * u, -u); c.lineTo(W * 0.82, H); c.lineTo(W * 0.18, H); c.fill();
    figura(i, W / 2 + Math.sin(t * 5) * u * 0.25, H * (alta ? 0.74 : 0.86) - Math.abs(Math.sin(t * 7.85)) * u * 0.3, Math.min(H * 0.56, W * 1.1), "#e89a2c", "#1f7a52", 0.8);
    const w = Math.min(W * 0.86, u * 13), x = (W - w) / 2, y = H * 0.035;
    rectangulo(x, y, w, u * 1.9, "#f0e2bc", "#c9a44c", u * 0.22);
    letrero(f.nombre.toUpperCase(), W / 2, y + u * 0.98, u * 1.25, w * 0.9, { fuente: "Rye", color: "#8a2414", alinear: "center" });
    for (let k = 0; k < 22; k++) for (const yy of [y - u * 0.06, y + u * 1.96]) { c.fillStyle = (k + Math.floor(t * 10)) % 3 ? "#7a5a20" : "#fff0b0"; c.save(); c.translate(x + (k + 0.5) * (w / 22), yy); c.rotate(0.785); c.fillRect(-u * 0.09, -u * 0.09, u * 0.18, u * 0.18); c.restore(); }
    rectangulo(x + w * 0.1, H * 0.86, w * 0.8, u * 0.95, "#160c05", "#c9a44c");
    letrero("FUNCIÓN ÚNICA · " + f.oficio, W / 2, H * 0.86 + u * 0.5, u * 0.46, w * 0.74, { fuente: "Special Elite", color: "#ffd890", alinear: "center" });
  };
  // extra, extra: sale en primera plana girando
  const periodico = (i, t) => {
    const f = fichas[i], k = frena(t / 0.45), pw = Math.min(W * 0.9, H * 1.35), ph = Math.min(H * 0.92, pw * 1.3);
    c.fillStyle = "#1c1006"; c.fillRect(0, 0, W, H); velocidad(t, "#e8a83c", 30);
    c.save(); c.translate(W / 2, H / 2); c.rotate((1 - k) * 9 - 0.035); c.scale(0.15 + 0.85 * k + t * 0.012, 0.15 + 0.85 * k + t * 0.012);
    rectangulo(-pw / 2, -ph / 2, pw, ph, "#e4d2a4");
    letrero("EL MAULLIDO", 0, -ph * 0.4, ph * 0.12, pw * 0.9, { fuente: "Playfair Display", color: "#140b06", alinear: "center" });
    for (const y of [-0.32, -0.3]) { c.fillStyle = "#140b06"; c.fillRect(-pw * 0.45, ph * y, pw * 0.9, ph * 0.007); }
    letrero("¡" + f.nombre.toUpperCase() + " EN ESCENA!", 0, -ph * 0.22, ph * 0.11, pw * 0.9, { fuente: "Anton", color: "#140b06", alinear: "center" });
    const fw = pw * 0.46, fh = ph * 0.6; retrato(i, -pw * 0.45, -ph * 0.14, fw, fh, "#9a7a44", 1.3); c.strokeStyle = "#140b06"; c.lineWidth = u * 0.08; c.strokeRect(-pw * 0.45, -ph * 0.14, fw, fh);
    for (let l = 0; l < 17; l++) { c.fillStyle = "#5a4526"; c.fillRect(pw * 0.06, -ph * 0.1 + l * ph * 0.033, pw * (0.39 - azar(l + i) * 0.08), ph * 0.011); }
    letrero(f.oficio, pw * 0.255, ph * 0.31, ph * 0.055, pw * 0.4, { fuente: "Special Elite", color: "#8a2414", alinear: "center" });
    c.restore();
  };
  // cara a cara: dos en pantalla partida
  const duelo = ([i, j], t) => {
    const alta = vertical();
    [[i, -1, "#842c12"], [j, 1, "#17442e"]].forEach(([q, k, col]) => {
      const entra = k * (1 - frena(t / 0.3)) * W;
      c.save(); c.translate(entra, 0); c.beginPath();
      if (k < 0) { c.moveTo(0, 0); c.lineTo(W * 0.58, 0); c.lineTo(W * 0.42, H); c.lineTo(0, H); } else { c.moveTo(W * 0.58, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(W * 0.42, H); }
      c.closePath(); c.clip(); c.fillStyle = col; c.fillRect(0, 0, W, H); puntos(0, H * 0.4, W, H * 0.6, "#00000055", u * 0.5); velocidad(t + q, "#ffd890", 12);
      figura(q, W * (0.5 + k * 0.26), H * 1.04, Math.min(H * 0.86, W * 0.9) * (1 + t * 0.05), "#ffd06a", "#160a04", 1.4, k * 0.04, k > 0);
      const y = alta ? H * (k < 0 ? 0.1 : 0.2) : H * 0.12;
      letrero(fichas[q].nombre.toUpperCase(), W * (0.5 + k * 0.27), y, u * 0.95, W * 0.4, { fuente: "Bangers", color: "#fff3d0", borde: "#160a04", alinear: "center" });
      letrero(fichas[q].oficio, W * (0.5 + k * 0.27), y + u * 0.85, u * 0.42, W * 0.4, { fuente: "Special Elite", color: "#ffd890", borde: "#160a04", alinear: "center" });
      c.restore();
    });
    c.strokeStyle = "#fff3d0"; c.lineWidth = u * 0.2; c.beginPath(); c.moveTo(W * 0.58, 0); c.lineTo(W * 0.42, H); c.stroke();
    if (t > 0.5) { const k = rebota((t - 0.5) / 0.3); c.save(); c.translate(W / 2, H / 2); c.scale(k, k); letrero("VS", 0, 0, u * 2.6, u * 5, { fuente: "Bangers", color: "#ffc850", borde: "#160a04", alinear: "center" }); c.restore(); }
  };
  // una tira de película que corre, con un cuadro por artista
  const pelicula = (lista, t) => {
    const alta = vertical(), fw = alta ? W * 0.62 : Math.min(W * 0.28, H * 0.6), fh = alta ? H * 0.24 : H * 0.66, paso = (alta ? fh : fw) + u * 0.5;
    c.fillStyle = "#3a2410"; c.fillRect(0, 0, W, H); puntos(0, 0, W, H, "#00000040", u * 0.6);
    c.save(); c.translate(W / 2, H / 2); c.rotate(alta ? 0.04 : -0.05);
    const corre = (1 - frena(t / 0.5)) * paso * 3 - t * u * 0.5;
    if (alta) c.fillStyle = "#0c0603", c.fillRect(-fw / 2 - u * 1.4, -H, fw + u * 2.8, H * 2); else c.fillStyle = "#0c0603", c.fillRect(-W, -fh / 2 - u * 1.4, W * 2, fh + u * 2.8);
    for (let k = -18; k <= 18; k++) for (const s2 of [-1, 1]) { const a = k * u * 0.8 + corre; c.fillStyle = "#e4d2a4"; if (alta) c.fillRect(s2 * (fw / 2 + u * 0.75) - u * 0.2, a, u * 0.4, u * 0.45); else c.fillRect(a, s2 * (fh / 2 + u * 0.75) - u * 0.2, u * 0.45, u * 0.4); }
    lista.forEach((q, j) => {
      const d = (j - (lista.length - 1) / 2) * paso + corre, x = alta ? -fw / 2 : d - fw / 2, y = alta ? d - fh / 2 : -fh / 2;
      retrato(q, x, y, fw, fh, NEON[j % 5][0], alta ? 0.7 : 1.1);
      rectangulo(x + fw * 0.06, y + fh - u * 1.15, fw * 0.88, u * 0.95, "#160c05", "#c9a44c", u * 0.06);
      letrero(fichas[q].nombre.toUpperCase(), x + fw / 2, y + fh - u * 0.68, u * 0.52, fw * 0.8, { color: "#fff3d0", alinear: "center" });
    });
    c.restore();
    letrero("TAMBIÉN ACTÚAN", W / 2, H * 0.07, u * 0.75, W * 0.9, { fuente: "Rye", color: "#ffd890", borde: "#160a04", alinear: "center" });
  };

  /* ---------- el guion ---------- */
  const guion = [[GOLPE * 3, cuenta], [GOLPE * 6, titulo]];
  let n = 0;
  for (let i = 0; i < 2; i++, n++) { const m = n; guion.push([GOLPE * 6, (t, d) => estrella(i, t, d, m)]); }
  const resto = fichas.map((_, i) => i).slice(2);
  // cada quien entra distinto: tablero de detective, cara a cara, marquesina, portada, tira de cine y viñetas
  const cola = [...resto], saca = (k) => cola.splice(0, k);
  const turnos = [[5, expediente, 1], [5, duelo, 2], [4, marquesina, 1], [4, periodico, 1], [5, pelicula, 3], [3, estrella, 1], [4, tercia, 3], [5, duelo, 2], [4, expediente, 1], [5, pelicula, 3], [4, marquesina, 1]];
  for (let k = 0; cola.length; k++) {
    let [pulsos, escena2, cuantos] = turnos[k % turnos.length];
    const lista = saca(cuantos), m = n++;
    if (lista.length < cuantos) { if (escena2 === duelo) escena2 = marquesina; }
    guion.push([GOLPE * pulsos, cuantos === 1 || (escena2 === marquesina) ? (t, d) => (escena2 === estrella ? estrella(lista[0], t, d, m) : escena2(lista[0], t)) : escena2 === tercia ? (t, d) => tercia(lista, t, d, m) : (t) => escena2(lista, t)]);
  }
  guion.push([GOLPE * 7, final]);

  let escena = 0, desde = 0, antes = null, reloj = 0, pulso = -1, vivo = true;
  const pintar = (t) => {
    const [d, f] = guion[escena];
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = lim(t / 0.22), sacude = calma || escena === 0 ? 0 : (1 - k) * u * 0.25;
    c.fillStyle = "#05030c"; c.fillRect(0, 0, W, H);
    c.save(); c.translate((azar(reloj * 61) - 0.5) * sacude, (azar(reloj * 47) - 0.5) * sacude); f(t, d); c.restore();
    // corte: destello y rebanadas corridas
    if (!calma && escena > 0 && t < 0.16) {
      for (let i = 0; i < 6; i++) { const y = azar(i + escena) * H, h = H * (0.02 + azar(i * 5 + escena) * 0.07); c.drawImage(lienzo, 0, y * dpr, W * dpr, h * dpr, (azar(i * 9 + escena) - 0.5) * u * 3 * (1 - t / 0.16), y, W, h); }
      c.fillStyle = `rgba(255,255,255,${0.45 * (1 - t / 0.16)})`; c.fillRect(0, 0, W, H);
    }
    c.fillStyle = "#00000030"; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
    c.fillStyle = "#0a0610"; c.fillRect(0, 0, W, H * 0.018); c.fillRect(0, H * 0.982, W, H * 0.018);
  };
  const cuadro = (ms) => {
    if (!vivo) return;
    if (!lienzo.isConnected) return parar();
    antes ??= ms; reloj += Math.min(0.06, (ms - antes) / 1000); antes = ms;
    const p = Math.floor(reloj / GOLPE); if (p !== pulso) { pulso = p; alPulso?.(p); }
    if (reloj - desde >= guion[escena][0]) { desde += guion[escena][0]; escena++; if (escena >= guion.length) { parar(); return alTerminar(); } if (escena > 1) alCorte?.(); }
    pintar(reloj - desde);
    requestAnimationFrame(cuadro);
  };
  const parar = () => { vivo = false; removeEventListener("resize", medir); };
  lienzo.onclick = () => { reloj = desde + guion[escena][0]; }; // un toque: siguiente corte
  requestAnimationFrame(cuadro);
  return { parar, ver(s) { let a = 0, i = 0; while (i < guion.length - 1 && s >= a + guion[i][0]) a += guion[i++][0]; escena = i; desde = a; reloj = s; pintar(s - a); }, duracion: guion.reduce((a, g) => a + g[0], 0) };
}
