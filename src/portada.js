// La entrada: marquesina con sus focos y el pase de invitada.
import { dibujarPresentador } from "./presentador.js";
import { dibujarMiembro } from "./elenco.js";

export function crearPortada() {
  const pinta = (sel, w, h, f) => { const l = document.querySelector(sel); l.width = w; l.height = h; f(l.getContext("2d")); };
  pinta("#portada .anfitrion", 512, 640, (c) => dibujarPresentador(c, "senala", 0.3));
  pinta("#portada .gato-a", 384, 512, (c) => dibujarMiembro(c, 0));
  pinta("#portada .gato-b", 384, 512, (c) => dibujarMiembro(c, 12, "arriba"));
  const focos = document.querySelector("#portada .focos");
  for (let i = 0; i < 44; i++) {
    const b = document.createElement("i");
    // reparte los focos por el contorno de la marquesina
    const t = (i / 44) * 4, lado = Math.floor(t), k = (t - lado) * 100;
    const [x, y] = [[k, 0], [100, k], [100 - k, 100], [0, 100 - k]][lado];
    b.style.left = x + "%"; b.style.top = y + "%"; b.style.animationDelay = (i % 3) * 0.28 + "s";
    focos.append(b);
  }
}
