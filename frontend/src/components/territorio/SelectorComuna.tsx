import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { REGIONES, regionDe } from "@/lib/territorio";

/**
 * Pregunta primero la región y después la comuna. Las dos son opcionales: se puede dejar la región sin comuna,
 * o no decir nada. `onCambiar` recibe la comuna elegida, o "" si no hay.
 */
export function SelectorComuna({ comuna, onCambiar, etiqueta = "¿Dónde?", id = "comuna", apilado = false }: {
  comuna: string;
  onCambiar: (comuna: string) => void;
  etiqueta?: string;
  id?: string;
  /** Una debajo de la otra, para columnas angostas. */
  apilado?: boolean;
}) {
  const [region, setRegion] = useState(() => regionDe(comuna));
  // Si la comuna cambia desde afuera (por ejemplo, al elegir un caso de ejemplo), la región la sigue.
  useEffect(() => {
    if (comuna) setRegion(regionDe(comuna));
  }, [comuna]);
  const comunas = REGIONES.find((r) => r.nombre === region)?.comunas ?? [];

  function cambiarRegion(nueva: string) {
    setRegion(nueva);
    if (regionDe(comuna) !== nueva) onCambiar("");
  }

  return (
    <fieldset className="space-y-2">
      <legend className="flex items-center gap-1 text-sm font-semibold"><MapPin className="size-4" /> {etiqueta} <span className="font-normal text-muted-foreground">(opcional)</span></legend>
      <div className={apilado ? "grid gap-2" : "grid gap-2 sm:grid-cols-2"}>
        <div className="space-y-1">
          <Label htmlFor={`${id}-region`} className="text-xs text-muted-foreground">Región</Label>
          <NativeSelect id={`${id}-region`} value={region} onChange={(e) => cambiarRegion(e.target.value)}>
            <option value="">Prefiero no decir</option>
            {REGIONES.map((r) => <option key={r.nombre} value={r.nombre}>{r.nombre}</option>)}
          </NativeSelect>
        </div>
        <div className="space-y-1">
          <Label htmlFor={id} className="text-xs text-muted-foreground">Comuna</Label>
          <NativeSelect id={id} value={comuna} onChange={(e) => onCambiar(e.target.value)} disabled={!region}>
            <option value="">{region ? "Prefiero no decir" : "Elige primero la región"}</option>
            {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </div>
      </div>
    </fieldset>
  );
}
