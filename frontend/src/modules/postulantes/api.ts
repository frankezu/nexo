// Postulantes de la demo (backend/modules/postulantes): jóvenes ficticios que postulan a cada vacante
// publicada, para que la pyme vea opciones distintas y elija. La elección vive en este navegador.
import { post } from "@/lib/api";
import type { Vacante } from "@/modules/vacantes/api";

export type HabilidadPostulante = { nombre: string; tipo: "tecnica" | "blanda"; nivel: number };

export type Postulante = {
  id: string;
  nombre: string;
  edad: number;
  comuna: string;
  estudios: string;
  experiencia: string;
  /** Lo que la persona le escribió a la pyme al postular. */
  mensaje: string;
  /** Slugs de las insignias de NEXO (los mismos nombres que frontend/public/insignias/<slug>.svg). */
  insignias: string[];
  primer_empleo: boolean;
  habilidades: HabilidadPostulante[];
  roles: string[];
  puntaje: number;
  cumple: number;
  total: number;
  calzan: { competencia: string; habilidad: string; nivel: number }[];
  faltan: string[];
  destaca: string | null;
  disponibilidad: { dias: string[]; franja: "mañana" | "tarde" | "todo el día"; puede: string[]; cobertura: number };
  motivos: string[];
  etiquetas: string[];
};

export type ResultadoPostulantes = { total_postulantes: number; postulantes: Postulante[]; resumen: string; nota: string };

/** Lo que hace falta de la vacante. Sirve la vacante publicada completa o solo sus competencias. */
export type VacanteParaPostular = Partial<Pick<Vacante, "titulo" | "rol" | "competencias" | "dias" | "horario">> & { id: string };

export function postulantesDe(vacante: VacanteParaPostular, comuna: string | null, limite = 12) {
  const { id, titulo, rol, competencias, dias, horario } = vacante;
  return post<ResultadoPostulantes>("/api/postulantes", { vacante: { id, titulo, rol, competencias, dias, horario }, comuna, limite }).then((r) => {
    guardarConteo(id, r.total_postulantes);
    return r;
  });
}

// ---------- La persona que eligió la pyme, por vacante ----------

export type Eleccion = { postulanteId: string; nombre: string; fecha: string };

const CLAVE_ELEGIDOS = "nexo:elegidos";
const CLAVE_CONTEO = "nexo:postulantes:conteo";
const CLAVE_COMUNA = "nexo:pyme:comuna";

function leer<T>(clave: string, vacio: T): T {
  try {
    return (JSON.parse(localStorage.getItem(clave) ?? "null") as T) ?? vacio;
  } catch {
    return vacio;
  }
}

export function eleccion(vacanteId: string | undefined): Eleccion | null {
  return vacanteId ? leer<Record<string, Eleccion>>(CLAVE_ELEGIDOS, {})[vacanteId] ?? null : null;
}

export function elegir(vacanteId: string, p: Pick<Postulante, "id" | "nombre">): Eleccion {
  const todas = leer<Record<string, Eleccion>>(CLAVE_ELEGIDOS, {});
  const e = { postulanteId: p.id, nombre: p.nombre, fecha: new Date().toISOString() };
  localStorage.setItem(CLAVE_ELEGIDOS, JSON.stringify({ ...todas, [vacanteId]: e }));
  return e;
}

export function deshacerEleccion(vacanteId: string) {
  const { [vacanteId]: _, ...resto } = leer<Record<string, Eleccion>>(CLAVE_ELEGIDOS, {});
  localStorage.setItem(CLAVE_ELEGIDOS, JSON.stringify(resto));
}

/** Cuántos postularon a cada vacante (se guarda al verlos, para el panel de la pyme). */
export function postulantesRecibidos(vacanteId: string): number {
  return leer<Record<string, number>>(CLAVE_CONTEO, {})[vacanteId] ?? 0;
}

function guardarConteo(vacanteId: string, n: number) {
  localStorage.setItem(CLAVE_CONTEO, JSON.stringify({ ...leer<Record<string, number>>(CLAVE_CONTEO, {}), [vacanteId]: n }));
}

/** Comuna del local de la pyme, compartida entre el asistente y la vista de candidatos. */
export const comunaLocal = () => localStorage.getItem(CLAVE_COMUNA) ?? "";
export const guardarComunaLocal = (c: string) => (c ? localStorage.setItem(CLAVE_COMUNA, c) : localStorage.removeItem(CLAVE_COMUNA));

// ---------- Textos ----------

/** Nombre visible de cada insignia, por slug. */
export const NOMBRES_INSIGNIAS: Record<string, string> = {
  "adaptabilidad": "Adaptabilidad",
  "alfabetizacion-digital": "Alfabetización digital",
  "atencion-comercial": "Atención comercial",
  "comunicacion-efectiva": "Comunicación efectiva",
  "conexion-activa": "Conexión activa",
  "control-de-inventario": "Control de inventario",
  "escucha-activa": "Escucha activa",
  "experiencia-adquirida": "Experiencia adquirida",
  "liderazgo": "Liderazgo",
  "manejo-de-excel": "Manejo de Excel",
  "mi-primer-empleo": "Mi primer empleo",
  "nuevas-oportunidades": "Nuevas oportunidades",
  "organizacion": "Organización",
  "permanencia-laboral": "Permanencia laboral",
  "primer-match": "Primer match",
  "primer-mes": "Primer mes",
  "primer-paso": "Primer paso",
  "programacion": "Programación",
  "sistemas-pos": "Sistemas POS",
  "talento-compartido": "Talento compartido",
  "trabajo-en-equipo": "Trabajo en equipo",
  "trayectoria-en-desarrollo": "Trayectoria en desarrollo",
};

const CORTOS: Record<string, string> = { lunes: "lun", martes: "mar", miércoles: "mié", jueves: "jue", viernes: "vie", sábado: "sáb", domingo: "dom" };

/** «Lunes a viernes», «Todos los días» o «Vie, sáb y dom». */
export function diasCortos(dias: string[]) {
  if (dias.length === 7) return "Todos los días";
  const orden = Object.keys(CORTOS);
  const i = orden.indexOf(dias[0]);
  if (dias.length >= 3 && dias.every((d, n) => orden.indexOf(d) === i + n)) {
    return `${dias[0][0].toUpperCase()}${dias[0].slice(1)} a ${dias[dias.length - 1]}`;
  }
  const c = dias.map((d) => CORTOS[d] ?? d);
  const texto = c.length > 1 ? `${c.slice(0, -1).join(", ")} y ${c[c.length - 1]}` : c[0] ?? "";
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
