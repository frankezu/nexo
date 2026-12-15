// Llamadas al módulo jornadas del backend (backend/modules/jornadas). Ver docs/api.md.
import { api } from "@/lib/api";

export type Jornada = {
  fecha: string;
  pyme: string;
  horas: number;
  valor_hora: number;
  ganancia: number;
  estado: "pagado" | "por pagar" | "programado";
};

export type MesJornadas = {
  mes: string;
  ficticio: boolean;
  jornadas: Jornada[];
  totales: {
    dias: number;
    horas: number;
    ganado: number;
    por_pagar: number;
    programado: number;
    por_pyme: { pyme: string; dias: number; horas: number; ganado: number }[];
  };
};

export const jornadasDelMes = (mes: string) => api<MesJornadas>(`/api/jornadas?mes=${mes}`);
