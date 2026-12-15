import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, Loader2, RotateCcw, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { ConNegritas } from "@/components/chat/ConNegritas";
import { BotonLeer } from "@/components/voz/BotonLeer";
import { Sugerencias } from "@/components/chat/Sugerencias";
import { BotonMicrofono } from "@/components/voz/BotonMicrofono";
import { useDictado } from "@/components/voz/dictado";
import { post } from "@/lib/api";
import { cn } from "@/lib/utils";

type Burbuja = { rol: "joven" | "ia"; texto: string; sugerencias?: string[] };
type Respuesta = { respuesta: string; sugerencias: string[]; fuente: "ia" | "respaldo" };

const SALUDO: Burbuja = {
  rol: "ia",
  texto: "Hola, soy el asistente de NEXO. Pregúntame lo que quieras sobre **tus derechos en el trabajo**, o cuéntame una oferta que te hicieron y te digo **si es legal**.",
  sugerencias: [
    "Me ofrecen $15.000 por 8 horas el sábado",
    "¿Me tienen que hacer contrato?",
    "¿Cuánto me van a descontar?",
    "¿Hay subsidios para jóvenes?",
  ],
};
const CLAVE = "nexo:derechos";

function leer(): Burbuja[] {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? "null") ?? [SALUDO];
  } catch {
    return [SALUDO];
  }
}

/** Asistente de derechos laborales para la persona joven. Usa la misma base legal que el asistente de la pyme. */
export function Derechos() {
  const [burbujas, setBurbujas] = useState<Burbuja[]>(leer);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sinIA, setSinIA] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  const voz = useDictado(setTexto);

  useEffect(() => {
    sessionStorage.setItem(CLAVE, JSON.stringify(burbujas));
    if (burbujas.length > 1) fin.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [burbujas, pensando]);

  async function enviar(valor: string) {
    const t = valor.trim();
    if (!t || pensando) return;
    voz.detener();
    setTexto("");
    setError(null);
    const lista: Burbuja[] = [...burbujas, { rol: "joven", texto: t }];
    setBurbujas(lista);
    setPensando(true);
    try {
      // El backend acepta hasta 40 mensajes de hasta 2000 caracteres: en charlas largas se mandan los últimos 30.
      const mensajes = lista.slice(-30).map(({ rol, texto }) => ({ rol, texto: texto.slice(0, 2000) }));
      const r = await post<Respuesta>("/api/condiciones/asistente", { mensajes });
      setSinIA(r.fuente === "respaldo");
      setBurbujas([...lista, { rol: "ia", texto: r.respuesta, sugerencias: r.sugerencias }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pude responder");
    } finally {
      setPensando(false);
    }
  }

  const ultima = burbujas[burbujas.length - 1];

  return (
    <>
      <PageHeader
        antetitulo="Asistente IA · derechos laborales"
        titulo="¿Es justo lo que te ofrecen?"
        descripcion="Contrato, sueldo mínimo, horas, descuentos y subsidios, explicados en simple y con la ley que lo dice."
        accion={burbujas.length > 1 ? <Button variant="outline" size="sm" onClick={() => setBurbujas([SALUDO])}><RotateCcw /> Empezar de nuevo</Button> : undefined}
      />
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <ol className="flex flex-col gap-4" aria-live="polite">
          {burbujas.map((b, i) => (
            <li key={i} className={cn("flex gap-2.5", b.rol === "joven" && "flex-row-reverse")}>
              <div className={cn("grid size-9 shrink-0 place-items-center border-2 border-ink", b.rol === "ia" ? "bg-logro" : "bg-joven")}>
                {b.rol === "ia" ? <Bot className="size-5" /> : <User className="size-5" />}
              </div>
              <p className={cn("max-w-[34rem] border-2 border-ink px-4 py-3 text-[15px] leading-6 whitespace-pre-line", b.rol === "ia" ? "bg-leche" : "bg-joven-soft")}>
                {b.rol === "ia" ? <ConNegritas texto={b.texto} /> : b.texto}
                  {b.rol === "ia" && <BotonLeer texto={b.texto} className="mt-2 flex w-fit" />}
              </p>
            </li>
          ))}
          {pensando && (
            <li className="flex gap-2.5">
              <div className="grid size-9 shrink-0 place-items-center border-2 border-ink bg-logro"><Bot className="size-5" /></div>
              <p className="flex items-center gap-2 border-2 border-ink bg-leche px-4 py-3 text-[15px] text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Pensando...</p>
            </li>
          )}
        </ol>

        {!pensando && ultima.rol === "ia" && !!ultima.sugerencias?.length && (
          <Sugerencias opciones={ultima.sugerencias} pregunta onElegir={enviar} />
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <form
          onSubmit={(e: FormEvent) => { e.preventDefault(); enviar(texto); }}
          className="sticky bottom-3 z-10 flex items-end gap-2 border-2 border-ink bg-leche p-2 shadow-boton"
        >
          <label htmlFor="pregunta" className="sr-only">Escribe tu pregunta</label>
          <Textarea
            id="pregunta"
            rows={2}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviar(texto); } }}
            placeholder={voz.escuchando ? "Te escucho..." : "Escribe o habla. Ej.: ¿es legal que no me den colación?"}
            className="min-h-12 resize-none border-0 focus-visible:shadow-none"
          />
          <BotonMicrofono soportado={voz.soportado} escuchando={voz.escuchando} onIniciar={() => voz.iniciar(texto)} onDetener={voz.detener} disabled={pensando} />
          <Button type="submit" size="icon" disabled={!texto.trim() || pensando} aria-label="Enviar"><Send /></Button>
        </form>
        {voz.error && <p className="-mt-2 text-sm text-destructive">{voz.error}</p>}
        <div ref={fin} />
        <p className="text-center text-xs text-muted-foreground">
          Es orientación, no asesoría legal. Ante un problema, la Dirección del Trabajo atiende gratis: 600 450 4000.
          {sinIA && " Respondiendo sin IA (modo de respaldo)."}
        </p>
      </div>
    </>
  );
}
