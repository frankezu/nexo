import { useEffect, useRef, useState } from "react";
import { Loader2, PartyPopper, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/select";
import { comunas as pedirComunas } from "@/modules/pymes/api";
import {
  comunaLocal,
  deshacerEleccion,
  eleccion,
  elegir,
  guardarComunaLocal,
  postulantesDe,
  type Eleccion,
  type ResultadoPostulantes,
  type VacanteParaPostular,
} from "../api";
import { TarjetaPostulante } from "./TarjetaPostulante";

/** Espera mínima la primera vez, para que se note que los jóvenes "están postulando". */
const ESPERA_MS = 1400;

/**
 * Jóvenes que postularon a una vacante, ordenados por match, para que la pyme elija a la persona indicada.
 * Son perfiles ficticios de la demo con habilidades distintas (backend/data/postulantes.json).
 *
 * - `comuna`: si la página ya tiene un selector de comuna, pásala aquí; si no, el bloque muestra el suyo.
 * - `recienPublicada`: muestra unos segundos "Avisando a jóvenes..." y luego baja hasta la lista.
 */
export function Postulantes({ vacante, comuna, recienPublicada = false, inicial = 4 }: {
  vacante: VacanteParaPostular;
  comuna?: string;
  recienPublicada?: boolean;
  inicial?: number;
}) {
  const [resultado, setResultado] = useState<ResultadoPostulantes | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [todos, setTodos] = useState(false);
  const [elegida, setElegida] = useState<Eleccion | null>(() => eleccion(vacante.id));
  const [comunaPropia, setComunaPropia] = useState(comunaLocal);
  const [comunas, setComunas] = useState<string[]>([]);
  const caja = useRef<HTMLElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  const esperar = useRef(recienPublicada);
  const controlada = comuna !== undefined;
  const comunaUsada = controlada ? comuna : comunaPropia;
  const clave = JSON.stringify([vacante.id, vacante.competencias, vacante.dias, vacante.horario, vacante.rol, comunaUsada]);

  // Recién publicada: que se vea el aviso de que los jóvenes están postulando.
  useEffect(() => {
    if (esperar.current) setTimeout(() => aviso.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
  }, []);

  useEffect(() => {
    if (!controlada) pedirComunas().then((r) => setComunas(r.comunas)).catch(() => setComunas([]));
  }, [controlada]);

  useEffect(() => {
    let vigente = true;
    const espera = esperar.current ? new Promise((r) => setTimeout(r, ESPERA_MS)) : Promise.resolve();
    setError(null);
    Promise.all([postulantesDe(vacante, comunaUsada || null), espera])
      .then(([r]) => {
        if (!vigente) return;
        setResultado(r);
        if (esperar.current) {
          esperar.current = false;
          setTimeout(() => caja.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
        }
      })
      .catch((e: Error) => vigente && setError(e.message));
    return () => {
      vigente = false;
    };
    // `clave` resume la vacante y la comuna: solo se vuelve a pedir si cambian.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  function cambiarComuna(c: string) {
    setComunaPropia(c);
    guardarComunaLocal(c);
  }

  if (error) return <p className="text-sm text-destructive">No pude traer a los postulantes: {error}</p>;
  if (!resultado) {
    return (
      <p ref={aviso} className="flex items-center gap-2 border-2 border-dashed border-ink bg-leche px-4 py-3 text-[15px] text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" /> {recienPublicada ? "Avisando a jóvenes con habilidades para esta vacante..." : "Buscando postulantes..."}
      </p>
    );
  }

  const lista = todos ? resultado.postulantes : resultado.postulantes.slice(0, inicial);
  const restantes = resultado.postulantes.length - lista.length;
  const elegidaAqui = resultado.postulantes.find((p) => p.id === elegida?.postulanteId);

  return (
    <section ref={caja} className="scroll-mt-28 space-y-3" aria-label="Postulantes de la vacante">
      <header className="space-y-3 border-2 border-ink bg-leche p-4 shadow-boton">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center border-2 border-ink bg-pyme text-white"><Users className="size-5" /></span>
          <div className="space-y-1">
            <p className="nx-eyebrow">Postulaciones</p>
            <h3 className="font-display text-xl leading-6 font-extrabold">{resultado.resumen}</h3>
            <p className="text-sm text-muted-foreground">
              Ordenados por match con lo que pide tu vacante. Revisa su perfil y elige a quien te sirva: nadie queda fuera de forma automática.
            </p>
          </div>
        </div>
        {!controlada && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label htmlFor={`comuna-${vacante.id}`} className="font-bold">¿En qué comuna está tu local?</label>
            <NativeSelect id={`comuna-${vacante.id}`} value={comunaPropia} onChange={(e) => cambiarComuna(e.target.value)} className="h-9 w-auto min-w-48 text-sm">
              <option value="">Sin comuna</option>
              {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
            </NativeSelect>
          </div>
        )}
      </header>

      {elegida && (
        <div className="flex gap-3 border-2 border-ink bg-logro p-4" role="status">
          <PartyPopper className="mt-0.5 size-5 shrink-0" />
          <p className="text-[15px] leading-6">
            <strong>Elegiste a {elegida.nombre.replace(/\.$/, "")}.</strong> Le avisamos por NEXO para coordinar el desafío o una entrevista corta.
            {" "}Si no resulta, puedes elegir a otra persona de la lista.
            {!elegidaAqui && " (Ya no aparece con estos filtros.)"}
          </p>
        </div>
      )}

      <ol className="space-y-3">
        {lista.map((p, n) => (
          <li key={p.id}>
            <TarjetaPostulante
              p={p}
              n={n}
              elegida={elegida?.postulanteId === p.id}
              otraElegida={!!elegida && elegida.postulanteId !== p.id}
              onElegir={() => setElegida(elegir(vacante.id, p))}
              onDeshacer={() => {
                deshacerEleccion(vacante.id);
                setElegida(null);
              }}
            />
          </li>
        ))}
      </ol>

      {restantes > 0 && (
        <Button variant="outline" className="w-full" onClick={() => setTodos(true)}>
          Ver {restantes} postulantes más
        </Button>
      )}
      <p className="text-xs text-muted-foreground">{resultado.nota}</p>
    </section>
  );
}
