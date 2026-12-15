import { NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import { modulos } from "@/modules";
import { cn } from "@/lib/utils";
import { CuentaProvider, useCuenta } from "@/components/cuenta/CuentaContext";
import { MenuCuenta } from "@/components/cuenta/MenuCuenta";
import { Logo } from "@/components/marca/Logo";
import { Footer } from "./Footer";

export function AppLayout() {
  return (
    <CuentaProvider>
      <div className="flex min-h-svh flex-col">
        <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:gap-6">
            <Logo />
            <NavRol />
            <MenuCuenta />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          <Outlet />
        </main>
        <Footer />
        {/* Al cambiar de página se parte arriba; al volver atrás, donde se estaba. */}
        <ScrollRestoration />
      </div>
    </CuentaProvider>
  );
}

/** Menú con solo las opciones del rol activo (pyme o joven). Sin rol, queda vacío. */
function NavRol() {
  const { rol } = useCuenta();
  return (
    <nav className="flex flex-1 items-center min-w-0 gap-0.5 overflow-x-auto text-sm [scrollbar-width:none] sm:gap-1">
      {rol &&
        modulos
          .filter((m) => m.nav?.lado === rol)
          .map((m) => (
            <NavLink
              key={m.id}
              to={m.nav!.to}
              end
              className={({ isActive }) =>
                cn("rounded-md px-2 py-1 whitespace-nowrap hover:bg-muted", isActive && "bg-secondary text-secondary-foreground font-medium")
              }
            >
              {m.nav!.label}
            </NavLink>
          ))}
    </nav>
  );
}
