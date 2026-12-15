import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ icono: Icono, titulo, texto, accion }: { icono: LucideIcon; titulo: string; texto?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-ink bg-white/60 p-8 text-center sm:p-10">
      <div className="border-2 border-ink bg-rol-soft p-3"><Icono className="size-6" /></div>
      <p className="font-display text-lg font-extrabold">{titulo}</p>
      {texto && <p className="max-w-sm text-[15px] text-muted-foreground">{texto}</p>}
      {accion}
    </div>
  );
}
