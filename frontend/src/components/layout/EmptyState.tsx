import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ icono: Icono, titulo, texto, accion }: { icono: LucideIcon; titulo: string; texto?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-10 text-center">
      <div className="rounded-full bg-secondary p-3 text-secondary-foreground"><Icono className="size-6" /></div>
      <p className="font-medium">{titulo}</p>
      {texto && <p className="max-w-sm text-sm text-muted-foreground">{texto}</p>}
      {accion}
    </div>
  );
}
