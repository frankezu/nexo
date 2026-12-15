// Llamadas al módulo jovenes del backend (backend/modules/jovenes). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/jovenes");
