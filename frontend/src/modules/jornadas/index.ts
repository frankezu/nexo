import { createElement } from "react";
import type { Modulo } from "../types";
import { Calendario } from "./pages/Calendario";

export const jornadas: Modulo = {
  id: "jornadas",
  nav: { label: "Mi calendario", to: "/joven/calendario", lado: "joven" },
  rutas: [{ path: "/joven/calendario", element: createElement(Calendario) }],
};
