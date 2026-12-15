// Las 22 insignias de NEXO. Los SVG están en public/insignias/<id>.svg, recortados al hexágono
// (el nombre va como texto en la app). Cuatro grupos, como las hojas del diseño.
// Sin base de datos: el estado de cada insignia se calcula con lo que guarda este navegador.
import { leerSesion } from "@/lib/sesion";
import { desafiosResueltos, type DesafioResuelto } from "@/modules/desafios/registro";
import type { Perfil } from "@/modules/jovenes/api";
import { perfilesGuardados } from "@/modules/matching/registro";
import { ofertasParaJoven, postulaciones, type Vacante } from "@/modules/vacantes/api";

export type CategoriaInsignia = "trayectoria" | "match" | "tecnica" | "blanda";

export type Insignia = {
  id: string;
  nombre: string;
  categoria: CategoriaInsignia;
  /** Cómo se gana, en una línea. */
  meta: string;
  /** Inicios de palabra (o frases) que la asocian a una competencia, tarea o habilidad. Sin tildes. */
  claves?: string[];
};

export const CATEGORIAS: { id: CategoriaInsignia; titulo: string; texto: string }[] = [
  { id: "trayectoria", titulo: "Trayectoria", texto: "Tu camino en el trabajo, paso a paso." },
  { id: "match", titulo: "Match", texto: "Cómo te conectas con las pymes." },
  { id: "tecnica", titulo: "Habilidades técnicas", texto: "Las verifica la pyme al terminar un trabajo." },
  { id: "blanda", titulo: "Habilidades transversales", texto: "Las verifica la pyme al terminar un trabajo." },
];

export const INSIGNIAS: Insignia[] = [
  // Trayectoria
  { id: "primer-paso", nombre: "Primer paso", categoria: "trayectoria", meta: "Haz la entrevista y descubre tus habilidades." },
  { id: "mi-primer-empleo", nombre: "Mi primer empleo", categoria: "trayectoria", meta: "Termina tu primer trabajo en una pyme de NEXO." },
  { id: "primer-mes", nombre: "Primer mes", categoria: "trayectoria", meta: "Cumple un mes en un trabajo con sueldo mensual." },
  { id: "permanencia-laboral", nombre: "Permanencia laboral", categoria: "trayectoria", meta: "Sigue 6 meses en la misma pyme." },
  { id: "experiencia-adquirida", nombre: "Experiencia adquirida", categoria: "trayectoria", meta: "Termina 3 trabajos en NEXO." },
  { id: "trayectoria-en-desarrollo", nombre: "Trayectoria en desarrollo", categoria: "trayectoria", meta: "Gana insignias de los cuatro grupos." },
  // Match
  { id: "primer-match", nombre: "Primer match", categoria: "match", meta: "Postula a tu primera oferta." },
  { id: "conexion-activa", nombre: "Conexión activa", categoria: "match", meta: "Postula a 3 ofertas." },
  { id: "nuevas-oportunidades", nombre: "Nuevas oportunidades", categoria: "match", meta: "Postula a 2 tipos de trabajo distintos." },
  { id: "talento-compartido", nombre: "Talento compartido", categoria: "match", meta: "Trabaja part-time en 2 pymes a la vez." },
  // Habilidades técnicas
  {
    id: "atencion-comercial", nombre: "Atención comercial", categoria: "tecnica", meta: "Atiende y vende a clientes en una pyme.",
    claves: ["atencion", "atend", "client", "venta", "vend", "comercial", "meser", "garzon", "tienda"],
  },
  {
    id: "sistemas-pos", nombre: "Sistemas POS", categoria: "tecnica", meta: "Maneja la caja y los cobros.",
    claves: ["caja", "cajer", "cobr", "boleta", "punto de venta", "tarjeta", "transbank"],
  },
  {
    id: "control-de-inventario", nombre: "Control de inventario", categoria: "tecnica", meta: "Ordena la bodega y repone productos.",
    claves: ["inventari", "bodega", "stock", "repon", "reposic", "mercader", "despach", "existencia"],
  },
  {
    id: "manejo-de-excel", nombre: "Manejo de Excel", categoria: "tecnica", meta: "Lleva registros y planillas.",
    claves: ["excel", "planilla", "hoja de calculo", "registr", "datos"],
  },
  {
    id: "alfabetizacion-digital", nombre: "Alfabetización digital", categoria: "tecnica", meta: "Usa redes y herramientas digitales en el trabajo.",
    claves: ["digital", "redes sociales", "instagram", "tiktok", "facebook", "whatsapp", "google", "internet", "online", "computa", "correo", "contenido", "publica", "foto", "video"],
  },
  {
    id: "programacion", nombre: "Programación", categoria: "tecnica", meta: "Crea o mantiene páginas, apps o sistemas.",
    claves: ["program", "codigo", "software", "pagina web", "sitio web", "informatic", "desarrollador"],
  },
  // Habilidades transversales (en el código siguen con la clave "blanda")
  {
    id: "comunicacion-efectiva", nombre: "Comunicación efectiva", categoria: "blanda", meta: "Explica y responde con claridad.",
    claves: ["comunic", "escrit", "redact", "explic", "mensaje", "respond", "oral"],
  },
  {
    id: "escucha-activa", nombre: "Escucha activa", categoria: "blanda", meta: "Entiende lo que necesita el cliente o el equipo.",
    claves: ["escuch", "empat", "reclamo", "necesidad", "consulta", "orient"],
  },
  {
    id: "trabajo-en-equipo", nombre: "Trabajo en equipo", categoria: "blanda", meta: "Colabora con el equipo de la pyme.",
    claves: ["equipo", "colabor", "companer"],
  },
  {
    id: "liderazgo", nombre: "Liderazgo", categoria: "blanda", meta: "Toma la iniciativa y guía a otros.",
    claves: ["lider", "coordin", "encargad", "supervis", "iniciativa", "a cargo", "guiar", "dirig"],
  },
  {
    id: "organizacion", nombre: "Organización", categoria: "blanda", meta: "Cumple horarios y mantiene el orden.",
    claves: ["orden", "organiz", "puntual", "planific", "responsab"],
  },
  {
    id: "adaptabilidad", nombre: "Adaptabilidad", categoria: "blanda", meta: "Resuelve imprevistos y trabaja bajo presión.",
    claves: ["adapt", "presion", "flexib", "imprevist", "cambio", "aprend", "autoaprend", "resolu", "problema"],
  },
];

