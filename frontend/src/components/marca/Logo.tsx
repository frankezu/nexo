import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Variante = "color" | "negativo";

/*
 * Logo NEXO "Cruce": es la misma X del fondo. Dos trazos que se cruzan, con contorno y puntas rectas:
 * noir = joven ("\") y cherry = pyme ("/", va encima). El cruce es el encuentro entre pymes y jóvenes.
 */
export const COLOR_JOVEN = "#1B1717";
export const COLOR_PYME = "#810100";

const COLORES: Record<Variante, { texto: string; contorno: string }> = {
  // Sobre fondos claros: contorno noir, texto maroon.
  color: { texto: "#630000", contorno: "#1B1717" },
  // Sobre el footer oscuro: contorno cotton para que los dos trazos se lean, texto cotton.
  negativo: { texto: "#EDEBDD", contorno: "#EDEBDD" },
};

/** Isotipo: la X del cruce, igual que la del fondo (520/520 → 100/100). */
export function Isotipo({ size = 36, variante = "color", className }: { size?: number; variante?: Variante; className?: string }) {
  const c = COLORES[variante];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className={cn("shrink-0", className)}>
      <path d="M14 14 L86 86" stroke={c.contorno} strokeWidth={26} />
      <path d="M86 14 L14 86" stroke={c.contorno} strokeWidth={26} />
      <path d="M14 14 L86 86" stroke={COLOR_JOVEN} strokeWidth={19} />
      <path d="M86 14 L14 86" stroke={COLOR_PYME} strokeWidth={19} />
    </svg>
  );
}

/** La letra X del nombre: dos trazos cruzados con contorno, del alto de las mayúsculas. */
function LetraX({ contorno }: { contorno: string }) {
  return (
    <svg viewBox="0 0 30 34" aria-hidden className="mx-[0.06em] inline-block h-[0.74em] w-[0.66em] align-[-0.02em]">
      <path d="M4 3 L26 31" stroke={contorno} strokeWidth={9.5} />
      <path d="M26 3 L4 31" stroke={contorno} strokeWidth={9.5} />
      <path d="M4 3 L26 31" stroke={COLOR_JOVEN} strokeWidth={6.5} />
      <path d="M26 3 L4 31" stroke={COLOR_PYME} strokeWidth={6.5} />
    </svg>
  );
}

/** Palabra NEXO con la X del cruce. */
export function Palabra({ variante = "color", className }: { variante?: Variante; className?: string }) {
  const c = COLORES[variante];
  return (
    <span className={cn("inline-flex items-baseline font-display font-black tracking-[0.12em]", className)} style={{ color: c.texto }}>
      NE<LetraX contorno={c.contorno} />O
    </span>
  );
}

/**
 * Marca NEXO: isotipo + palabra. Único lugar donde se dibuja el logo en la app.
 * Los SVG sueltos están en public/marca/.
 */
export function Logo({ className, conLema = false, variante = "color", grande = false }: { className?: string; conLema?: boolean; variante?: Variante; grande?: boolean }) {
  return (
    <Link to="/" className={cn("inline-flex shrink-0 flex-col leading-none", className)} aria-label="NEXO, ir al inicio">
      <span className={cn("flex items-center", grande ? "gap-4" : "gap-3")}>
        <Isotipo size={grande ? 64 : 44} variante={variante} className={grande ? "" : "size-10 sm:size-11"} />
        <Palabra variante={variante} className={grande ? "text-[38px]" : "text-[24px] sm:text-[28px]"} />
      </span>
      {conLema && <span className="mt-3 text-base font-medium opacity-80">Sin experiencia no es sin talento.</span>}
    </Link>
  );
}
