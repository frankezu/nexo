# Backend de NEXO (FastAPI)

API en Python que usa el frontend. Hace cuatro cosas: llama a la IA (entrevista del joven y asistentes), aplica las reglas legales, calcula el match y lee los datos de pymes del SII. No tiene base de datos: los datos se cargan desde archivos JSON y CSV al arrancar.

Dueño: _(nombre)_

## Framework y por qué

| Pieza | Para qué | Por qué la elegimos |
|---|---|---|
| **FastAPI** | Rutas de la API | Es Python, el mismo lenguaje de la limpieza de datos. Genera solo la documentación interactiva en `/docs`, que sirve para probar cada endpoint y mostrarlo al jurado. Vercel lo despliega sin configuración. |
| **Pydantic** | Validar lo que entra y sale | Cada pedido se valida con un modelo (`schemas.py`). Si falta un campo o viene un texto muy largo, la API responde 422 sola, sin código extra. |
| **httpx** | Llamar a DeepSeek | Una llamada HTTP directa a la API compatible con OpenAI. No necesitamos el SDK completo y así se ve exactamente qué se envía. |
| **uvicorn** | Servidor local | Corre la app con recarga automática al guardar. |

No hay base de datos ni login: para una demo de un día no suman y cuestan horas. `core/store.py` guarda en memoria y es el único lugar que habría que cambiar para usar una base de datos real.

## Instalar y correr

Requisito: Python 3.12 o más (Vercel usa 3.12, ver `.python-version`).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # en Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- API en http://localhost:8000 y documentación interactiva en http://localhost:8000/docs.
- Chequeo rápido: http://localhost:8000/api/health responde `{"status": "ok", "demo_mode": ..., "modelo": ..., "pymes": 10154}`.

### Variables de entorno

El backend las lee del entorno con `os.getenv` (`core/config.py`). **No lee el archivo `.env`**, así que hay que exportarlas antes de correr uvicorn:

```bash
export IA_API_KEY=sk-...     # Windows PowerShell: $env:IA_API_KEY="sk-..."
uvicorn main:app --reload --port 8000
```

| Variable | Para qué | Por defecto |
|---|---|---|
| `IA_API_KEY` o `DEEPSEEK_API_KEY` | Key de DeepSeek (platform.deepseek.com) | vacía: modo demo |
| `IA_BASE_URL` | Proveedor de IA con API compatible con OpenAI | `https://api.deepseek.com` |
| `IA_MODELO` | Modelo | `deepseek-flash` |
| `DEMO_MODE` | `true` = no llama a la IA y usa respaldos | `false` |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma | `*` |

Sin key, o con `DEMO_MODE=true`, todo sigue funcionando: la entrevista usa preguntas de respaldo, el perfil sale de `data/demo/perfil.json` y los asistentes responden con reglas.

## Cómo está organizado

```
main.py            Crea la app, configura CORS, /api/health y registra los módulos (Vercel busca `app` aquí)
core/config.py     Lee las variables de entorno
core/store.py      Almacén en memoria cargado desde data/<coleccion>.json (sin base de datos)
core/ia.py         Cliente de IA compartido: pedir_json(), prompt(modulo, nombre), respaldo(nombre), modo_demo()
modules/__init__.py  Lista de routers que se registran en la app
modules/<modulo>/  router.py (rutas) · service.py (lógica) · schemas.py (modelos Pydantic) · prompts/ (si usa IA)
data/pymes.json    10.154 pymes reales del SII. Es una copia de data/pymes.json de la raíz, porque Vercel solo empaqueta backend/
data/demanda/      Ventas diarias ficticias de 3 pymes de ejemplo (CSV)
data/postulantes.json  30 jóvenes ficticios que postulan a las vacantes de la demo
data/demo/         Respuestas de respaldo para el plan B de la demo
```

**Cómo viaja un pedido:** el frontend llama a `/api/<modulo>/...` → `router.py` valida la entrada con Pydantic → `service.py` hace el cálculo, usando `core/ia.py` si necesita IA y `core/store.py` si guarda algo → responde JSON.

## Módulos y endpoints

La lista completa con ejemplos de entrada y salida está en [`docs/api.md`](../docs/api.md) y, con el backend corriendo, en `/docs`.

