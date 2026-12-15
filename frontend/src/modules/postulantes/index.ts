import type { Modulo } from "../types";

// Módulo sin pantalla propia: la lista de postulantes se muestra en el asistente (al publicar) y en candidatos.
export const postulantes: Modulo = { id: "postulantes", rutas: [] };
export { Postulantes } from "./components/Postulantes";
export { TarjetaPostulante } from "./components/TarjetaPostulante";
export { eleccion, postulantesRecibidos, type Postulante } from "./api";
