import { useEffect, useRef, useState } from "react";
import { Check, CircleUser, LogOut, Sparkles, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, useCuenta, type Rol } from "./CuentaContext";

const ICONOS: Record<Rol, typeof Store> = { pyme: Store, joven: Sparkles };

/** Icono de cuenta arriba a la derecha. Sin contraseña: solo cambia entre pyme y joven. */
export function MenuCuenta() {
  const { rol, cambiarRol, salir } = useCuenta();
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const cerrarFuera = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false);
    };
    const cerrarEsc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", cerrarFuera);
    document.addEventListener("keydown", cerrarEsc);
    return () => {
      document.removeEventListener("mousedown", cerrarFuera);
      document.removeEventListener("keydown", cerrarEsc);
    };
  }, [abierto]);

  const elegir = (nuevo: Rol) => {
    setAbierto(false);
    cambiarRol(nuevo);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Cuenta"
        className="flex items-center gap-2 rounded-full p-1 pr-2 text-sm hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
      >
        <CircleUser className="size-7 text-muted-foreground" strokeWidth={1.5} />
        {rol && <span className="hidden font-medium sm:inline">{ROLES[rol].titulo}</span>}
      </button>

      {abierto && (
        <div role="menu" className="absolute right-0 mt-2 w-60 rounded-lg border bg-background p-1 shadow-lg">
          <div className="px-3 py-2">
            <p className="text-sm font-medium">{rol ? ROLES[rol].nombre : "Sin cuenta elegida"}</p>
            <p className="text-xs text-muted-foreground">Prototipo: sin contraseña</p>
          </div>
          <div className="my-1 h-px bg-border" />
          <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase text-muted-foreground">Entrar como</p>
          {(Object.keys(ROLES) as Rol[]).map((r) => {
            const Icono = ICONOS[r];
            return (
              <button
                key={r}
                type="button"
                role="menuitemradio"
                aria-checked={rol === r}
                onClick={() => elegir(r)}
                className={cn("flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted", rol === r && "font-medium")}
              >
                <Icono className="size-4 text-muted-foreground" />
                <span className="flex-1">{ROLES[r].titulo}</span>
                {rol === r && <Check className="size-4 text-primary" />}
              </button>
            );
          })}
          {rol && (
            <>
              <div className="my-1 h-px bg-border" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAbierto(false);
                  salir();
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-muted-foreground hover:bg-muted"
              >
                <LogOut className="size-4" /> Salir
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
