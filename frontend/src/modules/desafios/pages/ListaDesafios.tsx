import { Link } from "react-router-dom";
import { Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";

// TODO: GET /api/desafios → tarjetas con título, pyme, habilidades y duración.
export function ListaDesafios() {
  return (
    <>
      <PageHeader antetitulo="Tu camino · paso 3 de 5" titulo="Demuestra lo que sabes con un desafío" descripcion="Situaciones reales que proponen las pymes. La IA evalúa tu respuesta con una rúbrica y te da feedback." />
      <EmptyState
        icono={Target}
        titulo="Aún no hay desafíos"
        texto="Los desafíos se crean junto con cada vacante."
        accion={<Button variant="outline" asChild><Link to="/joven/desafios/demo">Ver pantalla de un desafío</Link></Button>}
      />
    </>
  );
}
