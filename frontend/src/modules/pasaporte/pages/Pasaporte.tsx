import { Link } from "react-router-dom";
import { Award, CalendarDays, Medal, Radar as RadarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { MedallaVacia } from "@/modules/medallas";
import { leerSesion } from "@/lib/sesion";
import { RadarHabilidades, type Habilidad } from "../components/RadarHabilidades";

// TODO: GET /api/pasaporte/:jovenId → nivel, habilidades evidencias y medallas.
export function Pasaporte() {
  const habilidades: Habilidad[] = (leerSesion()?.perfil.habilidades ?? []).map((h) => ({ nombre: h.nombre, nivel: h.nivel }));
  return (
    <>
      <PageHeader
        titulo="Tu pasaporte de habilidades"
        descripcion="Cada desafío y cada feedback de una pyme suma evidencia. Con más evidencia, subes de nivel."
        accion={<Button variant="outline" asChild><Link to="/joven/calendario"><CalendarDays /> Mi calendario</Link></Button>}
      />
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
            {habilidades.length ? <RadarHabilidades datos={habilidades} /> : <EmptyState icono={RadarIcon} titulo="Sin habilidades todavía" texto="Haz la entrevista en Descubrir para ver tu gráfico." />}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Medal className="size-4 text-emerald-600" /> Medallas</CardTitle>
            <CardDescription>Cada trabajo hecho en NEXO te da una medalla con el detalle de lo que hiciste.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <MedallaVacia titulo="Primer trabajo" texto="Medalla verde. Se gana al completar tu primer trabajo en una pyme." />
            <MedallaVacia titulo="Siguiente nivel" texto="Nuevas medallas al sumar trabajos y buen feedback." />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
