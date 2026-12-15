import { createElement } from "react";
import type { Modulo } from "../types";
import { Descubrir } from "./pages/Descubrir";
import { PerfilJoven } from "./pages/Perfil";

export const jovenes: Modulo = {
  id: "jovenes",
  nav: { label: "Descubrir", to: "/joven", lado: "joven" },
  rutas: [
    { path: "/joven", element: createElement(Descubrir) },
    { path: "/joven/perfil", element: createElement(PerfilJoven) },
  ],
};
