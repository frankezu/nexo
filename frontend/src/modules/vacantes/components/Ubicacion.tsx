import { ArrowLeftRight, House, MapPin, Store, type LucideIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { REGIONES } from "@/lib/territorio";
import { formatoUbicacion, MODALIDADES, ubicacionCompleta, type Modalidad, type Ubicacion } from "../api";

const ICONOS: Record<Modalidad, LucideIcon> = { presencial: Store, hibrido: ArrowLeftRight, remoto: House };

/** Comuna, región y modalidad de una vacante, a la vista en la tarjeta. No muestra nada si no hay datos. */
export function DatosUbicacion({ v }: { v: Ubicacion }) {
  const lugar = formatoUbicacion(v);
  const modo = MODALIDADES.find((m) => m.id === v.modalidad);
  if (!lugar && !modo) return null;
  const Icono = modo ? ICONOS[modo.id] : null;
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-semibold">
      {lugar && <span className="inline-flex items-center gap-1"><MapPin className="size-4 shrink-0" aria-hidden /> {lugar}</span>}
      {modo && Icono && (
        <span className="inline-flex items-center gap-1 border-2 border-ink bg-leche px-2 py-0.5 text-xs font-bold" title={modo.detalle}>
          <Icono className="size-3.5" aria-hidden /> {modo.nombre}
        </span>
      )}
    </p>
  );
}

/**
 * Selectores de región, comuna y modalidad en el borrador de la vacante. La IA los llena si la pyme lo dijo
 * en el chat; si no, la pyme los elige aquí antes de publicar.
 */
export function EditorUbicacion({ v, onCambiar, disabled = false }: { v: Ubicacion; onCambiar: (u: Ubicacion) => void; disabled?: boolean }) {
  const comunas = REGIONES.find((r) => r.nombre === v.region)?.comunas ?? [];
  const completa = ubicacionCompleta(v);
  const cambiar = (u: Partial<Ubicacion>) => onCambiar({ region: v.region ?? "", comuna: v.comuna ?? "", modalidad: v.modalidad ?? "", ...u });

  return (
    <fieldset className={cn("space-y-3 border-2 p-3", completa ? "border-ink" : "border-pyme bg-pyme-soft")} disabled={disabled}>
      <legend className="flex items-center gap-1 px-1 text-sm font-bold"><MapPin className="size-4" aria-hidden /> ¿Dónde y cómo se trabaja?</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="vacante-region" className="text-xs text-muted-foreground">Región</Label>
          <NativeSelect
            id="vacante-region"
            value={v.region ?? ""}
            onChange={(e) => cambiar({ region: e.target.value, comuna: "" })}
          >
            <option value="">Elige la región</option>
            {REGIONES.map((r) => <option key={r.nombre} value={r.nombre}>{r.nombre}</option>)}
          </NativeSelect>
        </div>
        <div className="space-y-1">
          <Label htmlFor="vacante-comuna" className="text-xs text-muted-foreground">Comuna</Label>
          <NativeSelect id="vacante-comuna" value={v.comuna ?? ""} onChange={(e) => cambiar({ comuna: e.target.value })} disabled={!v.region}>
            <option value="">{v.region ? "Elige la comuna" : "Elige primero la región"}</option>
            {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </div>
      </div>
      <div role="radiogroup" aria-label="Modalidad" className="grid grid-cols-3 gap-2">
        {MODALIDADES.map((m) => {
          const Icono = ICONOS[m.id];
          return (
            <label
              key={m.id}
              title={m.detalle}
              className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 border-2 border-ink bg-leche px-1 py-1.5 text-sm font-bold has-checked:bg-pyme has-checked:text-white has-focus-visible:shadow-boton sm:flex-row sm:gap-1.5 sm:px-2"
            >
              <input type="radio" name="vacante-modalidad" value={m.id} checked={v.modalidad === m.id} onChange={() => cambiar({ modalidad: m.id })} className="sr-only" />
              <Icono className="size-4 shrink-0" aria-hidden /> {m.nombre}
            </label>
          );
        })}
      </div>
      {!completa && <p className="text-xs font-semibold text-pyme-dark">Elige la región, la comuna y la modalidad para poder publicarla.</p>}
    </fieldset>
  );
}
