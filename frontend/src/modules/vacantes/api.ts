// Llamadas al módulo vacantes del backend (backend/modules/vacantes). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/vacantes");
