// Iconos de línea, del mismo trazo.
const D = {
  cine: '<path d="M3 9h12v10H3z"/><path d="M15 13l6-3v8l-6-3"/><circle cx="7" cy="6" r="2.4"/><circle cx="12.5" cy="6" r="2.4"/>',
  libre: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  plano: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  saltar: '<path d="M5 5l8 7-8 7zM13 5l8 7-8 7z"/>',
  sonido: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 010 6M19 6a8 8 0 010 12"/>',
  mudo: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9l6 6M22 9l-6 6"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  rejilla: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  repetir: '<path d="M20 12a8 8 0 11-2.5-5.8M20 3v5h-5"/>',
  micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/>',
  alto: '<rect x="7" y="7" width="10" height="10"/>',
  enviar: '<path d="M3 11l18-8-6 18-3-7z"/><path d="M12 14l9-11"/>',
  guardar: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',
  pantalla: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>',
  sigue: '<path d="M9 5l7 7-7 7"/>',
};
export const icono = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[n]}</svg>`;
export function poner(boton, nombre, texto) {
  boton.innerHTML = icono(nombre); boton.classList.add("icono"); boton.title = texto; boton.setAttribute("aria-label", texto);
}
