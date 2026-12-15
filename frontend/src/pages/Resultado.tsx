import { useEffect, useState } from 'react'
import { Building2, Loader2, MapPin, Users } from 'lucide-react'
import { api, type Perfil, type ResultadoMatch } from '../api'

type Props = { perfil: Perfil; comuna: string | null; onReiniciar: () => void }

const capital = (s: string) => s.charAt(0) + s.slice(1).toLowerCase()

export default function Resultado({ perfil, comuna, onReiniciar }: Props) {
  const [match, setMatch] = useState<ResultadoMatch | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.match(perfil, comuna).then(setMatch).catch((e) => setError(e.message))
  }, [perfil, comuna])

  return (
    <section className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-slate-900">Tu perfil</h1>
        <p className="mt-2 text-slate-700">{perfil.resumen}</p>
        {perfil.fuente === 'demo' && (
          <p className="mt-2 text-xs text-amber-700">Modo demo: perfil de ejemplo, sin llamar a la IA.</p>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="mb-3 font-semibold text-slate-900">Habilidades detectadas</h2>
            <ul className="space-y-3">
              {perfil.habilidades.map((h) => (
                <li key={h.nombre}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {h.nombre}{' '}
                      <span className={`ml-1 rounded px-1.5 py-0.5 text-xs ${h.tipo === 'tecnica' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {h.tipo === 'tecnica' ? 'técnica' : 'blanda'}
                      </span>
                    </span>
                    <span className="text-slate-500">{h.nivel}/5</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-200">
                    <div className="h-1.5 rounded-full bg-indigo-600" style={{ width: `${(h.nivel / 5) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{h.evidencia}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-5">
            <div>
              <h2 className="mb-2 font-semibold text-slate-900">Puestos donde podrías partir</h2>
              <div className="flex flex-wrap gap-2">
                {perfil.roles.map((r) => (
                  <span key={r} className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-800">{r}</span>
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-2 font-semibold text-slate-900">Rubros afines</h2>
              <ul className="space-y-1 text-sm">
                {perfil.rubros.map((r) => (
                  <li key={r.rubro}>
                    <span className="font-medium">{capital(r.rubro)}</span>
                    <span className="text-slate-500"> · {r.por_que}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-2 font-semibold text-slate-900">Para potenciarte</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {perfil.a_mejorar.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Pymes que calzan contigo</h2>
          <button onClick={onReiniciar} className="text-sm text-indigo-700 underline">Hacer otra entrevista</button>
        </div>
        {error && <p className="text-red-600">{error}</p>}
        {!match && !error && (
          <p className="flex items-center gap-2 text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Buscando pymes...</p>
        )}
        {match && (
          <>
            <p className="text-sm text-slate-500">
              {match.pymes.length} de {match.total_pymes.toLocaleString('es-CL')} pymes analizadas. {match.nota}
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {match.pymes.map((p) => (
                <article key={p.rut} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-slate-900">{p.razon_social}</h3>
                    <span className="shrink-0 rounded-full bg-indigo-600 px-2 py-0.5 text-sm font-bold text-white">{p.puntaje}%</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{capital(p.actividad)}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.comuna}</span>
                    <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{p.tamano}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{p.trabajadores} trabajadores</span>
                  </div>
                  <ul className="mt-2 space-y-0.5 text-xs text-emerald-700">
                    {p.motivos.map((m) => <li key={m}>✓ {m}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
