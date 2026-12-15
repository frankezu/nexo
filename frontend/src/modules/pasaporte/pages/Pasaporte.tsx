import { Link } from "react-router-dom";
import { CalendarDays, Check, Radar as RadarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { Insignia, MedallaVacia } from "@/modules/medallas";
import { TrabajosParaTi } from "@/modules/matching";
import { leerSesion } from "@/lib/sesion";
import { RadarHabilidades, type Habilidad } from "../components/RadarHabilidades";

// Repisa de medallas: las que se pueden ganar. Se llenan cuando una pyme deja su medalla.
const REPISA = ["Primer trabajo", "Atención al cliente", "Orden de bodega"];

// TODO: GET /api/pasaporte/:jovenId → nivel, habilidades, evidencias y medallas.
export function Pasaporte() {
  const sesion = leerSesion();
  const perfil = sesion?.perfil;
  const habilidades: Habilidad[] = (perfil?.habilidades ?? []).map((h) => ({ nombre: h.nombre, nivel: h.nivel }));
  const destacas = (perfil?.habilidades ?? []).filter((h) => h.nivel >= 4).map((h) => h.nombre);
  const reforzar = perfil?.a_mejorar ?? [];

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
      {/* Estructura de la maqueta F4: columna principal (feedback y medallas) y lateral (nivel y trabajos). */}
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-baseline justify-between gap-2">
              <CardTitle>Tu feedback de habilidades</CardTitle>
              <span className="text-[13px] text-muted-foreground">Privado: solo tú lo ves</span>
            </CardHeader>
            <CardContent className="space-y-4">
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
                  {habilidades.length > 0 && <RadarHabilidades datos={habilidades} />}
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

          <Card>
            <CardHeader>
              <CardTitle>Mis medallas</CardTitle>
              <CardDescription>Cada trabajo hecho en NEXO te deja una medalla: la insignia, los tags del trabajo y el comentario de la pyme. Este es tu perfil, no un CV.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <ul className="flex flex-wrap gap-5" aria-label="Repisa de medallas">
                {REPISA.map((r, i) => (
                  <li key={r} className="flex w-24 flex-col items-center gap-2 text-center text-[13px] text-muted-foreground">
                    <Insignia tipo={i === 0 ? "primer-trabajo" : "competencia"} vacia />
                    {r}
                  </li>
                ))}
              </ul>
              <div className="grid gap-4 md:grid-cols-2">
                <MedallaVacia titulo="Medalla de primer trabajo" texto="Se gana al completar tu primer trabajo en una pyme. La da la pyme, con su comentario." />
                <MedallaVacia titulo="Medallas de competencia" texto="Se ganan al sumar varios trabajos que piden la misma competencia." />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">Tu nivel</span>
              <Badge variant="accent">{perfil ? "Primer paso" : "Sin nivel"}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <Progress value={perfil ? 25 : 0} />
              <p className="text-[15px] text-muted-foreground">{perfil ? "Tu primera medalla te lleva a En marcha." : "Haz la entrevista para partir."}</p>
            </CardContent>
          </Card>
          <TrabajosParaTi />
        </div>
      </div>
    </>
  );
}
