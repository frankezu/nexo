import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bot, Loader2, Pencil, RotateCcw, Send, Store, Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/PageHeader";
import { cn } from "@/lib/utils";
import { BotonMicrofono } from "@/components/voz/BotonMicrofono";
import { useDictado } from "@/components/voz/dictado";
import { ConNegritas } from "@/components/chat/ConNegritas";
import { BotonLeer } from "@/components/voz/BotonLeer";
import { Sugerencias } from "@/components/chat/Sugerencias";
import { conversar, publicar, ubicacionCompleta, type Chequeo, type Mensaje, type Ubicacion, type Vacante, type VacantePublicada } from "../api";
import { TarjetaVacante } from "../components/TarjetaVacante";
import { Postulantes } from "@/modules/postulantes";

/** Un mensaje del chat. Los de la IA pueden traer un borrador de vacante o la vacante ya publicada. */
type Burbuja = Mensaje & { vacante?: Vacante | null; chequeo?: Chequeo | null; publicada?: VacantePublicada; sugerencias?: string[]; pregunta?: boolean };

const SALUDO: Burbuja = {
  rol: "ia",
  texto: "Hola, soy el asistente de NEXO. Cuéntame qué está pasando en tu negocio y vemos juntos si conviene sumar a una persona joven.",
  sugerencias: [
    "Estoy teniendo problemas de ventas, ¿qué me recomiendas?",
    "El sábado voy a tener mucha venta, necesito a alguien de atención al cliente",
    "Necesito a alguien en atención al cliente",
    "¿Qué contrato le hago a una persona joven?",
  ],
};

const CLAVE = "nexo:asistente";

function leer(): Burbuja[] {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? "null") ?? [SALUDO];
  } catch {
    return [SALUDO];
  }
}

/**
 * Asistente de la pyme: la pyme cuenta su problema, la IA recomienda crear un empleo juvenil, arma la vacante,
 * la pasa por el validador legal y, cuando la pyme dice que sí, la publica en el portal de ofertas.
 */
