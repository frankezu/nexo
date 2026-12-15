import { createElement } from "react";
import type { Modulo } from "../types";
import { Demanda } from "./pages/Demanda";

export const demanda: Modulo = {
  id: "demanda",
  nav: { label: "Demanda", to: "/pyme/demanda", lado: "pyme" },
  rutas: [{ path: "/pyme/demanda", element: createElement(Demanda) }],
};
