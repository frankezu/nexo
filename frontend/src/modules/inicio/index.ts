import type { Modulo } from "../types";
import { Inicio } from "./pages/Inicio";
import { createElement } from "react";

export const inicio: Modulo = { id: "inicio", rutas: [{ path: "/", element: createElement(Inicio) }] };
