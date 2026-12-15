# Contrato de la API

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| GET | /api/health | - | `{ status, demo_mode, modelo, pymes }` | Chequeo de vida |
| GET | /api/comunas | - | `{ comunas: string[] }` | Comunas presentes en el recorte de pymes |
| POST | /api/evaluacion/pregunta | `{ respuestas: [{pregunta, respuesta}] }` | `{ numero, total, fin, pregunta, tipo: "abierta"\|"opcion", opciones[], objetivo, fuente: "fija"\|"ia"\|"respaldo" }` | Con 6 respuestas devuelve `fin: true` |
| POST | /api/evaluacion/perfil | `{ respuestas: [...] }` | `{ resumen, habilidades: [{nombre, tipo, nivel 1-5, evidencia}], rubros: [{rubro, afinidad, por_que}], palabras_clave[], roles[], a_mejorar[], fuente }` | `rubro` es texto exacto del SII |
| POST | /api/match | `{ perfil: {rubros, palabras_clave}, comuna?, limite? }` | `{ total_pymes, pymes: [{rut, razon_social, rubro, actividad, comuna, tamano, trabajadores, puntaje, motivos[]}], nota }` | Puntaje explicado en `backend/README.md` |
