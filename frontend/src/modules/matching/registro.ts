// Perfiles de jóvenes guardados en este navegador. Sin cuentas ni base de datos: cada entrevista
// terminada suma un perfil, y la pyme los ve como candidatos en el mismo equipo de la demo.
import type { Perfil } from "@/modules/jovenes/api";

const CLAVE = "nexo:perfiles";

export type PerfilGuardado = { id: string; nombre: string; comuna: string | null; perfil: Perfil; creado: string };

export function perfilesGuardados(): PerfilGuardado[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "[]") as PerfilGuardado[];
  } catch {
    return [];
  }
}

export function guardarPerfil(perfil: Perfil, comuna: string | null): PerfilGuardado {
  const lista = perfilesGuardados();
  const nuevo: PerfilGuardado = {
    id: crypto.randomUUID(),
    nombre: `Joven ${lista.length + 1}`,
    comuna,
    perfil,
    creado: new Date().toISOString(),
  };
  localStorage.setItem(CLAVE, JSON.stringify([...lista, nuevo]));
  return nuevo;
}

export function borrarPerfiles() {
  localStorage.removeItem(CLAVE);
}
