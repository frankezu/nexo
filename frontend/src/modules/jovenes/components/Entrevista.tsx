import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bot, Check, CornerDownLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { BotonMicrofono } from "@/components/voz/BotonMicrofono";
import { BotonLeer } from "@/components/voz/BotonLeer";
import { useDictado } from "@/components/voz/dictado";
import { generarPerfil, siguientePregunta, type Perfil, type Pregunta, type Respuesta } from "../api";

/** Una pregunta ya mostrada y lo que se respondió (o el borrador, si se volvió atrás antes de responder). */
type Paso = { pregunta: Pregunta; respuesta: string };

/**
 * Entrevista adaptativa, una pregunta por pantalla: 2 preguntas fijas y el resto las genera la IA según lo
 * respondido. La pantalla no crece con las respuestas: arriba hay una barra de pasos y cada paso respondido
 * se puede tocar para volver a él. Si la respuesta queda igual, se recuperan las preguntas y respuestas
 * siguientes; si cambia, las siguientes se vuelven a generar.
 */
export function Entrevista({ onTerminar }: { onTerminar: (perfil: Perfil, respuestas: Respuesta[]) => void }) {
  const [pasos, setPasos] = useState<Paso[]>([]);
  const [siguientes, setSiguientes] = useState<Paso[]>([]);
  const [pregunta, setPregunta] = useState<Pregunta | null>(null);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(true);
  const [analizando, setAnalizando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Hacia dónde entra la pregunta nueva, para que la animación acompañe el movimiento. */
  const [direccion, setDireccion] = useState<"adelante" | "atras">("adelante");
  const raiz = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const voz = useDictado(setTexto);

  async function avanzar(lista: Respuesta[]) {
    setCargando(true);
    setError(null);
    try {
      const q = await siguientePregunta(lista);
      if (q.fin) {
        setAnalizando(true);
        onTerminar(await generarPerfil(lista), lista);
        return;
      }
      setPregunta(q);
      setTexto("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Algo falló");
      setAnalizando(false);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    avanzar([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const respuestas: Respuesta[] = pasos.map((p) => ({ pregunta: p.pregunta.pregunta ?? "", respuesta: p.respuesta }));
  const total = pregunta?.total ?? 6;
  const numero = pasos.length + 1;
  /** Ya respondió todo: si falló el análisis, se muestra solo el reintento (no "Pregunta 7 de 6"). */
  const respondioTodo = pasos.length >= total;

  // Cada pregunta nueva: la pantalla sube a la pregunta (si el usuario quedó más abajo) y el cursor queda listo.
  useEffect(() => {
    if (cargando || !pregunta) return;
    const arriba = raiz.current?.getBoundingClientRect().top ?? 0;
    if (arriba < 64 || arriba > window.innerHeight / 2) {
      raiz.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    const t = campo.current;
    if (t) {
      t.focus({ preventScroll: true });
      t.setSelectionRange(t.value.length, t.value.length);
    }
  }, [pregunta, cargando]);

  function responder(valor: string) {
    if (!pregunta?.pregunta || !valor.trim() || cargando || respondioTodo) return;
    voz.detener();
    setDireccion("adelante");
    const nuevos = [...pasos, { pregunta, respuesta: valor.trim() }];
    setPasos(nuevos);
    const [actual, proximo, ...resto] = siguientes;
    if (actual && actual.respuesta === valor.trim() && proximo) {
      // Misma respuesta que antes: se recupera la pregunta siguiente sin volver a llamar a la IA.
      setSiguientes([proximo, ...resto]);
      setPregunta(proximo.pregunta);
      setTexto(proximo.respuesta);
      return;
    }
    setSiguientes([]);
    avanzar(nuevos.map((p) => ({ pregunta: p.pregunta.pregunta ?? "", respuesta: p.respuesta })));
  }

  /** Vuelve a la respuesta i para cambiarla. Lo posterior queda guardado por si no se cambia. */
  function editar(i: number) {
    if (cargando || !pregunta || i >= pasos.length) return;
    setDireccion("atras");
    const despues = [...pasos.slice(i), { pregunta, respuesta: texto }, ...siguientes.slice(1)];
    setSiguientes(despues);
    setPasos(pasos.slice(0, i));
    setPregunta(pasos[i].pregunta);
    setTexto(pasos[i].respuesta);
    setError(null);
  }

  /** Avanza a una pregunta ya vista (después de haber vuelto atrás), sin cambiar nada. */
  function irA(i: number) {
    if (i < pasos.length) return editar(i);
    // i > pasos.length: pasos ya respondidos que quedaron adelante. Se avanza de a uno con la misma respuesta.
    if (texto.trim() && siguientes[0]?.respuesta === texto.trim()) responder(texto);
  }

  // Atajos: 1-9 eligen una opción; Alt+← vuelve a la pregunta anterior.
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (cargando || !pregunta) return;
      if (e.altKey && e.key === "ArrowLeft" && pasos.length) {
        e.preventDefault();
        editar(pasos.length - 1);
        return;
      }
      if (respondioTodo) return;
      if (pregunta.tipo === "opcion" && pregunta.opciones?.length && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const n = Number(e.key);
        if (n >= 1 && n <= pregunta.opciones.length) responder(pregunta.opciones[n - 1]);
      }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  if (analizando) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-24 text-center text-muted-foreground animate-in fade-in duration-500">
        <div className="border-2 border-ink bg-rol-soft p-4"><Loader2 className="size-8 animate-spin text-primary" /></div>
        <p className="text-lg font-medium text-foreground">Listo, ya respondiste todo</p>
        <p>Estamos armando tu perfil con las habilidades que mostraste...</p>
      </div>
    );
  }

  const esOpcion = !respondioTodo && pregunta?.tipo === "opcion" && !!pregunta.opciones?.length;
  const recuperable = siguientes.length > 1;

  return (
    <div ref={raiz} className="mx-auto max-w-2xl scroll-mt-20">
      <Pasos total={total} actual={numero} respondidos={pasos.length} adelante={Math.max(0, siguientes.length - 1)} onIr={irA} bloqueado={cargando} />

      <section
        key={`${numero}-${pregunta?.pregunta ?? "cargando"}`}
        aria-live="polite"
        className={cn(
          "mt-6 min-h-[22rem] rounded-2xl border bg-card p-6 shadow-sm sm:p-8 animate-in fade-in duration-300",
          direccion === "adelante" ? "slide-in-from-right-6" : "slide-in-from-left-6",
        )}
      >
        {respondioTodo ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-primary">Respondiste las {total} preguntas</p>
            <h2 className="text-xl font-semibold leading-snug text-balance sm:text-2xl">No pudimos armar tu perfil todavía</h2>
            <p className="text-muted-foreground">Tus respuestas siguen aquí. Toca Reintentar en unos segundos, o vuelve atrás si quieres cambiar algo.</p>
            {cargando && <p className="flex items-center gap-2 pt-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Intentando de nuevo...</p>}
          </div>
        ) : cargando || !pregunta ? (
          <div className="space-y-4">
            <p className="text-sm font-medium text-primary">Pregunta {numero} de {total}</p>
            <div className="h-7 w-4/5 animate-pulse rounded-md bg-muted" />
            <div className="h-7 w-3/5 animate-pulse rounded-md bg-muted" />
            <p className="flex items-center gap-2 pt-4 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> {numero > 2 ? "La IA está pensando tu siguiente pregunta..." : "Preparando la pregunta..."}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-primary">Pregunta {numero} de {total}</span>
              {pregunta.fuente === "ia" && <span className="flex items-center gap-1 text-muted-foreground"><Bot className="size-4" /> Hecha por la IA según lo que contaste</span>}
            </div>
            <h2 className="text-xl font-semibold leading-snug text-balance sm:text-2xl">{pregunta.pregunta}</h2>
            <BotonLeer texto={pregunta.pregunta ?? ""} className="mt-3" />

            {esOpcion ? (
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {pregunta.opciones!.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => responder(o)}
                    className={cn(
                      "group flex min-h-13 items-center gap-3 border-2 border-ink bg-leche px-4 py-3 text-left text-base font-semibold shadow-boton transition-[transform,box-shadow,background-color] hover:bg-rol-soft active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
                      o === texto && "border-primary bg-secondary",
                    )}
                  >
                    <span className={cn("flex size-6 shrink-0 items-center justify-center border-2 border-ink text-xs font-bold", o === texto && "bg-primary text-primary-foreground")}>
                      {o === texto ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    {o}
                  </button>
                ))}
              </div>
            ) : (
              <form className="mt-6" onSubmit={(e) => { e.preventDefault(); responder(texto); }}>
                <Textarea
                  ref={campo}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      responder(texto);
                    }
                  }}
                  rows={4}
                  maxLength={1500}
                  className="text-base"
                  placeholder={voz.escuchando ? "Te escucho..." : "Escribe o habla con tus palabras, sin miedo a lo informal"}
                />
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                    <CornerDownLeft className="size-3" /> Enter para seguir · Shift + Enter para otra línea
                  </p>
                  <div className="ml-auto flex items-center gap-2">
                    <span className="text-sm text-muted-foreground" role="status">{voz.escuchando ? "Te escucho..." : voz.soportado ? "¿Prefieres hablar?" : ""}</span>
                    <BotonMicrofono soportado={voz.soportado} escuchando={voz.escuchando} onIniciar={() => voz.iniciar(texto)} onDetener={voz.detener} />
                  </div>
                </div>
                {voz.error && <p className="mt-2 text-sm text-destructive">{voz.error}</p>}
              </form>
            )}

            {recuperable && (
              <p className="mt-4 border-2 border-dashed border-ink bg-leche px-3 py-2 text-xs text-muted-foreground">
                Si dejas esta respuesta igual, recuperas lo que ya habías respondido después. Si la cambias, las preguntas siguientes se vuelven a generar.
              </p>
            )}
          </>
        )}

        {error && (
          <p className="mt-4 text-sm text-destructive">
            {error}. <button className="underline" onClick={() => avanzar(respuestas)}>Reintentar</button>
          </p>
        )}
      </section>

      {/* Navegación siempre en el mismo lugar, debajo de la tarjeta. */}
      <div className="mt-4 flex items-center justify-between">
        <Button variant="ghost" disabled={!pasos.length || cargando} onClick={() => editar(pasos.length - 1)}>
          <ArrowLeft /> Anterior
        </Button>
        {!esOpcion && !respondioTodo && (
          <Button size="lg" disabled={!texto.trim() || cargando || !pregunta} onClick={() => responder(texto)}>
            {numero >= total ? "Terminar" : "Siguiente"} <ArrowRight />
          </Button>
        )}
        {esOpcion && <span className="text-xs text-muted-foreground">Elige una opción para seguir</span>}
        {respondioTodo && !cargando && <Button size="lg" onClick={() => avanzar(respuestas)}>Reintentar <ArrowRight /></Button>}
      </div>
    </div>
  );
}

