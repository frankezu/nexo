// Llamadas al módulo matching del backend (backend/modules/matching). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/matching");
