import { ArrowRight, Check } from "lucide-react";
import { useCuenta, type Rol } from "@/components/cuenta/CuentaContext";
import { cn } from "@/lib/utils";
import { COLOR_JOVEN, COLOR_PYME, Isotipo, Palabra } from "@/components/marca/Logo";

const LADOS: { rol: Rol; titulo: string; texto: string; puntos: string[]; boton: string; fondo: string; botonColor: string }[] = [
  {
    rol: "joven",
    titulo: "Soy joven",
    texto: "Responde situaciones cotidianas, descubre en qué destacas y junta medallas de cada trabajo.",
    puntos: ["Sin CV ni experiencia previa", "Ofertas de pymes cerca de ti", "Insignias que muestran lo que sabes hacer"],
    boton: "Empezar mi camino",
    fondo: "bg-joven-soft",
    botonColor: "bg-joven text-white",
  },
  {
    rol: "pyme",
    titulo: "Soy pyme",
    texto: "Tu negocio puede crecer con talento joven del barrio. Abre tu primer puesto en minutos y elige a quien mejor calce.",
    puntos: ["La IA arma el puesto con tus palabras", "Revisado contra la ley laboral", "Jóvenes con habilidades verificadas, no solo un CV"],
    boton: "Encontrar mi primer talento",
    fondo: "bg-pyme-soft",
    botonColor: "bg-pyme text-white",
  },
];

const PASOS = [
  { n: 1, t: "Descubre", d: "Situaciones cotidianas y feedback de la IA." },
  { n: 2, t: "Conecta", d: "Match explicado con pymes del barrio." },
  { n: 3, t: "Trabaja", d: "Contrato claro y condiciones dignas." },
  { n: 4, t: "Sube", d: "Medallas verificadas que abren mejores trabajos." },
];

/** Portada: elegir rol. Estructura de la maqueta F1 del diseño final. */
export function Inicio() {
  const { cambiarRol } = useCuenta();
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      {/* Portada con el logo como protagonista: el hexágono grande junto al eslogan. */}
      <section className="flex flex-col-reverse items-start gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
        <div className="flex max-w-3xl flex-col items-start gap-4">
          <span className="border-2 border-ink bg-logro px-3 py-1 text-xs font-extrabold tracking-[0.06em] uppercase">Pymes que generan empleo</span>
          <h1 className="font-display text-[34px] leading-[40px] font-extrabold text-balance sm:text-[48px] sm:leading-[54px] lg:text-[54px] lg:leading-[60px]">Sin experiencia no es <span className="text-pyme">sin talento</span>.</h1>
          <p className="max-w-3xl text-lg leading-7 text-muted-foreground sm:text-xl sm:leading-[30px]">
            La pyme abre su <strong className="font-bold text-ink">primer puesto con ayuda de la IA</strong> y en <strong className="font-bold text-ink">condiciones dignas</strong>. El joven gana{" "}
            <strong className="font-bold text-ink">medallas verificadas</strong> por cada trabajo que completa.
          </p>
        </div>
        {/* El logo es la X del fondo con dos curvas entrelazadas: joven y pyme. */}
        <figure className="m-0 flex items-center gap-4 md:flex-col md:gap-3">
          <Isotipo className="size-24 sm:size-32 md:size-56 motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:spin-in-90 motion-safe:fade-in motion-safe:duration-700 motion-safe:fill-mode-both" />
          <div className="flex flex-col gap-2 md:items-center">
            <Palabra className="text-4xl md:text-5xl" />
            <figcaption className="flex gap-3 text-xs font-bold tracking-[0.06em] uppercase">
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: COLOR_JOVEN }} /> Joven</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: COLOR_PYME }} /> Pyme</span>
            </figcaption>
          </div>
        </figure>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {LADOS.map((l, i) => (
          <div
            key={l.rol}
            style={{ animationDelay: `${200 + i * 150}ms` }}
            className={cn(
              "group flex flex-col items-start gap-3 border-2 border-ink p-6 shadow-dura sm:p-8 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-500 motion-safe:fill-mode-both",
              l.fondo,
            )}
          >
            <div className="flex w-full items-start justify-between gap-4">
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold tracking-[0.06em] uppercase">Entrar como</span>
                <h2 className="font-display text-[32px] leading-9 font-extrabold sm:text-4xl">{l.titulo}</h2>
              </div>
              <Anillo color={l.rol === "joven" ? COLOR_JOVEN : COLOR_PYME} />
            </div>
            <p className="text-[17px] leading-[26px]">{l.texto}</p>
            <ul className="flex flex-col gap-1.5 text-[15px] font-semibold">
              {l.puntos.map((p) => (
                <li key={p} className="flex items-center gap-2"><Check className="size-4 shrink-0" aria-hidden /> {p}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => cambiarRol(l.rol)}
              className={cn(
                "mt-auto inline-flex min-h-12 items-center gap-2 border-2 border-ink px-5 text-base font-bold shadow-boton transition-[transform,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
                l.botonColor,
              )}
            >
              {l.boton} <ArrowRight className="size-4" />
            </button>
          </div>
        ))}
      </section>

      <section aria-label="Cómo funciona" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PASOS.map((p) => (
          <div key={p.n} className="flex flex-col gap-1 border-2 border-ink bg-leche p-5">
            <span className="font-display text-[32px] leading-9 font-extrabold text-joven-strong">{p.n}</span>
            <strong className="text-[17px]">{p.t}</strong>
            <span className="text-[15px] leading-[22px] text-muted-foreground">{p.d}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

/** Un anillo del logo: gris para el joven, rojo para la pyme, con el mismo borde que el isotipo. */
function Anillo({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className="size-16 shrink-0 transition-transform duration-500 group-hover:scale-110 sm:size-20">
      <circle cx={30} cy={30} r={22} stroke="#2B2426" strokeWidth={16} fill="none" />
      <circle cx={30} cy={30} r={22} stroke={color} strokeWidth={10} fill="none" />
    </svg>
  );
}
