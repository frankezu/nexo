import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Variante = "color" | "negativo";

// Logo "Hexágono N" en la paleta cherry: hexágono maroon, trazos cotton oscuro y diagonal cotton (el joven
// cruzando hacia la pyme). La versión negativa va sobre maroon: hexágono cotton oscuro, trazos maroon y diagonal cherry.
const COLORES: Record<Variante, { hex: string; trazo: string; diagonal: string; texto: string }> = {
  color: { hex: "#630000", trazo: "#D6D0B4", diagonal: "#EDEBDD", texto: "#630000" },
  negativo: { hex: "#D6D0B4", trazo: "#630000", diagonal: "#810100", texto: "#D6D0B4" },
};

/** Isotipo: hexágono con la N; la diagonal es el joven cruzando hacia la pyme. */
export function Isotipo({ size = 36, variante = "color", className }: { size?: number; variante?: Variante; className?: string }) {
  const c = COLORES[variante];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className={cn("shrink-0", className)}>
      <polygon points="50,5 88.97,27.5 88.97,72.5 50,95 11.03,72.5 11.03,27.5" fill={c.hex} stroke={c.hex} strokeWidth={8} strokeLinejoin="round" />
      <g fill="none" strokeWidth={9.6} strokeLinecap="round">
        <path d="M32.2 29.4 V70.6" stroke={c.trazo} />
        <path d="M67.8 31 V70.6" stroke={c.trazo} />
        <circle cx={67.8} cy={29.4} r={6.6} fill={c.trazo} stroke="none" />
        <path d="M32.2 29.4 L67.8 70.6" stroke={c.diagonal} />
      </g>
    </svg>
  );
}

/**
 * Marca NEXO: isotipo + NEXO en Schibsted Grotesk 800.
 * Único lugar donde se dibuja el logo en la app. Los SVG sueltos están en public/marca/.
 */
export function Logo({ className, conLema = false, variante = "color", grande = false }: { className?: string; conLema?: boolean; variante?: Variante; grande?: boolean }) {
  return (
    <Link to="/" className={cn("inline-flex shrink-0 flex-col leading-none", className)} aria-label="NEXO, ir al inicio">
      <span className={cn("flex items-center", grande ? "gap-4" : "gap-3")}>
        <Isotipo size={grande ? 64 : 44} variante={variante} className={grande ? "" : "size-10 sm:size-11"} />
        <span
          className={cn("font-display font-black tracking-[0.14em]", grande ? "text-[38px]" : "text-[24px] sm:text-[28px]")}
          style={{ color: COLORES[variante].texto }}
        >
          NEXO
        </span>
      </span>
      {conLema && <span className="mt-3 text-base font-medium opacity-80">Sin experiencia no es sin talento.</span>}
    </Link>
  );
}
