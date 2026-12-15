# Frontend (React + Vite + TypeScript + Tailwind + shadcn/ui)

Dueño: _(nombre)_

## Correr local
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173, /api va al backend en :8000
```

## Estructura
```
src/lib/api.ts              Cliente HTTP (usa VITE_API_URL en Vercel)
src/components/ui/          Componentes shadcn/ui (button, card, badge, input, textarea, label, progress, skeleton)
src/components/layout/      AppLayout (barra superior), PageHeader, EmptyState
src/modules/<modulo>/       index.ts (rutas y menú) · api.ts (llamadas) · pages/ · components/
src/modules/index.ts        Registro de módulos
src/index.css               Colores de marca (variables CSS)
```

Módulos: `inicio`, `pymes`, `vacantes`, `matching` (lado pyme) y `jovenes`, `desafios`, `pasaporte` (lado joven). `medallas` y `condiciones` no tienen pantalla propia: exportan componentes que usan las demás.
Para agregar uno, copiar una carpeta de `src/modules/` y sumarlo en `src/modules/index.ts`. El menú se arma solo.

Más componentes de shadcn/ui: `npx shadcn@latest add dialog` (el `components.json` ya está listo).

## Vercel
Proyecto con Root Directory = `frontend` (Vite se detecta solo). Variable: `VITE_API_URL` = URL del proyecto backend, sin `/` al final.
