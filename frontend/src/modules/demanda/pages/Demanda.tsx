import { useEffect, useRef, useState } from "react";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, Download, FileUp, Handshake, Loader2, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/layout/PageHeader";
import { CalendarioMes } from "@/components/calendario/CalendarioMes";
import { comunas as pedirComunas } from "@/modules/pymes/api";
import { analizar, csvEjemplo, ejemplos as pedirEjemplos, urlEjemplo, type AnalisisDemanda, type Ejemplo, type Nivel } from "../api";

const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-CL");
const miles = (n: number) => (n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${Math.round(n / 1000)}k`);

const COLOR_NIVEL: Record<Nivel, string> = {
  alta: "bg-primary text-primary-foreground border-primary",
  media: "bg-secondary text-secondary-foreground",
  baja: "bg-muted text-muted-foreground",
};
const BARRA_NIVEL: Record<Nivel, string> = { alta: "var(--primary)", media: "oklch(0.75 0.1 275)", baja: "oklch(0.88 0.02 265)" };

const select = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Pyme: sube su CSV de ventas y ve qué días tiene más demanda y cuándo le conviene contratar. */
export function Demanda() {
  const [ejemplos, setEjemplos] = useState<Ejemplo[]>([]);
  const [comunas, setComunas] = useState<string[]>([]);
  const [comuna, setComuna] = useState("Puente Alto");
  const [horas, setHoras] = useState(6);
  const [fuente, setFuente] = useState<{ nombre: string; csv: string; ejemplo: string | null } | null>(null);
  const [resultado, setResultado] = useState<AnalisisDemanda | null>(null);
  const [mes, setMes] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const archivo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    pedirEjemplos().then((r) => setEjemplos(r.ejemplos)).catch(() => setEjemplos([]));
    pedirComunas().then((r) => setComunas(r.comunas)).catch(() => setComunas([]));
  }, []);

  useEffect(() => {
    if (!fuente) return;
    setCargando(true);
    setError(null);
    analizar(fuente.csv, horas, comuna || null, fuente.ejemplo)
      .then((r) => {
        setResultado(r);
        setMes((m) => (m && m >= r.desde.slice(0, 7) && m <= r.hasta.slice(0, 7) ? m : r.hasta.slice(0, 7)));
      })
      .catch((e: Error) => { setError(e.message); setResultado(null); })
      .finally(() => setCargando(false));
  }, [fuente, horas, comuna]);

  async function usarEjemplo(e: Ejemplo) {
    try {
      setFuente({ nombre: e.nombre, csv: await csvEjemplo(e.id), ejemplo: e.id });
      setComuna(e.comuna);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el ejemplo");
    }
  }

  async function subir(f: File | undefined) {
    if (!f) return;
    setFuente({ nombre: f.name, csv: await f.text(), ejemplo: null });
  }

  const porFecha = new Map(resultado?.dias.map((d) => [d.fecha, d]) ?? []);

  return (
    <>
      <PageHeader
        titulo="Demanda de tu pyme"
        descripcion="Sube tus ventas diarias y te mostramos qué días se llena tu local y cuándo te conviene sumar a una persona joven."
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileUp className="size-4" /> Tus ventas</CardTitle>
          <CardDescription>
            Un CSV con dos columnas: <code>fecha</code> y <code>ventas</code> (sirve también monto, total o clientes). Desde 2 semanas; mejor 2 a 6 meses. Puedes exportarlo de tu caja o planilla.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_auto_auto]">
          <div className="space-y-2">
            <input ref={archivo} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => subir(e.target.files?.[0])} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => archivo.current?.click()}><FileUp /> Subir CSV</Button>
              {ejemplos.map((e) => (
                <Button key={e.id} variant="outline" onClick={() => usarEjemplo(e)}>Probar: {e.nombre}</Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {fuente ? <>Analizando <b>{fuente.nombre}</b>{fuente.ejemplo && " (datos ficticios)"}.</> : "Aún no hay datos."}{" "}
              {ejemplos[0] && <a className="inline-flex items-center gap-1 underline" href={urlEjemplo(ejemplos[0].id)} download="plantilla_ventas.csv"><Download className="size-3" /> Descargar plantilla</a>}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="horas">Turno</Label>
            <select id="horas" className={select} value={horas} onChange={(e) => setHoras(Number(e.target.value))}>
              {[4, 5, 6, 8].map((h) => <option key={h} value={h}>{h} horas</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="comuna">Comuna</Label>
            <select id="comuna" className={select} value={comuna} onChange={(e) => setComuna(e.target.value)}>
              <option value="">Sin comuna</option>
              {comunas.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      {error && <p className="mb-6 text-destructive">{error}</p>}
      {cargando && !resultado && <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Analizando...</p>}

      {resultado && (
        <div className={cargando ? "space-y-6 opacity-60" : "space-y-6"}>
          <Card className="border-primary/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><UserPlus className="size-5 text-primary" /> Días para contratar: {resultado.recomendacion.dias.join(" y ")}</CardTitle>
              <CardDescription className="text-base text-foreground">{resultado.recomendacion.texto}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  ["Días a la semana", String(resultado.recomendacion.dias.length)],
                  ["Horas a la semana", `${resultado.recomendacion.horas_semana} h`],
                  ["Costo por día", pesos(resultado.recomendacion.costo_dia)],
                  ["Costo aprox. al mes", pesos(resultado.recomendacion.costo_mes)],
                ].map(([t, v]) => (
                  <div key={t} className="rounded-lg bg-secondary/60 p-3">
                    <p className="text-xs text-muted-foreground">{t}</p>
                    <p className="text-lg font-bold">{v}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{resultado.recomendacion.supuestos}</p>
            </CardContent>
          </Card>

          {resultado.compartir.length > 0 && (
            <Card className="border-accent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Handshake className="size-5 text-emerald-700" /> Puesto compartido</CardTitle>
                <CardDescription>
                  Estas pymes de {comuna || "tu zona"} tienen sus días altos en otros días. Pueden compartir a la misma persona joven: ella suma más días de trabajo y cada pyme paga solo los suyos.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                {resultado.compartir.map((s) => (
                  <div key={s.id} className="rounded-lg border p-3 text-sm">
                    <p className="font-semibold">{s.nombre}</p>
                    <p className="text-muted-foreground">Necesita: {s.dias.join(", ")}</p>
                    <p className="mt-1">
                      Juntos: <b>{[...new Set([...resultado.recomendacion.dias, ...s.dias])].length} días</b> para una persona
                      {s.choque.length > 0 && <span className="text-amber-700"> (se cruzan el {s.choque.join(", ")}: turnos de mañana y tarde)</span>}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Promedio por día de la semana</CardTitle>
                <CardDescription>Línea = tu día promedio ({pesos(resultado.promedio_diario)}).</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={resultado.semana} margin={{ left: 0, right: 8 }}>
                    <XAxis dataKey="dia" tickFormatter={(d: string) => d.slice(0, 3)} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={miles} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                    <Tooltip formatter={(v) => pesos(Number(v))} labelFormatter={(d) => String(d)} cursor={{ fill: "var(--muted)" }} />
                    <ReferenceLine y={resultado.promedio_diario} stroke="var(--foreground)" strokeDasharray="4 4" />
                    <Bar dataKey="promedio" radius={[4, 4, 0, 0]}>
                      {resultado.semana.map((s) => <Cell key={s.dia} fill={BARRA_NIVEL[s.nivel]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarDays className="size-4" /> Calendario de demanda</CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-2">
                  <Badge>alta</Badge><Badge variant="secondary">media</Badge><Badge variant="outline">baja</Badge>
                  <span>respecto a tu día promedio</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {mes && (
                  <CalendarioMes
                    mes={mes}
                    onCambiarMes={setMes}
                    puedeAnterior={mes > resultado.desde.slice(0, 7)}
                    puedeSiguiente={mes < resultado.hasta.slice(0, 7)}
                    celda={(f) => {
                      const d = porFecha.get(f);
                      return d ? { className: COLOR_NIVEL[d.nivel], contenido: <span className="mt-auto">{miles(d.valor)}</span>, titulo: `${f}: ${pesos(d.valor)}` } : null;
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
