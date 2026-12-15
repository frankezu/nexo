import { ArrowRight, Store, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCuenta } from "@/components/cuenta/CuentaContext";

export function Inicio() {
  const { cambiarRol } = useCuenta();
  return (
    <div className="space-y-12">
      <section className="space-y-4 pt-6 text-center">
        <Badge variant="secondary" className="mx-auto">Pymes que generan empleo</Badge>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
          El primer trabajo no pide CV. <span className="text-primary">Pide demostrar lo que sabes.</span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
          NEXO conecta a pymes pequeñas con jóvenes de 18 a 24 años a través de desafíos prácticos evaluados con IA y un pasaporte de habilidades que crece con cada experiencia.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="transition-shadow hover:shadow-md">
          <CardHeader>
            <div className="mb-2 w-fit rounded-lg bg-secondary p-2 text-secondary-foreground"><Store className="size-5" /></div>
            <CardTitle className="text-xl">Soy una pyme</CardTitle>
            <CardDescription>Cuenta qué necesitas con tus palabras. La IA arma la vacante y te muestra jóvenes que ya demostraron que pueden.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => cambiarRol("pyme")}>Entrar como pyme <ArrowRight /></Button>
          </CardContent>
        </Card>
        <Card className="transition-shadow hover:shadow-md">
          <CardHeader>
            <div className="mb-2 w-fit rounded-lg bg-accent p-2 text-accent-foreground"><Sparkles className="size-5" /></div>
            <CardTitle className="text-xl">Soy joven</CardTitle>
            <CardDescription>Descubre tus habilidades con situaciones cotidianas, resuelve desafíos y sube de nivel tu pasaporte.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" onClick={() => cambiarRol("joven")}>Entrar como joven <ArrowRight /></Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
