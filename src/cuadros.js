// Cada postura se dibuja una sola vez y se guarda como textura; las más viejas se sueltan.
import * as THREE from "three";

export function guardaCuadros(ancho, alto, escala, limite = 48) {
  const hechos = new Map();
  return (clave, dibujar) => {
    let t = hechos.get(clave);
    if (t) hechos.delete(clave);
    else {
      const l = document.createElement("canvas"); l.width = ancho * escala; l.height = alto * escala;
      const c = l.getContext("2d"); c.scale(escala, escala); dibujar(c);
      t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    }
    hechos.set(clave, t);
    if (hechos.size > limite) { const vieja = hechos.keys().next().value; hechos.get(vieja).dispose(); hechos.delete(vieja); }
    return t;
  };
}
