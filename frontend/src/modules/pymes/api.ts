// Llamadas al módulo pymes del backend (backend/modules/pymes). Ver docs/api.md.
import { api } from "@/lib/api";

export const resumen = () => api<{ total: number; fuente: string }>("/api/pymes");
export const comunas = () => api<{ comunas: string[] }>("/api/pymes/comunas");
