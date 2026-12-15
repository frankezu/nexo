import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, CalendarDays, Medal, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MedallaVacia } from "@/modules/medallas";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";

export function PanelPyme() {
  return (
    <>
      <PageHeader
        titulo="Panel de tu pyme"
        descripcion="Tus vacantes y los jóvenes que hacen match."
        accion={<Button asChild><Link to="/pyme/vacantes/nueva"><Plus /> Nueva vacante</Link></Button>}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { t: "Vacantes activas", i: Briefcase },
          { t: "Jóvenes con match", i: Users },
          { t: "Feedbacks dados", i: Users },
        ].map(({ t, i: I }) => (
          <Card key={t} className="gap-2 py-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t}</CardTitle>
              <I className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">—</CardContent>
          </Card>
        ))}
      </div>
      <Card className="mb-6 border-primary/40">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" /> ¿Qué días te conviene contratar?</CardTitle>
            <CardDescription>Sube tus ventas diarias en CSV y mira en un calendario qué días se llena tu local.</CardDescription>
          </div>
          <Button asChild><Link to="/pyme/demanda">Ver calendario de demanda <ArrowRight /></Link></Button>
        </CardHeader>
      </Card>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Medal className="size-4 text-emerald-600" /> Crecimiento de tu pyme</CardTitle>
          <CardDescription>La pyme también sube de nivel: cada joven que forma suma reconocimiento.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <MedallaVacia titulo="Primer talento" texto="Se gana al dar el primer empleo a un joven en NEXO." />
          <MedallaVacia titulo="Pyme formadora" texto="Al dar feedback a varios jóvenes." />
        </CardContent>
      </Card>
      <EmptyState
        icono={Briefcase}
        titulo="Aún no tienes vacantes"
        texto="Describe lo que necesitas y la IA la arma por competencias, en lenguaje simple."
        accion={<Button asChild variant="outline"><Link to="/pyme/vacantes/nueva">Crear la primera</Link></Button>}
      />
    </>
  );
}
