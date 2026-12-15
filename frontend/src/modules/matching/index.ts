import { createElement } from "react";
import type { Modulo } from "../types";
import { Candidatos } from "./pages/Candidatos";

export const matching: Modulo = {
  id: "matching",
  rutas: [{ path: "/pyme/vacantes/:vacanteId/candidatos", element: createElement(Candidatos) }],
};
export { ListaPymes } from "./components/ListaPymes";
export { TrabajosParaTi } from "./components/TrabajosParaTi";
export { FilaMatch } from "./components/FilaMatch";
export { guardarPerfil, perfilesGuardados } from "./registro";
