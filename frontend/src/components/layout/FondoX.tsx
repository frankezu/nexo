/**
 * La X de fondo: un trazo celeste (joven) y uno burdeo (pyme) que se cruzan, con contorno ink y puntas rectas.
 * Va en la esquina inferior derecha, detrás del contenido y nunca encima de texto.
 */
export function FondoX() {
  return (
    <svg
      viewBox="0 0 520 520"
      aria-hidden
      className="pointer-events-none fixed -right-[70px] -bottom-[70px] -z-10 size-[260px] sm:-right-[150px] sm:-bottom-[150px] sm:size-[520px]"
    >
      <path d="M60 60 L460 460" stroke="#241519" strokeWidth={64} />
      <path d="M460 60 L60 460" stroke="#241519" strokeWidth={64} />
      <path d="M60 60 L460 460" stroke="#89B8D4" strokeWidth={52} />
      <path d="M460 60 L60 460" stroke="#5E101F" strokeWidth={52} />
    </svg>
  );
}
