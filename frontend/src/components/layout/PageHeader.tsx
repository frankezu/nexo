import type { ReactNode } from "react";

/** Encabezado de página como en las maquetas: antetítulo, título grande, bajada y acción a la derecha. */
export function PageHeader({ titulo, descripcion, accion, antetitulo }: { titulo: string; descripcion?: string; accion?: ReactNode; antetitulo?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-3xl">
        {antetitulo && <p className="nx-eyebrow mb-2">{antetitulo}</p>}
        <h1 className="font-display text-[34px] leading-[38px] font-extrabold sm:text-5xl sm:leading-[54px]">{titulo}</h1>
        {descripcion && <p className="mt-3 text-lg leading-7 text-muted-foreground">{descripcion}</p>}
      </div>
      {accion}
    </div>
  );
}
