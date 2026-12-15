import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "AAAA-MM" -> "diciembre 2026" */
export const nombreMes = (mes: string) => {
  const [a, m] = mes.split("-").map(Number);
  return `${MESES[m - 1]} ${a}`;
};

/** Suma n meses a "AAAA-MM". */
export const moverMes = (mes: string, n: number) => {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(a, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export const fechaISO = (a: number, m: number, d: number) =>
  `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export type CeldaDia = { className?: string; contenido?: ReactNode; titulo?: string };

type Props = {
  mes: string; // AAAA-MM
  onCambiarMes?: (mes: string) => void;
  puedeAnterior?: boolean;
  puedeSiguiente?: boolean;
  celda: (fecha: string) => CeldaDia | null;
  hoy?: string;
};

/** Calendario mensual (semana de lunes a domingo). Cada módulo decide qué mostrar en cada día. */
export function CalendarioMes({ mes, onCambiarMes, puedeAnterior = true, puedeSiguiente = true, celda, hoy }: Props) {
  const [a, m] = mes.split("-").map(Number);
  const primero = (new Date(a, m - 1, 1).getDay() + 6) % 7; // lunes = 0
  const total = new Date(a, m, 0).getDate();
  const casillas: (number | null)[] = [...Array(primero).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (casillas.length % 7) casillas.push(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" disabled={!onCambiarMes || !puedeAnterior} onClick={() => onCambiarMes?.(moverMes(mes, -1))} aria-label="Mes anterior"><ChevronLeft /></Button>
        <p className="font-semibold capitalize">{nombreMes(mes)}</p>
        <Button variant="ghost" size="icon" disabled={!onCambiarMes || !puedeSiguiente} onClick={() => onCambiarMes?.(moverMes(mes, 1))} aria-label="Mes siguiente"><ChevronRight /></Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {DIAS.map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {casillas.map((dia, i) => {
          if (!dia) return <div key={i} />;
          const fecha = fechaISO(a, m, dia);
          const c = celda(fecha);
          return (
            <div
              key={i}
              title={c?.titulo}
              className={cn(
                "flex min-h-16 min-w-0 flex-col overflow-hidden rounded-md border p-1 text-left text-[11px] sm:p-1.5 sm:text-xs",
                c?.className ?? "bg-card text-muted-foreground",
                fecha === hoy && "ring-2 ring-primary",
              )}
            >
              <span className="font-semibold">{dia}</span>
              {c?.contenido}
            </div>
          );
        })}
      </div>
    </div>
  );
}
