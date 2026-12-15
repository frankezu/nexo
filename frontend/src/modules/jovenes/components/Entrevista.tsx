import { useEffect, useState } from "react";
import { ArrowLeft, Bot, Loader2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { generarPerfil, siguientePregunta, type Perfil, type Pregunta, type Respuesta } from "../api";

/** Una pregunta ya mostrada y lo que se respondió (o el borrador, si se volvió atrás antes de responder). */
type Paso = { pregunta: Pregunta; respuesta: string };

/**
 * Entrevista adaptativa: 2 preguntas fijas y el resto las genera la IA según lo respondido.
 * Se puede volver a cualquier respuesta y cambiarla. Si la respuesta queda igual, se recuperan las
 * preguntas y respuestas siguientes; si cambia, las siguientes se vuelven a generar.
 */
export function Entrevista({ onTerminar }: { onTerminar: (perfil: Perfil, respuestas: Respuesta[]) => void }) {
  const [pasos, setPasos] = useState<Paso[]>([]);
  const [siguientes, setSiguientes] = useState<Paso[]>([]);
  const [pregunta, setPregunta] = useState<Pregunta | null>(null);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(true);
  const [analizando, setAnalizando] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  function responder(valor: string) {
    if (!pregunta?.pregunta || !valor.trim() || cargando) return;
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
    if (cargando || !pregunta) return;
    const despues = [...pasos.slice(i), { pregunta, respuesta: texto }, ...siguientes.slice(1)];
    setSiguientes(despues);
    setPasos(pasos.slice(0, i));
    setPregunta(pasos[i].pregunta);
    setTexto(pasos[i].respuesta);
    setError(null);
  }

  if (analizando) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p>Analizando tus respuestas para encontrar tus habilidades...</p>
      </div>
    );
  }

  const total = pregunta?.total ?? 6;
  const numero = pregunta?.numero ?? respuestas.length + 1;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Pregunta {numero} de {total}</span>
          {pregunta?.fuente === "ia" && <span className="flex items-center gap-1 text-primary"><Bot className="size-4" /> Generada por IA según tus respuestas</span>}
        </div>
        <Progress value={((numero - 1) / total) * 100} />
      </div>

      {pasos.length > 0 && (
        <ol className="space-y-2 text-sm">
          {pasos.map((p, i) => (
            <li key={i} className="group flex items-start justify-between gap-3 rounded-lg border bg-card p-3">
              <div>
                <p className="font-medium">{p.pregunta.pregunta}</p>
                <p className="mt-1 text-muted-foreground">{p.respuesta}</p>
              </div>
              <Button variant="ghost" size="sm" disabled={cargando} onClick={() => editar(i)} aria-label={`Cambiar respuesta ${i + 1}`}>
                <Pencil /> Cambiar
              </Button>
            </li>
          ))}
        </ol>
      )}

      {siguientes.length > 1 && (
        <p className="text-xs text-muted-foreground">
          Si cambias esta respuesta, las preguntas que venían después se vuelven a generar. Si la dejas igual, recuperas lo que ya habías respondido.
        </p>
      )}

      <Card>
        {cargando || !pregunta ? (
          <CardContent className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Pensando la siguiente pregunta...
          </CardContent>
        ) : (
          <>
            <CardHeader><CardTitle className="text-lg leading-snug">{pregunta.pregunta}</CardTitle></CardHeader>
            {pregunta.tipo === "opcion" && pregunta.opciones?.length ? (
              <CardContent className="grid gap-2 sm:grid-cols-2">
                {pregunta.opciones.map((o) => (
                  <Button key={o} variant={o === texto ? "secondary" : "outline"} className="h-auto justify-start py-3 text-left whitespace-normal" onClick={() => responder(o)}>{o}</Button>
                ))}
                {pasos.length > 0 && (
                  <Button variant="ghost" className="w-fit sm:col-span-2" onClick={() => editar(pasos.length - 1)}><ArrowLeft /> Anterior</Button>
                )}
              </CardContent>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); responder(texto); }}>
                <CardContent>
                  <Textarea
                    autoFocus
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
                    placeholder="Escribe con tus palabras, sin miedo a lo informal"
                  />
                </CardContent>
                <CardFooter className="justify-between pt-4">
                  {pasos.length > 0 ? <Button type="button" variant="ghost" onClick={() => editar(pasos.length - 1)}><ArrowLeft /> Anterior</Button> : <span />}
                  <Button disabled={!texto.trim()}>Siguiente</Button>
                </CardFooter>
              </form>
            )}
          </>
        )}
        {error && (
          <CardContent className="text-sm text-destructive">
            {error}. <button className="underline" onClick={() => avanzar(respuestas)}>Reintentar</button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
