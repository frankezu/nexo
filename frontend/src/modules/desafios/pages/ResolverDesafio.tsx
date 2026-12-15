import { useParams } from "react-router-dom";
import { Bot, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";

// TODO: GET /api/desafios/:id y POST /api/desafios/:id/evaluar → puntaje, rúbrica y feedback.
export function ResolverDesafio() {
  const { desafioId } = useParams();
  return (
    <>
      <PageHeader titulo="Desafío" descripcion={`Desafío ${desafioId}`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Enunciado</CardTitle>
            <CardDescription>Aquí va la situación que plantea la pyme.</CardDescription>
          </CardHeader>
          <CardContent><Textarea rows={8} placeholder="Escribe cómo lo resolverías..." /></CardContent>
          <CardFooter className="justify-end"><Button><Send /> Enviar respuesta</Button></CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bot className="size-4 text-primary" /> Evaluación con IA</CardTitle>
            <CardDescription>Puntaje por criterio de la rúbrica y qué mejorar.</CardDescription>
          </CardHeader>
          <CardContent><EmptyState icono={Bot} titulo="Sin evaluación todavía" texto="Envía tu respuesta para recibir feedback." /></CardContent>
        </Card>
      </div>
    </>
  );
}
