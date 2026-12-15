// Llamadas al módulo matching del backend (backend/modules/matching). Ver docs/api.md.
import { api, post } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/matching");

export type PymeAfin = {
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

export type MatchPymes = { total_pymes: number; pymes: PymeAfin[]; nota: string };

type PerfilParaMatch = { rubros: { rubro: string; afinidad: number }[]; palabras_clave: string[] };

export const pymesParaJoven = (perfil: PerfilParaMatch, comuna: string | null, limite = 20) =>
  post<MatchPymes>("/api/matching/pymes", { perfil, comuna, limite });
