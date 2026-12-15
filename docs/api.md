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
| GET | /api/desafios | - | estado del módulo | Esqueleto |
| GET | /api/pasaporte | - | estado del módulo | Esqueleto |
| GET | /api/medallas | - | estado del módulo | Esqueleto |
| GET | /api/vacantes | - | estado del módulo | Esqueleto |
| GET | /api/condiciones | - | estado del módulo | Esqueleto || POST | /api/demanda/analizar | `{ csv: "fecha,ventas...", horas_turno?: 6, comuna?, ejemplo? }` | `{ desde, hasta, promedio_diario, semana: [{dia, promedio, indice, nivel, variacion}], dias: [{fecha, valor, nivel}], recomendacion: {dias[], horas_turno, horas_semana, valor_hora, costo_dia, costo_mes, texto, supuestos}, compartir: [{id, nombre, comuna, dias[], choque[]}] }` | Pyme: días con más demanda y cuándo contratar. Sin IA, cálculo determinista. Costo con ingreso mínimo $553.553 / 42 h |
| GET | /api/demanda/ejemplos | - | `{ ejemplos: [{id, nombre, comuna}] }` | CSV ficticios de panadería, botillería y almacén |
| GET | /api/demanda/ejemplos/{id} | - | CSV (texto) | Sirve de plantilla |
| GET | /api/jornadas?mes=AAAA-MM | - | `{ mes, ficticio, jornadas: [{fecha, pyme, horas, valor_hora, ganancia, estado}], totales: {dias, horas, ganado, por_pagar, programado, por_pyme[]} }` | Calendario del joven. Por ahora datos ficticios |
