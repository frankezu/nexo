# Stack y hosting para la demo

Stack de NEXO: pensado para 5 personas, unas 4 horas de construcción y una URL pública gratis. Cómo instalar y correr cada parte está en el README de cada carpeta.

## Stack

| Capa | Tecnología | Por qué |
|---|---|---|
| Frontend (`frontend/`) | React + Vite + TypeScript + Tailwind + shadcn/ui | Arranca en 1 minuto (`npm create vite@latest`). shadcn/ui da componentes listos y con buen diseño (formularios, tarjetas, tablas, diálogos), así la interfaz se ve como producto sin diseñar desde cero. |
| Gráficos y extras | Recharts (gráficos), lucide-react (íconos), React Router (pantallas) | Para mostrar los datos, que es lo que mira el filtro técnico. |
| Backend (`backend/`) | Python 3.12 + FastAPI | Mismo lenguaje que la persona de Datos/IA, docs automáticas en `/docs` (sirven para mostrar al filtro técnico), Vercel lo despliega sin configuración. |
| IA (`ml/`) | DeepSeek (`deepseek-flash`) con una llamada HTTP directa (`httpx`, API compatible con OpenAI); el proveedor se cambia con 3 variables de entorno | Barato y bueno en español. Un solo llamado con un prompt bien hecho resuelve la entrevista y los asistentes. Prompts en `backend/modules/<modulo>/prompts/`, salida en JSON para que el front la pinte. Detalle en `ml/README.md`. |
| Datos (`data/`) | CSV/JSON abiertos (SII) o ficticios; pandas solo en los scripts de limpieza | Sin base de datos: el backend lee los JSON al arrancar y guarda en memoria (`backend/core/store.py`), que basta para la demo. |

Modularidad: cada funcionalidad es un módulo con el mismo nombre en el backend (`backend/modules/<modulo>/`: router, service, schemas y prompts) y en el frontend (`frontend/src/modules/<modulo>/`: rutas, api y páginas). Agregar una funcionalidad es agregar esas dos carpetas y registrarlas.

Regla: nada de base de datos, login ni Docker. No suman puntos y cuestan horas.

## Hosting

**Vercel, un solo proyecto (plan Hobby, gratis).**
El `vercel.json` de la raíz usa [Vercel Services](https://vercel.com/docs/services) (beta, disponible en todos los planes): `/api/*` y `/docs` van al backend FastAPI y todo lo demás al frontend Vite. Una sola URL, sin CORS.
- En Vercel: Root Directory = raíz del repo (`./`).
- Variables: `IA_API_KEY` (key de DeepSeek) y, si se quiere, `DEMO_MODE=true`.
- Cada push a `main` se publica solo y cada PR tiene su URL de prueba.

**Alternativa: Render (gratis) para el backend.** Funciona igual, pero el servicio gratis se apaga tras 15 minutos sin tráfico y tarda cerca de 1 minuto en despertar. Si se usa, abrir la URL 2 minutos antes de presentar.

**Si el equipo prefiere solo Python:** Streamlit en Streamlit Community Cloud, todo en un archivo. Más rápido de hacer, pero se ve menos como producto y deja sin uso la separación front/back.

## Plan B para la demo

1. **Modo demo con respuestas guardadas:** variable `DEMO_MODE=true` hace que el backend devuelva un JSON guardado en `data/demo/` en vez de llamar a la IA o a una API externa (Mercado Público, por ejemplo). Se prueba antes de las 14:30.
2. **Correrlo local** en el notebook que se conecta al proyector (`uvicorn` + `npm run dev`), con el hotspot de un celular por si falla el wifi.
3. **Video de 1 minuto** grabado a las 14:30 con el flujo completo.

## Reparto sugerido (10:45 a 13:30)

| Rol | Primera hora | Después |
|---|---|---|
| Backend | Esqueleto FastAPI + `/api/health` desplegado en Vercel | Endpoints de `docs/api.md`, CORS, modo demo |
| Frontend | Vite desplegado en Vercel con datos falsos | Pantallas del flujo de la demo |
| Datos/IA | Prompt y salida JSON probados en un script | Integrarlo al backend, documentar `data/README.md` |
| Líder | Cerrar idea y contrato de API (`docs/api.md`) | README y pitch |
| Diseño + demo | Mockup del flujo | QA, datos de demo, video de respaldo |

Primer objetivo: a las 11:30 una URL pública con front llamando al `/api/health` del back. Así el despliegue no es una sorpresa a las 14:00.

## Esqueleto del backend

El punto de entrada real es `backend/main.py` y las dependencias están en `backend/requirements.txt` (fastapi, httpx, pydantic, uvicorn). Ver `backend/README.md`.
