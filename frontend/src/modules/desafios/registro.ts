// Desafíos resueltos en este navegador. Sin cuentas ni base de datos: el pasaporte y las insignias
// los leen de aquí. Se guarda el mejor intento de cada desafío (y cuántas veces se intentó).

const CLAVE = "nexo:desafios";

export type DesafioResuelto = {
  desafioId: string;
  titulo: string;
  pyme: string;
  area: string;
  puntaje: number;
  nivel: string;
  aprobado: boolean;
  /** Insignias que quedaron "en camino" gracias a este desafío. */
  insignias: string[];
  fuente: "ia" | "respaldo";
  intentos: number;
  fecha: string;
};

export function desafiosResueltos(): DesafioResuelto[] {
  try {
    const todos = JSON.parse(localStorage.getItem(CLAVE) ?? "[]") as DesafioResuelto[];
    return Array.isArray(todos) ? todos : [];
  } catch {
    return [];
  }
}

export const desafioResuelto = (id: string) => desafiosResueltos().find((d) => d.desafioId === id) ?? null;

/** Guarda un intento. Si ya había uno mejor, se queda el mejor pero suma el intento. */
export function guardarResultado(r: Omit<DesafioResuelto, "intentos" | "fecha">): DesafioResuelto {
  const todos = desafiosResueltos();
  const antes = todos.find((d) => d.desafioId === r.desafioId);
  const mejor = !antes || r.puntaje >= antes.puntaje ? { ...r, fecha: new Date().toISOString() } : antes;
  const nuevo: DesafioResuelto = { ...mejor, intentos: (antes?.intentos ?? 0) + 1 };
  localStorage.setItem(CLAVE, JSON.stringify([nuevo, ...todos.filter((d) => d.desafioId !== r.desafioId)]));
  return nuevo;
}
