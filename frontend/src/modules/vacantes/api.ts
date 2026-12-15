// Asistente de la pyme y portal de vacantes (backend/modules/vacantes y condiciones). Ver docs/api.md.
// Sin cuentas ni base de datos: las vacantes publicadas y las postulaciones viven en este navegador,
// así la pyme publica y el joven la ve en el mismo equipo de la demo.
import { api, post } from "@/lib/api";
import type { Regla } from "@/modules/condiciones";
import ejemplos from "./ofertas-ejemplo.json";

export type Vacante = {
  titulo: string;
  rol: string;
  resumen: string;
  motivo: string;
  tareas: string[];
  competencias: string[];
  horas_semana: number;
  dias: string[];
  horario: string;
  pago: number;
  pago_unidad: "mes" | "turno";
  tipo_contrato: string;
  desafio: string;
  // Dónde y cómo se trabaja. Las vacantes publicadas antes de este cambio no las traen.
  region?: string;
  comuna?: string;
  modalidad?: Modalidad | "";
};

export type Modalidad = "presencial" | "hibrido" | "remoto";
export type Ubicacion = Pick<Vacante, "region" | "comuna" | "modalidad">;

export const MODALIDADES: { id: Modalidad; nombre: string; detalle: string }[] = [
  { id: "presencial", nombre: "Presencial", detalle: "Todo en el local" },
  { id: "hibrido", nombre: "Híbrido", detalle: "Parte en el local y parte desde la casa" },
  { id: "remoto", nombre: "Remoto", detalle: "Todo desde la casa" },
];

export type Costo = { pago: number; tasa: number; cotizaciones: number; total: number };
export type Chequeo = { cumple: boolean; sello: string | null; minimo_legal: number; reglas: Regla[]; nota: string; costo?: Costo };

export type Mensaje = { rol: "pyme" | "ia"; texto: string };

export type RespuestaChat = {
  respuesta: string;
  accion: "conversar" | "proponer" | "publicar";
  vacante: Vacante | null;
  sugerencias: string[];
  condiciones: Chequeo | null;
  fuente: "ia" | "respaldo";
};

export type VacantePublicada = Vacante & { id: string; pyme: string; publicada: string; sello: string; condiciones: Chequeo };

export type Postulacion = { vacanteId: string; nombre: string; perfilId: string | null; fecha: string };

export const conversar = (mensajes: Mensaje[], borrador: Vacante | null) =>
  post<RespuestaChat>("/api/vacantes/chat", { mensajes, borrador });

export async function publicar(vacante: Vacante, pyme?: string): Promise<VacantePublicada> {
  const v = await post<VacantePublicada>("/api/vacantes", { vacante, pyme });
  const lista = vacantesPublicadas();
  localStorage.setItem(CLAVE_VACANTES, JSON.stringify([v, ...lista]));
  // La vista de candidatos lee las competencias de aquí.
  sessionStorage.setItem(`nexo:vacante:${v.id}:competencias`, JSON.stringify(v.competencias));
  return v;
}

export const validar = (v: Partial<Vacante>) => post<Chequeo>("/api/condiciones/validar", v);
export const valoresLegales = () => api<{ ingreso_minimo: number; valor_hora_minimo: number }>("/api/condiciones");

const CLAVE_VACANTES = "nexo:vacantes";
const CLAVE_POSTULACIONES = "nexo:postulaciones";

export function vacantesPublicadas(): VacantePublicada[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_VACANTES) ?? "[]") as VacantePublicada[];
  } catch {
    return [];
  }
}

/**
 * Ofertas de ejemplo de pymes ficticias (revisadas con la ley igual que las reales). Así el joven siempre
 * tiene ofertas para ver y postular, aunque ninguna pyme haya publicado todavía en este navegador.
 */
export const OFERTAS_EJEMPLO = ejemplos as VacantePublicada[];

/** Lo que ve el joven en Ofertas: primero lo que publicaron las pymes en este navegador y después los ejemplos. */
export function ofertasParaJoven(): VacantePublicada[] {
  return [...vacantesPublicadas(), ...OFERTAS_EJEMPLO];
}

export function vacantePublicada(id: string | undefined) {
  return ofertasParaJoven().find((v) => v.id === id) ?? null;
}

export function postulaciones(vacanteId?: string): Postulacion[] {
  try {
    const todas = JSON.parse(localStorage.getItem(CLAVE_POSTULACIONES) ?? "[]") as Postulacion[];
    return vacanteId ? todas.filter((p) => p.vacanteId === vacanteId) : todas;
  } catch {
    return [];
  }
}

export function postular(p: Omit<Postulacion, "fecha">) {
  const todas = postulaciones().filter((x) => !(x.vacanteId === p.vacanteId && x.perfilId === p.perfilId));
  localStorage.setItem(CLAVE_POSTULACIONES, JSON.stringify([...todas, { ...p, fecha: new Date().toISOString() }]));
}

export function formatoPago(v: Pick<Vacante, "pago" | "pago_unidad">) {
  return `$${v.pago.toLocaleString("es-CL")} ${v.pago_unidad === "turno" ? "por turno" : "al mes"}`;
}

export function formatoDias(dias: string[]) {
  return dias.length === 5 && dias[0] === "lunes" && dias[4] === "viernes"
    ? "Lunes a viernes"
    : dias.map((d, i) => (i === 0 ? d[0].toUpperCase() + d.slice(1) : d)).join(", ");
}

/** Para publicar hay que saber la región, la comuna y si es presencial, híbrido o remoto. */
export const ubicacionCompleta = (v: Ubicacion) => Boolean(v.region && v.comuna && v.modalidad);

/** "Región Metropolitana", "Región del Maule", "Región de Valparaíso". */
export function nombreRegion(region: string) {
  if (region === "Metropolitana") return "Región Metropolitana";
  return `Región ${["Maule", "Biobío"].includes(region) ? "del" : "de"} ${region}`;
}

/** "Maipú, Región Metropolitana", solo la región o "" si no se sabe. */
export function formatoUbicacion(v: Ubicacion) {
  return [v.comuna, v.region && nombreRegion(v.region)].filter(Boolean).join(", ");
}
