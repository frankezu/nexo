import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { api, type Perfil, type Pregunta, type Respuesta } from '../api'

type Props = { onTerminar: (perfil: Perfil, respuestas: Respuesta[]) => void }

export default function Evaluacion({ onTerminar }: Props) {
  const [respuestas, setRespuestas] = useState<Respuesta[]>([])
  const [pregunta, setPregunta] = useState<Pregunta | null>(null)
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [analizando, setAnalizando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function avanzar(lista: Respuesta[]) {
    setCargando(true)
    setError(null)
    try {
      const q = await api.siguientePregunta(lista)
      if (q.fin) {
        setAnalizando(true)
        const perfil = await api.perfil(lista)
        onTerminar(perfil, lista)
        return
      }
      setPregunta(q)
      setTexto('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo falló')
      setAnalizando(false)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    avanzar([])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function responder(valor: string) {
    if (!pregunta?.pregunta || !valor.trim()) return
    const lista = [...respuestas, { pregunta: pregunta.pregunta, respuesta: valor.trim() }]
    setRespuestas(lista)
    avanzar(lista)
  }

  if (analizando) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-slate-600">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p>Analizando tus respuestas para encontrar tus habilidades...</p>
      </div>
    )
  }

  const total = pregunta?.total ?? 6
  const numero = pregunta?.numero ?? respuestas.length + 1

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="mb-2 flex justify-between text-sm text-slate-500">
          <span>Pregunta {numero} de {total}</span>
          {pregunta?.fuente === 'ia' && <span className="text-indigo-600">Pregunta generada por IA según tus respuestas</span>}
        </div>
        <div className="h-2 rounded-full bg-slate-200">
          <div className="h-2 rounded-full bg-indigo-600 transition-all" style={{ width: `${((numero - 1) / total) * 100}%` }} />
        </div>
      </div>

      {respuestas.length > 0 && (
        <ol className="space-y-2 text-sm">
          {respuestas.map((r, i) => (
            <li key={i} className="rounded-lg bg-white p-3 text-slate-600 ring-1 ring-slate-200">
              <p className="font-medium text-slate-800">{r.pregunta}</p>
              <p className="mt-1">{r.respuesta}</p>
            </li>
          ))}
        </ol>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        {cargando || !pregunta ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Pensando la siguiente pregunta...
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-lg font-medium text-slate-900">{pregunta.pregunta}</p>
            {pregunta.tipo === 'opcion' && pregunta.opciones?.length ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {pregunta.opciones.map((o) => (
                  <button
                    key={o}
                    onClick={() => responder(o)}
                    className="rounded-lg border border-slate-300 px-4 py-3 text-left hover:border-indigo-500 hover:bg-indigo-50"
                  >
                    {o}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  responder(texto)
                }}
                className="space-y-3"
              >
                <textarea
                  autoFocus
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      responder(texto)
                    }
                  }}
                  rows={4}
                  maxLength={1500}
                  placeholder="Escribe con tus palabras, sin miedo a lo informal"
                  className="w-full rounded-lg border border-slate-300 p-3 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  disabled={!texto.trim()}
                  className="rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                >
                  Siguiente
                </button>
              </form>
            )}
          </div>
        )}
        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}.{' '}
            <button className="underline" onClick={() => avanzar(respuestas)}>
              Reintentar
            </button>
          </p>
        )}
      </div>
    </section>
  )
}
