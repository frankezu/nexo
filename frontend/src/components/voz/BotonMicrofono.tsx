import { Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Botón para dictar: un toque empieza a escuchar y otro termina. Desactivado si el navegador no permite dictar. */
export function BotonMicrofono({ soportado, escuchando, onIniciar, onDetener, disabled, className }: {
  soportado: boolean;
  escuchando: boolean;
  onIniciar: () => void;
  onDetener: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const etiqueta = !soportado
    ? "Tu navegador no permite dictar. Usa Chrome, Edge o Safari."
    : escuchando
      ? "Dejar de escuchar"
      : "Hablar en vez de escribir";
  return (
    <Button
      type="button"
      size="icon"
      variant={escuchando ? "default" : "outline"}
      aria-label={etiqueta}
      aria-pressed={escuchando}
      title={etiqueta}
      disabled={disabled || !soportado}
      onClick={escuchando ? onDetener : onIniciar}
      className={cn("shrink-0", escuchando && "animate-pulse", className)}
    >
      {escuchando ? <Square /> : <Mic />}
    </Button>
  );
}
