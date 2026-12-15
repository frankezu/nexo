// Llamadas al módulo matching del backend (backend/modules/matching). Ver docs/api.md.
import { post } from "@/lib/api";
import type { Perfil } from "@/modules/jovenes/api";

export type PymeMatch = {
  rut: string;
  razon_social: string;
  rubro: string;
  actividad: string;
  comuna: string;
  tamano: string;
  trabajadores: number;
  puntaje: number;
  motivos: string[];
};

export type ResultadoMatch = { total_pymes: number; pymes: PymeMatch[]; nota: string };

export const pymesParaPerfil = (perfil: Perfil, comuna: string | null, limite = 20) =>
  post<ResultadoMatch>("/api/matching/pymes", { perfil, comuna, limite });
