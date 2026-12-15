# IA de NEXO: modelo, prompts y plan B

Esta carpeta documenta la parte de IA. El código que llama al modelo vive en el backend (`backend/core/ia.py`) y cada prompt vive junto al módulo que lo usa, para que la API y su prompt cambien juntos. Aquí está qué modelo se usa, para qué, cómo se prueba y qué pasa si falla.

Dueño: _(nombre)_

## Qué modelo y por qué

| | |
|---|---|
| Proveedor | **DeepSeek**, con su API compatible con OpenAI |
| Modelo | `deepseek-flash` (variable `IA_MODELO`) |
| Por qué | Responde bien en español y es muy barato: cerca de 0,0005 USD por mensaje. Con 2,5 USD de saldo alcanza para miles de mensajes en la demo. |
| Cómo se llama | Una petición HTTP con `httpx` a `/chat/completions`, sin SDK (`backend/core/ia.py`, función `pedir_json`) |
| Modo JSON | `response_format: json_object`: el modelo siempre responde un JSON con un esquema fijo que el frontend sabe pintar |
| Límites | `max_tokens` 1200 por llamada (tope de gasto), timeout de 55 segundos, y el "modo pensamiento" apagado porque es más lento y caro |
| Cambiar de proveedor | Cualquier API compatible con OpenAI sirve cambiando `IA_BASE_URL`, `IA_MODELO` e `IA_API_KEY`, sin tocar código |

La key solo existe en el servidor (variable de entorno). Nunca está en el código ni llega al navegador.

## Dónde se usa la IA

| Uso | Prompt | Endpoint | Temperatura | Qué devuelve |
|---|---|---|---|---|
| Siguiente pregunta de la entrevista (preguntas 3 a 6) | [`backend/modules/jovenes/prompts/pregunta.md`](../backend/modules/jovenes/prompts/pregunta.md) | `POST /api/jovenes/entrevista/pregunta` | 0,7 (más variedad) | `{pregunta, tipo, opciones, objetivo}` |
| Perfil de habilidades al terminar la entrevista | [`backend/modules/jovenes/prompts/perfil.md`](../backend/modules/jovenes/prompts/perfil.md) | `POST /api/jovenes/entrevista/perfil` | 0,3 (más estable) | Habilidades con nivel y evidencia, rubros del SII con afinidad, palabras clave, roles y qué mejorar |
| Asistente IA de la pyme | [`backend/modules/vacantes/prompts/asistente.md`](../backend/modules/vacantes/prompts/asistente.md) + base legal | `POST /api/vacantes/chat` | 0,5 | Respuesta, acción (conversar, proponer o publicar), vacante y sugerencias |
| Asistente "Mis derechos" del joven | [`backend/modules/condiciones/prompts/joven.md`](../backend/modules/condiciones/prompts/joven.md) + base legal | `POST /api/condiciones/asistente` | 0,4 | Respuesta y sugerencias |

Los dos asistentes reciben la misma **base legal** (`backend/modules/condiciones/conocimiento.py`, explicada en [`docs/base-legal.md`](../docs/base-legal.md)) y tienen la instrucción de responder a partir de ella.

El prompt del perfil recibe la lista exacta de rubros del SII y pide palabras clave en mayúsculas sin tildes. Así la salida de la IA se puede cruzar directo con la base de pymes, sin otra llamada a la IA.

## Dónde NO se usa IA, y por qué

El match, el validador legal, la demanda y los postulantes son **reglas deterministas** en el backend. Deciden cosas que afectan a personas (a quién se muestra primero y si un empleo es legal), así que tienen que dar siempre el mismo resultado y poder explicar cada punto. La IA traduce lenguaje a datos estructurados y las reglas deciden con esos datos. Las fórmulas están en [`backend/README.md`](../backend/README.md#reglas-que-no-usan-ia).

## Plan B si la IA falla

Sin key, con `DEMO_MODE=true` o si DeepSeek no responde, la demo no se corta:

| Uso | Qué pasa sin IA |
|---|---|
| Preguntas de la entrevista | Usa 4 preguntas de respaldo escritas a mano (`PREGUNTAS_RESPALDO` en `jovenes/router.py`) |
| Perfil | En modo demo devuelve `backend/data/demo/perfil.json`. Si hay key pero la IA falla, responde error 502 |
| Asistente de la pyme | Un plan B por reglas reconoce los dos casos de la demo (ventas bajas y peak de demanda) y los ajustes de horas, días y pago |
| Mis derechos | Responde por temas de la base legal |

Cada respuesta trae `fuente: "ia"`, `"respaldo"` o `"demo"` para saber de dónde vino.

## Cómo probar un prompt

1. Correr el backend con la key (ver [`backend/README.md`](../backend/README.md)) y confirmar en http://localhost:8000/api/health que `demo_mode` es `false`.
2. Editar el `.md` del prompt. Con `--reload` el cambio se toma en el siguiente pedido.
3. Probarlo desde http://localhost:8000/docs o con curl:

```bash
curl -X POST localhost:8000/api/jovenes/entrevista/perfil -H "Content-Type: application/json" -d '{
  "respuestas": [
    {"pregunta": "¿Qué has estudiado?", "respuesta": "4° medio técnico en administración"},
    {"pregunta": "¿Has trabajado alguna vez?", "respuesta": "Atendí el almacén de mi familia los fines de semana y vendo ropa por Instagram"}
  ]
}'
```

Reglas para escribir prompts: pedir siempre la salida en JSON con un esquema fijo, escribir en español de Chile, pedir evidencia en vez de inventar, y nunca incluir nombre, RUT ni contacto de la persona en lo que se envía al modelo.

Esta carpeta no tiene scripts todavía. Si se agregan pruebas o notebooks, van aquí y no deben subir keys ni datos personales (usar variables de entorno).
