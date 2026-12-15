import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { leerSesion } from "@/lib/sesion";
import { ListaPymes } from "./ListaPymes";

/** Tarjeta lateral del joven: sus mejores matches con el porqué, como en la maqueta del pasaporte. */
export function TrabajosParaTi({ limite = 3 }: { limite?: number }) {
  const sesion = leerSesion();
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardTitle className="text-lg">Trabajos para ti</CardTitle>
        <CardDescription>Pymes donde lo que ya sabes hacer sirve.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {sesion ? (
          <>
            <ListaPymes perfil={sesion.perfil} comuna={sesion.comuna} limite={limite} compacta />
            <Button variant="ghost" size="sm" className="-ml-3 w-fit" asChild>
              <Link to="/joven/perfil">Ver todas <ArrowRight /></Link>
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Haz la entrevista en <Link to="/joven/descubrir" className="underline underline-offset-4">Descubrir</Link> y aquí aparecerán las pymes que calzan contigo.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
