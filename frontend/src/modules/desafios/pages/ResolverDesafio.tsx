import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bot, Check, ClipboardList, Lightbulb, Loader2, Medal, PencilLine, RotateCcw, Send, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/layout/EmptyState";
import { BotonMicrofono } from "@/components/voz/BotonMicrofono";
import { useDictado } from "@/components/voz/dictado";
import { cn } from "@/lib/utils";
import { ImagenInsignia, insignia, insigniasDeVacante } from "@/modules/medallas";
import { vacantePublicada } from "@/modules/vacantes/api";
import {
  desafioDeOferta,
  evaluarDesafio,
  evaluarDesafioDeOferta,
  idDesafioDeOferta,
  obtenerDesafio,
  type Desafio,
  type Evaluacion,
} from "../api";
import { desafioResuelto, guardarResultado, type DesafioResuelto } from "../registro";

const MINIMO = 30;
const APROBADO = 65;

/**
 * Pantalla de un desafío: a la izquierda la situación, la tarea y la pauta con que se evalúa
 * (se ve antes de responder, sin sorpresas); a la derecha la respuesta y, al enviarla, el feedback de la IA.
 * Sirve para los desafíos de práctica (/joven/desafios/:id) y para el de una oferta (/joven/desafios/oferta/:vacanteId).
 */
