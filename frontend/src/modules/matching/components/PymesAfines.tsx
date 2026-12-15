import { useEffect, useState } from "react";
import { Building2, Loader2, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { pymesParaJoven, type MatchPymes } from "../api";

const capital = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

type Props = { perfil: Parameters<typeof pymesParaJoven>[0]; comuna: string | null };

/** Pymes reales del SII afines al perfil de un joven, con puntaje y motivos del match. */
export function PymesAfines({ perfil, comuna }: Props) {
  const [match, setMatch] = useState<MatchPymes | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    pymesParaJoven(perfil, comuna).then(setMatch).catch((e: Error) => setError(e.message));
  }, [perfil, comuna]);

  if (error) return <p className="text-destructive">No se pudo buscar pymes: {error}</p>;
  if (!match)
    return (
      <p className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Buscando pymes...
      </p>
    );

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {match.pymes.length} de {match.total_pymes.toLocaleString("es-CL")} pymes analizadas. {match.nota}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {match.pymes.map((p) => (
          <Card key={p.rut} className="gap-2">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-base">{p.razon_social}</CardTitle>
                <Badge>{p.puntaje}%</Badge>
              </div>
              <CardDescription>{capital(p.actividad)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="size-3" />{p.comuna}</span>
                <span className="flex items-center gap-1"><Building2 className="size-3" />{p.tamano}</span>
                <span className="flex items-center gap-1"><Users className="size-3" />{p.trabajadores} trabajadores</span>
              </div>
              <ul className="space-y-0.5 text-xs text-emerald-700">
                {p.motivos.map((m) => <li key={m}>✓ {m}</li>)}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
