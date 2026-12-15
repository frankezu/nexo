import { XCurva } from "@/components/marca/XCurva";

/**
 * La X de fondo: dos curvas entrelazadas, humo (joven) y rosewood (pyme).
 * Va en la esquina inferior derecha, detrás del contenido y nunca encima de texto.
 */
export function FondoX() {
  return (
    <XCurva className="pointer-events-none fixed -right-[70px] -bottom-[70px] -z-10 size-[260px] sm:-right-[150px] sm:-bottom-[150px] sm:size-[520px]" />
  );
}
