// Materia pintada: ruido procedural que da grano, trama de tela y relieve de pincelada a un lienzo 2D.
const azar = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const ruido = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (azar(i, j) * (1 - s) + azar(i + 1, j) * s) * (1 - t) + (azar(i, j + 1) * (1 - s) + azar(i + 1, j + 1) * s) * t;
};

// tela: trama del lienzo; pincel: grosor del óleo; mancha: pigmento desigual
export function materia(c, { tela = 0.035, pincel = 0.2, mancha = 0.16 } = {}) {
  const { width: w, height: h } = c.canvas, img = c.getImageData(0, 0, w, h), p = img.data;
  const alto = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, giro = ruido(x / 60, y / 60) * 6;
    const trazo = ruido((x * Math.cos(giro) + y * Math.sin(giro)) / 16, (y * Math.cos(giro) - x * Math.sin(giro)) / 3.5);
    alto[y * w + x] = trazo * 0.7 + ((p[i] + p[i + 1] + p[i + 2]) / 765) * 0.5 + ruido(x / 2.5, y / 2.5) * 0.18;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const luz = (alto[Math.max(0, y - 1) * w + Math.max(0, x - 1)] - alto[Math.min(h - 1, y + 1) * w + Math.min(w - 1, x + 1)]) * pincel;
    const k = 1 + luz + (ruido(x / 34 + 5, y / 34) - 0.5) * mancha + (((x % 4 < 2) !== (y % 4 < 2) ? 1 : -1) * tela);
    p[i] *= k; p[i + 1] *= k; p[i + 2] *= k * (luz < 0 ? 1.04 : 1);
  }
  c.putImageData(img, 0, 0);
}
