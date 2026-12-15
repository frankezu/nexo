import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIAS, INSIGNIAS, insignia, urlInsignia, type EstadoInsignia } from "../insignias";

/** Imagen hexagonal de una insignia. `apagada`: en gris, para las que aún no se ganan. */
export function ImagenInsignia({ id, className, apagada = false, decorativa = false }: { id: string; className?: string; apagada?: boolean; decorativa?: boolean }) {
  return (
    <img
      src={urlInsignia(id)}
      alt={decorativa ? "" : (insignia(id)?.nombre ?? id)}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("size-14 shrink-0 object-contain select-none", apagada && "opacity-35 grayscale", className)}
    />
  );
}

/**
 * Fila de insignias con su nombre, para un match o una postulación.
 * `compacta`: solo las imágenes (el nombre queda en el tooltip y para lectores de pantalla).
 * En celulares también se muestran solo las imágenes, para que la fila no crezca hacia abajo.
 */
export function ChipsInsignias({ ids, titulo, compacta = false, className }: { ids: string[]; titulo?: string; compacta?: boolean; className?: string }) {
  if (!ids.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)}>
      {titulo && <span className="text-[11px] font-bold tracking-[0.06em] text-muted-foreground uppercase">{titulo}</span>}
      <ul className={cn("flex flex-wrap items-center gap-y-1.5", compacta ? "gap-x-1" : "gap-x-1 sm:gap-x-3")}>
        {ids.map((id) => {
          const nombre = insignia(id)?.nombre ?? id;
          return (
            <li key={id} className="inline-flex items-center gap-1.5 text-[13px] leading-tight font-semibold" title={nombre}>
              <ImagenInsignia id={id} decorativa className={compacta ? "size-8" : "size-8 sm:size-7"} />
              <span className={compacta ? "sr-only" : "max-sm:sr-only"}>{nombre}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Marca de "ganada": un cuadrado chico con un check, en la esquina de la insignia. */
function MarcaGanada({ className }: { className?: string }) {
  return (
    <span className={cn("absolute grid size-6 place-items-center border-2 border-ink bg-pyme text-white", className)} aria-hidden>
      <Check className="size-3.5" strokeWidth={3} />
    </span>
  );
}

/**
 * Las insignias que se ganan al cumplir una oferta, grandes y con su nombre.
 * `enCamino`: las que el joven ya mostró en su entrevista (se marcan como "ya la mostraste").
 */
export function InsigniasDeOferta({ ids, pyme, enCamino = new Set<string>() }: { ids: string[]; pyme: string; enCamino?: Set<string> }) {
  if (!ids.length) return null;
  return (
    <section className="space-y-4 bg-logro-soft p-4" aria-label="Insignias que ganarías">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="nx-eyebrow">Insignias que ganarías</p>
        <p className="text-[13px] text-muted-foreground">Si cumples este trabajo, {pyme} las verifica en tu pasaporte.</p>
      </div>
      <ul className="grid grid-cols-3 gap-x-1 gap-y-4 sm:grid-cols-[repeat(auto-fill,minmax(84px,1fr))]">
        {ids.map((id) => (
          <li key={id} className="flex flex-col items-center gap-1.5 text-center">
            <ImagenInsignia id={id} decorativa className="size-14 sm:size-16" />
            <span className="text-xs leading-tight font-bold">{insignia(id)?.nombre ?? id}</span>
            {enCamino.has(id) && <span className="text-[11px] leading-tight font-semibold text-pyme">Ya la mostraste</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Una insignia de la vitrina: imagen, nombre y cómo se gana (o su avance). */
function ItemVitrina({ id, e }: { id: string; e: EstadoInsignia }) {
  const ins = insignia(id)!;
  const ganada = e.estado === "ganada";
  return (
    <li className="flex flex-col items-center gap-2 text-center">
      <span className="relative">
        <ImagenInsignia id={id} decorativa apagada={e.estado === "por-ganar"} className={cn("size-[76px]", e.estado === "en-camino" && "opacity-60")} />
        {ganada && <MarcaGanada className="-top-1 -right-2" />}
      </span>
      <span className={cn("text-sm leading-tight font-bold", e.estado === "por-ganar" && "text-muted-foreground")}>{ins.nombre}</span>
      <span className={cn("max-w-40 text-xs leading-snug", ganada ? "font-bold text-pyme" : e.estado === "en-camino" ? "font-semibold text-ink" : "text-muted-foreground")}>
        {ganada ? "Ganada" : (e.nota ?? ins.meta)}
      </span>
    </li>
  );
}

/** Vitrina con las 22 insignias, por grupo: ganadas a color, en camino suaves y por ganar en gris. */
export function VitrinaInsignias({ estados }: { estados: Map<string, EstadoInsignia> }) {
  return (
    <div className="divide-y-2 divide-dashed divide-arena-soft">
      {CATEGORIAS.map((c) => {
        const delGrupo = INSIGNIAS.filter((i) => i.categoria === c.id);
        const n = delGrupo.filter((i) => estados.get(i.id)?.estado === "ganada").length;
        return (
          <section key={c.id} className="grid gap-x-8 gap-y-4 py-6 first:pt-0 last:pb-0 lg:grid-cols-[200px_1fr]">
            <header className="space-y-1">
              <h3 className="font-display text-lg leading-6 font-extrabold">{c.titulo}</h3>
              <p className="text-[13px] text-muted-foreground">{c.texto}</p>
              <p className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">{n} de {delGrupo.length}</p>
            </header>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-6">
              {delGrupo.map((i) => <ItemVitrina key={i.id} id={i.id} e={estados.get(i.id) ?? { estado: "por-ganar" }} />)}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/**
 * Resumen para el perfil después de la entrevista: las insignias ganadas y las que vienen en camino
 * (habilidades que la IA detectó y que una pyme todavía tiene que verificar).
 */
export function ResumenInsignias({ estados }: { estados: Map<string, EstadoInsignia> }) {
  const ganadas = INSIGNIAS.filter((i) => estados.get(i.id)?.estado === "ganada");
  const enCamino = INSIGNIAS.filter((i) => estados.get(i.id)?.estado === "en-camino" && i.claves);
  const primera = ganadas.length === 1 ? ganadas[0] : null;
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,420px)_1fr] md:gap-8">
      <div className="border-2 border-ink bg-logro-soft p-4">
        {primera ? (
          <div className="flex items-center gap-4">
            <span className="relative shrink-0">
              <ImagenInsignia id={primera.id} decorativa className="size-24" />
              <MarcaGanada className="top-0 -right-1" />
            </span>
            <div className="min-w-0 space-y-1">
              <p className="nx-eyebrow">Tu primera insignia</p>
              <p className="font-display text-2xl leading-7 font-extrabold">{primera.nombre}</p>
              <p className="text-sm text-muted-foreground">{primera.id === "primer-paso" ? "La ganaste al hacer tu entrevista." : primera.meta}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="nx-eyebrow">{ganadas.length ? `Ganaste ${ganadas.length} insignias` : "Aún sin insignias"}</p>
            <ul className="flex flex-wrap gap-x-2 gap-y-3">
              {ganadas.map((i) => (
                <li key={i.id} className="flex w-[84px] flex-col items-center gap-1 text-center text-xs leading-tight font-bold">
                  <ImagenInsignia id={i.id} decorativa className="size-16" />
                  {i.nombre}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {enCamino.length > 0 && (
        <div className="space-y-3">
          <div className="space-y-1">
            <p className="nx-eyebrow !text-muted-foreground">En camino</p>
            <p className="text-sm text-muted-foreground">Las mostraste en tu entrevista o en un desafío. Son tuyas cuando una pyme las verifica en un trabajo.</p>
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-4">
            {enCamino.map((i) => (
              <li key={i.id} className="flex w-[92px] flex-col items-center gap-1.5 text-center text-[13px] leading-tight font-bold">
                <ImagenInsignia id={i.id} decorativa className="size-16 opacity-70" />
                {i.nombre}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
