// Globo de diálogo anclado a quien habla: sigue su cabeza en pantalla, con su nombre y una cola que lo señala.
import * as THREE from "three";

export function crearGlobo(camara, alDecir) {
  const caja = document.createElement("div"), quien = document.createElement("small"), frase = document.createElement("p"), cola = document.createElement("i");
  caja.id = "globo"; caja.hidden = true; caja.setAttribute("role", "status"); caja.append(quien, frase, cola);
  document.body.append(caja);
  const p = new THREE.Vector3(), atras = new THREE.Vector3();
  let punto = null, queda = 0, de = null;
  const quitar = () => { caja.hidden = true; punto = null; de = null; };
  function colocar() {
    if (!punto) return;
    p.copy(punto()); const detras = atras.copy(p).applyMatrix4(camara.matrixWorldInverse).z > 0;
    p.project(camara);
    let x = ((p.x + 1) / 2) * innerWidth, y = ((1 - p.y) / 2) * innerHeight;
    if (detras) { x = x > innerWidth / 2 ? 0 : innerWidth; y = innerHeight * 0.45; }
    const w = caja.offsetWidth, h = caja.offsetHeight, m = 10;
    const izq = THREE.MathUtils.clamp(x - w / 2, m, innerWidth - w - m);
    const alto = THREE.MathUtils.clamp(y - h - 22, 52, innerHeight - h - 84);
    const fuera = detras || x < 0 || x > innerWidth;
    caja.style.transform = `translate(${Math.round(izq)}px, ${Math.round(alto)}px)`;
    caja.style.setProperty("--cola", THREE.MathUtils.clamp(x - izq, 24, w - 24) + "px");
    caja.classList.toggle("sin-cola", fuera || y - h - 22 < 30);
  }
  return {
    // id permite que otro turno no pise lo que se está leyendo
    decir(nombre, texto, donde, segundos = 7, id = "") {
      alDecir?.(nombre, texto);
      quien.textContent = nombre; frase.textContent = texto; punto = donde; queda = segundos; de = id;
      caja.hidden = false; caja.classList.remove("entra"); void caja.offsetWidth; caja.classList.add("entra"); colocar();
    },
    quitar,
    get de() { return de; },
    animar(dt) { if (!punto) return; if ((queda -= dt) < 0) return quitar(); colocar(); },
  };
}
