import { Link } from "react-router-dom";
import { ArrowRight, Bot, Briefcase, CalendarDays, Flag, Medal, Sparkles, Target, type LucideIcon } from "lucide-react";
import { XCurva } from "@/components/marca/XCurva";
import { cn } from "@/lib/utils";

type Paso = { titulo: string; texto: string; to: string; boton: string; icono: LucideIcon };

/** El camino del joven en NEXO, en orden. El primer paso es Descubrir: ahí empieza todo. */
const CAMINO: Paso[] = [
  { titulo: "Descubre lo que sabes hacer", texto: "Una conversación corta con la IA, sin CV. Te dice en qué destacas con lo que ya haces en tu casa, tu barrio o tus pitutos.", to: "/joven/descubrir", boton: "Empezar a descubrir", icono: Sparkles },
  { titulo: "Mira trabajos que calzan contigo", texto: "Pymes cerca de tu comuna que buscan justo lo que tú sabes hacer. Todas revisadas para que cumplan la ley.", to: "/joven/ofertas", boton: "Ver ofertas", icono: Briefcase },
  { titulo: "Demuéstralo con un desafío", texto: "Retos cortos que proponen las pymes. Sirven para mostrar lo que sabes sin necesidad de experiencia.", to: "/joven/desafios", boton: "Ver desafíos", icono: Target },
  { titulo: "Trabaja tu primera jornada", texto: "Eliges días y horarios que te acomoden. Lo ves todo en tu calendario.", to: "/joven/calendario", boton: "Mi calendario", icono: CalendarDays },
  { titulo: "Gana medallas y sube de nivel", texto: "Cada pyme te deja una medalla y un comentario. Tu pasaporte se llena de experiencia real.", to: "/joven/pasaporte", boton: "Ver mi pasaporte", icono: Medal },
];

export function InicioJoven() {
  return (
    <div className="space-y-10">
      {/* Portada: aquí empieza el camino. */}
      <section className="relative isolate overflow-hidden border-2 border-ink bg-rol-soft p-6 shadow-dura sm:p-10">
        <XCurva className="absolute -right-12 -bottom-12 -z-10 hidden size-72 opacity-90 md:block" />
        <p className="nx-eyebrow mb-3">Tu camino en NEXO</p>
        <h1 className="max-w-3xl font-display text-[40px] leading-[44px] font-extrabold sm:text-[60px] sm:leading-[64px]">Aquí empieza tu camino profesional.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-7 sm:text-xl sm:leading-[30px]">
          No necesitas CV ni experiencia. Sigue el camino paso a paso: cada parada suma algo real a tu perfil hasta llegar a tu primer trabajo.
        </p>
        <Link
          to="/joven/descubrir"
          className="mt-6 inline-flex min-h-12 items-center gap-2 border-2 border-ink bg-rol px-6 text-base font-bold text-rol-foreground shadow-boton transition-[transform,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          Dar el primer paso <ArrowRight className="size-4" />
        </Link>
      </section>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        {/* El caminito: paradas unidas por una línea punteada, la primera marcada como "Estás aquí". */}
        <section aria-labelledby="camino-titulo">
          <h2 id="camino-titulo" className="mb-6 font-display text-3xl font-extrabold">Tu camino, paso a paso</h2>
          <ol className="relative">
            {CAMINO.map((p, i) => {
              const primero = i === 0;
              const I = p.icono;
              return (
                <li key={p.to} className="relative flex gap-4 pb-8 sm:gap-6">
                  {/* Tramo de camino hacia la siguiente parada. */}
                  <span aria-hidden className="absolute top-14 bottom-0 left-[27px] w-0 border-l-4 border-dashed border-rol sm:left-[31px]" />
                  <span
                    className={cn(
                      "relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-xl font-extrabold sm:size-16",
                      primero ? "bg-rol text-rol-foreground shadow-boton" : "bg-leche",
                    )}
                  >
                    {primero && <span aria-hidden className="absolute -inset-1.5 animate-ping rounded-full border-2 border-rol opacity-40" />}
                    {i + 1}
                  </span>
                  <div className={cn("flex-1 border-2 border-ink bg-leche p-5", primero && "shadow-dura")}>
                    {primero && <p className="nx-chip mb-2 inline-block bg-logro">Empieza aquí</p>}
                    <h3 className="flex items-center gap-2 font-display text-xl font-extrabold sm:text-2xl">
                      <I className="size-5 shrink-0" aria-hidden /> {p.titulo}
                    </h3>
                    <p className="mt-2 text-[16px] leading-6 text-muted-foreground">{p.texto}</p>
                    <Link
                      to={p.to}
                      className={cn(
                        "mt-4 inline-flex min-h-11 items-center gap-2 border-2 border-ink px-4 text-[15px] font-bold shadow-boton transition-[transform,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
                        primero ? "bg-rol text-rol-foreground" : "bg-surface",
                      )}
                    >
                      {p.boton} <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </li>
              );
            })}
            {/* Meta del camino. */}
            <li className="flex items-center gap-4 sm:gap-6">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-logro sm:size-16">
                <Flag className="size-6" aria-hidden />
              </span>
              <p className="font-display text-xl font-extrabold sm:text-2xl">Tu primer trabajo, con experiencia que se puede mostrar.</p>
            </li>
          </ol>
        </section>

        {/* Asistente IA del joven: mismo destaque que el de la pyme, con explicaciones para el joven. */}
        <section className="relative isolate overflow-hidden border-2 border-ink bg-ink p-6 text-[#EDEBDD] shadow-[6px_6px_0_var(--joven)] lg:sticky lg:top-6">
          <XCurva contorno="#EDEBDD" className="absolute -right-10 -bottom-10 -z-10 size-48 opacity-60" />
          <p className="mb-3 inline-flex items-center gap-2 border-2 border-[#EDEBDD] bg-joven px-2.5 py-1 text-xs font-extrabold tracking-[0.06em] text-white uppercase">
            <Sparkles className="size-3.5" aria-hidden /> Asistente IA
          </p>
          <h2 className="font-display text-[28px] leading-8 font-extrabold">¿Te ofrecieron un trabajo? Pregúntale si es justo.</h2>
          <p className="mt-2 text-[15px] leading-6 text-[#D6D0B4]">Te acompaña en todo el camino. Conoce la ley laboral chilena y te responde en simple.</p>
          <ol className="mt-5 grid gap-3 text-[15px] leading-6">
            {[
              ["1", "Cuéntale la oferta", "Cuánto te pagan, cuántas horas y qué días. Escribiendo o con tu voz."],
              ["2", "Revisa tus derechos", "Sueldo mínimo, contrato, descansos y descuentos, con la ley que lo dice."],
              ["3", "Te dice qué hacer", "Si algo no cumple, te explica qué pedir y a quién acudir."],
            ].map(([n, t, d]) => (
              <li key={n} className="flex gap-3 border-2 border-[#EDEBDD]/40 p-3">
                <span className="font-display text-2xl font-extrabold">{n}</span>
                <div>
                  <p className="font-bold">{t}</p>
                  <p className="text-[#D6D0B4]">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            to="/joven/derechos"
            className="mt-6 inline-flex min-h-12 items-center gap-2 border-2 border-[#EDEBDD] bg-joven px-5 text-base font-bold text-white shadow-[3px_3px_0_#EDEBDD] transition-[transform,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <Bot className="size-5" /> Hablar con el asistente IA <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
