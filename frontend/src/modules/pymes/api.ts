// Llamadas al módulo pymes del backend (backend/modules/pymes). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/pymes");
