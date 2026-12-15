// Estado del prototipo guardado en el navegador (sin cuentas ni base de datos).
// Va en localStorage (no sessionStorage) para que el perfil siga ahí al abrir otra pestaña,
// recargar o volver otro día: así el pasaporte no pide repetir la entrevista.
import type { Perfil } from "@/modules/jovenes/api";

const CLAVE = "nexo:perfil";

export type Sesion = { perfil: Perfil; comuna: string | null };

export function guardarSesion(s: Sesion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(s));
  } catch {
    sessionStorage.setItem(CLAVE, JSON.stringify(s)); // navegador sin localStorage (modo privado estricto)
  }
}

export function leerSesion(): Sesion | null {
  try {
    const crudo = localStorage.getItem(CLAVE) ?? sessionStorage.getItem(CLAVE);
    const s = crudo ? (JSON.parse(crudo) as Sesion) : null;
    return s?.perfil ? s : null;
  } catch {
    return null;
  }
}
