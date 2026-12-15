import { CornerDownRight } from "lucide-react";

/**
 * Respuestas sugeridas del asistente. Van sin fondo ni sombra, con borde punteado, para que no se confundan
 * con los mensajes del chat: son atajos para responder, no parte de la conversación.
 */
export function Sugerencias({ opciones, pregunta = false, onElegir }: { opciones: string[]; pregunta?: boolean; onElegir: (s: string) => void }) {
  if (!opciones.length) return null;
  return (
    <div className="space-y-1.5 pl-11">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {pregunta ? "Elige una opción o escribe tu respuesta" : "Respuestas sugeridas"}
      </p>
      <div className="flex flex-wrap gap-2">
        {opciones.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onElegir(s)}
            className="flex items-center gap-1.5 border border-dashed border-ink/50 bg-transparent px-2.5 py-1.5 text-left text-sm text-ink transition-colors hover:border-ink hover:bg-logro-soft focus-visible:border-solid focus-visible:border-ink focus-visible:outline-none"
          >
            <CornerDownRight className="size-3.5 shrink-0 text-muted-foreground" />
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
