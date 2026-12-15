# Datos

Solo datos **abiertos o ficticios**. Nunca datos personales reales.

Documentar aquí cada fuente:

| Archivo | Fuente (URL) | Abierto o ficticio | Fecha de descarga | Limpieza / transformación |
|---|---|---|---|---|
| `pymes/pymes_rm.csv` (145.219 filas, 32 MB) | SII, Estadísticas de empresas: `PUB_EMPRESAS_PJ_2025.txt` y `PUB_NOM_ACTECOS.txt` (sii.cl, datos abiertos) | Abierto | 15-12-2026 | `scripts/recortar_sii.py`: Región Metropolitana, vigentes (sin término de giro), persona jurídica comercial, 1 a 49 trabajadores, tramo de ventas 2 a 12 (micro, pequeña, mediana). Rubros con nombre corto, comunas con tildes, código de actividad principal y número de giros. |
| `pymes/resumen_rm.json` (80 KB) | Igual que arriba | Abierto | 15-12-2026 | Conteos de pymes y trabajadores por tamaño, rubro, comuna y comuna × rubro. Para gráficos del front. |
| `pymes/demo_pymes.json` (0,9 MB, 2.094 pymes) | Igual que arriba | Abierto | 15-12-2026 | Hasta 20 pymes por rubro en las 6 comunas con más pymes (Las Condes, Providencia, Santiago, Maipú, Vitacura, Ñuñoa), semilla 2026. Para el front sin backend o el modo demo. |
| `pymes.json` (4 MB, 10.154 pymes) | Igual que arriba | Abierto | 15-12-2026 | Muestra estratificada de `pymes_rm.csv` (proporcional por comuna y rubro, las 52 comunas). Campos `rut` (sin DV), `razon_social`, `rubro`, `subrubro`, `actividad` (textos del SII en mayúsculas, para el cruce habilidad→rubro), `codigo_actividad`, `region`, `comuna`, `tramo_ventas`, `trabajadores`. La carga el backend. |

Los originales del SII pesan ~800 MB: no se versionan. Para regenerar, copiarlos a `data/raw/` y correr `python data/scripts/recortar_sii.py`.

Columnas de las pymes: `rut, razon_social, tamano, tramo_ventas, trabajadores, anio_inicio, rubro, subrubro, actividad, codigo_actividad, n_actividades, comuna, provincia`.

## Fuentes abiertas útiles
- INE: encuestas de empleo (ine.gob.cl)
- Mercado Público / ChileCompra: API de licitaciones y órdenes de compra (chilecompra.cl/api)
- Sence: cursos y programas de capacitación
- datos.gob.cl: portal de datos abiertos del Estado

- `backend/data/demanda/*.csv` (panadería, botillería, almacén): ventas diarias **ficticias** de junio a noviembre 2026, generadas con `data/scripts/generar_demanda_ejemplo.py` (patrón semanal + ruido + feriados). Las jornadas del calendario del joven también son ficticias (`backend/modules/jornadas/service.py`).

Datos ficticios: indicar cómo se generaron (script, LLM, a mano) y guardar el script en `ml/` o `data/`.
