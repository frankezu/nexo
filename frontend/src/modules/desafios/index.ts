import { createElement } from "react";
import type { Modulo } from "../types";
import { ListaDesafios } from "./pages/ListaDesafios";
import { ResolverDesafio } from "./pages/ResolverDesafio";

export const desafios: Modulo = {
  id: "desafios",
  nav: { label: "Desafíos", to: "/joven/desafios", lado: "joven" },
  rutas: [
    { path: "/joven/desafios", element: createElement(ListaDesafios) },
    { path: "/joven/desafios/:desafioId", element: createElement(ResolverDesafio) },
    { path: "/joven/desafios/oferta/:vacanteId", element: createElement(ResolverDesafio) },
  ],
};
