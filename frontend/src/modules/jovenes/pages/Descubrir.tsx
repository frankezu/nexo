import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/PageHeader";

// TODO: preguntas de situaciones cotidianas que alimentan el perfil inicial.
export function Descubrir() {
  return (
    <>
      <PageHeader titulo="Descubre tus habilidades" descripcion="Sin CV. Responde cómo actuarías en situaciones de todos los días." />
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between text-sm text-muted-foreground"><span>Pregunta 1 de —</span><Compass className="size-4" /></div>
          <Progress value={0} />
          <CardTitle className="pt-4 text-xl">Aquí va la situación cotidiana</CardTitle>
          <CardDescription>Elige la opción que más se parece a lo que harías.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {["Opción A", "Opción B", "Opción C"].map((o) => (
            <Button key={o} variant="outline" className="h-auto justify-start py-3 text-left">{o}</Button>
          ))}
        </CardContent>
        <CardFooter className="justify-end">
          <Button asChild><Link to="/joven/desafios">Ir a los desafíos <ArrowRight /></Link></Button>
        </CardFooter>
      </Card>
    </>
  );
}
