import { Link } from "react-router-dom";
import { ArrowRight, Bot, Briefcase, CalendarDays, Medal, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MedallaVacia } from "@/modules/medallas";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { perfilesGuardados } from "@/modules/matching";
import { formatoDias, formatoPago, postulaciones, SelloLegal, vacantesPublicadas } from "@/modules/vacantes";
import { eleccion, postulantesRecibidos } from "@/modules/postulantes";

export function PanelPyme() {
  const vacantes = vacantesPublicadas();
  const postulantes = postulaciones();
  // Postulaciones = las de jóvenes en este equipo + los postulantes de la demo que llegaron a cada vacante.
  const recibidas = (id: string) => postulantes.filter((p) => p.vacanteId === id).length + postulantesRecibidos(id);
  const contadores = [vacantes.length, perfilesGuardados().length, vacantes.reduce((s, v) => s + recibidas(v.id), 0) || postulantes.length];
  return (
    <>
      <PageHeader
        titulo="Panel de tu pyme"
        descripcion="Tus vacantes y los jóvenes que hacen match."
        accion={<Button asChild><Link to="/pyme/vacantes/nueva"><Bot /> Hablar con el asistente</Link></Button>}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { t: "Vacantes activas", i: Briefcase },
          { t: "Jóvenes con match", i: Users },
          { t: "Postulaciones", i: Users },
        ].map(({ t, i: I }, n) => (
          <Card key={t} className="gap-2 py-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t}</CardTitle>
              <I className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">{contadores[n] || "—"}</CardContent>
          </Card>
        ))}
      </div>
      <Card className="mb-6 bg-pyme-soft">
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
          <CardTitle className="flex items-center gap-2"><Medal className="size-4 text-pyme" /> Crecimiento de tu pyme</CardTitle>
          <CardDescription>La pyme también sube de nivel: cada joven que forma suma reconocimiento.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <MedallaVacia titulo="Primer talento" texto="Se gana al dar el primer empleo a un joven en NEXO." />
          <MedallaVacia titulo="Pyme formadora" texto="Al dar feedback a varios jóvenes." />
        </CardContent>
      </Card>
      {vacantes.length ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Briefcase className="size-4" /> Tus vacantes publicadas</CardTitle>
            <CardDescription>Empleos que creaste con el asistente. Todos pasaron el chequeo legal.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y-2 divide-dashed divide-ink border-y-2 border-dashed border-ink">
              {vacantes.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="space-y-1">
                    <p className="font-bold">{v.titulo}</p>
                    <p className="text-sm text-muted-foreground">{formatoDias(v.dias)} · {v.horario} · {formatoPago(v)} · {recibidas(v.id)} postulaciones</p>
                    <SelloLegal />
                    {eleccion(v.id) && <p className="text-sm font-bold text-pyme">Elegiste a {eleccion(v.id)!.nombre}</p>}
                  </div>
                  <Button variant="outline" size="sm" asChild><Link to={`/pyme/vacantes/${v.id}/candidatos`}>Ver postulantes <ArrowRight /></Link></Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          icono={Briefcase}
          titulo="Aún no tienes vacantes"
          texto="Cuéntale al asistente qué le pasa a tu negocio. Si conviene sumar a alguien, arma el empleo y revisa que cumpla la ley."
          accion={<Button asChild variant="outline"><Link to="/pyme/vacantes/nueva"><Plus /> Crear la primera</Link></Button>}
        />
      )}
    </>
  );
}
