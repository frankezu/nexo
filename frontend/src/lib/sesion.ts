// Estado del prototipo guardado en el navegador (sin cuentas ni base de datos).
import type { Perfil } from "@/modules/jovenes/api";

const CLAVE = "nexo:perfil";

export type Sesion = { perfil: Perfil; comuna: string | null };

export function guardarSesion(s: Sesion) {
  sessionStorage.setItem(CLAVE, JSON.stringify(s));
}

export function leerSesion(): Sesion | null {
  const crudo = sessionStorage.getItem(CLAVE);
  return crudo ? (JSON.parse(crudo) as Sesion) : null;
}