export function ResolverDesafio() {
  const { desafioId, vacanteId } = useParams();
  const vacante = vacanteId ? vacantePublicada(vacanteId) : null;
  const id = vacanteId ? idDesafioDeOferta(vacanteId) : (desafioId ?? "");

  const [desafio, setDesafio] = useState<Desafio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [evaluando, setEvaluando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [evaluacion, setEvaluacion] = useState<Evaluacion | null>(null);
  const [mejor, setMejor] = useState<DesafioResuelto | null>(() => desafioResuelto(id));
  const columna = useRef<HTMLDivElement>(null);
  const voz = useDictado(setTexto);

  // Insignias que el desafío deja en camino: las del catálogo o, en una oferta, las de habilidades que pide la pyme.
  const insignias = desafio
    ? vacante
      ? insigniasDeVacante(vacante, new Set(), 4).filter((i) => ["tecnica", "blanda"].includes(insignia(i)?.categoria ?? ""))
      : desafio.insignias
    : [];

  function cargar() {
    setError(null);
    if (vacanteId && !vacante) return;
    (vacante ? desafioDeOferta(vacante) : obtenerDesafio(id))
      .then(setDesafio)
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudo cargar el desafío"));
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(cargar, [id]);

  // Al llegar el feedback, la columna derecha queda a la vista (en el celular está debajo de la situación).
  useEffect(() => {
    if (!evaluacion) return;
    const arriba = columna.current?.getBoundingClientRect().top ?? 0;
    if (arriba < 0 || arriba > window.innerHeight / 2) columna.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [evaluacion]);

  async function enviar() {
    if (!desafio || texto.trim().length < MINIMO || evaluando) return;
    voz.detener();
    setEvaluando(true);
    setErrorEnvio(null);
    try {
      const r = vacante ? await evaluarDesafioDeOferta(vacante, texto.trim()) : await evaluarDesafio(desafio.id, texto.trim());
      setEvaluacion(r);
      setMejor(
        guardarResultado({
          desafioId: id,
          titulo: desafio.titulo,
          pyme: desafio.pyme.nombre,
          area: desafio.area_nombre,
          puntaje: r.puntaje,
          nivel: r.nivel,
          aprobado: r.aprobado,
          insignias: r.aprobado ? insignias : [],
          fuente: r.fuente,
        }),
      );
    } catch (e) {
      setErrorEnvio(e instanceof Error ? e.message : "No se pudo evaluar tu respuesta");
    } finally {
      setEvaluando(false);
    }
  }

  const volver = (
    <Link to="/joven/desafios" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-4">
      <ArrowLeft className="size-4" /> Todos los desafíos
    </Link>
  );

  if (vacanteId && !vacante) {
    return (
      <>
        {volver}
        <EmptyState icono={Target} titulo="No encontramos esa oferta" texto="Las ofertas se guardan en este equipo. Revisa las ofertas publicadas." accion={<Button asChild><Link to="/joven/ofertas">Ver ofertas</Link></Button>} />
      </>
    );
  }
  if (error) {
    return (
      <>
        {volver}
        <EmptyState icono={Target} titulo="No pudimos cargar el desafío" texto={error} accion={<Button variant="outline" onClick={cargar}><RotateCcw /> Reintentar</Button>} />
      </>
    );
  }
  if (!desafio) {
    return (
      <>
        {volver}
        <p className="flex items-center gap-2 py-10 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Cargando el desafío...</p>
      </>
    );
  }

  const listo = texto.trim().length >= MINIMO;

  return (
    <>
      {volver}
      <header className="mb-8 max-w-3xl space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="nx-chip bg-joven-soft">{desafio.area_nombre}</span>
          <span className="text-muted-foreground">{desafio.minutos} min aprox.</span>
          {mejor && <span className="nx-chip bg-logro">Tu mejor puntaje: {mejor.puntaje}/100</span>}
        </div>
        <h1 className="font-display text-[30px] leading-[34px] font-extrabold sm:text-[42px] sm:leading-[46px]">{desafio.titulo}</h1>
        <p className="text-muted-foreground">
          {desafio.pyme.nombre}
          {desafio.pyme.tipo && ` · ${desafio.pyme.tipo}`}
          {desafio.pyme.comuna && ` · ${desafio.pyme.comuna}`}
          {vacante ? " · Oferta publicada en NEXO" : " · Pyme ficticia, para practicar"}
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* La situación: siempre a la vista mientras se responde. */}
        <Card>
          <CardHeader><CardTitle>La situación</CardTitle></CardHeader>
          <CardContent className="space-y-5 text-[16px] leading-7">
            <p>{desafio.situacion}</p>
            {desafio.datos && <TablaDatos datos={desafio.datos} />}
            <div className="border-2 border-ink bg-logro-soft p-4">
              <p className="nx-eyebrow mb-1 !text-ink">Tu tarea</p>
              <p className="font-semibold">{desafio.tarea}</p>
            </div>
            {desafio.consejos.length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 font-bold"><Lightbulb className="size-4" /> Consejos</p>
                <ul className="list-disc space-y-0.5 pl-5 text-[15px] text-muted-foreground">{desafio.consejos.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
            )}
            <div>
              <p className="mb-2 flex items-center gap-1.5 font-bold"><ClipboardList className="size-4" /> Qué se evalúa</p>
              <ol className="space-y-2 text-[15px]">
                {desafio.rubrica.map((c, i) => (
                  <li key={c.id} className="flex gap-2.5">
                    <span className="grid size-6 shrink-0 place-items-center border-2 border-ink text-xs font-bold">{i + 1}</span>
                    <span><strong>{c.criterio}.</strong> <span className="text-muted-foreground">{c.que_mira}</span></span>
                  </li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>

        <div ref={columna} className="scroll-mt-20 space-y-6">
          {evaluacion ? (
            <Resultado
              e={evaluacion}
              insignias={insignias}
              oferta={!!vacante}
              onMejorar={() => setEvaluacion(null)}
            />
          ) : (
            <Card>
              <CardHeader><CardTitle>Tu respuesta</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={(e) => { e.preventDefault(); enviar(); }} className="space-y-3">
                  <Textarea
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    rows={10}
                    maxLength={4000}
                    disabled={evaluando}
                    className="text-base"
                    aria-label="Tu respuesta al desafío"
                    placeholder={voz.escuchando ? "Te escucho..." : "Escribe o habla con tus palabras. Cuenta qué harías, en qué orden y por qué."}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground" role="status">
                      {voz.escuchando ? "Te escucho..." : listo ? `${texto.trim().length} caracteres` : "Escribe al menos un par de frases"}
                    </span>
                    <BotonMicrofono soportado={voz.soportado} escuchando={voz.escuchando} onIniciar={() => voz.iniciar(texto)} onDetener={voz.detener} disabled={evaluando} />
                  </div>
                  {voz.error && <p className="text-sm text-destructive">{voz.error}</p>}
                  {errorEnvio && <p className="text-sm text-destructive">{errorEnvio}</p>}
                  <Button type="submit" size="lg" className="w-full" disabled={!listo || evaluando}>
                    {evaluando ? <><Loader2 className="animate-spin" /> La IA está revisando tu respuesta...</> : <><Send /> Enviar y recibir feedback</>}
                  </Button>
                  <p className="text-xs text-muted-foreground">Puedes intentarlo las veces que quieras: se guarda tu mejor puntaje.</p>
                </form>
              </CardContent>
            </Card>
          )}

          {!evaluacion && insignias.length > 0 && (
            <div className="space-y-3 border-2 border-dashed border-ink bg-leche/60 p-4">
              <p className="nx-eyebrow !text-muted-foreground">Con {APROBADO} puntos o más quedan en camino</p>
              <ListaInsignias ids={insignias} apagadas />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function TablaDatos({ datos }: { datos: NonNullable<Desafio["datos"]> }) {
  return (
    <figure className="space-y-2">
      <figcaption className="font-bold">{datos.titulo}</figcaption>
      <div className="overflow-x-auto border-2 border-ink">
        <table className="w-full min-w-[480px] border-collapse text-left text-[14px] leading-5">
          <thead className="bg-ink text-leche">
            <tr>{datos.columnas.map((c) => <th key={c} scope="col" className="px-3 py-2 font-bold">{c}</th>)}</tr>
          </thead>
          <tbody>
            {datos.filas.map((f, i) => (
              <tr key={i} className="border-t-2 border-ink/15 odd:bg-leche even:bg-background">
                {f.map((celda, j) => <td key={j} className={cn("px-3 py-2", /^\$|^\d+$/.test(celda) && "tabular-nums")}>{celda}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {datos.pie && <p className="text-[15px] font-semibold">{datos.pie}</p>}
    </figure>
  );
}

function ListaInsignias({ ids, apagadas = false }: { ids: string[]; apagadas?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-3">
      {ids.map((i) => (
        <li key={i} className="flex w-[84px] flex-col items-center gap-1 text-center text-xs leading-tight font-bold">
          <ImagenInsignia id={i} decorativa apagada={apagadas} className="size-14" />
          {insignia(i)?.nombre ?? i}
        </li>
      ))}
    </ul>
  );
}

const COLOR_NIVEL: Record<string, string> = {
  Destacado: "bg-logro",
  Bien: "bg-joven-soft",
  "En camino": "bg-pyme-soft",
  "Por mejorar": "bg-leche border-dashed",
};

/** Feedback de la IA: puntaje, cada criterio de la pauta con su nivel y comentario, y qué mejorar. */
function Resultado({ e, insignias, oferta, onMejorar }: { e: Evaluacion; insignias: string[]; oferta: boolean; onMejorar: () => void }) {
  return (
    <Card className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <CardHeader className="space-y-3 border-b-2 border-ink">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="font-display leading-none">
            <span className="text-6xl font-extrabold tabular-nums">{e.puntaje}</span>
            <span className="text-2xl font-bold text-muted-foreground">/100</span>
          </p>
          <span className={cn("border-2 border-ink px-3 py-1 font-display text-lg font-extrabold", COLOR_NIVEL[e.nivel])}>{e.nivel}</span>
        </div>
        <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <Bot className="size-4" /> {e.fuente === "ia" ? "Evaluado por la IA con la pauta del desafío" : "Revisión automática de respaldo (sin IA)"}
        </p>
        {e.resumen && <p className="text-[16px] leading-6">{e.resumen}</p>}
      </CardHeader>
      <CardContent className="space-y-6 pt-5">
        <ol className="space-y-4">
          {e.criterios.map((c) => (
            <li key={c.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-bold">{c.criterio}</p>
                <p className="shrink-0 text-[13px] font-semibold">{c.etiqueta}</p>
              </div>
              <div className="grid grid-cols-4 gap-1" role="img" aria-label={`${c.nivel} de 4`}>
                {[1, 2, 3, 4].map((n) => <span key={n} className={cn("h-2.5 border-2 border-ink", n <= c.nivel ? "bg-rol" : "bg-leche")} />)}
              </div>
              {c.comentario && <p className="text-[15px] leading-6 text-muted-foreground">{c.comentario}</p>}
            </li>
          ))}
        </ol>

        {(e.fortalezas.length > 0 || e.mejorar.length > 0) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {e.fortalezas.length > 0 && (
              <div className="space-y-2">
                <p className="nx-eyebrow !text-pyme">Lo que hiciste bien</p>
                <ul className="space-y-1.5 text-[15px] leading-6">{e.fortalezas.map((f) => <li key={f} className="flex gap-2"><Check className="mt-1 size-4 shrink-0" />{f}</li>)}</ul>
              </div>
            )}
            {e.mejorar.length > 0 && (
              <div className="space-y-2">
                <p className="nx-eyebrow !text-muted-foreground">Para la próxima</p>
                <ul className="space-y-1.5 text-[15px] leading-6">{e.mejorar.map((m) => <li key={m} className="flex gap-2"><TrendingUp className="mt-1 size-4 shrink-0" />{m}</li>)}</ul>
              </div>
            )}
          </div>
        )}

        {e.ejemplo_mejora && (
          <blockquote className="border-l-4 border-logro bg-logro-soft/60 px-4 py-3 text-[15px] leading-6">
            <p className="mb-1 font-bold">Así podría sonar mejor</p>
            <p>"{e.ejemplo_mejora}"</p>
          </blockquote>
        )}

        {insignias.length > 0 && (
          e.aprobado ? (
            <div className="space-y-3 border-2 border-ink bg-logro-soft p-4">
              <p className="nx-eyebrow !text-ink">Insignias en camino</p>
              <ListaInsignias ids={insignias} />
              <p className="text-sm text-muted-foreground">Quedan en tu pasaporte como "La demostraste en un desafío". Son tuyas cuando una pyme las verifica en un trabajo.</p>
            </div>
          ) : (
            <div className="space-y-3 border-2 border-dashed border-ink bg-leche/60 p-4">
              <p className="nx-eyebrow !text-muted-foreground">Con {APROBADO} puntos o más quedan en camino</p>
              <ListaInsignias ids={insignias} apagadas />
            </div>
          )
        )}

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={onMejorar}><PencilLine /> Mejorar mi respuesta</Button>
          {oferta ? (
            <Button asChild><Link to="/joven/ofertas">Ir a postular <ArrowRight /></Link></Button>
          ) : (
            <Button asChild variant="outline"><Link to="/joven/desafios">Otro desafío <ArrowRight /></Link></Button>
          )}
          <Button asChild variant="ghost"><Link to="/joven/pasaporte#insignias"><Medal /> Mi pasaporte</Link></Button>
        </div>
      </CardContent>
    </Card>
  );
}