/** Barra de pasos: lo respondido se puede tocar para volver; lo que quedó adelante (tras volver) también. */
function Pasos({ total, actual, respondidos, adelante, onIr, bloqueado }: {
  total: number;
  actual: number;
  respondidos: number;
  adelante: number;
  onIr: (i: number) => void;
  bloqueado: boolean;
}) {
  return (
    <ol className="flex items-center gap-1.5" aria-label="Progreso de la entrevista">
      {Array.from({ length: total }, (_, i) => {
        const hecho = i < respondidos;
        const esActual = i === actual - 1;
        const visto = !hecho && !esActual && i < actual + adelante; // respondido antes de volver atrás
        const tocable = !bloqueado && (hecho || (i === actual && adelante > 0));
        return (
          <li key={i} className="flex-1">
            <button
              type="button"
              disabled={!tocable}
              onClick={() => onIr(i)}
              aria-current={esActual ? "step" : undefined}
              aria-label={hecho ? `Volver a la pregunta ${i + 1}` : `Pregunta ${i + 1}`}
              className={cn(
                "block h-2.5 w-full border-2 border-ink transition-all duration-300",
                hecho ? "bg-primary hover:opacity-70" : esActual ? "bg-primary/50" : visto ? "bg-primary/25" : "bg-leche",
                tocable && "cursor-pointer",
              )}
            />
          </li>
        );
      })}
    </ol>
  );
}
