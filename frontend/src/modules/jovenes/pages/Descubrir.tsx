import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { PageHeader } from "@/components/layout/PageHeader";
import { guardarSesion } from "@/lib/sesion";
import { comunas as pedirComunas } from "@/modules/pymes/api";
import { guardarPerfil } from "@/modules/matching/registro";
import { Entrevista } from "../components/Entrevista";
import type { Perfil } from "../api";

/** Descubrimiento: el joven elige su comuna y responde una entrevista adaptativa con IA. */
export function Descubrir() {
  const navegar = useNavigate();
  const [comunas, setComunas] = useState<string[]>([]);
  const [comuna, setComuna] = useState("");
  const [empezo, setEmpezo] = useState(false);

  useEffect(() => {
    pedirComunas().then((r) => setComunas(r.comunas)).catch(() => setComunas([]));
  }, []);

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
            <Label htmlFor="comuna" className="flex items-center gap-1"><MapPin className="size-4" /> ¿En qué comuna vives? (opcional)</Label>
            <NativeSelect id="comuna" value={comuna} onChange={(e) => setComuna(e.target.value)}>
              <option value="">Prefiero no decir</option>
              {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
            </NativeSelect>
            {!comunas.length && <p className="flex items-center gap-1 text-xs text-muted-foreground"><Loader2 className="size-3 animate-spin" /> Cargando comunas...</p>}
          </CardContent>
          <CardFooter className="justify-end">
            <Button onClick={() => setEmpezo(true)}>Empezar <ArrowRight /></Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
}
