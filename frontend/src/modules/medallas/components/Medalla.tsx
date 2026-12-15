import { Award } from "lucide-react";
import { cn } from "@/lib/utils";

export type MedallaData = {
  titulo: string; // ej.: "Medalla de primer trabajo"
  /** primer-trabajo: relleno burdeo, una por joven. competencia: fondo burdeo suave. */
  tipo: "primer-trabajo" | "competencia";
  pyme: string;
  fecha: string;
  horas?: string;
  /** Tareas y competencias observadas por la pyme. */
  tags: string[];
  /** Comentario de la pyme, con su firma. */
  feedback?: { texto: string; firma: string };
};

/** Insignia cuadrada: el ícono de la medalla. */
export function Insignia({ tipo, vacia = false, size = "md" }: { tipo: MedallaData["tipo"]; vacia?: boolean; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center border-2 border-ink",
        size === "md" ? "size-14" : "size-11",
        vacia ? "border-dashed bg-white text-[#A8999C]" : tipo === "primer-trabajo" ? "bg-burgundy text-white" : "bg-burgundy-soft text-burgundy",
      )}
      aria-hidden
    >
      <Award className={size === "md" ? "size-7" : "size-5"} />
    </span>
  );
}

/**
 * Medalla ganada por un trabajo en NEXO: una reseña al revés. La pyme deja la insignia,
 * los tags del trabajo y su comentario. Solo la pyme que contrató puede darla.
 */
export function Medalla({ m }: { m: MedallaData }) {
  return (
    <article className="flex gap-4 border-t-2 border-ink pt-5 first:border-t-0 first:pt-0">
      <Insignia tipo={m.tipo} />
      <div className="min-w-0 flex-1 space-y-2.5">
        <h3 className="font-display text-xl leading-6 font-extrabold">{m.titulo}</h3>
        <p className="text-sm text-muted-foreground">{[m.pyme, m.fecha, m.horas].filter(Boolean).join(" · ")}</p>
        {m.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">{m.tags.map((t) => <li key={t} className="nx-chip">{t}</li>)}</ul>
        )}
        {m.feedback && (
          <blockquote className="border-2 border-ink bg-white px-4 py-3">
            <p className="text-[15px] leading-6">"{m.feedback.texto}"</p>
            <footer className="mt-1 text-[13px] text-muted-foreground">{m.feedback.firma}</footer>
          </blockquote>
        )}
        <p className="text-xs font-bold tracking-[0.06em] text-burgundy uppercase">Verificada por la pyme que te contrató</p>
      </div>
    </article>
  );
}

/** Espacio para una medalla aún no ganada: muestra cómo se verá. */
export function MedallaVacia({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="flex gap-4 border-2 border-dashed border-ink bg-white/60 p-4">
      <Insignia tipo="competencia" vacia />
      <div className="space-y-1 text-sm">
        <p className="font-display text-base font-extrabold">{titulo}</p>
        <p className="text-muted-foreground">{texto}</p>
      </div>
    </div>
  );
}
