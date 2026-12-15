import { CircleCheck, CircleDashed, CircleX } from "lucide-react";

export type Regla = { id: string; texto: string; fuente: string; estado: "pendiente" | "ok" | "falla"; detalle?: string };

// Reglas según el Código del Trabajo y la Dirección del Trabajo. Valores a verificar en fuentes oficiales.
const reglasBase: Regla[] = [
  { id: "sueldo", texto: "Sueldo igual o mayor al ingreso mínimo, proporcional a las horas", fuente: "Ingreso mínimo mensual vigente", estado: "pendiente" },
  { id: "jornada", texto: "Jornada dentro del máximo legal semanal", fuente: "Código del Trabajo, jornada ordinaria", estado: "pendiente" },
  { id: "contrato", texto: "Contrato escrito y tipo de contrato declarado", fuente: "Código del Trabajo", estado: "pendiente" },
  { id: "horario", texto: "Horario y días declarados", fuente: "Dirección del Trabajo", estado: "pendiente" },
];

const iconos = {
  pendiente: <CircleDashed className="size-4 text-muted-foreground" />,
  ok: <CircleCheck className="size-4 text-pyme" />,
  falla: <CircleX className="size-4 text-destructive" />,
};

export function ChequeoCondiciones({ reglas = reglasBase }: { reglas?: Regla[] }) {
  return (
    <ul className="space-y-3 text-sm">
      {reglas.map((r) => (
        <li key={r.id} className="flex gap-2 [&>svg]:mt-0.5 [&>svg]:shrink-0">
          {iconos[r.estado]}
          <div>
            <p className={r.estado === "falla" ? "font-semibold text-destructive" : undefined}>{r.texto}</p>
            {r.detalle && <p className="text-[13px]">{r.detalle}</p>}
            <p className="text-xs text-muted-foreground">{r.fuente}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
