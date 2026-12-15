import type { Modulo } from "../types";

// Módulo sin pantalla propia: sus componentes se usan en el pasaporte, el perfil, las ofertas y el panel de la pyme.
export const medallas: Modulo = { id: "medallas", rutas: [] };
export { Medalla, MedallaVacia, Insignia, type MedallaData } from "./components/Medalla";
export { ImagenInsignia, ChipsInsignias, InsigniasDeOferta, VitrinaInsignias, ResumenInsignias } from "./components/Insignias";
export {
  INSIGNIAS,
  CATEGORIAS,
  insignia,
  urlInsignia,
  insigniasDeTexto,
  insigniasDeVacante,
  insigniasDePyme,
  estadoInsignias,
  datosDelJoven,
  ganadas,
  type Insignia as InsigniaData,
  type CategoriaInsignia,
  type EstadoInsignia,
} from "./insignias";
