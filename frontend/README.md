# Frontend: Tu Match Pyme

React + Vite + TypeScript + Tailwind. Flujo: inicio (comuna opcional) → entrevista de 6 preguntas → perfil de habilidades + pymes afines.

- Páginas en `src/pages/` (`Inicio`, `Evaluacion`, `Resultado`); llamadas a la API en `src/api.ts`.
- Local: `npm install && npm run dev` (abre http://localhost:5173). `/api` se redirige al backend en `localhost:8000` (ver `vite.config.ts`).
- Vercel: proyecto con Root Directory = `frontend`, framework Vite. Variable `VITE_API_URL` = URL del proyecto del backend (sin `/` final).
