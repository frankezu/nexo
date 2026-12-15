// Llamadas al módulo desafios del backend (backend/modules/desafios). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/desafios");
