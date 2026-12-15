import type { ReactNode } from "react";
import { BadgeCheck, CalendarDays, Clock, FileSignature, Lightbulb, ShieldAlert, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChequeoCondiciones } from "@/modules/condiciones";
import { formatoDias, formatoPago, type Chequeo, type Vacante } from "../api";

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
 * Vacante en lenguaje simple: qué hará, por qué le sirve a la pyme, datos, competencias y desafío.
 * Con `chequeo` muestra el validador legal regla por regla; `destacado` va en una franja antes del pie
 * (ej.: las insignias que ganaría el joven) y `acciones` al pie.
 */
export function TarjetaVacante({ v, chequeo, destacado, acciones, compacta = false, etiqueta }: { v: Vacante; chequeo?: Chequeo | null; destacado?: ReactNode; acciones?: ReactNode; compacta?: boolean; etiqueta?: string }) {
  return (
    <article className="border-2 border-ink bg-leche shadow-boton">
      <header className="space-y-2 border-b-2 border-ink bg-pyme-soft p-4">
        <p className="nx-eyebrow">{etiqueta ?? (compacta ? "Vacante publicada" : chequeo?.cumple ? "Vacante lista para publicar" : "Borrador de vacante")}</p>
        <h3 className="font-display text-xl leading-6 font-extrabold">{v.titulo}</h3>
        {v.resumen && <p className="text-[15px]">{v.resumen}</p>}
      </header>
      <div className="space-y-4 p-4 text-[15px]">
        {v.motivo && !compacta && (
          <p className="flex gap-2 border-l-4 border-logro pl-3 text-muted-foreground">
            <span><strong className="text-foreground">Por qué te sirve:</strong> {v.motivo}</span>
          </p>
        )}
        <ul className="grid gap-2 sm:grid-cols-2">
          <Dato icono={<CalendarDays />}>{formatoDias(v.dias)}</Dato>
          <Dato icono={<Clock />}>{v.horario} · {v.horas_semana} h a la semana</Dato>
          <Dato icono={<Wallet />}><strong>{formatoPago(v)}</strong></Dato>
          <Dato icono={<FileSignature />}>Contrato {v.tipo_contrato}</Dato>
        </ul>
        {!compacta && v.tareas.length > 0 && (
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
        {v.desafio && !compacta && (
          <p className="flex gap-2 bg-logro-soft p-3 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0">
            <Lightbulb />
            <span><strong>Desafío para postular:</strong> {v.desafio}</span>
          </p>
        )}
        {chequeo && (
          <div className="space-y-3 border-t-2 border-dashed border-ink pt-4">
            {chequeo.cumple ? (
              <SelloLegal />
            ) : (
              <p className="flex items-center gap-1.5 text-sm font-bold text-destructive"><ShieldAlert className="size-4" /> Todavía no se puede publicar</p>
            )}
            <ChequeoCondiciones reglas={chequeo.reglas} />
            <p className="text-xs text-muted-foreground">{chequeo.nota}</p>
          </div>
        )}
      </div>
      {destacado && <div className="border-t-2 border-ink">{destacado}</div>}
      {acciones && <footer className="flex flex-wrap gap-2 border-t-2 border-ink p-4">{acciones}</footer>}
    </article>
  );
}
