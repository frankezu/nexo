// Dictado por voz con la Web Speech API del navegador (gratis, sin enviar audio a nuestro backend).
// Funciona en Chrome, Edge y Safari. Firefox no la trae: ahí el botón se muestra desactivado.
import { useEffect, useRef, useState } from "react";

type Resultado = { isFinal: boolean; 0: { transcript: string } };
type EventoVoz = { resultIndex: number; results: ArrayLike<Resultado> };
type Reconocedor = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: EventoVoz) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function claseReconocedor(): (new () => Reconocedor) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const ERRORES: Record<string, string> = {
  "not-allowed": "Necesito permiso para usar el micrófono. Actívalo en el candado de la barra de direcciones.",
  "service-not-allowed": "Necesito permiso para usar el micrófono.",
  "no-speech": "No escuché nada. Toca el micrófono y habla de nuevo.",
  "audio-capture": "No encontré un micrófono en este equipo.",
  network: "El dictado necesita internet.",
};

/**
 * Dicta al cuadro de texto: lo que se dice se agrega a lo que ya estaba escrito, y se puede seguir
 * editando a mano. `onTexto` recibe el texto completo cada vez que cambia.
 */
export function useDictado(onTexto: (texto: string) => void) {
  const Clase = claseReconocedor();
  const [escuchando, setEscuchando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Reconocedor | null>(null);
  // Al detener se ignoran los resultados que el navegador todavía tenga en camino: si no, el texto
  // dictado vuelve a aparecer en el cuadro justo después de enviarlo y borrarlo.
  const activo = useRef(false);
  const alCambiar = useRef(onTexto);
  alCambiar.current = onTexto;

  useEffect(() => () => rec.current?.abort(), []);

  function iniciar(base: string) {
    if (!Clase || escuchando) return;
    setError(null);
    const r = new Clase();
    r.lang = "es-CL";
    r.continuous = true;
    r.interimResults = true;
    const inicio = base.trim() ? base.trimEnd() + " " : "";
    let finales = "";
    r.onresult = (e) => {
      if (!activo.current || rec.current !== r) return;
      let parcial = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finales += t;
        else parcial += t;
      }
      const dicho = (finales + parcial).trim();
      alCambiar.current(inicio + (dicho ? dicho[0].toUpperCase() + dicho.slice(1) : ""));
    };
    r.onerror = (e) => {
      if (e.error !== "aborted") setError(ERRORES[e.error] ?? "No pude usar el micrófono.");
    };
    r.onend = () => {
      if (rec.current !== r) return; // fin de un dictado anterior ya cancelado
      activo.current = false;
      setEscuchando(false);
      rec.current = null;
    };
    rec.current = r;
    activo.current = true;
    try {
      r.start();
      setEscuchando(true);
    } catch {
      setError("No pude usar el micrófono.");
    }
  }

  function detener() {
    activo.current = false;
    const r = rec.current;
    rec.current = null;
    r?.abort();
    setEscuchando(false);
  }

  return { soportado: !!Clase, escuchando, error, iniciar, detener };
}
