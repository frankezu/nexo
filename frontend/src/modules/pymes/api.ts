// Llamadas al módulo pymes del backend (backend/modules/pymes). Ver docs/api.md.
import { api } from "@/lib/api";

export const comunas = () => api<{ comunas: string[] }>("/api/pymes/comunas");
export const resumen = () => api<{ total: number; fuente: string }>("/api/pymes");
