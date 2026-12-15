import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** Prototipo sin login: la "cuenta" es solo el rol elegido, guardado en el navegador. */
export type Rol = "pyme" | "joven";

export const ROLES: Record<Rol, { titulo: string; nombre: string; inicio: string }> = {
  pyme: { titulo: "Pyme", nombre: "Pyme de prueba", inicio: "/pyme" },
  joven: { titulo: "Joven", nombre: "Joven de prueba", inicio: "/joven" },
};

const CLAVE = "nexo.rol";

type Cuenta = {
  rol: Rol | null;
  /** Cambia de rol y lleva a la pantalla principal de ese lado. */
  cambiarRol: (rol: Rol) => void;
  salir: () => void;
};

const CuentaContext = createContext<Cuenta | null>(null);

function leerRol(): Rol | null {
  const guardado = localStorage.getItem(CLAVE);
  return guardado === "pyme" || guardado === "joven" ? guardado : null;
}

function rolDeRuta(pathname: string): Rol | null {
  if (pathname === "/pyme" || pathname.startsWith("/pyme/")) return "pyme";
  if (pathname === "/joven" || pathname.startsWith("/joven/")) return "joven";
  return null;
}

export function CuentaProvider({ children }: { children: ReactNode }) {
  const [rol, setRol] = useState<Rol | null>(leerRol);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const guardar = useCallback((nuevo: Rol | null) => {
    setRol(nuevo);
    if (nuevo) localStorage.setItem(CLAVE, nuevo);
    else localStorage.removeItem(CLAVE);
  }, []);

  // Si se entra por un link directo a una pantalla de pyme o de joven, la cuenta se pone en ese rol.
  useEffect(() => {
    const deRuta = rolDeRuta(pathname);
    if (deRuta && deRuta !== rol) guardar(deRuta);
  }, [pathname, rol, guardar]);

  // Tono por rol: <html data-rol> cambia el header y el botón principal (ver index.css). En el inicio, neutro.
  useEffect(() => {
    const tono = pathname === "/" ? null : (rolDeRuta(pathname) ?? rol);
    if (tono) document.documentElement.dataset.rol = tono;
    else delete document.documentElement.dataset.rol;
  }, [pathname, rol]);

  const cambiarRol = useCallback(
    (nuevo: Rol) => {
      guardar(nuevo);
      navigate(ROLES[nuevo].inicio);
    },
    [guardar, navigate],
  );

  const salir = useCallback(() => {
    guardar(null);
    navigate("/");
  }, [guardar, navigate]);

  return <CuentaContext.Provider value={{ rol, cambiarRol, salir }}>{children}</CuentaContext.Provider>;
}

export function useCuenta() {
  const cuenta = useContext(CuentaContext);
  if (!cuenta) throw new Error("useCuenta debe usarse dentro de CuentaProvider");
  return cuenta;
}
