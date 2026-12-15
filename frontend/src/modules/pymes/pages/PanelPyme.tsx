import { Link } from "react-router-dom";
import { Briefcase, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      <EmptyState
        icono={Briefcase}
        titulo="Aún no tienes vacantes"
        texto="Describe lo que necesitas y la IA la arma por competencias, en lenguaje simple."
        accion={<Button asChild variant="outline"><Link to="/pyme/vacantes/nueva">Crear la primera</Link></Button>}
      />
    </>
  );
}
