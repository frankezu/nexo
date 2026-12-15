import { useState } from 'react'
import type { Perfil, Respuesta } from './api'
import Inicio from './pages/Inicio'
import Evaluacion from './pages/Evaluacion'
import Resultado from './pages/Resultado'

type Etapa =
  | { paso: 'inicio' }
  | { paso: 'evaluacion'; comuna: string | null }
  | { paso: 'resultado'; comuna: string | null; perfil: Perfil; respuestas: Respuesta[] }

export default function App() {
  const [etapa, setEtapa] = useState<Etapa>({ paso: 'inicio' })

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <button onClick={() => setEtapa({ paso: 'inicio' })} className="text-lg font-bold text-indigo-700">
            Tu Match Pyme
          </button>
          <span className="text-xs text-slate-500">Hackatón Samsung SIC 2026</span>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        {etapa.paso === 'inicio' && <Inicio onEmpezar={(comuna) => setEtapa({ paso: 'evaluacion', comuna })} />}
        {etapa.paso === 'evaluacion' && (
          <Evaluacion
            onTerminar={(perfil, respuestas) => setEtapa({ paso: 'resultado', comuna: etapa.comuna, perfil, respuestas })}
          />
        )}
        {etapa.paso === 'resultado' && (
          <Resultado perfil={etapa.perfil} comuna={etapa.comuna} onReiniciar={() => setEtapa({ paso: 'inicio' })} />
        )}
      </main>
    </div>
  )
}
