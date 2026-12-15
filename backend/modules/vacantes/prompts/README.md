# Prompts del módulo vacantes

- `asistente.md`: instrucciones del Asistente IA de la pyme. Se le agrega la base legal de `modules/condiciones/conocimiento.py` y lo usa `service.py` en `POST /api/vacantes/chat`.

Se cargan con `core.ia.prompt("vacantes", "<nombre>")`. Pedir siempre la salida en JSON con un esquema fijo. Si la IA falla, `service.py` responde con un plan B por reglas. Ver [`ml/README.md`](../../../../ml/README.md).
