// Copia a dist/ solo lo que el navegador necesita: ni el plan ni los bocetos quedan a la vista.
import { cpSync, rmSync, mkdirSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const f of ["index.html", "estilos.css", "grabar.html", "_headers", "og.jpg", "src"]) cpSync(f, "dist/" + f, { recursive: true });
