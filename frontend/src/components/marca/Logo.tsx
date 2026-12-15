import { useId } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Variante = "color" | "negativo";

/*
 * Logo NEXO "Encuentro": la X del fondo dibujada como dos personas que se cruzan y se tocan.
 * Cabeza + cuerpo por lado, puntas redondas: noir = joven (izquierda, "\") y cherry = pyme
 * (derecha, "/", pasa por delante con un pequeño corte, como un entrelazado). Se lee como un
 * abrazo o un choque de manos, no como una X de "rechazado".
 */
export const COLOR_JOVEN = "#6B6164";
export const COLOR_PYME = "#B0444C";

const COLORES: Record<Variante, { texto: string; contorno?: string }> = {
  // Sobre fondos claros: sin contorno, texto maroon.
  color: { texto: "#7D2B33" },
  // Sobre el footer oscuro (noir o cherry): contorno cotton para que las dos figuras se lean.
  negativo: { texto: "#EDEBDD", contorno: "#EDEBDD" },
};

// Geometría del isotipo (viewBox 0 0 100 100).
const ISO = {
  joven: { cabeza: [21, 17] as const, cuerpo: "M25 36 L75 86" },
  pyme: { cabeza: [79, 17] as const, cuerpo: "M75 36 L25 86" },
  r: 10.5,
  trazo: 15,
  corte: 6, // separación del entrelazado
};

/** Isotipo: dos personas (joven y pyme) cuyos cuerpos forman la X del cruce. */
export function Isotipo({ size = 36, variante = "color", className }: { size?: number; variante?: Variante; className?: string }) {
  const c = COLORES[variante];
  const id = useId().replace(/:/g, "");
  const borde = c.contorno ? 3 : 0;
  const figura = (lado: "joven" | "pyme", color: string) => {
    const f = ISO[lado];
    return (
      <g>
        {c.contorno && <circle cx={f.cabeza[0]} cy={f.cabeza[1]} r={ISO.r + borde} fill={c.contorno} />}
        {c.contorno && <path d={f.cuerpo} stroke={c.contorno} strokeWidth={ISO.trazo + borde * 2} strokeLinecap="round" />}
        <circle cx={f.cabeza[0]} cy={f.cabeza[1]} r={ISO.r} fill={color} />
        <path d={f.cuerpo} stroke={color} strokeWidth={ISO.trazo} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className={cn("shrink-0", className)}>
      <mask id={`corte-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="white" />
        <path d={ISO.pyme.cuerpo} stroke="black" strokeWidth={ISO.trazo + borde * 2 + ISO.corte} strokeLinecap="round" />
      </mask>
      <g mask={`url(#corte-${id})`}>{figura("joven", COLOR_JOVEN)}</g>
      {figura("pyme", COLOR_PYME)}
    </svg>
  );
}

/** La letra X del nombre: dos trazos redondeados y entrelazados, del alto de las mayúsculas. */
function LetraX({ contorno }: { contorno?: string }) {
  const id = useId().replace(/:/g, "");
  const borde = contorno ? 1.5 : 0;
  return (
    <svg viewBox="0 0 30 34" aria-hidden className="mx-[0.06em] inline-block h-[0.74em] w-[0.66em] align-[-0.02em]">
      <mask id={`cx-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="30" height="34">
        <rect width="30" height="34" fill="white" />
        <path d="M25.5 4.5 L4.5 29.5" stroke="black" strokeWidth={6.5 + borde * 2 + 4} strokeLinecap="round" />
      </mask>
      <g mask={`url(#cx-${id})`}>
        {contorno && <path d="M4.5 4.5 L25.5 29.5" stroke={contorno} strokeWidth={6.5 + borde * 2} strokeLinecap="round" />}
        <path d="M4.5 4.5 L25.5 29.5" stroke={COLOR_JOVEN} strokeWidth={6.5} strokeLinecap="round" />
      </g>
      {contorno && <path d="M25.5 4.5 L4.5 29.5" stroke={contorno} strokeWidth={6.5 + borde * 2} strokeLinecap="round" />}
      <path d="M25.5 4.5 L4.5 29.5" stroke={COLOR_PYME} strokeWidth={6.5} strokeLinecap="round" />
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
