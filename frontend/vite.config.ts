import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  // En local, /api va al backend FastAPI (uvicorn en el puerto 8000).
  server: { proxy: { "/api": "http://localhost:8000" } },
});
