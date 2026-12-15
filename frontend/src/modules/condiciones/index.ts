import type { Modulo } from "../types";

// Módulo sin pantalla propia: su componente se usa al crear una vacante.
export const condiciones: Modulo = { id: "condiciones", rutas: [] };
export { ChequeoCondiciones, type Regla } from "./components/ChequeoCondiciones";
