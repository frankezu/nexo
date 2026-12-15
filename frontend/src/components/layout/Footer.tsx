import { Link } from "react-router-dom";
import { modulos } from "@/modules";
import { Logo } from "@/components/marca/Logo";
import { ROLES, type Rol } from "@/components/cuenta/CuentaContext";

const LADOS: Rol[] = ["pyme", "joven"];

/** Pie de página. Los enlaces salen del registro de módulos: un módulo nuevo con `nav` aparece solo. */
export function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-[var(--pie)] text-[#EDEBDD] transition-colors">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 lg:col-span-2">
          <Logo conLema grande variante="negativo" />
          <p className="max-w-sm text-[15px] leading-6 text-[#D6D0B4]">
            Conectamos pymes que necesitan manos con jóvenes que quieren demostrar lo que saben. El primer trabajo no pide CV.
          </p>
          <p className="inline-flex max-w-sm items-start gap-2 border-2 border-[#EDEBDD] px-3 py-2 text-[13px] leading-5">
            <span className="shrink-0 bg-logro px-1.5 text-[11px] font-extrabold tracking-[0.06em] text-ink uppercase">Prototipo</span>
            <span>Esto es un prototipo de hackatón: no hay cuentas reales y los datos son abiertos o ficticios.</span>
          </p>
        </div>
        {LADOS.map((lado) => (
          <nav key={lado} aria-label={`Enlaces para ${ROLES[lado].titulo}`} className="space-y-3 text-sm">
            <p className="text-xs font-bold tracking-[0.06em] text-logro uppercase">Para {lado === "pyme" ? "pymes" : "jóvenes"}</p>
            <ul className="space-y-2">
              {modulos
                .filter((m) => m.nav?.lado === lado)
                .map((m) => (
                  <li key={m.id}>
                    <Link to={m.nav!.to} className="text-[#D6D0B4] underline-offset-4 hover:text-white hover:underline">
                      {m.nav!.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t-2 border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-[#C9C3A8] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NEXO · Prototipo para el Hackatón Samsung Innovation Campus 2026</p>
          <p>Pymes: datos abiertos del SII. Jornadas y ventas de ejemplo: ficticias.</p>
        </div>
      </div>
    </footer>
  );
}
