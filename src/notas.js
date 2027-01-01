// Los post-it que alguien fue dejando por el teatro: cada uno torcido a su manera.
import * as THREE from "three";
import { lienzo } from "./tinta.js";

const MENSAJES = [
  "Qué bueno que vino.", "Hoy le toca brillar.", "Respire: le va a salir precioso.", "Su risa se oye hasta las gradas.", "El sofá la estaba esperando.",
  "No hace falta ensayar ser usted.", "Alguien aquí se alegra mucho de verla.", "Tómese su tiempo.", "Ese peinado: diez de diez.", "Gracias por estar.",
  "Si se pone nerviosa, mire a los gatos.", "Hay café caliente. Y galletas.", "Es la mejor parte de esta noche.", "Siga las luces, no se pierde.",
  "Una sonrisa suya y sube el rating.", "Aquí se la quiere bien.", "Qué gusto coincidir con usted.", "Vuelva pronto, aunque no se haya ido.",
  "Los camarones la saludan.", "Nadie lo hace como usted.",
  "Este camerino le queda perfecto.", "Antes de salir: usted puede.", "Guardamos el mejor aplauso para usted.", "Qué bonita manera de ser.", "Hoy no hay respuestas equivocadas.", "Me hacía ilusión que leyera esto.",
];
const PAPEL = ["#ffe27a", "#ffb0c8", "#a8e8d0", "#d8b8ff", "#ffc890"];
const hechos = new Map();
function papel(i) {
  if (hechos.has(i)) return hechos.get(i);
  const t = lienzo(256, 256, (c) => {
    c.fillStyle = PAPEL[i % PAPEL.length]; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#00000014"; c.fillRect(0, 0, 256, 34); c.fillStyle = "#ffffff80"; c.fillRect(82, -6, 92, 30); // la cinta
    c.strokeStyle = "#5a3a2a22"; c.lineWidth = 1.5; for (let k = 0; k < 60; k++) { const x = (k * 97) % 256, y = (k * 61) % 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12, y + 3); c.stroke(); }
    c.fillStyle = "#b89a6055"; c.beginPath(); c.moveTo(256, 214); c.lineTo(214, 256); c.lineTo(256, 256); c.fill(); // la esquina doblada
    c.fillStyle = "#2a1a30"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '700 34px "Caveat", cursive';
    const renglones = []; let r = "";
    for (const p of MENSAJES[i % MENSAJES.length].split(" ")) { if (c.measureText(r + p).width > 210 && r) { renglones.push(r.trim()); r = ""; } r += p + " "; }
    renglones.push(r.trim());
    renglones.forEach((l, k) => c.fillText(l, 128, 140 + (k - (renglones.length - 1) / 2) * 40));
  });
  hechos.set(i, t); return t;
}
// lugares: [x, y, z, ry]; el número de mensaje va corriendo para que no se repitan
export function pegarNotas(padre, desde, lugares) {
  lugares.forEach(([x, y, z, ry], k) => {
    const i = desde + k, lado = 0.2 + ((i * 7) % 3) * 0.022;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ map: papel(i), color: 0xe8e0dc }));
    m.position.set(x, y, z); m.rotation.order = "YXZ"; m.rotation.set(0, ry, (((i * 37) % 11) - 5) * 0.045); padre.add(m);
  });
}
