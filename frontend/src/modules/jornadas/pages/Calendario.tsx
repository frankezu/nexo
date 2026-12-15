import { useEffect, useState } from "react";
import { CalendarDays, Clock, Loader2, Store, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { CalendarioMes, fechaISO, nombreMes } from "@/components/calendario/CalendarioMes";
import { pesos, pesosCorto } from "@/lib/formato";
import { jornadasDelMes, type Jornada, type MesJornadas } from "../api";

const hoy = new Date();
const HOY = fechaISO(hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate());

// Un color por pyme (hasta 4) para distinguir en el calendario dónde trabajó cada día.
const COLORES = [
  "bg-primary/15 border-primary/40 text-foreground",
  "bg-accent/40 border-accent text-foreground",
  "bg-logro-soft border-ink text-foreground",
  "bg-joven-soft border-ink text-foreground",
];

const ESTADO: Record<Jornada["estado"], { texto: string; variante: "default" | "secondary" | "outline" }> = {
  pagado: { texto: "pagado", variante: "secondary" },
  "por pagar": { texto: "por pagar", variante: "default" },
  programado: { texto: "programado", variante: "outline" },
};

/** Joven: qué días trabajó, en qué pyme, cuántas horas y cuánto ganó. */
export function Calendario() {
  const [mes, setMes] = useState(HOY.slice(0, 7));
  const [datos, setDatos] = useState<MesJornadas | null>(null);
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    jornadasDelMes(mes).then(setDatos).catch((e: Error) => setError(e.message));
  }, [mes]);

  const porFecha = new Map(datos?.jornadas.map((j) => [j.fecha, j]) ?? []);
  const pymes = [...new Set(datos?.jornadas.map((j) => j.pyme) ?? [])];
  const color = (pyme: string) => COLORES[pymes.indexOf(pyme) % COLORES.length];
  const elegida = seleccion ? porFecha.get(seleccion) : null;
  const t = datos?.totales;

  return (
    <>
      <PageHeader antetitulo="Tu camino · paso 4 de 5" titulo="Tus jornadas de trabajo" descripcion="Los días que trabajaste, en qué pyme, cuántas horas y cuánto ganaste." />
      {error && <p className="text-destructive">{error}</p>}
      {!datos && !error && <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Cargando...</p>}

      {datos && t && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { i: Wallet, l: `Ganado en ${nombreMes(mes).split(" ")[0]}`, v: pesos(t.ganado) },
              { i: Clock, l: "Horas trabajadas", v: `${t.horas} h` },
              { i: CalendarDays, l: "Días trabajados", v: String(t.dias) },
              { i: Wallet, l: "Por pagar / programado", v: `${pesos(t.por_pagar)} / ${pesos(t.programado)}` },
            ].map(({ i: I, l, v }) => (
              <Card key={l} className="gap-1 py-4">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{l}</CardTitle>
                  <I className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="text-xl font-bold">{v}</CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent>
                <CalendarioMes
                  mes={mes}
                  onCambiarMes={(m) => { setMes(m); setSeleccion(null); }}
                  hoy={HOY}
                  celda={(f) => {
                    const j = porFecha.get(f);
                    if (!j) return null;
                    return {
                      className: `${color(j.pyme)} cursor-pointer ${j.estado === "programado" ? "border-dashed opacity-70" : ""} ${seleccion === f ? "ring-2 ring-foreground" : ""}`,
                      titulo: `${j.pyme}: ${j.horas} h, ${pesos(j.ganancia)}`,
                      contenido: (
                        <button className="mt-auto text-left" onClick={() => setSeleccion(f)}>
                          <span className="block font-semibold"><span className="sm:hidden">{pesosCorto(j.ganancia)}</span><span className="hidden sm:inline">{pesos(j.ganancia)}</span></span>
                          <span className="block text-[10px] text-muted-foreground">{j.horas} h</span>
                        </button>
                      ),
                    };
                  }}
                />
                {datos.ficticio && <p className="mt-3 text-xs text-muted-foreground">Datos de ejemplo (ficticios): un puesto compartido entre dos pymes.</p>}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle>{elegida ? `Día ${Number(elegida.fecha.slice(8))}` : "Elige un día"}</CardTitle></CardHeader>
                <CardContent className="space-y-1 text-sm">
                  {elegida ? (
                    <>
                      <p className="flex items-center gap-2 font-medium"><Store className="size-4" /> {elegida.pyme}</p>
                      <p>{elegida.horas} horas × {pesos(elegida.valor_hora)} = <b>{pesos(elegida.ganancia)}</b></p>
                      <Badge variant={ESTADO[elegida.estado].variante}>{ESTADO[elegida.estado].texto}</Badge>
                    </>
                  ) : (
                    <p className="text-muted-foreground">Toca un día del calendario para ver el detalle.</p>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Por pyme</CardTitle>
                  <CardDescription>Lo trabajado este mes.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {t.por_pyme.length === 0 && <p className="text-sm text-muted-foreground">Sin jornadas este mes.</p>}
                  {t.por_pyme.map((p) => (
                    <div key={p.pyme} className={`border-2 p-3 text-sm ${color(p.pyme)}`}>
                      <p className="font-semibold">{p.pyme}</p>
                      <p>{p.dias} días · {p.horas} h · <b>{pesos(p.ganado)}</b></p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