const POR_ID = new Map(INSIGNIAS.map((i) => [i.id, i]));

/** Busca una insignia por su id (el nombre del SVG). */
export const insignia = (id: string) => POR_ID.get(id);

/** Ruta pública del SVG de una insignia. */
export const urlInsignia = (id: string) => `${import.meta.env.BASE_URL}insignias/${id}.svg`;

const HABILIDADES = INSIGNIAS.filter((i) => i.claves);

/** Texto sin tildes, en minúscula y con espacios: « atencion al cliente ». */
const normal = (t: string) => ` ${t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

/** Insignias de habilidad que calzan con un texto: una clave calza si alguna palabra empieza con ella. */
export function insigniasDeTexto(texto: string): string[] {
  const n = normal(texto);
  return HABILIDADES.filter((i) => i.claves!.some((c) => n.includes(` ${c}`))).map((i) => i.id);
}

/** Sin repetir y en el orden en que aparecen. */
const unicas = (ids: string[]) => [...new Set(ids)];

// ---------------------------------------------------------------- estado del joven

export type EstadoInsignia = { estado: "ganada" | "en-camino" | "por-ganar"; nota?: string };

/**
 * Estado de las 22 insignias para el joven de este navegador.
 * - Primer paso: hizo la entrevista.
 * - Match: según sus postulaciones.
 * - Habilidades: "en camino" si la IA la detectó en la entrevista o si aprobó un desafío que la muestra;
 *   ganada cuando una pyme la verifique.
 * - Trayectoria: se ganan con trabajos terminados (todavía no hay trabajos cerrados en la demo).
 */
export function estadoInsignias(datos?: {
  perfil: Perfil | null;
  postuladas: Pick<Vacante, "rol">[];
  desafios?: Pick<DesafioResuelto, "aprobado" | "insignias">[];
}): Map<string, EstadoInsignia> {
  const { perfil, postuladas, desafios = [] } = datos ?? datosDelJoven();
  const estados = new Map<string, EstadoInsignia>(INSIGNIAS.map((i) => [i.id, { estado: "por-ganar" }]));

  if (perfil) estados.set("primer-paso", { estado: "ganada" });

  const n = postuladas.length;
  if (n >= 1) estados.set("primer-match", { estado: "ganada" });
  estados.set("conexion-activa", n >= 3 ? { estado: "ganada" } : n ? { estado: "en-camino", nota: `${n} de 3 postulaciones` } : { estado: "por-ganar" });
  const tipos = new Set(postuladas.map((v) => v.rol)).size;
  estados.set("nuevas-oportunidades", tipos >= 2 ? { estado: "ganada" } : tipos ? { estado: "en-camino", nota: "1 de 2 tipos de trabajo" } : { estado: "por-ganar" });

  for (const h of perfil?.habilidades ?? []) {
    for (const id of insigniasDeTexto(h.nombre)) {
      if (estados.get(id)?.estado === "por-ganar") estados.set(id, { estado: "en-camino", nota: "La mostraste en tu entrevista" });
    }
  }

  // Un desafío aprobado es evidencia más fuerte que la entrevista: su nota reemplaza a la anterior.
  for (const d of desafios) {
    if (!d.aprobado) continue;
    for (const id of d.insignias) {
      if (estados.get(id)?.estado !== "ganada") estados.set(id, { estado: "en-camino", nota: "La demostraste en un desafío" });
    }
  }

  const grupos = new Set(INSIGNIAS.filter((i) => estados.get(i.id)?.estado === "ganada").map((i) => i.categoria)).size;
  if (grupos) estados.set("trayectoria-en-desarrollo", grupos >= 4 ? { estado: "ganada" } : { estado: "en-camino", nota: `${grupos} de 4 grupos` });

  return estados;
}

/** Perfil, postulaciones y desafíos del joven guardados en este navegador. */
export function datosDelJoven() {
  const yo = perfilesGuardados().at(-1) ?? null;
  const perfil = leerSesion()?.perfil ?? yo?.perfil ?? null;
  const ids = new Set(postulaciones().filter((p) => p.perfilId === (yo?.id ?? null)).map((p) => p.vacanteId));
  const postuladas = ofertasParaJoven().filter((v) => ids.has(v.id));
  return { perfil, postuladas, desafios: desafiosResueltos() };
}

export const ganadas = (estados: Map<string, EstadoInsignia>) => new Set([...estados].filter(([, e]) => e.estado === "ganada").map(([id]) => id));

// ---------------------------------------------------------------- lo que se gana en una oferta

/**
 * Insignias que el joven ganaría si cumple una vacante: las de trayectoria que aún no tiene
 * (primer empleo, primer mes si el sueldo es mensual) y las de cada competencia y tarea, en ese orden.
 */
export function insigniasDeVacante(v: Pick<Vacante, "titulo" | "competencias" | "tareas" | "pago_unidad">, yaGanadas: Set<string> = new Set(), maxHabilidades = 6): string[] {
  const trayectoria = ["mi-primer-empleo", ...(v.pago_unidad === "mes" ? ["primer-mes"] : [])];
  const habilidades = unicas([...v.competencias, ...v.tareas, v.titulo].flatMap(insigniasDeTexto)).slice(0, maxHabilidades);
  return [...trayectoria, ...habilidades].filter((id) => !yaGanadas.has(id));
}

/** Insignias típicas de cada rubro del SII (inicio del nombre del rubro, sin tildes). */
const POR_RUBRO: [string, string[]][] = [
  ["comercio", ["atencion-comercial", "sistemas-pos", "control-de-inventario"]],
  ["actividades de alojamiento", ["atencion-comercial", "trabajo-en-equipo", "sistemas-pos"]],
  ["informacion y comunicaciones", ["alfabetizacion-digital", "programacion", "comunicacion-efectiva"]],
  ["industria manufacturera", ["control-de-inventario", "trabajo-en-equipo", "organizacion"]],
  ["transporte y almacenamiento", ["control-de-inventario", "organizacion", "trabajo-en-equipo"]],
  ["actividades de servicios administrativos", ["manejo-de-excel", "organizacion", "comunicacion-efectiva"]],
  ["actividades profesionales", ["manejo-de-excel", "comunicacion-efectiva", "alfabetizacion-digital"]],
  ["construccion", ["trabajo-en-equipo", "organizacion", "adaptabilidad"]],
  ["actividades de atencion de la salud", ["escucha-activa", "comunicacion-efectiva", "organizacion"]],
  ["actividades financieras", ["manejo-de-excel", "atencion-comercial", "organizacion"]],
  ["actividades inmobiliarias", ["atencion-comercial", "comunicacion-efectiva", "manejo-de-excel"]],
  ["ensenanza", ["comunicacion-efectiva", "escucha-activa", "liderazgo"]],
  ["actividades artisticas", ["comunicacion-efectiva", "trabajo-en-equipo", "adaptabilidad"]],
  ["otras actividades de servicios", ["atencion-comercial", "escucha-activa", "organizacion"]],
  ["agricultura", ["trabajo-en-equipo", "adaptabilidad", "organizacion"]],
];

/** Insignias que podría ganar trabajando en una pyme del SII (no publica vacantes: se infiere del rubro). */
export function insigniasDePyme(p: { rubro: string }, yaGanadas: Set<string> = new Set()): string[] {
  const rubro = normal(p.rubro).trim();
  const propias = POR_RUBRO.find(([r]) => rubro.startsWith(r))?.[1] ?? ["trabajo-en-equipo", "organizacion"];
  return ["mi-primer-empleo", ...propias].filter((id) => !yaGanadas.has(id));
}
