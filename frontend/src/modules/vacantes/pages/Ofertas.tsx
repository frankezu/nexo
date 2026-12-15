import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Check, Lightbulb, Scale, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { perfilesGuardados } from "@/modules/matching/registro";
import { idDesafioDeOferta } from "@/modules/desafios/api";
import { desafioResuelto } from "@/modules/desafios/registro";
import { ImagenInsignia, InsigniasDeOferta, estadoInsignias, ganadas, insignia, insigniasDeVacante } from "@/modules/medallas";
import { postulaciones, postular, vacantesPublicadas, type VacantePublicada } from "../api";
import { SelloLegal, TarjetaVacante } from "../components/TarjetaVacante";

const normal = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const palabras = (t: string) => normal(t).split(/[^a-zñ]+/).filter((p) => p.length >= 4);

/** Competencias de la vacante que la persona ya mostró en su entrevista (coincidencia simple por palabras). */
function yaTienes(v: VacantePublicada, propias: string[]) {
  const mias = new Set(propias.flatMap(palabras));
  return v.competencias.filter((c) => palabras(c).some((p) => mias.has(p)));
}

/** Portal del joven: vacantes publicadas por las pymes, todas con el sello legal, y postulación sin CV. */
export function Ofertas() {
  const vacantes = vacantesPublicadas();
  const yo = perfilesGuardados().at(-1) ?? null;
  const propias = yo ? [...yo.perfil.habilidades.map((h) => h.nombre), ...yo.perfil.palabras_clave, ...yo.perfil.roles] : [];
  const [hechas, setHechas] = useState(() => new Set(postulaciones().filter((p) => p.perfilId === (yo?.id ?? null)).map((p) => p.vacanteId)));
  const estados = estadoInsignias();
  const yaGanadas = ganadas(estados);
  const enCamino = new Set([...estados].filter(([, e]) => e.estado === "en-camino").map(([id]) => id));
  // Insignias de match que se ganaron al postular a cada vacante (ej.: Primer match).
  const [logros, setLogros] = useState<Record<string, string[]>>({});

  function enviar(v: VacantePublicada) {
    postular({ vacanteId: v.id, perfilId: yo?.id ?? null, nombre: yo?.nombre ?? "Joven sin pasaporte" });
    setHechas(new Set([...hechas, v.id]));
    if (yo) {
      const nuevas = [...ganadas(estadoInsignias())].filter((id) => !yaGanadas.has(id));
      if (nuevas.length) setLogros({ ...logros, [v.id]: nuevas });
    }
  }

  return (
    <>
      <PageHeader
        antetitulo="Tu camino · paso 2 de 5"
        titulo="Trabajos de pymes cerca de ti"
        descripcion="Empleos que crearon pymes de tu barrio. Todos revisados contra la ley laboral. Postulas con tu pasaporte de habilidades, sin CV."
        accion={<Button variant="outline" asChild><Link to="/joven/derechos"><Scale /> ¿Dudas? Conoce tus derechos</Link></Button>}
      />
      {!vacantes.length ? (
        <EmptyState
          icono={Briefcase}
          titulo="Todavía no hay ofertas"
          texto="Cuando una pyme cree un empleo con el asistente, aparecerá aquí al tiro."
        />
      ) : (
        <ul className="mx-auto grid max-w-3xl gap-6">
          {!yo && (
            <li className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-joven-soft p-4 text-[15px]">
              <span className="flex items-center gap-2"><Sparkles className="size-4" /> Haz la entrevista y postula mostrando lo que sabes hacer.</span>
              <Button asChild size="sm"><Link to="/joven/descubrir">Descubrir mis habilidades</Link></Button>
            </li>
          )}
          {vacantes.map((v) => {
            const coincide = yaTienes(v, propias);
            const postulada = hechas.has(v.id);
            const desafio = v.desafio?.trim() ? desafioResuelto(idDesafioDeOferta(v.id)) : null;
            return (
              <li key={v.id}>
                <TarjetaVacante
                  v={v}
                  etiqueta={`Empleo en ${v.pyme}`}
                  destacado={<InsigniasDeOferta ids={insigniasDeVacante(v, yaGanadas)} pyme={v.pyme} enCamino={enCamino} />}
                  acciones={
                    <div className="flex w-full flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1.5">
                        <SelloLegal />
                        <p className="text-sm text-muted-foreground">
                          {v.pyme} · publicada {new Date(v.publicada).toLocaleDateString("es-CL", { day: "numeric", month: "short" })}
                          {coincide.length > 0 && <> · <strong className="text-foreground">Ya tienes: {coincide.join(", ")}</strong></>}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {v.desafio?.trim() && (
                          <Button variant="outline" asChild>
                            <Link to={`/joven/desafios/oferta/${encodeURIComponent(v.id)}`}>
                              <Lightbulb /> {desafio ? `Desafío: ${desafio.puntaje}/100` : "Resolver desafío"}
                            </Link>
                          </Button>
                        )}
                        {postulada ? (
                          <div className="flex flex-wrap items-center gap-2">
                            {logros[v.id]?.map((id) => (
                              <span key={id} className="inline-flex items-center gap-1.5 border-2 border-ink bg-logro px-2 py-1 text-sm font-bold">
                                <ImagenInsignia id={id} decorativa className="size-7" /> ¡Ganaste {insignia(id)?.nombre}!
                              </span>
                            ))}
                            <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-joven-soft px-3 py-2 text-sm font-bold"><Check className="size-4" /> Postulaste</span>
                          </div>
                        ) : (
                          <Button onClick={() => enviar(v)}><Send /> Postular</Button>
                        )}
                      </div>
                    </div>
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
