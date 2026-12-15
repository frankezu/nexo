import { useState } from "react";
import { CalendarDays, Check, ChevronDown, ChevronUp, GraduationCap, MapPin, Quote, Sparkles, Undo2, UserCheck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MATCH_FUERTE } from "@/modules/matching/components/FilaMatch";
import { diasCortos, NOMBRES_INSIGNIAS, type Postulante } from "../api";

const FONDOS = ["bg-pyme-soft", "bg-logro", "bg-joven-soft", "bg-arena-soft"];

function iniciales(nombre: string) {
  return nombre.split(/\s+/).map((p) => p[0]).join("").replace(/[^A-ZÁÉÍÓÚÑ]/gi, "").slice(0, 2).toUpperCase();
}

/** Nivel de 1 a 5 como cinco cuadritos. */
export function Nivel({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`Nivel ${n} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={cn("size-2 border border-ink", i <= n ? "bg-ink" : "bg-leche")} />)}
    </span>
  );
}

/**
 * Insignia de NEXO como chip. La imagen sale de /insignias/<slug>.svg; si todavía no existe, queda solo el nombre.
 */
function ChipInsignia({ id }: { id: string }) {
  const [sinImagen, setSinImagen] = useState(false);
  return (
    <li className="nx-chip bg-logro-soft py-0.5">
      {!sinImagen && <img src={`/insignias/${id}.svg`} alt="" className="size-5" onError={() => setSinImagen(true)} />}
      {NOMBRES_INSIGNIAS[id] ?? id}
    </li>
  );
}

/**
 * Una persona que postuló a la vacante: quién es (sin CV ni foto), qué tiene de lo que pide la vacante,
 * cuándo puede y su mensaje. La pyme la elige con un botón.
 */
export function TarjetaPostulante({ p, n, elegida, otraElegida, onElegir, onDeshacer }: {
  p: Postulante;
  n: number;
  elegida: boolean;
  otraElegida: boolean;
  onElegir: () => void;
  onDeshacer: () => void;
}) {
  const [abierta, setAbierta] = useState(false);
  const fuerte = p.puntaje >= MATCH_FUERTE;
  const franja = p.disponibilidad.franja === "todo el día" ? "todo el día" : `en la ${p.disponibilidad.franja}`;
  const nombre = p.nombre.split(" ")[0];

  return (
    <article
      className={cn(
        "border-2 border-ink bg-leche transition-[opacity,box-shadow]",
        elegida ? "shadow-dura" : "shadow-boton",
        otraElegida && "opacity-60 hover:opacity-100 focus-within:opacity-100",
      )}
      aria-label={`${p.nombre}, ${p.puntaje}% de match`}
    >
      <div className={cn("flex gap-3 p-4", elegida && "bg-pyme-soft")}>
        <span
          className={cn("hidden size-12 shrink-0 place-items-center border-2 border-ink font-display text-lg font-extrabold sm:grid", FONDOS[n % FONDOS.length])}
          aria-hidden
        >
          {iniciales(p.nombre)}
        </span>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="font-display text-lg leading-6 font-extrabold">
                {p.nombre} <span className="text-sm font-semibold text-muted-foreground">· {p.edad} años</span>
              </h4>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{p.comuna}</span>
                <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{diasCortos(p.disponibilidad.dias)}, {franja}</span>
              </p>
            </div>
            <span className={cn("nx-pct shrink-0 text-xl", fuerte ? "bg-pyme-soft text-pyme" : "bg-leche text-muted-foreground")} aria-hidden>
              {p.puntaje}%
            </span>
          </div>

          {p.etiquetas.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {p.etiquetas.map((e) => (
                <li key={e}><Badge variant={e === "Mejor match" ? "default" : e === "Busca su primer empleo" ? "accent" : "outline"}>{e}</Badge></li>
              ))}
            </ul>
          )}

          {p.total > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold tracking-[0.04em] uppercase">
                {p.total === 1 ? (p.cumple ? "Tiene lo que pides" : "Aún no demuestra lo que pides") : `Tiene ${p.cumple} de ${p.total} cosas que pides`}
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {p.calzan.map((c) => (
                  <li key={c.competencia} className="nx-chip py-0.5" title={c.habilidad !== c.competencia ? `Demostró: ${c.habilidad}` : undefined}>
                    <Check className="size-3.5" /> {c.competencia} <Nivel n={c.nivel} />
                  </li>
                ))}
                {p.faltan.map((f) => (
                  <li key={f} className="nx-chip border-dashed bg-transparent py-0.5 font-medium text-muted-foreground">
                    <X className="size-3.5" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {p.destaca && (
            <p className="flex items-center gap-1.5 text-sm"><Sparkles className="size-4 shrink-0 text-pyme" /> <span><strong>Su fuerte:</strong> {p.destaca}</span></p>
          )}

          <blockquote className="flex gap-2 border-l-4 border-logro pl-3 text-[15px] leading-6">
            <Quote className="mt-1 size-3.5 shrink-0 text-muted-foreground" />
            <span>{p.mensaje}</span>
          </blockquote>

          {abierta && (
            <div className="space-y-3 border-t-2 border-dashed border-ink pt-3 text-[15px]">
              <p className="flex gap-2"><GraduationCap className="mt-0.5 size-4 shrink-0" /><span><strong>Estudios:</strong> {p.estudios}</span></p>
              <p><strong>Experiencia:</strong> {p.experiencia}</p>
              <div>
                <p className="mb-1.5 font-bold">Habilidades demostradas en NEXO</p>
                <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {p.habilidades.map((h) => (
                    <li key={h.nombre} className="flex items-center justify-between gap-2 text-sm">
                      <span>{h.nombre} <span className="text-xs text-muted-foreground">({h.tipo === "tecnica" ? "técnica" : "transversal"})</span></span>
                      <Nivel n={h.nivel} />
                    </li>
                  ))}
                </ul>
              </div>
              {p.insignias.length > 0 && (
                <div>
                  <p className="mb-1.5 font-bold">Insignias</p>
                  <ul className="flex flex-wrap gap-1.5">{p.insignias.map((i) => <ChipInsignia key={i} id={i} />)}</ul>
                </div>
              )}
              <div>
                <p className="mb-1 font-bold">Por qué aparece aquí</p>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">{p.motivos.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t-2 border-ink p-3">
        {elegida ? (
          <>
            <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-pyme px-3 py-1.5 text-sm font-bold text-white">
              <UserCheck className="size-4" /> La elegiste
            </span>
            <Button variant="ghost" size="sm" onClick={onDeshacer}><Undo2 /> Deshacer</Button>
          </>
        ) : (
          <Button size="sm" variant={otraElegida ? "outline" : "default"} onClick={onElegir}>
            <UserCheck /> {otraElegida ? `Elegir a ${nombre} en su lugar` : `Elegir a ${nombre}`}
          </Button>
        )}
        <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setAbierta(!abierta)} aria-expanded={abierta}>
          {abierta ? <>Ver menos <ChevronUp /></> : <>Ver perfil completo <ChevronDown /></>}
        </Button>
      </footer>
    </article>
  );
}
