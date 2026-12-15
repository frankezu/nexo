import { Medal } from "lucide-react";
import { cn } from "@/lib/utils";

export type MedallaData = {
  titulo: string; // ej.: "Primer trabajo"
  color: "verde" | "azul" | "dorada";
  trabajo: string; // qué implicaba el trabajo
  pyme: string;
  duracion: string;
  fecha: string;
};

const colores = {
  verde: "from-emerald-400 to-emerald-600 text-white",
  azul: "from-sky-400 to-indigo-600 text-white",
  dorada: "from-amber-300 to-amber-500 text-amber-950",
};

/** Medalla ganada por un trabajo hecho en la plataforma, con su detalle. */
export function Medalla({ m }: { m: MedallaData }) {
  return (
    <div className="flex gap-4 rounded-xl border bg-card p-4 shadow-sm">
      <div className={cn("grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br shadow-md ring-4 ring-background", colores[m.color])}>
        <Medal className="size-7" />
      </div>
      <div className="space-y-1 text-sm">
        <p className="font-semibold">{m.titulo}</p>
        <p className="text-muted-foreground">{m.pyme} · {m.duracion} · {m.fecha}</p>
        <p>{m.trabajo}</p>
      </div>
    </div>
  );
}

/** Espacio para una medalla aún no ganada: muestra cómo se verá. */
export function MedallaVacia({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="flex gap-4 rounded-xl border border-dashed p-4">
      <div className="grid size-14 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600/60">
        <Medal className="size-7" />
      </div>
      <div className="space-y-1 text-sm">
        <p className="font-semibold">{titulo}</p>
        <p className="text-muted-foreground">{texto}</p>
      </div>
    </div>
  );
}
