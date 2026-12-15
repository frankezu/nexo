import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Marca NEXO: wordmark con un punto de acento (el "nexo" entre pyme y joven).
 * Único lugar donde se dibuja el logo: cuando el equipo elija el logo final, se cambia aquí.
 */
export function Logo({ className, conLema = false }: { className?: string; conLema?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex flex-col leading-none", className)} aria-label="NEXO, ir al inicio">
      <span className="flex items-center gap-1 text-lg font-bold tracking-tight text-primary">
        NEXO<span className="size-1.5 rounded-full bg-accent transition-transform group-hover:scale-125" aria-hidden />
      </span>
      {conLema && <span className="mt-1 text-xs font-normal text-muted-foreground">Pymes y jóvenes, sin CV</span>}
    </Link>
  );
}
