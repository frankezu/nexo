import { createElement } from "react";
import type { Modulo } from "../types";
import { Pasaporte } from "./pages/Pasaporte";

export const pasaporte: Modulo = {
  id: "pasaporte",
  nav: { label: "Pasaporte", to: "/joven/pasaporte", lado: "joven" },
  rutas: [{ path: "/joven/pasaporte", element: createElement(Pasaporte) }],
};
