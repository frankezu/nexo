# Backend (FastAPI)

Dueño: _(nombre)_

## Correr local
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Documentación interactiva en http://localhost:8000/docs

## Estructura
```
main.py            Crea la app, CORS y registra los módulos (Vercel busca `app` aquí)
core/config.py     Variables de entorno
core/store.py      Almacén en memoria desde data/<coleccion>.json (sin base de datos)
core/ia.py         Cliente de IA compartido (DeepSeek por defecto), con respaldo si falla o DEMO_MODE=true
modules/<modulo>/  router.py (rutas) · service.py (lógica) · schemas.py (modelos) · prompt.md (si usa IA)
data/              JSON de cada colección (por ahora vacío)
```

Módulos: `jovenes`, `pymes`, `desafios`, `pasaporte`, `medallas`, `vacantes`, `condiciones`, `matching`.
Para agregar uno, copiar una carpeta de `modules/` y sumarlo en `modules/__init__.py`.

## Vercel
Se despliega junto al frontend con el `vercel.json` de la raíz. Variables: `IA_API_KEY` (key de DeepSeek), `DEMO_MODE`. Opcionales: `IA_BASE_URL`, `IA_MODELO`.
