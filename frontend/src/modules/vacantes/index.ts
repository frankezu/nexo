import { createElement } from "react";
import type { Modulo } from "../types";
import { NuevaVacante } from "./pages/NuevaVacante";

export const vacantes: Modulo = {
  id: "vacantes",
  nav: { label: "Nueva vacante", to: "/pyme/vacantes/nueva", lado: "pyme" },
  rutas: [{ path: "/pyme/vacantes/nueva", element: createElement(NuevaVacante) }],
};
