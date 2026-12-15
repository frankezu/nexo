import type { ReactNode } from "react";

/** Encabezado de página como en las maquetas: antetítulo opcional, título, descripción y acción a la derecha. */
export function PageHeader({ titulo, descripcion, accion, antetitulo }: { titulo: string; descripcion?: string; accion?: ReactNode; antetitulo?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {antetitulo && <p className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">{antetitulo}</p>}
        <h1 className="text-2xl font-bold tracking-tight">{titulo}</h1>
        {descripcion && <p className="mt-1 text-muted-foreground">{descripcion}</p>}
      </div>
      {accion}
    </div>
  );
}