export function NuevaVacante() {
  const [burbujas, setBurbujas] = useState<Burbuja[]>(leer);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sinIA, setSinIA] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const voz = useDictado(setTexto);

  // El borrador vigente es la última vacante propuesta que todavía no se publica.
  const ultimaConVacante = [...burbujas].reverse().find((b) => b.vacante || b.publicada);
  const borrador = ultimaConVacante && !ultimaConVacante.publicada ? ultimaConVacante.vacante ?? null : null;
  const indiceBorrador = borrador ? burbujas.lastIndexOf(ultimaConVacante!) : -1;

  useEffect(() => {
    sessionStorage.setItem(CLAVE, JSON.stringify(burbujas));
  }, [burbujas]);

  // Solo baja cuando llega un mensaje nuevo, no al elegir la comuna o la modalidad en la tarjeta.
  useEffect(() => {
    if (burbujas.length > 1) fin.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [burbujas.length, pensando]);

  /** La pyme elige en el borrador dónde y cómo se trabaja. */
  function cambiarUbicacion(u: Ubicacion) {
    setBurbujas(burbujas.map((b, i) => (i === indiceBorrador && b.vacante ? { ...b, vacante: { ...b.vacante, ...u } } : b)));
  }

  async function publicarBorrador(lista: Burbuja[], v: Vacante) {
    try {
      const p = await publicar(v);
      setBurbujas([
        ...lista,
        { rol: "ia", texto: "Listo, la publiqué en el portal de empleos de NEXO. Los jóvenes ya la pueden ver y postular con su pasaporte de habilidades, sin CV.", publicada: p },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo publicar");
      setBurbujas(lista);
    }
  }

  async function enviar(valor: string) {
    const t = valor.trim();
    if (!t || pensando) return;
    voz.detener();
    setError(null);
    setTexto("");
    const lista: Burbuja[] = [...burbujas, { rol: "pyme", texto: t }];
    setBurbujas(lista);
    setPensando(true);
    try {
      // El backend acepta hasta 40 mensajes de hasta 2000 caracteres: en charlas largas se mandan los últimos 30.
      const historial: Mensaje[] = lista.slice(-30).map(({ rol, texto }) => ({ rol, texto: texto.slice(0, 2000) }));
      const r = await conversar(historial, borrador);
      setSinIA(r.fuente === "respaldo");
      const nueva: Burbuja = { rol: "ia", texto: r.respuesta, sugerencias: r.sugerencias, pregunta: r.accion === "conversar" || !r.condiciones?.cumple };
      if (r.vacante && r.accion === "proponer") {
        nueva.vacante = r.vacante;
        nueva.chequeo = r.condiciones;
      }
      const conRespuesta = [...lista, nueva];
      setBurbujas(conRespuesta);
      if (r.accion === "publicar" && r.vacante && r.condiciones?.cumple) await publicarBorrador(conRespuesta, r.vacante);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pude responder");
    } finally {
      setPensando(false);
    }
  }

  async function publicarConBoton() {
    if (!borrador || !ubicacionCompleta(borrador) || pensando) return;
    const lista: Burbuja[] = [...burbujas, { rol: "pyme", texto: "Sí, publícala" }];
    setBurbujas(lista);
    setPensando(true);
    await publicarBorrador(lista, borrador);
    setPensando(false);
  }

  /** "Quiero ajustar algo": el asistente pregunta qué cambiar y ofrece atajos según la vacante. */
  function ajustar() {
    if (!borrador || pensando) return;
    const pago = borrador.pago_unidad === "turno" ? "Le pago $30.000 el día" : "Pago $350.000 al mes";
    const dias = borrador.dias.length >= 4 ? "Mejor 3 días a la semana" : "Agrega el viernes";
    setBurbujas([
      ...burbujas,
      { rol: "pyme", texto: "Quiero ajustar algo" },
      {
        rol: "ia",
        texto: "Dale, ¿qué le cambio? Puedes pedirme **otros días**, **otro horario**, **más o menos horas** o **cambiar el pago**. Escríbelo o dímelo con el micrófono.",
        sugerencias: [dias, "Mejor de 10 a 18", pago],
      },
    ]);
    campo.current?.focus();
  }

  function alEnviar(e: FormEvent) {
    e.preventDefault();
    enviar(texto);
  }

  function alTeclear(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar(texto);
    }
  }

  function reiniciar() {
    setBurbujas([SALUDO]);
    setError(null);
  }

  const ultima = burbujas[burbujas.length - 1];

  return (
    <>
      <PageHeader
        antetitulo="Asistente con IA"
        titulo="¿Qué le pasa a tu negocio?"
        descripcion="Cuéntalo como se lo contarías a un vecino. Si conviene sumar a alguien, la IA arma el empleo, revisa que cumpla la ley y lo publica."
        accion={burbujas.length > 1 ? <Button variant="outline" size="sm" onClick={reiniciar}><RotateCcw /> Empezar de nuevo</Button> : undefined}
      />

      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <ol className="flex flex-col gap-4" aria-live="polite">
          {burbujas.map((b, i) => (
            <li key={i} className={cn("flex gap-2.5", b.rol === "pyme" && "flex-row-reverse")}>
              <div className={cn("grid size-9 shrink-0 place-items-center border-2 border-ink", b.rol === "ia" ? "bg-logro" : "bg-pyme text-white")}>
                {b.rol === "ia" ? <Bot className="size-5" /> : <Store className="size-5" />}
              </div>
              <div className={cn("flex min-w-0 flex-col gap-3", b.rol === "pyme" ? "items-end" : "flex-1")}>
                <p className={cn("max-w-[34rem] border-2 border-ink px-4 py-3 text-[15px] leading-6 whitespace-pre-line", b.rol === "ia" ? "bg-leche" : "bg-pyme-soft")}>
                  {b.rol === "ia" ? <ConNegritas texto={b.texto} /> : b.texto}
                  {b.rol === "ia" && <BotonLeer texto={b.texto} className="mt-2 flex w-fit" />}
                </p>

                {b.vacante && i === indiceBorrador && (
                  <TarjetaVacante
                    v={b.vacante}
                    chequeo={b.chequeo}
                    onUbicacion={cambiarUbicacion}
                    bloqueada={pensando}
                    acciones={
                      <>
                        <Button onClick={publicarConBoton} disabled={!b.chequeo?.cumple || !ubicacionCompleta(b.vacante) || pensando}><Upload /> Sí, publícala</Button>
                        <Button variant="outline" onClick={ajustar} disabled={pensando}><Pencil /> Quiero ajustar algo</Button>
                      </>
                    }
                  />
                )}
                {b.vacante && i !== indiceBorrador && (
                  <p className="text-sm text-muted-foreground">Borrador anterior: {b.vacante.titulo}</p>
                )}

                {b.publicada && (
                  <TarjetaVacante
                    v={b.publicada}
                    compacta
                    chequeo={null}
                    acciones={
                      <>
                        <Button asChild><Link to={`/pyme/vacantes/${b.publicada.id}/candidatos`}><Users /> Ver jóvenes con match</Link></Button>
                        <Button variant="outline" asChild><Link to="/pyme">Ir al panel <ArrowRight /></Link></Button>
                      </>
                    }
                  />
                )}
                {/* Apenas se publica, llegan postulantes con habilidades distintas para que la pyme elija. */}
                {b.publicada && (
                  <Postulantes
                    vacante={b.publicada}
                    // La comuna ya se eligió en la tarjeta: no se vuelve a preguntar (las vacantes antiguas no la traen).
                    comuna={b.publicada.comuna || undefined}
                    recienPublicada={Date.now() - Date.parse(b.publicada.publicada) < 15_000}
                  />
                )}
              </div>
            </li>
          ))}
          {pensando && (
            <li className="flex gap-2.5">
              <div className="grid size-9 shrink-0 place-items-center border-2 border-ink bg-logro"><Bot className="size-5" /></div>
              <p className="flex items-center gap-2 border-2 border-ink bg-leche px-4 py-3 text-[15px] text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Pensando...
              </p>
            </li>
          )}
        </ol>

        {!pensando && ultima.rol === "ia" && !!ultima.sugerencias?.length && (
          <Sugerencias opciones={ultima.sugerencias} pregunta={ultima.pregunta} onElegir={enviar} />
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <form onSubmit={alEnviar} className="sticky bottom-3 z-10 flex items-end gap-2 border-2 border-ink bg-leche p-2 shadow-boton">
          <label htmlFor="mensaje" className="sr-only">Escribe tu mensaje</label>
          <Textarea
            id="mensaje"
            ref={campo}
            rows={2}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={alTeclear}
            placeholder={voz.escuchando ? "Te escucho..." : borrador ? "Escribe o habla. Ej.: mejor de 10 a 18" : "Escribe o toca el micrófono. Ej.: estoy vendiendo poco"}
            className="min-h-12 resize-none border-0 focus-visible:shadow-none"
          />
          <BotonMicrofono
            soportado={voz.soportado}
            escuchando={voz.escuchando}
            onIniciar={() => voz.iniciar(texto)}
            onDetener={voz.detener}
            disabled={pensando}
          />
          <Button type="submit" size="icon" disabled={!texto.trim() || pensando} aria-label="Enviar"><Send /></Button>
        </form>
        {voz.escuchando && <p className="-mt-2 text-sm font-semibold text-pyme" role="status">Te escucho... habla y luego toca el cuadrado o envía.</p>}
        {voz.error && <p className="-mt-2 text-sm text-destructive">{voz.error}</p>}
        <div ref={fin} />
        {sinIA && <p className="text-center text-xs text-muted-foreground">Respondiendo sin IA (modo de respaldo).</p>}
      </div>
    </>
  );
}
