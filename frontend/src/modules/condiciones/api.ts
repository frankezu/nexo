// Llamadas al módulo condiciones del backend (backend/modules/condiciones). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/condiciones");
