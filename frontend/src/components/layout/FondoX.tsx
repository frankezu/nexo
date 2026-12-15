/**
 * La X de fondo: un trazo porcelana (joven) y uno terracota (pyme) que se cruzan, con contorno ink y puntas rectas.
 * Va en la esquina inferior derecha, detrás del contenido y nunca encima de texto.
 */
export function FondoX() {
  return (
    <svg
      viewBox="0 0 520 520"
      aria-hidden
      className="pointer-events-none fixed -right-[70px] -bottom-[70px] -z-10 size-[260px] sm:-right-[150px] sm:-bottom-[150px] sm:size-[520px]"
    >
      <path d="M60 60 L460 460" stroke="#3A1D10" strokeWidth={64} />
      <path d="M460 60 L60 460" stroke="#3A1D10" strokeWidth={64} />
      <path d="M60 60 L460 460" stroke="#88B8CE" strokeWidth={52} />
      <path d="M460 60 L60 460" stroke="#A13A1E" strokeWidth={52} />
    </svg>
  );
}
