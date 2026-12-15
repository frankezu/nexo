import type { RouteObject } from "react-router-dom";

/** Contrato de un módulo del frontend. Cada carpeta de modules/ exporta uno. */
export type Modulo = {
  id: string;
  rutas: RouteObject[];
  nav?: { label: string; to: string; lado: "pyme" | "joven"; /** Se muestra resaltado en el menú (ej.: Asistente IA). */ destacado?: boolean };
};
