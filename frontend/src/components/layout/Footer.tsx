import { Link } from "react-router-dom";
import { modulos } from "@/modules";
import { Logo } from "@/components/marca/Logo";
import { ROLES, type Rol } from "@/components/cuenta/CuentaContext";

const LADOS: Rol[] = ["pyme", "joven"];

/** Pie de página. Los enlaces salen del registro de módulos: un módulo nuevo con `nav` aparece solo. */
export function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 lg:col-span-2">
          <Logo conLema />
          <p className="max-w-sm text-sm text-muted-foreground">
            Conectamos pymes que necesitan manos con jóvenes que quieren demostrar lo que saben. El primer trabajo no pide CV.
          </p>
        </div>
        {LADOS.map((lado) => (
          <nav key={lado} aria-label={`Enlaces para ${ROLES[lado].titulo}`} className="space-y-3 text-sm">
            <p className="nx-eyebrow !text-ink">Para {lado === "pyme" ? "pymes" : "jóvenes"}</p>
            <ul className="space-y-2">
              {modulos
                .filter((m) => m.nav?.lado === lado)
                .map((m) => (
                  <li key={m.id}>
                    <Link to={m.nav!.to} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                      {m.nav!.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t-2 border-ink">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NEXO · Prototipo para el Hackatón Samsung Innovation Campus 2026</p>
          <p>Pymes: datos abiertos del SII. Jornadas y ventas de ejemplo: ficticias.</p>
        </div>
      </div>
    </footer>
  );
}
