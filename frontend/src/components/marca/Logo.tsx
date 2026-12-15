import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Variante = "color" | "negativo";

// Combinaciones del logo "Hexágono N": C1 (principal) y C5 (invertida, sobre burdeo).
const COLORES: Record<Variante, { hex: string; trazo: string; diagonal: string; texto: string }> = {
  color: { hex: "#5E101F", trazo: "#EFE4AC", diagonal: "#89B8D4", texto: "#5E101F" },
  negativo: { hex: "#EFE4AC", trazo: "#5E101F", diagonal: "#89B8D4", texto: "#EFE4AC" },
};

/** Isotipo: hexágono con la N; la diagonal celeste es el joven cruzando hacia la pyme. */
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
export function Logo({ className, conLema = false, variante = "color" }: { className?: string; conLema?: boolean; variante?: Variante }) {
  return (
    <Link to="/" className={cn("inline-flex shrink-0 flex-col leading-none", className)} aria-label="NEXO, ir al inicio">
      <span className="flex items-center gap-2.5">
        <Isotipo size={36} variante={variante} />
        <span className="font-display text-[22px] font-extrabold tracking-[0.14em]" style={{ color: COLORES[variante].texto }}>
          NEXO
        </span>
      </span>
      {conLema && <span className="mt-2 text-sm font-normal text-muted-foreground">Sin experiencia no es sin talento.</span>}
    </Link>
  );
}