| Módulo | Qué hace | Endpoints | IA | Estado |
|---|---|---|---|---|
| `jovenes` | Entrevista adaptativa de 6 preguntas (2 fijas y 4 de la IA) y perfil de habilidades con evidencia | `POST /api/jovenes/entrevista/pregunta`, `POST /api/jovenes/entrevista/perfil` | Sí | Funciona |
| `pymes` | Carga las pymes del SII y lista comunas | `GET /api/pymes`, `GET /api/pymes/comunas` | No | Funciona |
| `matching` | Pymes que calzan con un joven, y jóvenes ordenados para una vacante | `POST /api/matching/pymes`, `POST /api/matching/jovenes` | No (reglas) | Funciona |
| `vacantes` | Asistente IA de la pyme: conversa, propone el empleo y lo publica si cumple la ley | `POST /api/vacantes/chat`, `POST /api/vacantes`, `GET /api/vacantes` | Sí, con plan B por reglas | Funciona |
| `condiciones` | Validador legal con fuentes y asistente "Mis derechos" del joven | `GET /api/condiciones`, `POST /api/condiciones/validar`, `GET /api/condiciones/temas`, `POST /api/condiciones/asistente` | Solo el asistente | Funciona |
| `demanda` | Lee un CSV de ventas, encuentra los días peak y estima el costo de un turno | `POST /api/demanda/analizar`, `GET /api/demanda/ejemplos`, `GET /api/demanda/ejemplos/{id}` | No (estadística) | Funciona |
| `postulantes` | Jóvenes ficticios que postulan a una vacante publicada, ordenados por match y disponibilidad | `POST /api/postulantes`, `GET /api/postulantes` | No (reglas) | Funciona (con datos ficticios) |
| `jornadas` | Calendario del joven: días trabajados, horas y ganancia | `GET /api/jornadas?mes=AAAA-MM` | No | Datos ficticios |
| `pasaporte` | Pasaporte de habilidades | `GET /api/pasaporte` | | Esqueleto (el front lo calcula) |
| `medallas` | Medallas por trabajo terminado | `GET /api/medallas` | | Esqueleto (el front lo calcula) |
| `desafios` | 6 desafíos de práctica (uno por área) y el desafío de cada oferta, evaluados con una rúbrica | `GET /api/desafios`, `GET /api/desafios/{id}`, `POST /api/desafios/{id}/evaluar`, `POST /api/desafios/oferta`, `POST /api/desafios/oferta/evaluar` | Sí (DeepSeek da el nivel por criterio; el puntaje lo calcula el backend). Sin IA, plan B por reglas | Funciona (pymes ficticias) |

### Reglas que no usan IA

Estas partes son deterministas a propósito: deciden cosas que afectan a personas, así que tienen que poder explicarse y dar siempre el mismo resultado.

**Match joven → pymes** (`matching/service.py`, `buscar`). Puntaje de 0 a 100:
- Rubro del SII afín según el perfil de la IA: afinidad (0 a 1) × 50.
- Una palabra clave del perfil aparece en la actividad o subrubro de la pyme: +25.
- La pyme está en la misma comuna que el joven: +20.
- Pyme pequeña o mediana con 5 o más trabajadores: +5, porque tiene más capacidad de formar a alguien.
- Como máximo la mitad de la lista puede ser de un mismo rubro, para dar variedad.

Supuesto: el SII dice rubro, tamaño y comuna, pero no vacantes. El match sugiere pymes donde tus habilidades sirven y que ya contratan, no ofertas confirmadas.

**Match vacante → jóvenes** (`matching/service.py`, `candidatos`). Puntaje de 0 a 100:
- Habilidades que pide la vacante y que el joven demostró, según su nivel de 1 a 5: hasta 70. Se comparan por raíces de palabras, con sinónimos («servicio» = «atención») y sin palabras genéricas como «manejo» o «trabajo».
- Misma comuna: +20.
- Tiene habilidades fuertes (nivel 4 o más): hasta +10.
- Nadie se descarta automáticamente: la lista se ordena y la pyme decide.
- `postulantes` usa este mismo puntaje con las 30 personas ficticias. Postula quien puede trabajar los días y el horario de la vacante, y si postuló alguien que busca su primer empleo, siempre queda en la lista.

**Validador legal** (`condiciones/service.py`). Revisa sueldo (mínimo $553.553 proporcional a las horas), jornada (hasta 42 horas semanales, 10 diarias y 6 días), contrato y horario. Si todo cumple, la vacante recibe el sello "Cumple con la normativa laboral". Cada regla cita su fuente en [`docs/base-legal.md`](../docs/base-legal.md).

**Demanda** (`demanda/service.py`). Promedia las ventas por día de la semana. Un día 15% sobre el promedio es día alto y 15% bajo es día bajo. El costo del turno usa el valor hora mínimo ($3.075).

## Cómo se usa (ejemplos)

Con el backend corriendo, lo más fácil es abrir http://localhost:8000/docs y usar "Try it out". Desde la terminal:

```bash
# Primera pregunta de la entrevista
curl -X POST localhost:8000/api/jovenes/entrevista/pregunta \
  -H "Content-Type: application/json" -d '{"respuestas": []}'

# ¿Cumple la ley una vacante de 20 horas por $200.000 al mes? (responde cumple: false y por qué)
curl -X POST localhost:8000/api/condiciones/validar -H "Content-Type: application/json" \
  -d '{"horas_semana": 20, "dias": ["sábado", "domingo"], "horario": "10:00 a 20:00", "pago": 200000, "pago_unidad": "mes", "tipo_contrato": "part-time"}'

# CSV de ventas de la panadería de ejemplo (sirve de plantilla para /api/demanda/analizar)
curl localhost:8000/api/demanda/ejemplos/panaderia
```

## Agregar un módulo

1. Copiar una carpeta de `modules/` (por ejemplo `desafios`) con el nombre nuevo.
2. Cambiar el `prefix` del `APIRouter` en `router.py` a `/api/<nombre>`.
3. Sumar el router en `modules/__init__.py`.
4. Si usa IA, poner el prompt en `modules/<nombre>/prompts/<prompt>.md` y llamarlo con `ia.pedir_json(ia.prompt("<nombre>", "<prompt>"), texto)`. Siempre con una respuesta de respaldo si la IA falla.
5. Anotar los endpoints en [`docs/api.md`](../docs/api.md).

## Vercel

Se despliega junto al frontend con el `vercel.json` de la raíz: `/api/*`, `/docs` y `/openapi.json` llegan a este backend. Las variables van en Settings → Environment Variables del proyecto (`IA_API_KEY` y, si se quiere, `DEMO_MODE`), y después hay que hacer Redeploy. Lo que se guarda en memoria (vacantes publicadas) dura mientras viva la instancia, lo que basta para la demo.
