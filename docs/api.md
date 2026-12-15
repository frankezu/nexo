# Contrato de la API

Acordar esto primero para que front y back trabajen en paralelo.

## Ejemplo

`GET /api/health` → `200 { "status": "ok" }`

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| GET | /api/health | - | `{ status, demo_mode, modelo, pymes }` | Chequeo de vida |
| GET | /api/pymes | - | `{ total, fuente }` | Recorte de pymes del SII |
| GET | /api/pymes/comunas | - | `{ comunas: string[] }` | Comunas presentes en el recorte |
| POST | /api/jovenes/entrevista/pregunta | `{ respuestas: [{pregunta, respuesta}] }` | `{ numero, total, fin, pregunta, tipo: "abierta"\|"opcion", opciones[], objetivo, fuente: "fija"\|"ia"\|"respaldo" }` | Con 6 respuestas devuelve `fin: true` |
| POST | /api/jovenes/entrevista/perfil | `{ respuestas: [...] }` | `{ resumen, habilidades: [{nombre, tipo, nivel 1-5, evidencia}], rubros: [{rubro, afinidad, por_que}], palabras_clave[], roles[], a_mejorar[], fuente }` | `rubro` es texto exacto del SII |
| POST | /api/matching/pymes | `{ perfil: {rubros, palabras_clave}, comuna?, limite? }` | `{ total_pymes, pymes: [{rut, razon_social, rubro, actividad, comuna, tamano, trabajadores, puntaje, motivos[]}], nota }` | Puntaje explicado en `backend/README.md` |
| GET | /api/desafios | - | estado del módulo | Esqueleto |
| GET | /api/pasaporte | - | estado del módulo | Esqueleto |
| GET | /api/medallas | - | estado del módulo | Esqueleto |
| GET | /api/vacantes | - | estado del módulo | Esqueleto |
| GET | /api/condiciones | - | estado del módulo | Esqueleto |