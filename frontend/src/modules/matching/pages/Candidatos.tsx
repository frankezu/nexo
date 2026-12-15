import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Info, Loader2, Medal, Plus, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { comunas as pedirComunas } from "@/modules/pymes/api";
import { jovenesParaVacante, type ResultadoCandidatos } from "../api";
import { FilaMatch } from "../components/FilaMatch";
import { perfilesGuardados } from "../registro";
import { postulaciones, vacantePublicada } from "@/modules/vacantes/api";
import { Postulantes } from "@/modules/postulantes";
import { comunaLocal, guardarComunaLocal } from "@/modules/postulantes/api";

// Sugerencias para empezar rápido. Cuando exista POST /api/vacantes/generar, las competencias vienen de la vacante.
const SUGERIDAS = ["Atención al cliente", "Manejo de caja", "Puntualidad", "Orden", "Trabajo en equipo", "Redes sociales"];

function clave(vacanteId: string | undefined) {
  return `nexo:vacante:${vacanteId ?? "demo"}:competencias`;
}

/** Pyme: jóvenes ordenados por compatibilidad con la vacante, con el porqué de cada match. Sin CV. */
export function Candidatos() {
  const { vacanteId } = useParams();
  const [competencias, setCompetencias] = useState<string[]>(
    () => JSON.parse(sessionStorage.getItem(clave(vacanteId)) ?? "null") ?? vacantePublicada(vacanteId)?.competencias ?? [],
  );
  const [nueva, setNueva] = useState("");
  const [comuna, setComuna] = useState(comunaLocal);
  const [comunas, setComunas] = useState<string[]>([]);
  const [resultado, setResultado] = useState<ResultadoCandidatos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const perfiles = useMemo(perfilesGuardados, []);
  const vacante = useMemo(() => vacantePublicada(vacanteId), [vacanteId]);
  const postularon = useMemo(() => new Set(postulaciones(vacanteId).map((p) => p.perfilId)), [vacanteId]);

  useEffect(() => {
    pedirComunas().then((r) => setComunas(r.comunas)).catch(() => setComunas([]));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(clave(vacanteId), JSON.stringify(competencias));
    if (!perfiles.length || !competencias.length) return setResultado(null);
    setError(null);
    const enviados = perfiles.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      comuna: p.comuna,
      habilidades: p.perfil.habilidades.map((h) => ({ nombre: h.nombre, nivel: h.nivel })),
      roles: p.perfil.roles,
    }));
    jovenesParaVacante(competencias, enviados, comuna || null).then(setResultado).catch((e: Error) => setError(e.message));
  }, [competencias, comuna, perfiles, vacanteId]);

  function agregar(texto: string) {
    const t = texto.trim();
    if (t && !competencias.some((c) => c.toLowerCase() === t.toLowerCase())) setCompetencias([...competencias, t]);
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    agregar(nueva);
    setNueva("");
  }

  return (
    <>
      <PageHeader
        antetitulo={vacante ? vacante.titulo : vacanteId === "demo" ? "Vacante de prueba" : `Vacante ${vacanteId}`}
        titulo="Jóvenes con match"
        descripcion="Ordenados por compatibilidad con lo que pide tu vacante, con el porqué de cada match. Sin CV ni fotos."
        accion={<Button asChild><Link to="/pyme/vacantes/nueva">Hablar con el asistente</Link></Button>}
      />

      <div className="flex flex-wrap items-start gap-6">
        {/* Columna principal: quienes postularon y la lista de match */}
        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-6">
          {competencias.length > 0 && (
            <Postulantes
              vacante={{ ...vacante, id: vacanteId ?? "demo", competencias }}
              comuna={comuna}
              inicial={6}
            />
          )}
          <Card className="gap-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg"><Users className="size-4" /> Jóvenes con perfil en NEXO</CardTitle>
              {resultado && <CardDescription>{resultado.jovenes.length} perfiles revisados.</CardDescription>}
            </CardHeader>
            <CardContent className="space-y-3">
              {!perfiles.length ? (
                <EmptyState
                  icono={Users}
                  titulo="Todavía no hay jóvenes"
                  texto="Cada entrevista que se termina en Descubrir suma un perfil. Cambia a joven, haz la entrevista y vuelve."
                />
              ) : !competencias.length ? (
                <EmptyState icono={Plus} titulo="¿Qué pide tu vacante?" texto="Agrega las competencias a la derecha y verás a los jóvenes ordenados por match." />
              ) : error ? (
                <p className="text-sm text-destructive">{error}</p>
              ) : !resultado ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Calculando match...</p>
              ) : (
                <ul>
                  {resultado.jovenes.map((j) => (
                    <FilaMatch
                      key={j.id}
                      puntaje={j.puntaje}
                      titulo={j.nombre + (j.rol ? ` · ${j.rol}` : "")}
                      detalle={`${j.cumple} de ${j.total} competencias${j.comuna ? ` · ${j.comuna}` : ""}`}
                      porque={j.motivos.join(". ") + "."}
                      extra={postularon.has(j.id) ? <Badge variant="accent">Postuló</Badge> : undefined}
                    />
                  ))}
                </ul>
              )}
              <p className="text-xs text-muted-foreground">Nadie queda fuera de forma automática: tú decides.</p>
            </CardContent>
          </Card>
        </div>

        {/* Columna lateral: qué pide la vacante, cómo se calcula y la insignia */}
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="text-lg">Lo que pide la vacante</CardTitle>
              <CardDescription>Competencias, no títulos ni años de experiencia.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {competencias.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {competencias.map((c) => (
                    <li key={c}>
                      <Badge variant="secondary" className="gap-1 py-1 pr-1 text-sm">
                        {c}
                        <button type="button" aria-label={`Quitar ${c}`} onClick={() => setCompetencias(competencias.filter((x) => x !== c))} className="p-0.5 hover:bg-leche">
                          <X className="size-3" />
                        </button>
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={enviar} className="flex gap-2">
                <Label htmlFor="competencia" className="sr-only">Agregar competencia</Label>
                <Input id="competencia" value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Ej.: manejo de caja" />
                <Button type="submit" variant="outline" size="icon" aria-label="Agregar competencia"><Plus /></Button>
              </form>
              <div className="flex flex-wrap gap-1.5">
                {SUGERIDAS.filter((s) => !competencias.includes(s)).map((s) => (
                  <Button key={s} type="button" variant="ghost" size="sm" className="min-h-8 border-2 border-dashed border-ink px-2 text-xs" onClick={() => agregar(s)}>
                    + {s}
                  </Button>
                ))}
              </div>
              <div className="space-y-1">
                <Label htmlFor="comuna-vacante">Comuna del local (opcional)</Label>
                <select
                  id="comuna-vacante"
                  value={comuna}
                  onChange={(e) => {
                    setComuna(e.target.value);
                    guardarComunaLocal(e.target.value);
                  }}
                  className="h-11 w-full border-2 border-ink bg-leche px-3 text-base outline-none focus-visible:shadow-boton"
                >
                  <option value="">Sin comuna</option>
                  {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Info className="size-4" /> ¿Cómo se calcula?</CardTitle>
              <CardDescription>Algoritmo explicable, sin cajas negras.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              <p><strong className="text-foreground">70 pts</strong> · competencias que pide la vacante, según el nivel demostrado.</p>
              <p><strong className="text-foreground">20 pts</strong> · vive en la comuna del local.</p>
              <p><strong className="text-foreground">10 pts</strong> · habilidades fuertes (nivel 4 o 5).</p>
            </CardContent>
          </Card>

          <Card className="gap-2 bg-pyme-dark text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Medal className="size-5" /> Pyme formadora</CardTitle>
            </CardHeader>
            <CardContent className="text-sm opacity-80">
              Cuando un joven termine su primer trabajo contigo, tu pyme gana esta insignia y reputación como empleador.
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
