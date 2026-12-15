import { useEffect, useState } from "react";
import { Building2, Check, Loader2, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Perfil } from "@/modules/jovenes/api";
import { pymesParaPerfil, type ResultadoMatch } from "../api";

const capital = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** Pymes reales del SII que calzan con un perfil, con el porqué de cada match. */
export function ListaPymes({ perfil, comuna }: { perfil: Perfil; comuna: string | null }) {
  const [match, setMatch] = useState<ResultadoMatch | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    pymesParaPerfil(perfil, comuna).then(setMatch).catch((e: Error) => setError(e.message));
  }, [perfil, comuna]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!match)
    return (
      <p className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Buscando pymes...
      </p>
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {match.pymes.length} de {match.total_pymes.toLocaleString("es-CL")} pymes analizadas. {match.nota}
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {match.pymes.map((p) => (
          <Card key={p.rut} className="gap-3 py-4">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <CardTitle className="leading-snug">{p.razon_social}</CardTitle>
              <Badge className="shrink-0 text-sm">{p.puntaje}%</Badge>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-muted-foreground">{capital(p.actividad)}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="size-3" />{p.comuna}</span>
                <span className="flex items-center gap-1"><Building2 className="size-3" />{p.tamano}</span>
                <span className="flex items-center gap-1"><Users className="size-3" />{p.trabajadores} trabajadores</span>
              </div>
              <ul className="space-y-0.5 text-xs text-emerald-700">
                {p.motivos.map((m) => (
                  <li key={m} className="flex gap-1"><Check className="mt-0.5 size-3 shrink-0" />{m}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
