import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./EmptyState";

/** Ruta que no existe: se muestra dentro del layout, con el header y el menú. */
export function NoEncontrada() {
  return (
    <EmptyState
      icono={Compass}
      titulo="No encontramos esta página"
      texto="Puede que el enlace esté mal escrito. Vuelve al inicio para seguir."
      accion={<Button asChild><Link to="/">Volver al inicio</Link></Button>}
    />
  );
}

/** Error inesperado al mostrar una página. Reemplaza la pantalla en inglés de React Router. */
export function ErrorApp() {
  return (
    <div className="grid min-h-svh place-items-center bg-background p-6">
      <div className="max-w-md border-2 border-ink bg-leche p-8 text-center shadow-dura">
        <p className="font-display text-xl font-extrabold">Algo no salió bien</p>
        <p className="mt-2 text-[15px] text-muted-foreground">Tuvimos un problema al mostrar esta página. Vuelve al inicio e inténtalo de nuevo.</p>
        <Button asChild className="mt-5"><a href="/">Volver al inicio</a></Button>
      </div>
    </div>
  );
}
