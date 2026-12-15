import { NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { modulos } from "@/modules";
import { cn } from "@/lib/utils";
import { CuentaProvider, useCuenta } from "@/components/cuenta/CuentaContext";
import { MenuCuenta } from "@/components/cuenta/MenuCuenta";
import { Logo } from "@/components/marca/Logo";
import { Footer } from "./Footer";
import { FondoX } from "./FondoX";

export function AppLayout() {
  return (
    <CuentaProvider>
      <div className="relative isolate flex min-h-svh flex-col">
        <FondoX />
        {/* El header toma el tono del rol: barra de 6px + fondo suave. El resto de la página no cambia. */}
        <header className="sticky top-0 z-20 border-b-2 border-ink bg-rol-soft">
          <div className="h-1.5 bg-rol" />
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2.5 px-4 py-2.5 sm:flex-nowrap sm:px-6 sm:py-3.5">
            <Logo />
            <NavRol />
            <MenuCuenta />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-10 sm:pb-32">
          <Outlet />
        </main>
        <Footer />
        {/* Al cambiar de página se parte arriba; al volver atrás, donde se estaba. */}
        <ScrollRestoration />
      </div>
    </CuentaProvider>
  );
}

/** Menú con solo las opciones del rol activo (pyme o joven). En móvil pasa a una fila con scroll bajo el logo. */
function NavRol() {
  const { rol } = useCuenta();
  return (
    <nav className="order-3 -mx-1 flex min-w-0 basis-full items-center gap-1.5 overflow-x-auto px-1 pb-1 text-[15px] font-semibold [scrollbar-width:none] sm:order-none sm:mx-0 sm:basis-auto sm:flex-1 sm:pb-0">
      {rol &&
        modulos
          .filter((m) => m.nav?.lado === rol)
          .map((m) => (
            <NavLink
              key={m.id}
              to={m.nav!.to}
              end
              className={({ isActive }) =>
                cn(
                  "flex min-h-11 items-center gap-1.5 whitespace-nowrap border-2 px-3.5",
                  m.nav!.destacado
                    ? cn("border-ink bg-rol font-bold text-rol-foreground shadow-boton hover:brightness-110", isActive && "underline decoration-2 underline-offset-4")
                    : isActive
                      ? "border-ink bg-leche shadow-boton"
                      : "border-transparent hover:border-ink hover:bg-leche",
                )
              }
            >
              {m.nav!.destacado && <Sparkles className="size-4" aria-hidden />}
              {m.nav!.label}
            </NavLink>
          ))}
    </nav>
  );
}
