import { NavLink, Outlet, Link } from "react-router-dom";
import { modulos } from "@/modules";
import { cn } from "@/lib/utils";

const lados = [
  { id: "pyme", titulo: "Pyme" },
  { id: "joven", titulo: "Joven" },
] as const;

export function AppLayout() {
  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <Link to="/" className="text-lg font-bold tracking-tight text-primary">NEXO</Link>
          <nav className="flex flex-1 items-center gap-4 overflow-x-auto text-sm">
            {lados.map((lado) => (
              <div key={lado.id} className="flex items-center gap-1">
                <span className="px-1 text-xs font-semibold uppercase text-muted-foreground">{lado.titulo}</span>
                {modulos
                  .filter((m) => m.nav?.lado === lado.id)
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
              </div>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
