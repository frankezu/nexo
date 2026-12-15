import { useEffect, useState } from 'react'
import { Briefcase, MessageCircle, Sparkles } from 'lucide-react'
import { api } from '../api'

export default function Inicio({ onEmpezar }: { onEmpezar: (comuna: string | null) => void }) {
  const [comunas, setComunas] = useState<string[]>([])
  const [comuna, setComuna] = useState('')

  useEffect(() => {
    api.comunas().then((r) => setComunas(r.comunas)).catch(() => setComunas([]))
  }, [])

  const pasos = [
    { icono: MessageCircle, titulo: 'Responde 6 preguntas', texto: 'Sobre lo que has estudiado, hecho y te gusta. Cuenta todo, también lo informal.' },
    { icono: Sparkles, titulo: 'La IA detecta tus habilidades', texto: 'Técnicas y blandas, con la evidencia de dónde salen.' },
    { icono: Briefcase, titulo: 'Te mostramos pymes afines', texto: 'Empresas reales de tu zona en rubros donde lo que sabes sirve.' },
  ]

  return (
    <section className="space-y-8">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">Descubre lo que sabes hacer y quién lo necesita</h1>
        <p className="mx-auto max-w-2xl text-slate-600">
          Una entrevista corta con IA para jóvenes sin mucha experiencia formal. Al final, un perfil de tus habilidades y
          una lista de pymes de la Región Metropolitana a las que les sirve tu perfil.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {pasos.map(({ icono: Icono, titulo, texto }) => (
          <div key={titulo} className="rounded-xl border border-slate-200 bg-white p-5">
            <Icono className="mb-3 h-6 w-6 text-indigo-600" />
            <h2 className="font-semibold text-slate-900">{titulo}</h2>
            <p className="mt-1 text-sm text-slate-600">{texto}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <label className="block text-sm font-medium text-slate-700">
          ¿En qué comuna vives? <span className="font-normal text-slate-500">(opcional, para priorizar pymes cerca)</span>
          <select
            value={comuna}
            onChange={(e) => setComuna(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Prefiero no decir</option>
            {comunas.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button
          onClick={() => onEmpezar(comuna || null)}
          className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Empezar entrevista
        </button>
        <p className="text-xs text-slate-500">
          No pedimos tu nombre ni tu RUT. Tus respuestas se usan solo para armar tu perfil.
        </p>
      </div>
    </section>
  )
}
