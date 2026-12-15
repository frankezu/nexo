// Llamadas al módulo medallas del backend (backend/modules/medallas). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/medallas");
