// Llamadas al módulo demanda del backend (backend/modules/demanda). Ver docs/api.md.
import { api, post } from "@/lib/api";

const BASE = import.meta.env.VITE_API_URL ?? "";

export type Nivel = "alta" | "media" | "baja";
export type DiaSemana = { dia: string; promedio: number; indice: number; nivel: Nivel; variacion: number };
export type Sugerencia = { id: string; nombre: string; comuna: string; dias: string[]; choque: string[] };

export type AnalisisDemanda = {
  desde: string;
  hasta: string;
  promedio_diario: number;
  semana: DiaSemana[];
  dias: { fecha: string; valor: number; nivel: Nivel }[];
  recomendacion: {
    dias: string[];
    horas_turno: number;
    horas_semana: number;
    valor_hora: number;
    costo_dia: number;
    costo_mes: number;
    texto: string;
    supuestos: string;
  };
  compartir: Sugerencia[];
};

export type Ejemplo = { id: string; nombre: string; comuna: string };

export const ejemplos = () => api<{ ejemplos: Ejemplo[] }>("/api/demanda/ejemplos");

export async function csvEjemplo(id: string): Promise<string> {
  const r = await fetch(`${BASE}/api/demanda/ejemplos/${id}`);
  if (!r.ok) throw new Error(`Error ${r.status}`);
  return r.text();
}

export const urlEjemplo = (id: string) => `${BASE}/api/demanda/ejemplos/${id}`;

export const analizar = (csv: string, horas_turno: number, comuna: string | null, ejemplo: string | null) =>
  post<AnalisisDemanda>("/api/demanda/analizar", { csv, horas_turno, comuna, ejemplo });
