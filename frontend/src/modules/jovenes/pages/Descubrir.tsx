import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, MapPin, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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
      <PageHeader titulo="Descubre tus habilidades" descripcion="Sin CV. Una conversación corta y la IA arma tu perfil con lo que ya sabes hacer." />
      {empezo ? (
        <Entrevista onTerminar={terminar} />
      ) : (
        <Card className="mx-auto max-w-xl">
          <CardHeader>
            <div className="mb-2 w-fit rounded-lg bg-accent p-2 text-accent-foreground"><Sparkles className="size-5" /></div>
            <CardTitle className="text-xl">6 preguntas, unos 3 minutos</CardTitle>
            <CardDescription>Cuenta lo que has hecho, aunque sea informal: ayudar en el negocio familiar, vender por redes, cuidar a alguien. Todo cuenta.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="comuna" className="flex items-center gap-1"><MapPin className="size-4" /> ¿En qué comuna vives? (opcional)</Label>
            <select
              id="comuna"
              value={comuna}
              onChange={(e) => setComuna(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="">Prefiero no decir</option>
              {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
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
