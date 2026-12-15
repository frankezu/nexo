import { createElement } from "react";
import type { Modulo } from "../types";
import { Derechos } from "./pages/Derechos";

// El validador se usa al crear una vacante. Para el joven, la misma base legal es su asistente de derechos.
export const condiciones: Modulo = {
  id: "condiciones",
  nav: { label: "Asistente IA", to: "/joven/derechos", lado: "joven", destacado: true },
  rutas: [{ path: "/joven/derechos", element: createElement(Derechos) }],
};
export { ChequeoCondiciones, type Regla } from "./components/ChequeoCondiciones";
