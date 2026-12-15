import { createElement } from "react";
import type { Modulo } from "../types";
import { NuevaVacante } from "./pages/NuevaVacante";
import { Ofertas } from "./pages/Ofertas";

export const vacantes: Modulo = {
  id: "vacantes",
  nav: { label: "Asistente IA", to: "/pyme/vacantes/nueva", lado: "pyme", destacado: true },
  rutas: [
    { path: "/pyme/vacantes/nueva", element: createElement(NuevaVacante) },
  ],
};

/** Lado joven del mismo módulo: el portal donde aparecen las vacantes publicadas. */
export const ofertas: Modulo = {
  id: "ofertas",
  nav: { label: "Ofertas", to: "/joven/ofertas", lado: "joven" },
  rutas: [{ path: "/joven/ofertas", element: createElement(Ofertas) }],
};
export { vacantesPublicadas, vacantePublicada, postulaciones, formatoPago, formatoDias, type VacantePublicada } from "./api";
export { TarjetaVacante, SelloLegal } from "./components/TarjetaVacante";
