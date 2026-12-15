import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Perfil } from "@/modules/jovenes/api";
import { capitalizar, numero } from "@/lib/formato";
import { ChipsInsignias, estadoInsignias, ganadas, insigniasDePyme } from "@/modules/medallas";
import { pymesParaPerfil, type ResultadoMatch } from "../api";
import { FilaMatch } from "./FilaMatch";

/** En la versión compacta, una línea corta como en la maqueta: sin el nombre largo del rubro del SII. */
function porque(motivos: string[], compacta: boolean) {
  const cortos = compacta ? motivos.filter((m) => !m.startsWith("Rubro afín")).slice(0, 2) : motivos;
  return (cortos.length ? cortos : motivos.slice(0, 1)).join(". ") + ".";
}

/** Pymes reales del SII que calzan con un perfil, en filas de match con el porqué de cada una. */
export function ListaPymes({ perfil, comuna, limite = 20, compacta = false }: {
  perfil: Perfil;
  comuna: string | null;
  limite?: number;
  /** Sin la nota del SII ni la actividad: para la columna lateral del pasaporte. */
  compacta?: boolean;
}) {
  const [match, setMatch] = useState<ResultadoMatch | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [yaGanadas] = useState(() => ganadas(estadoInsignias()));

  useEffect(() => {
    pymesParaPerfil(perfil, comuna, limite).then(setMatch).catch((e: Error) => setError(e.message));
  }, [perfil, comuna, limite]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!match)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Buscando pymes...
      </p>
    );
  if (!match.pymes.length) return <p className="text-sm text-muted-foreground">Todavía no encontramos pymes que calcen. Prueba otra comuna o haz otra entrevista.</p>;

  return (
    <div className="space-y-3">
      <ul>
        {match.pymes.map((p) => (
          <FilaMatch
            key={p.rut}
            puntaje={p.puntaje}
            titulo={p.razon_social}
            detalle={compacta ? p.comuna : `${capitalizar(p.actividad)} · ${p.comuna} · ${p.trabajadores} trabajadores`}
            porque={porque(p.motivos, compacta)}
            extra={<ChipsInsignias ids={insigniasDePyme(p, yaGanadas).slice(0, 4)} titulo="Podrías ganar" compacta={compacta} className="pt-1.5" />}
          />
        ))}
      </ul>
      {!compacta && <p className="text-xs text-muted-foreground">{match.pymes.length} de {numero(match.total_pymes)} pymes analizadas. {match.nota}</p>}
    </div>
  );
}
