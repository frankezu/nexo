import { Link } from "react-router-dom";
import { ArrowRight, Bot, Briefcase, CalendarDays, Medal, Plus, Sparkles, Users } from "lucide-react";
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
      />
      {/* Asistente IA: lo principal de la pyme, por eso va primero y en bloque oscuro. */}
      <section className="relative isolate mb-8 overflow-hidden border-2 border-ink bg-ink p-6 text-[#EDEBDD] shadow-[6px_6px_0_var(--pyme)] sm:p-8">
        <svg viewBox="0 0 100 100" aria-hidden className="absolute -right-10 -bottom-10 -z-10 hidden size-64 sm:block">
          <path d="M14 14 L86 86" stroke="#EDEBDD" strokeWidth={26} />
          <path d="M86 14 L14 86" stroke="#EDEBDD" strokeWidth={26} />
          <path d="M14 14 L86 86" stroke="#6B6164" strokeWidth={19} />
          <path d="M86 14 L14 86" stroke="#B0444C" strokeWidth={19} />
        </svg>
        <p className="mb-3 inline-flex items-center gap-2 border-2 border-[#EDEBDD] bg-pyme px-2.5 py-1 text-xs font-extrabold tracking-[0.06em] uppercase">
          <Sparkles className="size-3.5" aria-hidden /> Asistente IA
        </p>
        <h2 className="max-w-2xl font-display text-[30px] leading-9 font-extrabold sm:text-[40px] sm:leading-[46px]">Cuéntale qué le pasa a tu negocio. El asistente arma el empleo por ti.</h2>
        <ol className="mt-5 grid max-w-3xl gap-3 text-[15px] leading-6 sm:grid-cols-3">
          {[
            ["1", "Le hablas o escribes", "Con tus palabras: qué falta, cuándo y cuánto puedes pagar."],
            ["2", "Arma el empleo", "Tareas, horario y habilidades, en lenguaje simple."],
            ["3", "Revisa la ley y publica", "Solo se publica si cumple con la normativa laboral."],
          ].map(([n, t, d]) => (
            <li key={n} className="border-2 border-[#EDEBDD]/40 p-3">
              <span className="font-display text-2xl font-extrabold text-[#EDEBDD]">{n}</span>
              <p className="font-bold">{t}</p>
              <p className="text-[#D6D0B4]">{d}</p>
            </li>
          ))}
        </ol>
        <Link
          to="/pyme/vacantes/nueva"
          className="mt-6 inline-flex min-h-12 items-center gap-2 border-2 border-[#EDEBDD] bg-pyme px-6 text-base font-bold text-white shadow-[3px_3px_0_#EDEBDD] transition-[transform,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <Bot className="size-5" /> Hablar con el asistente IA <ArrowRight className="size-4" />
        </Link>
      </section>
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
