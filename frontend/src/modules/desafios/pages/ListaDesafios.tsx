import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bot, Briefcase, Clock, Loader2, Medal, RotateCcw, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { cn } from "@/lib/utils";
import { ImagenInsignia, datosDelJoven, insignia, insigniasDeTexto } from "@/modules/medallas";
import { vacantesPublicadas } from "@/modules/vacantes/api";
import { idDesafioDeOferta, listarDesafios, type ResumenDesafio } from "../api";
import { desafiosResueltos, type DesafioResuelto } from "../registro";

/**
 * Paso 3 del camino del joven: desafíos cortos para demostrar habilidades sin experiencia.
 * Arriba, los desafíos de las ofertas publicadas (los propone cada pyme); abajo, los de práctica por área,
 * ordenados según lo que la IA detectó en la entrevista.
 */
export function ListaDesafios() {
  const [desafios, setDesafios] = useState<ResumenDesafio[] | null>(null);
  const [nota, setNota] = useState("");
  const [aprobadoDesde, setAprobadoDesde] = useState(65);
  const [error, setError] = useState<string | null>(null);
  const [area, setArea] = useState<string>("todas");

  const { perfil } = datosDelJoven();
  const resueltos = new Map(desafiosResueltos().map((d) => [d.desafioId, d]));
  const ofertas = vacantesPublicadas().filter((v) => v.desafio?.trim());

  // Lo que la IA detectó en la entrevista (afinidad) y lo que sugirió reforzar.
  const afines = new Set((perfil?.habilidades ?? []).flatMap((h) => insigniasDeTexto(h.nombre)));
  const reforzar = new Set(insigniasDeTexto((perfil?.a_mejorar ?? []).join(" · ")));

  function cargar() {
    setError(null);
    listarDesafios()
      .then((r) => {
        setDesafios(r.desafios);
        setNota(r.nota);
        setAprobadoDesde(r.aprobado_desde);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar los desafíos"));
  }
  useEffect(cargar, []);

  const calza = (d: ResumenDesafio) => d.insignias.filter((i) => afines.has(i)).length;
  const ordenados = [...(desafios ?? [])].sort((a, b) => calza(b) - calza(a));
  const areas = [...new Map((desafios ?? []).map((d) => [d.area, d.area_nombre])).entries()];
  const visibles = ordenados.filter((d) => area === "todas" || d.area === area);

  return (
    <>
      <PageHeader
        antetitulo="Tu camino · paso 3 de 5"
        titulo="Demuestra lo que sabes con un desafío"
        descripcion="Situaciones de pymes de barrio, en versión de práctica. Respondes con tus palabras y la IA te da feedback con una pauta. Si te va bien, tus insignias quedan en camino."
        accion={<Button variant="outline" asChild><Link to="/joven/pasaporte#insignias"><Medal /> Mis insignias</Link></Button>}
      />

      {/* Cómo funciona, en 3 pasos cortos. */}
      <ol className="mb-10 grid gap-3 sm:grid-cols-3">
        {[
          ["1", "Elige un desafío", "De una oferta que te interese o uno de práctica."],
          ["2", "Respóndelo a tu manera", "Escribiendo o con tu voz. Toma de 10 a 15 minutos."],
          ["3", "Recibe tu feedback", `La IA revisa cada punto de la pauta. Con ${aprobadoDesde} puntos o más, tus insignias quedan en camino.`],
        ].map(([n, t, d]) => (
          <li key={n} className="flex gap-3 border-2 border-ink bg-leche p-4">
            <span className="grid size-9 shrink-0 place-items-center border-2 border-ink bg-rol font-display text-lg font-extrabold text-rol-foreground">{n}</span>
            <div className="text-[15px] leading-6">
              <p className="font-bold">{t}</p>
              <p className="text-muted-foreground">{d}</p>
            </div>
          </li>
        ))}
      </ol>

      {ofertas.length > 0 && (
        <section className="mb-12" aria-labelledby="de-ofertas">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="de-ofertas" className="flex items-center gap-2 font-display text-2xl font-extrabold"><Briefcase className="size-5" /> Desafíos de ofertas</h2>
              <p className="text-[15px] text-muted-foreground">Los propone la pyme en vez de pedirte CV. Resolverlo te ayuda a destacar al postular.</p>
            </div>
          </div>
          <ul className="grid gap-5 md:grid-cols-2">
            {ofertas.map((v) => {
              const hecho = resueltos.get(idDesafioDeOferta(v.id));
              return (
                <li key={v.id} className="flex flex-col border-2 border-ink bg-leche shadow-boton">
                  <div className="border-b-2 border-ink bg-pyme-soft px-4 py-3">
                    <p className="nx-eyebrow">Oferta de {v.pyme}</p>
                    <h3 className="font-display text-lg leading-6 font-extrabold">{v.titulo}</h3>
                  </div>
                  <p className="flex-1 p-4 text-[15px] leading-6">{v.desafio}</p>
                  <PieTarjeta hecho={hecho} to={`/joven/desafios/oferta/${encodeURIComponent(v.id)}`} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="practica">
        <div className="mb-4 space-y-3">
          <h2 id="practica" className="flex items-center gap-2 font-display text-2xl font-extrabold"><Target className="size-5" /> Para practicar</h2>
          {areas.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por área">
              {[["todas", "Todas"] as const, ...areas].map(([id, nombre]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={area === id}
                  onClick={() => setArea(id)}
                  className={cn("nx-chip min-h-9 cursor-pointer", area === id ? "bg-ink text-leche" : "hover:bg-logro-soft")}
                >
                  {nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        {error ? (
          <EmptyState icono={Target} titulo="No pudimos cargar los desafíos" texto={error} accion={<Button variant="outline" onClick={cargar}><RotateCcw /> Reintentar</Button>} />
        ) : !desafios ? (
          <p className="flex items-center gap-2 py-10 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Cargando desafíos...</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibles.map((d) => {
              const hecho = resueltos.get(d.id);
              const esAfin = calza(d) > 0;
              const esReforzar = d.insignias.some((i) => reforzar.has(i));
              return (
                <li key={d.id} className="flex flex-col border-2 border-ink bg-leche shadow-boton">
                  <div className="flex-1 space-y-3 p-4">
                    <div className="flex flex-wrap items-center gap-2 text-[13px]">
                      <span className="nx-chip bg-joven-soft">{d.area_nombre}</span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground"><Clock className="size-3.5" /> {d.minutos} min</span>
                      {esAfin && <span className="nx-chip bg-logro"><Sparkles className="size-3.5" /> Calza contigo</span>}
                      {!esAfin && esReforzar && <span className="nx-chip border-dashed">Para reforzar</span>}
                    </div>
                    <h3 className="font-display text-xl leading-6 font-extrabold">{d.titulo}</h3>
                    <p className="text-sm text-muted-foreground">{d.pyme.nombre} · {d.pyme.comuna} <span className="whitespace-nowrap">(pyme ficticia)</span></p>
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold tracking-[0.06em] text-muted-foreground uppercase">Muestras</p>
                      <ul className="flex flex-wrap gap-x-3 gap-y-2">
                        {d.insignias.map((i) => (
                          <li key={i} className="inline-flex items-center gap-1.5 text-[13px] leading-tight font-semibold">
                            <ImagenInsignia id={i} decorativa className="size-8" /> {insignia(i)?.nombre ?? i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <PieTarjeta hecho={hecho} to={`/joven/desafios/${d.id}`} />
                </li>
              );
            })}
          </ul>
        )}
        {nota && <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground"><Bot className="mt-0.5 size-4 shrink-0" /> {nota}</p>}
      </section>
    </>
  );
}

/** Pie de cada tarjeta: el botón para resolver, o el mejor puntaje si ya se hizo. */
function PieTarjeta({ hecho, to }: { hecho?: DesafioResuelto; to: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink p-4">
      {hecho ? (
        <p className="text-sm">
          <strong className="font-display text-xl font-extrabold">{hecho.puntaje}</strong>
          <span className="text-muted-foreground">/100 · {hecho.nivel}</span>
        </p>
      ) : (
        <span className="text-sm text-muted-foreground">Sin resolver</span>
      )}
      <Button asChild size="sm" variant={hecho ? "outline" : "default"}>
        <Link to={to}>{hecho ? "Mejorar mi puntaje" : "Resolver"} <ArrowRight /></Link>
      </Button>
    </div>
  );
}
