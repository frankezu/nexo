// Cliente de la API del backend. VITE_API_URL vacío = mismo origen (proxy de Vite en local).
const BASE = import.meta.env.VITE_API_URL ?? ''

export type Respuesta = { pregunta: string; respuesta: string }

export type Pregunta = {
  numero: number
  total: number
  fin: boolean
  pregunta?: string
  tipo?: 'abierta' | 'opcion'
  opciones?: string[]
  objetivo?: string
  fuente?: 'fija' | 'ia' | 'respaldo'
}

export type Habilidad = { nombre: string; tipo: 'tecnica' | 'blanda'; nivel: number; evidencia: string }
export type RubroAfin = { rubro: string; afinidad: number; por_que: string }

export type Perfil = {
  resumen: string
  habilidades: Habilidad[]
  rubros: RubroAfin[]
  palabras_clave: string[]
  roles: string[]
  a_mejorar: string[]
  fuente?: 'ia' | 'demo'
}

export type PymeMatch = {
  rut: string
  razon_social: string
  rubro: string
  actividad: string
  comuna: string
  tamano: string
  trabajadores: number
  puntaje: number
  motivos: string[]
}

export type ResultadoMatch = { total_pymes: number; pymes: PymeMatch[]; nota: string }

async function llamar<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  const r = await fetch(`${BASE}${ruta}`, {
    method: cuerpo === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })
  if (!r.ok) {
    const detalle = await r.json().catch(() => ({}))
    throw new Error(detalle.detail ?? `Error ${r.status}`)
  }
  return r.json()
}

export const api = {
  comunas: () => llamar<{ comunas: string[] }>('/api/comunas'),
  siguientePregunta: (respuestas: Respuesta[]) => llamar<Pregunta>('/api/evaluacion/pregunta', { respuestas }),
  perfil: (respuestas: Respuesta[]) => llamar<Perfil>('/api/evaluacion/perfil', { respuestas }),
  match: (perfil: Perfil, comuna: string | null) =>
    llamar<ResultadoMatch>('/api/match', { perfil, comuna, limite: 20 }),
}
