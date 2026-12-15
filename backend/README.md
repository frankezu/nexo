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
core/ia.py         Cliente de IA compartido (DeepSeek, modo JSON). prompt(modulo, nombre) y respaldo(nombre)
modules/<modulo>/  router.py (rutas) · service.py (lógica) · schemas.py (modelos) · prompts/ (si usa IA)
data/pymes.json    Copia de data/pymes.json de la raíz (recorte del SII): Vercel solo empaqueta backend/
data/demo/         Respuestas de respaldo (plan B de la demo)
```

Módulos: `jovenes`, `pymes`, `desafios`, `pasaporte`, `medallas`, `vacantes`, `condiciones`, `matching`.
Funcionando: `jovenes` (entrevista con IA y perfil), `pymes` (datos del SII) y `matching` (cruce perfil x pymes). El resto es esqueleto.

Para agregar uno, copiar una carpeta de `modules/` y sumarlo en `modules/__init__.py`.

## Vercel
Se despliega junto al frontend con el `vercel.json` de la raíz. Variables: `IA_API_KEY` o `DEEPSEEK_API_KEY` (key de DeepSeek), `DEMO_MODE`. Opcionales: `IA_BASE_URL`, `IA_MODELO`.

## Puntaje del match (0 a 100)
- Rubro SII afín según la IA: afinidad × 50.
- Una palabra clave del perfil aparece en la actividad o subrubro de la pyme: +25.
- Misma comuna que la persona: +20.
- Pyme pequeña o mediana con 5 o más trabajadores: +5.
- Máximo la mitad de la lista de un mismo rubro, para dar variedad.

Supuesto: el SII dice rubro, tamaño y comuna, no vacantes. El match sugiere pymes donde tus habilidades sirven y que ya contratan, no ofertas confirmadas.
