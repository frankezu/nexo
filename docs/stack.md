# Stack y hosting para la demo

Pensado para cualquiera de las ideas de `docs/ideas.md`, para 5 personas, unas 4 horas de construcción y una URL pública gratis.

## Stack

| Capa | Tecnología | Por qué |
|---|---|---|
| Frontend (`frontend/`) | React + Vite + TypeScript + Tailwind + shadcn/ui | Arranca en 1 minuto (`npm create vite@latest`). shadcn/ui da componentes listos y con buen diseño (formularios, tarjetas, tablas, diálogos), así la interfaz se ve como producto sin diseñar desde cero. |
| Gráficos y extras | Recharts (gráficos), lucide-react (íconos), React Router (pantallas) | Para mostrar los datos, que es lo que mira el filtro técnico. |
| Backend (`backend/`) | Python 3.12 + FastAPI | Mismo lenguaje que la persona de Datos/IA, docs automáticas en `/docs` (sirven para mostrar al filtro técnico), Vercel lo despliega sin configuración. |
| IA (`ml/`) | API de Claude (`anthropic` SDK), modelo `claude-sonnet-5-5` | Un solo llamado con un prompt bien hecho resuelve CV, entrevistas, análisis de avisos o licitaciones. Prompts versionados en `ml/prompts/`. Salida en JSON para que el front la pinte. |
| Datos (`data/`) | CSV/JSON abiertos o ficticios + pandas | Sin base de datos: se lee el archivo al arrancar. Si hace falta guardar algo, un JSON en memoria basta para la demo. |

Modularidad: cada funcionalidad es un router de FastAPI (`backend/routers/<feature>.py`), un prompt (`ml/prompts/<feature>.md`) y una página de React (`frontend/src/pages/<Feature>.tsx`). Cambiar de idea es cambiar esas tres piezas, el resto queda igual.

Regla: nada de base de datos, login ni Docker. No suman puntos y cuestan horas.

## Hosting

**Opción recomendada: Vercel para todo (plan Hobby, gratis).**
Dos proyectos de Vercel apuntando al mismo repo de GitHub:
1. `hackaton-front`: Root Directory = `frontend`, framework Vite. Variable `VITE_API_URL` = URL del backend.
2. `hackaton-api`: Root Directory = `backend`, detecta FastAPI solo (necesita `requirements.txt` y la app en `main.py` o `app.py`). Variable `ANTHROPIC_API_KEY`.

Ventajas: cada push a `main` se publica solo, cada PR tiene su URL de prueba, y no se "duerme" como Render.
Ojo: habilitar CORS en FastAPI para el dominio del front.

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

## Esqueleto mínimo del backend

```python
# backend/main.py
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Hackatón 2026")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/api/health")
def health():
    return {"status": "ok", "demo_mode": os.getenv("DEMO_MODE") == "true"}
```

```
# backend/requirements.txt
fastapi
anthropic
pandas
```

Local: `pip install -r requirements.txt uvicorn && uvicorn main:app --reload --port 8000`
