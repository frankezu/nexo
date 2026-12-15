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
data/              JSON de cada colección. pymes.json = recorte SII de la RM (copia de data/pymes.json de la raíz: Vercel solo empaqueta backend/)
```

Módulos: `jovenes`, `pymes`, `desafios`, `pasaporte`, `medallas`, `vacantes`, `condiciones`, `matching`.
Para agregar uno, copiar una carpeta de `modules/` y sumarlo en `modules/__init__.py`.

## Vercel
Se despliega junto al frontend con el `vercel.json` de la raíz. Variables: `IA_API_KEY` (key de DeepSeek), `DEMO_MODE`. Opcionales: `IA_BASE_URL`, `IA_MODELO`.

## Entrevista de habilidades y match con pymes
- `modules/jovenes`: entrevista de 6 preguntas (2 fijas + 4 que propone la IA con `prompt_pregunta.md`) y perfil con `prompt_perfil.md`. Respaldo sin IA: preguntas fijas en `service.py` y `data/demo/jovenes_perfil.json`.
- `modules/pymes`: carga `data/pymes.json` (10.154 pymes reales del SII, RM) y lista comunas.
- `modules/matching`: `buscar_pymes` da un puntaje de 0 a 100:
  - rubro SII afín según la IA: afinidad × 50;
  - una palabra clave del perfil aparece en la actividad o subrubro: +25;
  - misma comuna: +20;
  - pyme pequeña o mediana con 5 o más trabajadores: +5;
  - máximo la mitad de la lista de un mismo rubro, para dar variedad.
- Supuesto: el SII dice rubro, tamaño y comuna, no vacantes. El match sugiere pymes donde la persona puede aportar y que ya contratan, no ofertas confirmadas.
