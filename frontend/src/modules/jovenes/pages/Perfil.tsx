import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Building2, GraduationCap, IdCard, Sparkles, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { leerSesion } from "@/lib/sesion";
import { capitalizar } from "@/lib/formato";
import { ListaPymes } from "@/modules/matching";
import { ResumenInsignias, estadoInsignias } from "@/modules/medallas";

/** Perfil generado por la IA a partir de la entrevista, y las pymes que calzan. */
export function PerfilJoven() {
  const sesion = leerSesion();
  if (!sesion) {
    return (
      <EmptyState
        icono={UserRound}
        titulo="Aún no tienes perfil"
        texto="Responde la entrevista para descubrir tus habilidades."
        accion={<Button asChild><Link to="/joven/descubrir">Empezar</Link></Button>}
      />
    );
  }
  const { perfil, comuna } = sesion;

  return (
    <div className="space-y-10">
      <PageHeader
        antetitulo="Resultado de tu entrevista"
        titulo="Tu perfil de habilidades"
        descripcion={perfil.resumen}
        accion={<Button variant="outline" asChild><Link to="/joven/descubrir">Hacer otra entrevista</Link></Button>}
      />
      {/* Siguiente paso claro apenas termina la entrevista: postular a ofertas o ver el pasaporte. */}
      <div className="-mt-4 flex flex-wrap items-center gap-3 border-2 border-ink bg-joven-soft p-4">
        <p className="mr-auto text-[15px] font-semibold">Tu perfil quedó guardado. ¿Qué sigue?</p>
        <Button asChild><Link to="/joven/ofertas"><Briefcase /> Ver ofertas de empleo <ArrowRight /></Link></Button>
        <Button variant="outline" asChild><Link to="/joven/pasaporte"><IdCard /> Ir a mi pasaporte</Link></Button>
      </div>
      {perfil.fuente === "demo" && <Badge variant="outline" className="-mt-4">Modo demo: perfil de ejemplo, sin llamar a la IA</Badge>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /> Habilidades detectadas</CardTitle>
            <CardDescription>Cada una con la evidencia que diste.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {perfil.habilidades.map((h) => (
              <div key={h.nombre} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    {h.nombre}
                    <Badge variant={h.tipo === "tecnica" ? "secondary" : "accent"}>{h.tipo === "tecnica" ? "técnica" : "transversal"}</Badge>
                  </span>
                  <span className="text-muted-foreground">{h.nivel}/5</span>
                </div>
                <Progress value={(h.nivel / 5) * 100} />
                <p className="text-xs text-muted-foreground">{h.evidencia}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="size-4" /> Dónde podrías partir</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex flex-wrap gap-2">{perfil.roles.map((r) => <Badge key={r} variant="secondary" className="text-sm">{r}</Badge>)}</div>
              <ul className="space-y-1">
                {perfil.rubros.map((r) => (
                  <li key={r.rubro}><span className="font-medium">{capitalizar(r.rubro)}</span><span className="text-muted-foreground"> · {r.por_que}</span></li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><GraduationCap className="size-4" /> Para potenciarte</CardTitle></CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1 pl-5 text-sm">{perfil.a_mejorar.map((a) => <li key={a}>{a}</li>)}</ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="space-y-1.5">
            <CardTitle className="text-xl">Tus insignias</CardTitle>
            <CardDescription>Junta insignias con cada trabajo que haces. Se ven en tu pasaporte.</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/joven/pasaporte#insignias">Ver las 22 <ArrowRight /></Link>
          </Button>
        </CardHeader>
        <CardContent><ResumenInsignias estados={estadoInsignias()} /></CardContent>
      </Card>

      <Card className="gap-2">
        <CardHeader>
          <CardTitle className="text-xl">Pymes que calzan contigo</CardTitle>
          <CardDescription>Ordenadas por match, con el porqué de cada una y las insignias que podrías ganar ahí.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ListaPymes perfil={perfil} comuna={comuna} />
          <Button asChild><Link to="/joven/ofertas"><Briefcase /> Ver ofertas de empleo y postular <ArrowRight /></Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
