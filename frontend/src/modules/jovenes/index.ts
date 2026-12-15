import { createElement } from "react";
import type { Modulo } from "../types";
import { Descubrir } from "./pages/Descubrir";
import { InicioJoven } from "./pages/InicioJoven";
import { PerfilJoven } from "./pages/Perfil";

/** Portada del joven: el camino que parte en Descubrir. */
export const inicioJoven: Modulo = {
  id: "inicio-joven",
  nav: { label: "Mi camino", to: "/joven", lado: "joven" },
  rutas: [{ path: "/joven", element: createElement(InicioJoven) }],
};

export const jovenes: Modulo = {
  id: "jovenes",
  nav: { label: "Descubrir", to: "/joven/descubrir", lado: "joven" },
  rutas: [
    { path: "/joven/descubrir", element: createElement(Descubrir) },
    { path: "/joven/perfil", element: createElement(PerfilJoven) },
  ],
};
