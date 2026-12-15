import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Loader2, MessageCircle, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { PymesAfines } from "@/modules/matching";
import { comunas as pedirComunas } from "@/modules/pymes/api";
import { analizarPerfil, siguientePregunta, type PerfilJoven, type Pregunta, type Respuesta } from "../api";
import { PerfilHabilidades } from "../components/PerfilHabilidades";

type Etapa = { paso: "inicio" } | { paso: "entrevista" } | { paso: "resultado"; perfil: PerfilJoven };

// Flujo: comuna (opcional) -> entrevista de 6 preguntas con IA -> perfil de habilidades + pymes reales afines.
export function Descubrir() {
  const [etapa, setEtapa] = useState<Etapa>({ paso: "inicio" });
  const [comuna, setComuna] = useState<string | null>(null);

  return (
    <>
      <PageHeader
        titulo="Descubre tus habilidades"
        descripcion="Sin CV. Responde unas preguntas con tus palabras y la IA encuentra lo que sabes hacer y qué pymes lo necesitan."
        accion={
          etapa.paso !== "inicio" && (
            <Button variant="outline" onClick={() => setEtapa({ paso: "inicio" })}><RotateCcw /> Empezar de nuevo</Button>
          )
        }
      />
      {etapa.paso === "inicio" && (
        <Bienvenida onEmpezar={(c) => { setComuna(c); setEtapa({ paso: "entrevista" }); }} />
      )}
      {etapa.paso === "entrevista" && <Entrevista onTerminar={(perfil) => setEtapa({ paso: "resultado", perfil })} />}
      {etapa.paso === "resultado" && (
        <div className="space-y-8">
          <PerfilHabilidades perfil={etapa.perfil} />
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-xl font-bold tracking-tight">Pymes que calzan contigo</h2>
              <Button variant="secondary" asChild><Link to="/joven/desafios">Demuéstralo en un desafío <ArrowRight /></Link></Button>
            </div>
            <PymesAfines perfil={etapa.perfil} comuna={comuna} />
          </section>
        </div>
      )}
    </>
  );
}

function Bienvenida({ onEmpezar }: { onEmpezar: (comuna: string | null) => void }) {
  const [lista, setLista] = useState<string[]>([]);
  const [comuna, setComuna] = useState("");

  useEffect(() => {
    pedirComunas().then((r) => setLista(r.comunas)).catch(() => setLista([]));
  }, []);

  const pasos = [
    { icono: MessageCircle, titulo: "Responde 6 preguntas", texto: "Lo que has estudiado, hecho y te gusta. También lo informal cuenta." },
    { icono: Sparkles, titulo: "La IA detecta tus habilidades", texto: "Técnicas y blandas, con la evidencia de dónde salen." },
    { icono: Briefcase, titulo: "Pymes reales afines", texto: "Empresas de la RM, según el SII, en rubros donde lo que sabes sirve." },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {pasos.map(({ icono: Icono, titulo, texto }) => (
          <Card key={titulo}>
            <CardHeader>
              <div className="mb-2 w-fit rounded-lg bg-secondary p-2 text-secondary-foreground"><Icono className="size-5" /></div>
              <CardTitle>{titulo}</CardTitle>
              <CardDescription>{texto}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Card className="mx-auto max-w-md">
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="comuna">¿En qué comuna vives? <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <select
              id="comuna"
              value={comuna}
              onChange={(e) => setComuna(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="">Prefiero no decir</option>
              {lista.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <Button size="lg" className="w-full" onClick={() => onEmpezar(comuna || null)}>Empezar <ArrowRight /></Button>
          <p className="text-xs text-muted-foreground">No pedimos nombre ni RUT. Tus respuestas solo se usan para armar tu perfil.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Entrevista({ onTerminar }: { onTerminar: (perfil: PerfilJoven) => void }) {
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
        onTerminar(await analizarPerfil(lista));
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
    if (!pregunta?.pregunta || !valor.trim() || cargando) return;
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
    <div className="mx-auto max-w-2xl space-y-4">
      {respuestas.map((r, i) => (
        <div key={i} className="rounded-lg border bg-card p-3 text-sm">
          <p className="font-medium">{r.pregunta}</p>
          <p className="mt-1 text-muted-foreground">{r.respuesta}</p>
        </div>
      ))}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Pregunta {numero} de {total}</span>
            {pregunta?.fuente === "ia" && <span className="flex items-center gap-1 text-primary"><Sparkles className="size-3" /> Pensada por IA según tus respuestas</span>}
          </div>
          <Progress value={((numero - 1) / total) * 100} />
          <CardTitle className="pt-4 text-xl">
            {cargando || !pregunta ? (
              <span className="flex items-center gap-2 text-base font-normal text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Pensando la siguiente pregunta...</span>
            ) : (
              pregunta.pregunta
            )}
          </CardTitle>
        </CardHeader>
        {pregunta && !cargando && (
          pregunta.tipo === "opcion" && pregunta.opciones?.length ? (
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {pregunta.opciones.map((o) => (
                <Button key={o} variant="outline" className="h-auto justify-start py-3 text-left whitespace-normal" onClick={() => responder(o)}>{o}</Button>
              ))}
            </CardContent>
          ) : (
            <>
              <CardContent>
                <Textarea
                  autoFocus
                  value={texto}
                  maxLength={1500}
                  rows={4}
                  placeholder="Escribe con tus palabras, sin miedo a lo informal"
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      responder(texto);
                    }
                  }}
                />
              </CardContent>
              <CardFooter className="justify-end">
                <Button disabled={!texto.trim()} onClick={() => responder(texto)}>Siguiente <ArrowRight /></Button>
              </CardFooter>
            </>
          )
        )}
        {error && (
          <CardFooter className="text-sm text-destructive">
            {error}.&nbsp;<button className="underline" onClick={() => avanzar(respuestas)}>Reintentar</button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
