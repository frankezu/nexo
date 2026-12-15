// Cliente HTTP compartido. En local usa el proxy de Vite; en Vercel, VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL ?? "";

export async function api<T>(ruta: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${ruta}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const post = <T,>(ruta: string, body: unknown) =>
  api<T>(ruta, { method: "POST", body: JSON.stringify(body) });
