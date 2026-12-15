import { createElement } from "react";
import type { Modulo } from "../types";
import { Candidatos } from "./pages/Candidatos";

export const matching: Modulo = {
  id: "matching",
  rutas: [{ path: "/pyme/vacantes/:vacanteId/candidatos", element: createElement(Candidatos) }],
};
export { PymesAfines } from "./components/PymesAfines";
