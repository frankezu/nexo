// Llamadas al módulo pasaporte del backend (backend/modules/pasaporte). Ver docs/api.md.
import { api } from "@/lib/api";

export const estado = () => api<{ modulo: string; estado: string }>("/api/pasaporte");
