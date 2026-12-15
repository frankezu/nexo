import { Award, BadgeCheck, Radar as RadarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { RadarHabilidades, type Habilidad } from "../components/RadarHabilidades";

// TODO: GET /api/pasaporte/:jovenId → nivel, habilidades y evidencias (desafíos y feedback de pymes).
export function Pasaporte() {
  const habilidades: Habilidad[] = [];
  return (
    <>
      <PageHeader titulo="Tu pasaporte de habilidades" descripcion="Cada desafío y cada feedback de una pyme suma evidencia. Con más evidencia, subes de nivel." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Award className="size-4 text-primary" /> Nivel</CardTitle>
            <CardDescription>Sube con evidencia verificada.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Badge variant="secondary">Nivel —</Badge>
            <Progress value={0} />
            <p className="text-sm text-muted-foreground">Te falta evidencia para el siguiente nivel.</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><RadarIcon className="size-4" /> Habilidades</CardTitle>
          </CardHeader>
          <CardContent>
            {habilidades.length ? <RadarHabilidades datos={habilidades} /> : <EmptyState icono={RadarIcon} titulo="Sin habilidades todavía" texto="Resuelve un desafío para ver tu gráfico." />}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BadgeCheck className="size-4 text-accent-foreground" /> Evidencias</CardTitle>
            <CardDescription>Desafíos aprobados y feedback de pymes donde trabajaste.</CardDescription>
          </CardHeader>
          <CardContent><EmptyState icono={BadgeCheck} titulo="Aún no hay evidencias" /></CardContent>
        </Card>
      </div>
    </>
  );
}
