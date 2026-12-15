// Llamadas al módulo jovenes del backend (backend/modules/jovenes). Ver docs/api.md.
import { post } from "@/lib/api";

export type Respuesta = { pregunta: string; respuesta: string };

export type Pregunta = {
  numero: number;
  total: number;
  fin: boolean;
  pregunta?: string;
  tipo?: "abierta" | "opcion";
  opciones?: string[];
  objetivo?: string;
  fuente?: "fija" | "ia" | "respaldo";
};

export type HabilidadDetectada = { nombre: string; tipo: "tecnica" | "blanda"; nivel: number; evidencia: string };
export type RubroAfin = { rubro: string; afinidad: number; por_que: string };

export type PerfilJoven = {
  resumen: string;
  habilidades: HabilidadDetectada[];
  rubros: RubroAfin[];
  palabras_clave: string[];
  roles: string[];
  a_mejorar: string[];
  fuente?: "ia" | "respaldo";
};

export const siguientePregunta = (respuestas: Respuesta[]) =>
  post<Pregunta>("/api/jovenes/entrevista/pregunta", { respuestas });

export const analizarPerfil = (respuestas: Respuesta[]) =>
  post<PerfilJoven>("/api/jovenes/perfil", { respuestas });
