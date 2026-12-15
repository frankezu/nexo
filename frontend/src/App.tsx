import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { modulos } from "@/modules";

const router = createBrowserRouter([
  { element: <AppLayout />, children: modulos.flatMap((m) => m.rutas) },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
