// Llamadas al módulo desafios del backend (backend/modules/desafios). Ver docs/api.md.
import { api, post } from "@/lib/api";
import type { VacantePublicada } from "@/modules/vacantes/api";

export type PymeDesafio = { nombre: string; tipo: string; comuna: string };

export type ResumenDesafio = {
  id: string;
  titulo: string;
  area: string;
  area_nombre: string;
  minutos: number;
  pyme: PymeDesafio;
  rubro: string;
  /** Insignias (slugs) que el desafío deja "en camino" si se aprueba. */
  insignias: string[];
  criterios: string[];
};

export type CriterioRubrica = { id: string; criterio: string; que_mira: string };

export type Desafio = Omit<ResumenDesafio, "criterios"> & {
  situacion: string;
  tarea: string;
  consejos: string[];
  datos?: { titulo: string; columnas: string[]; filas: string[][]; pie?: string };
  rubrica: CriterioRubrica[];
};

export type Evaluacion = {
  desafio_id: string;
  puntaje: number;
  nivel: "Por mejorar" | "En camino" | "Bien" | "Destacado";
  aprobado: boolean;
  resumen: string;
  criterios: { id: string; criterio: string; nivel: number; etiqueta: string; comentario: string }[];
  fortalezas: string[];
  mejorar: string[];
  ejemplo_mejora: string;
  insignias: string[];
  fuente: "ia" | "respaldo";
};

export const listarDesafios = () =>
  api<{ desafios: ResumenDesafio[]; aprobado_desde: number; nota: string }>("/api/desafios");

export const obtenerDesafio = (id: string) => api<Desafio>(`/api/desafios/${encodeURIComponent(id)}`);

export const evaluarDesafio = (id: string, respuesta: string) =>
  post<Evaluacion>(`/api/desafios/${encodeURIComponent(id)}/evaluar`, { respuesta });

/** Lo que el backend necesita de una vacante publicada (las vacantes viven en este navegador). */
const datosVacante = (v: VacantePublicada) => ({
  id: v.id,
  titulo: v.titulo,
  pyme: v.pyme,
  competencias: v.competencias,
  tareas: v.tareas,
  // Las vacantes publicadas antes de los desafíos no traen este campo.
  desafio: v.desafio ?? "",
});

export const desafioDeOferta = (v: VacantePublicada) => post<Desafio>("/api/desafios/oferta", { vacante: datosVacante(v) });

export const evaluarDesafioDeOferta = (v: VacantePublicada, respuesta: string) =>
  post<Evaluacion>("/api/desafios/oferta/evaluar", { vacante: datosVacante(v), respuesta });

/** Id con que se guarda el desafío de una oferta. */
export const idDesafioDeOferta = (vacanteId: string) => `oferta-${vacanteId}`;
