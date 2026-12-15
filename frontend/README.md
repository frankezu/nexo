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
src/lib/api.ts              Cliente HTTP (rutas /api relativas)
src/lib/formato.ts          Formatos compartidos: pesos, pesosCorto, numero, capitalizar
src/components/ui/          Componentes shadcn/ui (button, card, badge, input, textarea, label, progress, skeleton) y NativeSelect
src/components/layout/      AppLayout (barra superior), Footer, PageHeader, EmptyState
src/components/marca/       Logo NEXO (único lugar donde se dibuja la marca)
src/components/calendario/  CalendarioMes: calendario mensual reutilizable (demanda de la pyme, jornadas del joven)
src/modules/<modulo>/       index.ts (rutas y menú) · api.ts (llamadas) · pages/ · components/
src/modules/index.ts        Registro de módulos
src/index.css               Colores de marca (variables CSS)
```

Módulos: `inicio`, `pymes`, `demanda`, `vacantes`, `matching` (lado pyme) y `jovenes`, `desafios`, `pasaporte`, `jornadas` (lado joven). `medallas` y `condiciones` no tienen pantalla propia: exportan componentes que usan las demás.
Para agregar uno, copiar una carpeta de `src/modules/` y sumarlo en `src/modules/index.ts`. El menú y los enlaces del footer se arman solos desde su `nav`.

Reglas para mantenerlo pulido: montos y textos del SII siempre con `lib/formato.ts`; nada de clases de input/select repetidas (usar `components/ui`); un módulo solo importa de otro lo que ese exporta en su `index.ts` o `api.ts`.

Más componentes de shadcn/ui: `npx shadcn@latest add dialog` (el `components.json` ya está listo).

## Vercel
Se despliega junto al backend con el `vercel.json` de la raíz, en la misma URL. No necesita variables.
