import { useEffect, useState } from "react";
import { Bot, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { generarPerfil, siguientePregunta, type Perfil, type Pregunta, type Respuesta } from "../api";

/** Entrevista adaptativa: 2 preguntas fijas y el resto las genera la IA según lo respondido. */
export function Entrevista({ onTerminar }: { onTerminar: (perfil: Perfil, respuestas: Respuesta[]) => void }) {
  const [respuestas, setRespuestas] = useState<Respuesta[]>([]);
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

  function responder(valor: string) {
    if (!pregunta?.pregunta || !valor.trim()) return;
    const lista = [...respuestas, { pregunta: pregunta.pregunta, respuesta: valor.trim() }];
    setRespuestas(lista);
    avanzar(lista);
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

      {respuestas.length > 0 && (
        <ol className="space-y-2 text-sm">
          {respuestas.map((r, i) => (
            <li key={i} className="rounded-lg border bg-card p-3">
              <p className="font-medium">{r.pregunta}</p>
              <p className="mt-1 text-muted-foreground">{r.respuesta}</p>
            </li>
          ))}
        </ol>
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
                  <Button key={o} variant="outline" className="h-auto justify-start py-3 text-left whitespace-normal" onClick={() => responder(o)}>{o}</Button>
                ))}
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
                <CardFooter className="justify-end pt-4"><Button disabled={!texto.trim()}>Siguiente</Button></CardFooter>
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
