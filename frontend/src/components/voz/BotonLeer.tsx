import { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

const soportado = typeof window !== "undefined" && "speechSynthesis" in window;

/** Quita las marcas del chat (**negritas**, _(notas)_) para que no se lean en voz alta. */
const limpiar = (t: string) => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/_\((.+?)\)_/g, "($1)");

/** Voz en español del navegador, si hay; si no, la que tenga por defecto con lang es-CL. */
function vozEspanol() {
  const voces = window.speechSynthesis.getVoices();
  return voces.find((v) => v.lang === "es-CL") ?? voces.find((v) => v.lang.startsWith("es")) ?? null;
}

/**
 * Lee en voz alta un texto de la IA con la voz del navegador (Web Speech API, sin servicios externos).
 * Solo suena uno a la vez: tocar otro botón corta el anterior. Si el navegador no puede, no se muestra.
 */
export function BotonLeer({ texto, className }: { texto: string; className?: string }) {
  const [leyendo, setLeyendo] = useState(false);
  const propio = useRef<SpeechSynthesisUtterance | null>(null);

  // Al salir de la pantalla, se calla (solo si lo que suena es de este botón).
  useEffect(() => () => { if (propio.current && window.speechSynthesis.speaking) window.speechSynthesis.cancel(); }, []);

  if (!soportado || !texto.trim()) return null;

  function alternar() {
    const voz = window.speechSynthesis;
    // Cancelar solo si algo suena: en algunos celulares, cancelar y hablar al tiro deja la voz muda.
    if (voz.speaking || voz.pending) voz.cancel();
    if (leyendo) {
      propio.current = null;
      return setLeyendo(false);
    }
    const frase = new SpeechSynthesisUtterance(limpiar(texto));
    frase.lang = "es-CL";
    const v = vozEspanol();
    if (v) frase.voice = v;
    frase.onend = frase.onerror = () => {
      if (propio.current === frase) propio.current = null;
      setLeyendo(false);
    };
    propio.current = frase;
    setLeyendo(true);
    voz.speak(frase);
    voz.resume(); // Chrome en Android a veces deja la cola en pausa.
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={leyendo ? "Dejar de leer" : "Escuchar en voz alta"}
      className={cn(
        "inline-flex items-center gap-1.5 border-2 border-ink bg-leche px-2 py-0.5 text-[13px] font-bold transition-colors hover:bg-logro-soft",
        leyendo && "bg-logro",
        className,
      )}
    >
      {leyendo ? <Square className="size-3.5" /> : <Volume2 className="size-3.5" />}
      {leyendo ? "Detener" : "Escuchar"}
    </button>
  );
}
