// Cliente HTTP compartido. En local usa el proxy de Vite; en Vercel, VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL ?? "";

export async function api<T>(ruta: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${ruta}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const detalle = await res.json().catch(() => ({}));
    throw new Error(mensajeDeError(detalle.detail, res.status));
  }
  return res.json() as Promise<T>;
}

/** El `detail` de FastAPI puede ser un texto, un objeto con `mensaje` o la lista de errores de validación (422). */
function mensajeDeError(detalle: unknown, status: number): string {
  if (typeof detalle === "string" && detalle) return detalle;
  if (detalle && typeof detalle === "object" && "mensaje" in detalle && typeof detalle.mensaje === "string") return detalle.mensaje;
  if (status === 422) return "Hay un dato que no pudimos procesar. Revisa lo que escribiste e inténtalo de nuevo";
  return `Algo falló (error ${status}). Inténtalo de nuevo`;
}

export const post = <T,>(ruta: string, body: unknown) =>
  api<T>(ruta, { method: "POST", body: JSON.stringify(body) });
