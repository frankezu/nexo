# Backend: evaluación de habilidades + match con pymes

FastAPI. IA con DeepSeek (modelo `deepseek-flash`, API compatible con OpenAI). Contrato en `docs/api.md`.

| Archivo | Qué hace |
|---|---|
| `main.py` | App, CORS, `/api/health` |
| `routers/evaluacion.py` | Entrevista: siguiente pregunta (2 fijas + 4 generadas por IA) y perfil final |
| `routers/match.py` | Cruce del perfil con las pymes, lista de comunas |
| `pymes.py` | Carga `data/pymes.json` (recorte SII) y puntaje del match |
| `ia.py` | Llamada a DeepSeek en modo JSON |
| `prompts/` | Prompts de la entrevista y del perfil |
| `data/demo/perfil.json` | Perfil de ejemplo para modo demo |

## Correr local
```bash
cd backend
pip install -r requirements.txt uvicorn
export DEEPSEEK_API_KEY=...   # sin clave funciona en modo demo
uvicorn main:app --reload --port 8000   # docs en http://localhost:8000/docs
```

## Vercel
Proyecto con Root Directory = `backend` (Vercel detecta FastAPI por `main.py` + `requirements.txt`).
Variables de entorno (Settings > Environment Variables, nunca en el código):
- `DEEPSEEK_API_KEY`: clave de DeepSeek.
- `DEEPSEEK_MODEL` (opcional, por defecto `deepseek-flash`).
- `DEMO_MODE=true` (opcional): no llama a la IA, usa preguntas de respaldo y el perfil de ejemplo.
- `CORS_ORIGINS` (opcional): dominio del front, por defecto `*`.

## Puntaje del match (0 a 100)
- Rubro SII afín según la IA: afinidad × 50.
- Una palabra clave del perfil aparece en la actividad o subrubro de la pyme: +25.
- Misma comuna que la persona: +20.
- Pyme pequeña o mediana con 5 o más trabajadores: +5.
- Máximo la mitad de la lista de un mismo rubro, para dar variedad.

Supuesto: el SII dice rubro, tamaño y comuna, no vacantes. El match sugiere pymes donde tus habilidades sirven y que ya contratan, no ofertas confirmadas.

`data/pymes.json` es copia de `data/pymes.json` de la raíz (recorte del SII, ver `data/README.md`): Vercel solo empaqueta lo que está dentro de `backend/`.
