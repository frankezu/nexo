import { createElement } from "react";
import type { Modulo } from "../types";
import { Descubrir } from "./pages/Descubrir";

export const jovenes: Modulo = {
  id: "jovenes",
  nav: { label: "Descubrir", to: "/joven", lado: "joven" },
  rutas: [{ path: "/joven", element: createElement(Descubrir) }],
};
