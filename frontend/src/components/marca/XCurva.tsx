import { useId } from "react";

/*
 * La X curva del fondo: dos trazos curvos de puntas redondas que se cruzan entrelazados.
 * Humo = joven (empieza arriba a la izquierda) y rosewood = pyme (pasa por delante con un corte).
 * Representa cómo se cruzan las pymes con los jóvenes.
 */
export const COLOR_JOVEN = "#6B6164";
export const COLOR_PYME = "#B0444C";

const JOVEN = "M16 20 C 40 28, 60 72, 84 80";
const PYME = "M84 20 C 60 28, 40 72, 16 80";

export function XCurva({ className, ancho = 12, corte = 8, contorno }: { className?: string; ancho?: number; corte?: number; contorno?: string }) {
  const id = useId().replace(/:/g, "");
  const borde = contorno ? 3 : 0;
  const trazo = (d: string, color: string) => (
    <>
      {contorno && <path d={d} stroke={contorno} strokeWidth={ancho + borde * 2} strokeLinecap="round" fill="none" />}
      <path d={d} stroke={color} strokeWidth={ancho} strokeLinecap="round" fill="none" />
    </>
  );
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <mask id={`xc-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
        <rect width="100" height="100" fill="white" />
        <path d={PYME} stroke="black" strokeWidth={ancho + borde * 2 + corte} strokeLinecap="round" fill="none" />
      </mask>
      <g mask={`url(#xc-${id})`}>{trazo(JOVEN, COLOR_JOVEN)}</g>
      {trazo(PYME, COLOR_PYME)}
    </svg>
  );
}
