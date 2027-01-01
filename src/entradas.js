// Las seis formas de entrar. Cada una tiene su paso, sus tomas, su luz, su música y su reacción.
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const PUERTA = V(-10.2, 0, 1.1), CENTRO = V(-3.3, 0, 1.1); // entra caminando de lado

// toma: [segundos, desde, hasta, mira (punto o "ella"), ángulo]
export const ENTRADAS = {
  baile: {
    nombre: "Bailando", nota: "Luces de colores, confeti y el público de pie.", paso: "baile", gesto: "baile", anda: 5, brinca: false,
    musica: "baile", luces: [0xc8486a, 0x4a78b8, 0xd8a850, 0x7a5aa8], publico: "fiesta", confeti: true,
    presenta: "Dicen que no camina: ¡baila!", remate: "¡Así se llega a un programa!",
    tomas: [[2.6, V(-2.4, 0.45, 2.6), V(-3, 0.5, 2.9), "ella", 48], [2.4, V(-7.2, 2.4, 2.6), V(-2.6, 2.2, 4), "ella", 44], [2, V(-3.2, 1.5, 3.4), V(-3.2, 1.45, 2.9), "ella", 36], [3, V(-0.2, 3.6, 5.6), V(-4, 3, 5.4), "ella", 52]],
  },
  seis: {
    nombre: "El 6-7", nota: "Golpes de cámara y un 6 7 gigante.", paso: "seis", gesto: "seis", anda: 5, brinca: false,
    musica: "seis", luces: [0x9ac870, 0xd8c860, 0x60b0a0], publico: "fiesta", rotulo: "6 7",
    presenta: "Me pidieron que no lo dijera… seis, ¡siete!", remate: "El público no va a parar en toda la noche.",
    tomas: [[1.2, V(-1.6, 1.4, 3.6), V(-1.8, 1.4, 3.5), "ella", 40], [1.2, V(-5, 1.1, 3.8), V(-4.8, 1.1, 3.7), "ella", 32], [1.2, V(-3.3, 0.35, 3.1), V(-3.3, 0.45, 3), "ella", 52], [1.2, V(-3.3, 1.6, 2.7), V(-3.3, 1.6, 2.55), "ella", 30], [2.4, V(-6.4, 1.8, 4), V(-1.4, 1.8, 4), "ella", 46], [3, V(-3.2, 2.6, 6.4), V(-3.2, 2, 4.6), "ella", 44]],
  },
  salto: {
    nombre: "Saltando", nota: "La cámara tiembla en cada brinco.", paso: "salto", gesto: "salto", anda: 4.6, brinca: true,
    musica: "salto", luces: [0xff8a3a, 0xffd860, 0xff5a96], publico: "fiesta", confeti: true, tiembla: true,
    presenta: "Agárrense, que viene con resortes.", remate: "Revisen el piso, por favor.",
    tomas: [[2.6, V(-2.2, 0.25, 3), V(-2.6, 0.3, 2.8), "ella", 56], [2.2, V(-7.4, 0.6, 2.4), V(-6, 0.6, 3.2), "ella", 50], [2.2, V(-3.2, 4.6, 3.8), V(-3.2, 4.2, 3.4), "ella", 46], [3, V(-1, 1.2, 4.6), V(-2.6, 1.3, 3.8), "ella", 46]],
  },
  seria: {
    nombre: "Seria", nota: "Todo a oscuras, un solo foco y nadie respira.", paso: null, gesto: "seria", anda: 7.5, brinca: false,
    musica: "seria", luces: [0x8aa0ff], oscuro: true, publico: "ooh", seria: true,
    presenta: "…Creo que acaba de bajar la temperatura.", remate: "Nadie se atrevió a toser.",
    tomas: [[3, V(-5.4, 0.22, 0.4), V(-5, 0.24, 0.8), "ella", 38], [3, V(-3.9, 1.2, 3.2), V(-3.6, 1.3, 2.6), "ella", 34], [2.6, V(-3.3, 1.52, 2.3), V(-3.3, 1.52, 1.9), "ella", 24], [3, V(-0.6, 2.4, 5), V(-1.2, 2.2, 4.4), "ella", 42]],
  },
  saludo: {
    nombre: "Saludando", nota: "Saluda a las gradas y los balcones.", paso: "saluda2", gesto: "saluda2", anda: 6, brinca: false,
    musica: "alegre", luces: [0xffc080, 0xff9ac0], publico: "aplauso",
    presenta: "Viene saludando a todos. A mí no, pero a todos.", remate: "Ya se ganó hasta al de la cámara.",
    tomas: [[3, V(-3.6, 2.4, 6.6), V(-3.4, 2.2, 5.8), "ella", 40], [2.4, V(-4.4, 1.5, 0), V(-5, 1.6, 0.6), V(-1, 1.2, 6), 56], [2.4, V(-1.4, 1.5, 3.4), V(-1.8, 1.5, 3), "ella", 36], [3, V(2, 3.4, 5.6), V(0, 3, 5), "ella", 48]],
  },
  diva: {
    nombre: "Como diva", nota: "Flashes, dorado y pose en medio del camino.", paso: null, gesto: "diva", anda: 7, brinca: false,
    musica: "diva", luces: [0xffd878, 0xffb0d0], publico: "ooh", flashes: true,
    presenta: "Sin fotos, sin fotos… bueno, una.", remate: "Los fotógrafos piden horas extra.",
    tomas: [[3, V(-2.6, 0.5, 2.8), V(-3, 0.7, 2.6), "ella", 46], [2.6, V(-6.6, 1.8, 2), V(-5.4, 1.7, 3), "ella", 38], [2.4, V(-3.3, 1.55, 2.5), V(-3.3, 1.55, 2.2), "ella", 28], [3, V(-0.8, 2, 5), V(-2.2, 1.9, 4.4), "ella", 44]],
  },
};
