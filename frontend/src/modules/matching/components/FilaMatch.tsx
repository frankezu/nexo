import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Umbral desde el que un match se muestra destacado. */
export const MATCH_FUERTE = 70;

/**
 * Una fila de match, como en las maquetas: el porcentaje grande a la izquierda,
 * el nombre y el porqué del match a la derecha. Se usa para pymes y para jóvenes.
 */
export function FilaMatch({ puntaje, titulo, detalle, porque, extra }: {
  puntaje: number;
  titulo: string;
  detalle?: ReactNode;
  porque: string;
  extra?: ReactNode;
}) {
  const fuerte = puntaje >= MATCH_FUERTE;
  return (
    <li className="flex items-start gap-4 border-b border-[#E4D9D3] py-3.5 last:border-b-0">
      <span
        className={cn("nx-pct w-[76px] shrink-0 py-0.5 text-center", fuerte ? "bg-burgundy-soft text-burgundy" : "bg-white text-muted-foreground")}
        aria-label={`${puntaje}% de match`}
      >
        {puntaje}%
      </span>
      <div className="min-w-0 space-y-1">
        <p className="font-bold leading-snug">{titulo}</p>
        {detalle && <p className="text-xs text-muted-foreground">{detalle}</p>}
        <p className="text-sm text-muted-foreground">{porque}</p>
        {extra}
      </div>
    </li>
  );
}
