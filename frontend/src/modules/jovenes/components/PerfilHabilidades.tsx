import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { PerfilJoven } from "../api";

const capital = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** Perfil que arma la IA: habilidades con evidencia, puestos posibles, rubros afines y qué mejorar. */
export function PerfilHabilidades({ perfil }: { perfil: PerfilJoven }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Tu perfil</CardTitle>
        <CardDescription className="text-base text-foreground">{perfil.resumen}</CardDescription>
        {perfil.fuente === "respaldo" && (
          <p className="text-xs text-amber-700">Modo demo: perfil de ejemplo, sin llamar a la IA.</p>
        )}
      </CardHeader>
      <CardContent className="grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-3 font-semibold">Habilidades detectadas</h3>
          <ul className="space-y-4">
            {perfil.habilidades.map((h) => (
              <li key={h.nombre} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    {h.nombre}
                    <Badge variant={h.tipo === "tecnica" ? "secondary" : "accent"}>{h.tipo === "tecnica" ? "técnica" : "blanda"}</Badge>
                  </span>
                  <span className="text-muted-foreground">{h.nivel}/5</span>
                </div>
                <Progress value={(h.nivel / 5) * 100} />
                <p className="text-xs text-muted-foreground">{h.evidencia}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 font-semibold">Puestos donde podrías partir</h3>
            <div className="flex flex-wrap gap-2">
              {perfil.roles.map((r) => <Badge key={r} variant="secondary" className="text-sm">{r}</Badge>)}
            </div>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Rubros afines</h3>
            <ul className="space-y-1 text-sm">
              {perfil.rubros.map((r) => (
                <li key={r.rubro}>
                  <span className="font-medium">{capital(r.rubro)}</span>
                  <span className="text-muted-foreground"> · {r.por_que}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Para potenciarte</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {perfil.a_mejorar.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
