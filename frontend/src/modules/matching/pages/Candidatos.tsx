import { useParams } from "react-router-dom";
import { Info, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";

// TODO: GET /api/matching/vacantes/:id → lista de jóvenes con puntaje y razones del match.
export function Candidatos() {
  const { vacanteId } = useParams();
  return (
    <>
      <PageHeader titulo="Jóvenes con match" descripcion={`Vacante ${vacanteId}. Ordenados por compatibilidad, con la explicación de cada match.`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <EmptyState icono={Users} titulo="Todavía no hay candidatos" texto="Cuando haya jóvenes con desafíos resueltos, aparecerán aquí con su puntaje y por qué hacen match." />
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Info className="size-4" /> ¿Cómo se calcula?</CardTitle>
            <CardDescription>Algoritmo explicable, sin cajas negras.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Habilidades demostradas en desafíos que pide la vacante.</p>
            <p>Feedback de otras pymes en el pasaporte.</p>
            <p>Cercanía y disponibilidad horaria.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
