import { useId } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { COLOR_JOVEN, COLOR_PYME } from "./XCurva";

export { COLOR_JOVEN, COLOR_PYME };

type Variante = "color" | "negativo";

/*
 * Logo NEXO "Eslabones": dos anillos enlazados, humo = joven y rosewood = pyme. Nexo significa
 * enlace. La palabra va en minúsculas con Sora 600: geométrica, de trazo parejo como los anillos (Franco eligió la 7 de 8).
 */
const COLORES: Record<Variante, { texto: string; sombra: string; contorno?: string }> = {
  // La palabra lleva una sombra dura gris (el color del joven), como los bloques de la página.
  color: { texto: COLOR_PYME, sombra: COLOR_JOVEN },
  // Sobre el footer de color: contorno cotton para que los anillos se lean.
  negativo: { texto: "#EDEBDD", sombra: "#2B2426", contorno: "#EDEBDD" },
};

/** Isotipo: dos anillos enlazados. Cada uno pasa por delante del otro en un cruce. */
export function Isotipo({ size = 36, variante = "color", className }: { size?: number; variante?: Variante; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = COLORES[variante];
  const borde = c.contorno ? 3 : 0;
  const anillo = (cx: number, color: string) => (
    <>
      {c.contorno && <circle cx={cx} cy={50} r={22} stroke={c.contorno} strokeWidth={10 + borde * 2} fill="none" />}
      <circle cx={cx} cy={50} r={22} stroke={color} strokeWidth={10} fill="none" />
    </>
  );
  const corte = 10 + borde * 2 + 7;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className={cn("shrink-0", className)}>
      <mask id={`ab-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect x="0" y="50" width="100" height="50" fill="white" />
      </mask>
      <mask id={`ar-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect x="0" y="0" width="100" height="50" fill="white" />
      </mask>
      {/* El anillo joven se corta donde la pyme pasa por delante (abajo) y viceversa (arriba). */}
      <mask id={`mj-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="white" />
        <circle cx={62} cy={50} r={22} stroke="black" strokeWidth={corte} fill="none" mask={`url(#ab-${id})`} />
      </mask>
      <mask id={`mp-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="white" />
        <circle cx={38} cy={50} r={22} stroke="black" strokeWidth={corte} fill="none" mask={`url(#ar-${id})`} />
      </mask>
      <g mask={`url(#mj-${id})`}>{anillo(38, COLOR_JOVEN)}</g>
      <g mask={`url(#mp-${id})`}>{anillo(62, COLOR_PYME)}</g>
    </svg>
  );
}

/** Palabra "nexo" en la letra del logo. */
export function Palabra({ variante = "color", className }: { variante?: Variante; className?: string }) {
  return (
    <span className={cn("font-logo font-semibold leading-none tracking-[0.01em]", className)} style={{ color: COLORES[variante].texto, textShadow: `0.06em 0.06em 0 ${COLORES[variante].sombra}` }}>
      nexo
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
      <span className={cn("flex items-center", grande ? "gap-3" : "gap-2")}>
        <Isotipo size={grande ? 60 : 44} variante={variante} className={grande ? "" : "size-10 sm:size-11"} />
        <Palabra variante={variante} className={grande ? "text-[44px]" : "text-[30px] sm:text-[34px]"} />
      </span>
      {conLema && <span className="mt-3 text-base font-medium opacity-80">Sin experiencia no es sin talento.</span>}
    </Link>
  );
}
