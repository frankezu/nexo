import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { guardarSesion } from "@/lib/sesion";
import { SelectorComuna } from "@/components/territorio/SelectorComuna";
import { guardarPerfil } from "@/modules/matching/registro";
import { Entrevista } from "../components/Entrevista";
import type { Perfil } from "../api";

/** Descubrimiento: el joven elige su comuna y responde una entrevista adaptativa con IA. */
export function Descubrir() {
  const navegar = useNavigate();
  const [comuna, setComuna] = useState("");
  const [empezo, setEmpezo] = useState(false);

  function terminar(perfil: Perfil) {
    guardarSesion({ perfil, comuna: comuna || null });
    guardarPerfil(perfil, comuna || null); // la pyme lo verá en Jóvenes con match
    navegar("/joven/perfil");
  }

  return (
    <>
      <PageHeader antetitulo="Tu camino · paso 1 de 5" titulo="Descubre en qué eres bueno" descripcion="Una entrevista corta con IA, sin CV: respondes situaciones del día a día y te arma un perfil de habilidades que ven las pymes." />
      {empezo ? (
        <Entrevista onTerminar={terminar} />
      ) : (
        <Card className="mx-auto max-w-xl">
          <CardHeader>
            <div className="mb-2 w-fit border-2 border-ink bg-logro p-2"><Sparkles className="size-5" /></div>
            <CardTitle className="text-xl">6 preguntas, unos 3 minutos</CardTitle>
            <CardDescription>Cuenta lo que has hecho, aunque sea informal: ayudar en el negocio familiar, vender por redes, cuidar a alguien. Todo cuenta.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <SelectorComuna comuna={comuna} onCambiar={setComuna} etiqueta="¿Dónde vives?" />
          </CardContent>
          <CardFooter className="justify-end">
            <Button onClick={() => setEmpezo(true)}>Empezar <ArrowRight /></Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
}
