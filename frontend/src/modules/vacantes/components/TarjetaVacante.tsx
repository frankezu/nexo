import { useState, type ReactNode } from "react";
import { BadgeCheck, CalendarDays, ChevronDown, ChevronUp, Clock, FileSignature, Lightbulb, ShieldAlert, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChequeoCondiciones } from "@/modules/condiciones";
import { formatoDias, formatoPago, ubicacionCompleta, type Chequeo, type Ubicacion, type Vacante } from "../api";
import { DatosUbicacion, EditorUbicacion } from "./Ubicacion";

/** Sello que se gana una vacante cuando pasa todas las reglas del validador. */
export function SelloLegal({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 border-2 border-ink bg-logro px-2 py-1 text-xs font-bold ${className}`}>
      <BadgeCheck className="size-4" /> Cumple con la normativa laboral
    </span>
  );
}

function Dato({ icono, children }: { icono: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0">
      {icono}
      <span>{children}</span>
    </li>
  );
}

/**
 * Vacante en lenguaje simple. A la vista solo lo esencial (puesto, dónde y si es presencial, híbrido o remoto,
 * días, horario, pago, contrato y si cumple la ley); el porqué, las tareas, las competencias, el desafío y el
 * detalle legal van en "Ver más detalles".
 * `destacado` va en una franja siempre visible antes del pie (ej.: las insignias que ganaría el joven).
 * Con `onUbicacion` (borrador del asistente) la región, la comuna y la modalidad se eligen en la tarjeta.
 */
export function TarjetaVacante({ v, chequeo, destacado, acciones, compacta = false, etiqueta, onUbicacion, bloqueada = false }: { v: Vacante; chequeo?: Chequeo | null; destacado?: ReactNode; acciones?: ReactNode; compacta?: boolean; etiqueta?: string; onUbicacion?: (u: Ubicacion) => void; bloqueada?: boolean }) {
  const [abierta, setAbierta] = useState(false);
  const fallas = chequeo?.reglas.filter((r) => r.estado === "falla") ?? [];
  return (
    <article className="border-2 border-ink bg-leche shadow-boton">
      <header className="space-y-1.5 border-b-2 border-ink bg-pyme-soft p-4">
        <p className="nx-eyebrow">{etiqueta ?? (compacta ? "Vacante publicada" : chequeo?.cumple && (!onUbicacion || ubicacionCompleta(v)) ? "Vacante lista para publicar" : "Borrador de vacante")}</p>
        <h3 className="font-display text-xl leading-6 font-extrabold">{v.titulo}</h3>
        {!onUbicacion && <DatosUbicacion v={v} />}
        {v.resumen && <p className="text-[15px]">{v.resumen}</p>}
      </header>
      <div className="space-y-4 p-4 text-[15px]">
        <ul className="grid gap-2 sm:grid-cols-2">
          <Dato icono={<CalendarDays />}>{formatoDias(v.dias)}</Dato>
          <Dato icono={<Clock />}>{v.horario} · {v.horas_semana} h/semana</Dato>
          <Dato icono={<Wallet />}><strong>{formatoPago(v)}</strong></Dato>
          <Dato icono={<FileSignature />}>Contrato {v.tipo_contrato}</Dato>
        </ul>

        {onUbicacion && <EditorUbicacion v={v} onCambiar={onUbicacion} disabled={bloqueada} />}

        {chequeo && (chequeo.cumple ? (
          <SelloLegal />
        ) : (
          <div className="space-y-2 border-2 border-destructive p-3">
            <p className="flex items-center gap-1.5 text-sm font-bold text-destructive"><ShieldAlert className="size-4" /> Todavía no se puede publicar</p>
            <ChequeoCondiciones reglas={fallas} />
          </div>
        ))}

        {abierta && (
          <div className="space-y-4 border-t-2 border-dashed border-ink pt-4">
            {v.motivo && (
              <p className="border-l-4 border-logro pl-3 text-muted-foreground">
                <strong className="text-foreground">Por qué te sirve:</strong> {v.motivo}
              </p>
            )}
            {v.tareas.length > 0 && (
              <div>
                <p className="mb-1 font-bold">Qué hará</p>
                <ul className="list-disc space-y-0.5 pl-5">{v.tareas.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            )}
            {v.competencias.length > 0 && (
              <div>
                <p className="mb-1.5 font-bold">Lo que se pide (sin CV)</p>
                <ul className="flex flex-wrap gap-1.5">{v.competencias.map((c) => <li key={c}><Badge variant="outline">{c}</Badge></li>)}</ul>
              </div>
            )}
            {v.desafio && (
              <p className="flex gap-2 bg-logro-soft p-3 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0">
                <Lightbulb />
                <span><strong>Desafío para postular:</strong> {v.desafio}</span>
              </p>
            )}
            {chequeo?.costo && (
              <p className="border-l-4 border-logro pl-3">
                <strong>Costo total para ti:</strong> unos ${chequeo.costo.total.toLocaleString("es-CL")}{" "}
                {v.pago_unidad === "turno" ? "por turno" : "al mes"} (sueldo + {(chequeo.costo.tasa * 100).toLocaleString("es-CL", { maximumFractionDigits: 1 })}% de cotizaciones de cargo del empleador).
              </p>
            )}
            {chequeo && (
              <div className="space-y-2">
                <p className="font-bold">Chequeo legal</p>
                <ChequeoCondiciones reglas={chequeo.reglas} />
                <p className="text-xs text-muted-foreground">{chequeo.nota}</p>
              </div>
            )}
          </div>
        )}

        {!compacta && (
          <button
            type="button"
            onClick={() => setAbierta(!abierta)}
            aria-expanded={abierta}
            className="flex items-center gap-1 text-sm font-bold underline underline-offset-4"
          >
            {abierta ? <>Ver menos <ChevronUp className="size-4" /></> : <>Ver más detalles <ChevronDown className="size-4" /></>}
          </button>
        )}
      </div>
      {destacado && <div className="border-t-2 border-ink">{destacado}</div>}
      {acciones && <footer className="flex flex-wrap gap-2 border-t-2 border-ink p-4">{acciones}</footer>}
    </article>
  );
}
