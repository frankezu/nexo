import { NavLink, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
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
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2.5 px-4 xl:gap-x-6 py-2.5 sm:flex-nowrap sm:px-6 sm:py-3.5">
            <Logo />
            <NavRol />
            <div className="ml-auto flex items-center gap-2.5 sm:ml-0">
              <BotonAsistente />
              <MenuCuenta />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-10 sm:pb-32">
          <TransicionPagina />
        </main>
        <Footer />
        {/* Al cambiar de página se parte arriba; al volver atrás, donde se estaba. */}
        {/* Al entrar por URL o recargar, la clave es la ruta: así no se hereda el scroll de otra página. */}
        <ScrollRestoration getKey={(l) => (l.key === "default" ? l.pathname : l.key)} />
      </div>
    </CuentaProvider>
  );
}

/** Al cambiar de pestaña, la página nueva entra con un fundido y un leve deslizamiento hacia arriba. */
function TransicionPagina() {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
      <Outlet />
    </div>
  );
}

/**
 * Asistente IA del rol activo: va aparte del menú, a la derecha y junto a la cuenta, para que siempre
 * se vea (también en el celular, en la primera fila junto al logo).
 */
function BotonAsistente() {
  const { rol } = useCuenta();
  const m = modulos.find((x) => x.nav?.lado === rol && x.nav.destacado);
  if (!m) return null;
  return (
    <NavLink
      to={m.nav!.to}
      end
      aria-label={m.nav!.label}
      className={({ isActive }) =>
        cn(
          "flex min-h-11 items-center gap-1.5 whitespace-nowrap border-2 border-ink bg-rol px-3 text-[15px] font-bold text-rol-foreground font-display shadow-boton transition-[transform,box-shadow] hover:brightness-110 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none sm:px-3.5",
          isActive && "underline decoration-2 underline-offset-4",
        )
      }
    >
      <Sparkles className="size-4" aria-hidden />
      <span className="hidden min-[360px]:inline">{m.nav!.label}</span>
    </NavLink>
  );
}

/** Menú con las demás opciones del rol activo (pyme o joven), en el orden del camino. En móvil pasa a una fila con scroll bajo el logo. */
function NavRol() {
  const { rol } = useCuenta();
  return (
    <nav className="order-3 -mx-1 flex min-w-0 basis-full items-center gap-1 overflow-x-auto px-1 pb-1 font-display text-[14px] font-extrabold tracking-[-0.01em] xl:gap-1 xl:text-[17px] [scrollbar-width:none] sm:order-none sm:mx-0 sm:basis-auto sm:flex-1 sm:pb-0">
      {rol &&
        modulos
          .filter((m) => m.nav?.lado === rol && !m.nav.destacado)
          .map((m) => (
            <NavLink
              key={m.id}
              to={m.nav!.to}
              end
              className={({ isActive }) =>
                cn(
                  "flex min-h-11 items-center whitespace-nowrap border-2 px-2 xl:px-2.5",
                  isActive ? "border-ink bg-rol text-rol-foreground shadow-boton" : "border-transparent hover:border-ink hover:bg-leche",
                )
              }
            >
              {m.nav!.label}
            </NavLink>
          ))}
    </nav>
  );
}
