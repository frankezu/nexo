import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { ChequeoCondiciones } from "@/modules/condiciones";

// TODO: conectar con POST /api/vacantes/generar (IA) y mostrar la vacante y el chequeo de condiciones.
export function NuevaVacante() {
  const [generando, setGenerando] = useState(false);

  return (
    <>
      <PageHeader titulo="Nueva vacante" descripcion="Cuéntalo como se lo contarías a un vecino. La IA lo convierte en una vacante por competencias." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>¿Qué necesitas?</CardTitle>
            <CardDescription>Sin términos técnicos. Qué se hace, cuándo y cuánto pagas.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="necesidad">Descripción</Label>
              <Textarea id="necesidad" rows={6} placeholder="Ej.: necesito a alguien que me ayude en la mañana..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="horas">Horas por semana</Label><Input id="horas" type="number" /></div>
              <div className="space-y-2"><Label htmlFor="sueldo">Sueldo mensual (CLP)</Label><Input id="sueldo" type="number" /></div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={() => setGenerando((g) => !g)}><Wand2 /> Crear vacante con IA</Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /> Vacante generada</CardTitle>
              <CardDescription>Título, tareas, habilidades que se piden y desafío práctico sugerido.</CardDescription>
            </CardHeader>
            <CardContent>
              {generando ? (
                <div className="space-y-3"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-1/2" /></div>
              ) : (
                <EmptyState icono={Sparkles} titulo="Aquí aparecerá tu vacante" texto="Completa la descripción y presiona Crear vacante con IA." />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ShieldCheck className="size-4 text-accent-foreground" /> Condiciones dignas</CardTitle>
              <CardDescription>Según el Código del Trabajo y la Dirección del Trabajo. Sin esto no se publica.</CardDescription>
            </CardHeader>
            <CardContent><ChequeoCondiciones /></CardContent>
            <CardFooter className="justify-end">
              <Button variant="outline" asChild><Link to="/pyme/vacantes/demo/candidatos">Publicar y ver candidatos</Link></Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
}
