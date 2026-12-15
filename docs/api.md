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
| POST | /api/matching/jovenes | `{ competencias: string[], comuna?, perfiles: [{id, nombre, comuna?, habilidades: [{nombre, nivel}], roles[]}] }` | `{ total_perfiles, jovenes: [{id, nombre, comuna, rol, puntaje, cumple, total, motivos[]}], nota }` | Pyme: habilidades pedidas 70, comuna 20, habilidades fuertes 10. No descarta a nadie |
| POST | /api/postulantes | `{ vacante: {id, titulo?, rol?, competencias[], dias[], horario?}, comuna?, limite? }` | `{ total_postulantes, resumen, postulantes: [{id, nombre, edad, comuna, estudios, experiencia, mensaje, insignias[], primer_empleo, habilidades[], puntaje, cumple, total, calzan: [{competencia, habilidad, nivel}], faltan[], destaca, disponibilidad: {dias[], franja, puede[], cobertura}, motivos[], etiquetas[]}], nota }` | Jóvenes ficticios (`backend/data/postulantes.json`, 30 personas) que postulan a la vacante. Postula quien puede los días y el horario. Mismo puntaje que /api/matching/jovenes. Siempre incluye a alguien que busca su primer empleo si postuló |
| GET | /api/postulantes | - | `{ personas: [...], nota }` | Las 30 personas ficticias |
| GET | /api/desafios | - | `{ desafios: [{id, titulo, area, area_nombre, minutos, pyme: {nombre, tipo, comuna}, rubro, insignias[], criterios[]}], aprobado_desde: 65, nota }` | 6 desafíos de práctica (uno por área) con pymes ficticias, en `backend/data/desafios.json` |
| GET | /api/desafios/{id} | - | `Desafio = { id, titulo, area, area_nombre, minutos, pyme, rubro, situacion, tarea, consejos[], datos?: {titulo, columnas[], filas[][], pie?}, insignias[], rubrica: [{id, criterio, que_mira}] }` | Sin la pauta interna del evaluador |
| POST | /api/desafios/{id}/evaluar | `{ respuesta }` | `Evaluacion = { desafio_id, puntaje 0-100, nivel: "Por mejorar"\|"En camino"\|"Bien"\|"Destacado", aprobado, resumen, criterios: [{id, criterio, nivel 1-4, etiqueta, comentario}], fortalezas[], mejorar[], ejemplo_mejora, insignias[], fuente: "ia"\|"respaldo" }` | La IA da un nivel 1-4 por criterio; el puntaje lo calcula el backend. Aprobado desde 65. Sin IA, reglas por palabras clave. 400 si la respuesta tiene menos de 30 caracteres |
| POST | /api/desafios/oferta | `{ vacante: {id, titulo, pyme, competencias[], tareas[], desafio} }` | `Desafio` | Desafío de una vacante publicada, con rúbrica armada con sus competencias |
| POST | /api/desafios/oferta/evaluar | `{ vacante, respuesta }` | `Evaluacion` | Igual que el anterior, para el desafío de una oferta |
| GET | /api/pasaporte | - | estado del módulo | Esqueleto |
| GET | /api/medallas | - | estado del módulo | Esqueleto |
| POST | /api/vacantes/chat | `{ mensajes: [{rol: "pyme"\|"ia", texto}], borrador?: Vacante }` | `{ respuesta, accion: "conversar"\|"proponer"\|"publicar", vacante: Vacante\|null, sugerencias[], condiciones: Chequeo\|null, fuente: "ia"\|"respaldo" }` | Asistente de la pyme. Sin IA usa un plan B por reglas (ventas bajas → marketing, peak → atención) |
| POST | /api/vacantes | `{ vacante: Vacante, pyme? }` | `Vacante & { id, pyme, publicada, sello, condiciones }` | 422 si falta región, comuna o modalidad, o con `condiciones` si no cumple la ley |
| GET | /api/vacantes | - | `{ vacantes: [...] }` | En memoria del backend. El front guarda las publicadas en localStorage |
| GET | /api/condiciones | - | `{ ingreso_minimo, horas_maximas, horas_parcial, valor_hora_minimo }` | Valores legales usados |
| POST | /api/condiciones/asistente | `{ mensajes: [{rol: "joven"\|"ia", texto}] }` | `{ respuesta, sugerencias[], fuente }` | Asistente de derechos del joven; revisa si una oferta es legal |
| GET | /api/condiciones/temas?rol=pyme\|joven | - | `{ temas: [{id, titulo, resumen, fuente, url}] }` | Base legal en lenguaje simple (ver `docs/base-legal.md`) |
| POST | /api/condiciones/validar | `{ horas_semana, dias[], horario, pago, pago_unidad: "mes"\|"turno", tipo_contrato }` | `Chequeo = { cumple, sello, minimo_legal, costo: {pago, tasa, cotizaciones, total}, reglas: [{id, texto, fuente, estado: "ok"\|"falla", detalle}], nota }` | Sueldo mínimo proporcional, jornada 42 h, contrato y horario. Determinista |

`Vacante = { titulo, rol, resumen, motivo, tareas[], competencias[], horas_semana, dias[], horario, pago, pago_unidad, tipo_contrato, desafio, region, comuna, modalidad: "presencial"|"hibrido"|"remoto" }` (región y comuna con los nombres de `frontend/src/lib/territorio.ts`)

| Método | Ruta | Request | Response | Notas |
|---|---|---|---|---|
| POST | /api/demanda/analizar | `{ csv: "fecha,ventas...", horas_turno?: 6, comuna?, ejemplo? }` | `{ desde, hasta, promedio_diario, semana: [{dia, promedio, indice, nivel, variacion}], dias: [{fecha, valor, nivel}], recomendacion: {dias[], horas_turno, horas_semana, valor_hora, costo_dia, costo_mes, texto, supuestos}, compartir: [{id, nombre, comuna, dias[], choque[]}] }` | Pyme: días con más demanda y cuándo contratar. Sin IA, cálculo determinista. Costo con ingreso mínimo $553.553 / 42 h |
| GET | /api/demanda/ejemplos | - | `{ ejemplos: [{id, nombre, comuna}] }` | CSV ficticios de panadería, botillería y almacén |
| GET | /api/demanda/ejemplos/{id} | - | CSV (texto) | Sirve de plantilla |
| GET | /api/jornadas?mes=AAAA-MM | - | `{ mes, ficticio, jornadas: [{fecha, pyme, horas, valor_hora, ganancia, estado}], totales: {dias, horas, ganado, por_pagar, programado, por_pyme[]} }` | Calendario del joven. Por ahora datos ficticios |
