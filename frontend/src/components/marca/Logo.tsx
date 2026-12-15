import { useId } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Variante = "color" | "negativo";

/*
 * Logo NEXO "Curvas entrelazadas": la X del fondo dibujada con dos trazos curvos, de puntas
 * redondas, que se cruzan y se entrelazan como dos hilos que se unen: humo = joven (empieza arriba
 * a la izquierda) y rosewood = pyme (empieza arriba a la derecha y pasa por delante). Se lee como
 * conexión, no como una X de "rechazado".
 */
export const COLOR_JOVEN = "#6B6164";
export const COLOR_PYME = "#B0444C";

const COLORES: Record<Variante, { texto: string; contorno?: string }> = {
  // Sobre fondos claros: sin contorno, texto marca.
  color: { texto: "#7D2B33" },
  // Sobre el footer de color (humo o rosewood): contorno cotton para que los dos trazos se lean.
  negativo: { texto: "#EDEBDD", contorno: "#EDEBDD" },
};

type Trazos = { caja: [number, number]; joven: string; pyme: string; ancho: number; corte: number; borde: number };

// Isotipo (viewBox 0 0 100 100) y letra X de la palabra (0 0 30 34): mismas curvas, otra escala.
const ISO: Trazos = { caja: [100, 100], joven: "M16 20 C 40 28, 60 72, 84 80", pyme: "M84 20 C 60 28, 40 72, 16 80", ancho: 16, corte: 10, borde: 3 };
const LETRA: Trazos = { caja: [30, 34], joven: "M4.5 5 C 12 8.4, 18 25.6, 25.5 29", pyme: "M25.5 5 C 18 8.4, 12 25.6, 4.5 29", ancho: 6, corte: 3.6, borde: 1.4 };

/** Dos trazos curvos entrelazados: el de la pyme pasa por delante con un pequeño corte. */
function Entrelazado({ t, contorno, className, size }: { t: Trazos; contorno?: string; className?: string; size?: number }) {
  const id = useId().replace(/:/g, "");
  const [w, h] = t.caja;
  const borde = contorno ? t.borde : 0;
  const trazo = (d: string, color: string) => (
    <>
      {contorno && <path d={d} stroke={contorno} strokeWidth={t.ancho + borde * 2} strokeLinecap="round" fill="none" />}
      <path d={d} stroke={color} strokeWidth={t.ancho} strokeLinecap="round" fill="none" />
    </>
  );
  return (
    <svg width={size} height={size} viewBox={`0 0 ${w} ${h}`} aria-hidden className={className}>
      <mask id={`cruce-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
        <rect width={w} height={h} fill="white" />
        <path d={t.pyme} stroke="black" strokeWidth={t.ancho + borde * 2 + t.corte} strokeLinecap="round" fill="none" />
      </mask>
      <g mask={`url(#cruce-${id})`}>{trazo(t.joven, COLOR_JOVEN)}</g>
      {trazo(t.pyme, COLOR_PYME)}
    </svg>
  );
}

/** Isotipo: la X entrelazada entre joven y pyme. */
export function Isotipo({ size = 36, variante = "color", className }: { size?: number; variante?: Variante; className?: string }) {
  return <Entrelazado t={ISO} size={size} contorno={COLORES[variante].contorno} className={cn("shrink-0", className)} />;
}

/** La letra X del nombre: las mismas curvas, del alto de las mayúsculas. */
function LetraX({ contorno }: { contorno?: string }) {
  return <Entrelazado t={LETRA} contorno={contorno} className="mx-[0.06em] inline-block h-[0.74em] w-[0.66em] align-[-0.02em]" />;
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
