import { createElement } from "react";
import type { Modulo } from "../types";
import { PanelPyme } from "./pages/PanelPyme";

export const pymes: Modulo = {
  id: "pymes",
  nav: { label: "Panel", to: "/pyme", lado: "pyme" },
  rutas: [{ path: "/pyme", element: createElement(PanelPyme) }],
};
