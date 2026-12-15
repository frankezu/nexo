import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { modulos } from "@/modules";
import { ErrorApp, NoEncontrada } from "@/components/layout/PaginaError";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorApp />,
    children: [...modulos.flatMap((m) => m.rutas), { path: "*", element: <NoEncontrada /> }],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
