# Contrato de la API

Acordar esto primero para que front y back trabajen en paralelo.

## Ejemplo

`GET /api/health` → `200 { "status": "ok" }`

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| GET | /api/health | - | `{ "status": "ok" }` | Chequeo de vida |
| POST | /api/jovenes/entrevista/pregunta | `{ respuestas: [{pregunta, respuesta}] }` | `{ numero, total, fin, pregunta, tipo: "abierta"\|"opcion", opciones[], objetivo, fuente: "fija"\|"ia"\|"respaldo" }` | 2 preguntas fijas + 4 de la IA. Con 6 respuestas devuelve `fin: true` |
| POST | /api/jovenes/perfil | `{ respuestas: [...] }` | `{ resumen, habilidades: [{nombre, tipo, nivel 1-5, evidencia}], rubros: [{rubro, afinidad, por_que}], palabras_clave[], roles[], a_mejorar[], fuente }` | `rubro` es texto exacto del SII |
| GET | /api/pymes | - | `{ total, fuente }` | Pymes reales del SII cargadas (`backend/data/pymes.json`) |
| GET | /api/pymes/comunas | - | `{ comunas: string[] }` | Comunas del recorte |
| GET | /api/desafios | - | estado del módulo | Esqueleto. Luego: POST /api/desafios/{id}/evaluar (IA) |
| GET | /api/pasaporte | - | estado del módulo | Esqueleto. Luego: GET /api/pasaporte/{joven_id}, POST feedback |
| GET | /api/medallas | - | estado del módulo | Esqueleto. Medallas de jóvenes y pymes con detalle del trabajo |
| GET | /api/condiciones | - | estado del módulo | Esqueleto. Chequeo según Código del Trabajo |
| GET | /api/vacantes | - | estado del módulo | Esqueleto. Luego: POST /api/vacantes/generar (IA) |
| GET | /api/matching | - | estado del módulo | Esqueleto. Luego: GET /api/matching/vacantes/{id} |
| POST | /api/matching/pymes | `{ perfil: {rubros, palabras_clave}, comuna?, limite? }` | `{ total_pymes, pymes: [{rut, razon_social, rubro, actividad, comuna, tamano, trabajadores, puntaje, motivos[]}], nota }` | Joven → pymes del SII. Puntaje en `backend/README.md` |
