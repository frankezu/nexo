import type { Modulo } from "../types";

// Módulo sin pantalla propia: sus componentes se usan en el pasaporte y en el panel de la pyme.
export const medallas: Modulo = { id: "medallas", rutas: [] };
export { Medalla, MedallaVacia, Insignia, type MedallaData } from "./components/Medalla";
