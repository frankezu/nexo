import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CalendarDays, Check, Radar as RadarIcon, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { ImagenInsignia, INSIGNIAS, VitrinaInsignias, estadoInsignias } from "@/modules/medallas";
import { TrabajosParaTi } from "@/modules/matching";
import { leerSesion } from "@/lib/sesion";
import { desafiosResueltos } from "@/modules/desafios/registro";
import { RadarHabilidades, type Habilidad } from "../components/RadarHabilidades";

/**
 * Con /joven/pasaporte#insignias deja la vitrina arriba. Las pymes de la columna lateral cargan después
 * y la empujan hacia abajo, así que se vuelve a alinear mientras cambie el alto (hasta que la persona scrollee).
 */
function useIrAInsignias() {
  const { hash } = useLocation();
  useEffect(() => {
    const el = hash === "#insignias" ? document.getElementById("insignias") : null;
    if (!el) return;
    const alinear = new ResizeObserver(() => el.scrollIntoView({ block: "start" }));
    alinear.observe(document.body);
    const parar = () => alinear.disconnect();
    const t = window.setTimeout(parar, 3000);
    window.addEventListener("wheel", parar, { once: true });
    window.addEventListener("touchstart", parar, { once: true });
    return () => {
      window.clearTimeout(t);
      parar();
      window.removeEventListener("wheel", parar);
      window.removeEventListener("touchstart", parar);
    };
  }, [hash]);
}

// TODO: GET /api/pasaporte/:jovenId → nivel, habilidades, evidencias y medallas.
export function Pasaporte() {
  const sesion = leerSesion();
  const perfil = sesion?.perfil;
  const habilidades: Habilidad[] = (perfil?.habilidades ?? []).map((h) => ({ nombre: h.nombre, nivel: h.nivel }));
  const destacas = (perfil?.habilidades ?? []).filter((h) => h.nivel >= 4).map((h) => h.nombre);
  const reforzar = perfil?.a_mejorar ?? [];
  const estados = estadoInsignias();
  useIrAInsignias();
  const nGanadas = [...estados.values()].filter((e) => e.estado === "ganada").length;
  const desafios = desafiosResueltos();

  return (
    <>
      <PageHeader
        antetitulo="Tu camino · paso 5 de 5"
        titulo="Tu pasaporte de experiencia"
        descripcion="Tus habilidades, las medallas que te dieron las pymes y sus comentarios: lo que muestras en vez de un CV."
        accion={
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" asChild><Link to="/joven/calendario"><CalendarDays /> Mi calendario</Link></Button>
            <Button asChild><Link to="/joven/desafios">Resolver un desafío</Link></Button>
          </div>
        }
      />
      {/* Estructura de la maqueta F4: columna principal (feedback) y lateral (nivel y trabajos); abajo, las insignias. */}
      <div className="flex flex-wrap items-stretch gap-6">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-6">
          <Card className="flex-1">
            <CardHeader className="flex flex-row flex-wrap items-baseline justify-between gap-2">
              <CardTitle>Tu feedback de habilidades</CardTitle>
              <span className="text-[13px] text-muted-foreground">Privado: solo tú lo ves</span>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              {perfil ? (
                <>
                  {destacas.length > 0 && (
                    <div className="space-y-2">
                      <p className="nx-eyebrow !text-pyme">Destacas en</p>
                      <ul className="flex flex-wrap gap-2">{destacas.map((d) => <li key={d} className="nx-chip"><Check className="size-3.5" />{d}</li>)}</ul>
                    </div>
                  )}
                  {reforzar.length > 0 && (
                    <div className="space-y-2">
                      <p className="nx-eyebrow !text-muted-foreground">Para reforzar</p>
                      <ul className="flex flex-wrap gap-2">{reforzar.map((r) => <li key={r} className="nx-chip border-dashed bg-pyme-soft/50">{r}</li>)}</ul>
                    </div>
                  )}
                  {habilidades.length > 0 && (
                    <div className="flex w-full flex-1 flex-col justify-center">
                      <RadarHabilidades datos={habilidades} alto={400} radio="62%" />
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  icono={RadarIcon}
                  titulo="Sin habilidades todavía"
                  texto="Haz la entrevista en Descubrir y la IA te dirá en qué destacas."
                  accion={<Button asChild><Link to="/joven/descubrir">Descubrir mis habilidades</Link></Button>}
                />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">Tu nivel</span>
              <Badge variant="accent">{perfil ? "Primer paso" : "Sin nivel"}</Badge>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <ImagenInsignia id="primer-paso" apagada={!perfil} className="size-16" />
              <div className="min-w-0 flex-1 space-y-3">
                <Progress value={perfil ? 25 : 0} />
                <p className="text-[15px] text-muted-foreground">{perfil ? "Tu primer trabajo terminado te lleva a En marcha." : "Haz la entrevista para partir."}</p>
              </div>
            </CardContent>
          </Card>
          <TrabajosParaTi />
        </div>
      </div>

      {/* Evidencias: los desafíos resueltos, con su mejor puntaje y las insignias que dejaron en camino. */}
      <Card className="mt-6">
        <CardHeader className="flex flex-row flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="max-w-3xl space-y-1.5">
            <CardTitle>Tus desafíos</CardTitle>
            <CardDescription>Evidencia de lo que sabes hacer: situaciones reales que resolviste y la IA evaluó con una pauta.</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild><Link to="/joven/desafios">{desafios.length ? "Resolver otro" : "Ver desafíos"} <ArrowRight /></Link></Button>
        </CardHeader>
        <CardContent>
          {desafios.length ? (
            <ul className="divide-y-2 divide-dashed divide-arena-soft">
              {desafios.map((d) => (
                <li key={d.desafioId} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-[1_1_260px]">
                    <p className="font-bold">{d.titulo}</p>
                    <p className="text-sm text-muted-foreground">{d.pyme} · {d.area} · {new Date(d.fecha).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}</p>
                  </div>
                  {d.insignias.length > 0 && (
                    <ul className="flex gap-1" aria-label="Insignias en camino">
                      {d.insignias.map((i) => <li key={i}><ImagenInsignia id={i} className="size-9" /></li>)}
                    </ul>
                  )}
                  <p className="w-28 text-right text-sm">
                    <strong className="font-display text-2xl font-extrabold">{d.puntaje}</strong>
                    <span className="text-muted-foreground">/100</span>
                    <span className="block text-[13px] font-semibold">{d.nivel}</span>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icono={Target} titulo="Aún no resuelves desafíos" texto="Son situaciones cortas de pymes de barrio. Te dan feedback y dejan tus insignias en camino." />
          )}
        </CardContent>
      </Card>

      <Card id="insignias" className="mt-6 scroll-mt-24">
        <CardHeader className="flex flex-row flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="max-w-3xl space-y-1.5">
            <CardTitle>Mis insignias</CardTitle>
            <CardDescription>Cada trabajo que terminas en NEXO te deja insignias verificadas por la pyme. Este es tu perfil, no un CV.</CardDescription>
          </div>
          <div className="w-full space-y-1.5 sm:w-60">
            <p className="text-sm sm:text-right"><strong className="font-display text-2xl font-extrabold">{nGanadas}</strong> <span className="text-muted-foreground">de {INSIGNIAS.length} ganadas</span></p>
            <Progress value={(nGanadas / INSIGNIAS.length) * 100} />
          </div>
        </CardHeader>
        <CardContent>
          <VitrinaInsignias estados={estados} />
        </CardContent>
      </Card>
    </>
  );
}
