# Contrato de la API

Acordar esto primero para que front y back trabajen en paralelo.

## Ejemplo

`GET /api/health` → `200 { "status": "ok" }`

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| GET | /api/health | - | `{ "status": "ok" }` | Chequeo de vida |
| GET | /api/jovenes | - | estado del módulo | Esqueleto: reemplazar por las rutas reales |
| GET | /api/pymes | - | estado del módulo | Esqueleto |
| GET | /api/desafios | - | estado del módulo | Esqueleto. Luego: POST /api/desafios/{id}/evaluar (IA) |
| GET | /api/pasaporte | - | estado del módulo | Esqueleto. Luego: GET /api/pasaporte/{joven_id}, POST feedback |
| GET | /api/medallas | - | estado del módulo | Esqueleto. Medallas de jóvenes y pymes con detalle del trabajo |
| GET | /api/condiciones | - | estado del módulo | Esqueleto. Chequeo según Código del Trabajo |
| GET | /api/vacantes | - | estado del módulo | Esqueleto. Luego: POST /api/vacantes/generar (IA) |
| GET | /api/matching | - | estado del módulo | Esqueleto. Luego: GET /api/matching/vacantes/{id} |
