# Datos de NEXO

Solo usamos **datos abiertos o ficticios**. Nunca datos personales reales. Esta carpeta tiene los datos abiertos del SII ya limpios y los scripts que los generan. Los datos que usa el backend en producción están copiados en `backend/data/`, porque Vercel solo empaqueta esa carpeta.

## Qué hay y de dónde viene

### Datos abiertos (reales)

| Archivo | Fuente | Fecha de descarga | Limpieza y transformación |
|---|---|---|---|
| `pymes/pymes_rm.csv` (145.219 filas, 32 MB) | SII, Estadísticas de empresas: `PUB_EMPRESAS_PJ_2025.txt` y `PUB_NOM_ACTECOS.txt` (sii.cl, datos abiertos) | 15-12-2026 | `scripts/recortar_sii.py`: Región Metropolitana, vigentes (sin término de giro), persona jurídica comercial, 1 a 49 trabajadores, tramo de ventas 2 a 12 (micro, pequeña y mediana). Rubros con nombre corto, comunas con tildes, código de actividad principal y número de giros. |
| `pymes/resumen_rm.json` (80 KB) | Igual que arriba | 15-12-2026 | Conteos de pymes y trabajadores por tamaño, rubro, comuna y comuna × rubro. Para gráficos. |
| `pymes/demo_pymes.json` (0,9 MB, 2.094 pymes) | Igual que arriba | 15-12-2026 | Hasta 20 pymes por rubro en las 6 comunas con más pymes (Las Condes, Providencia, Santiago, Maipú, Vitacura, Ñuñoa), semilla 2026. Para un front sin backend. |
| `pymes.json` (4 MB, 10.154 pymes) y su copia `backend/data/pymes.json` | Igual que arriba | 15-12-2026 | Muestra estratificada de `pymes_rm.csv` (proporcional por comuna y rubro, las 52 comunas). Campos `rut` (sin dígito verificador), `razon_social`, `rubro`, `subrubro`, `actividad` (textos del SII en mayúsculas, para el cruce habilidad → rubro), `codigo_actividad`, `region`, `comuna`, `tramo_ventas`, `trabajadores`. **Es la que usa el backend para el match.** |
| `frontend/src/lib/territorio.ts` | División Político Administrativa de Chile, paquete npm `dpacl` (licencia MIT) | 15-12-2026 | 16 regiones y 346 comunas, de norte a sur, para el selector de región y comuna. |

Columnas de `pymes_rm.csv`: `rut, razon_social, tamano, tramo_ventas, trabajadores, anio_inicio, rubro, subrubro, actividad, codigo_actividad, n_actividades, comuna, provincia`.

Las razones sociales son de personas jurídicas (empresas) y el SII las publica como datos abiertos. No hay datos de personas naturales.

### Datos ficticios

| Archivo | Qué es | Cómo se generó |
|---|---|---|
| `backend/data/demanda/*.csv` (panadería, botillería, almacén) | Ventas diarias de junio a noviembre 2026, columnas `fecha,ventas` | `scripts/generar_demanda_ejemplo.py`: patrón semanal distinto por pyme, ruido aleatorio y feriados |
| `backend/data/postulantes.json` | 30 jóvenes ficticios con habilidades, disponibilidad e insignias, que postulan a las vacantes de la demo | Personas inventadas para la demo (PR 18 de Hugo) |
| `backend/data/demo/perfil.json` | Perfil de respaldo cuando no hay IA (plan B) | Escrito a mano con el formato que devuelve la IA |
| Jornadas del calendario del joven | Días trabajados, horas y pago | Generadas en código, sin azar entre recargas (`backend/modules/jornadas/service.py`) |
| Nombres de pymes de ejemplo (Panadería Don Lucho, Almacén Las Rosas, Botillería La Esquina) | Casos ilustrativos | Inventados |

## Cómo regenerar los datos

Los scripts usan Python 3.12 o más. `recortar_sii.py` necesita pandas, que no está en el backend porque el backend no lo usa:

```bash
pip install pandas
```

**Pymes del SII.** Los originales pesan cerca de 800 MB y no se suben al repo. Se descargan desde sii.cl (Estadísticas de empresas, personas jurídicas), se copian a `data/raw/` y se corre desde la raíz del repo:

```bash
python data/scripts/recortar_sii.py            # o: python data/scripts/recortar_sii.py <carpeta_con_los_txt>
cp data/pymes.json backend/data/pymes.json     # para que el backend use la versión nueva
```

**Ventas ficticias** (no necesita pandas):

```bash
python data/scripts/generar_demanda_ejemplo.py backend/data/demanda
```

## Cómo se usan

- `backend/modules/pymes/service.py` carga `backend/data/pymes.json` una sola vez y lo normaliza (sin tildes, en mayúsculas) para que el match compare textos rápido.
- `backend/modules/matching/service.py` cruza el perfil del joven con los rubros y actividades del SII.
- `backend/modules/demanda/service.py` lee los CSV de ventas, o el que sube la pyme.

**Supuesto importante:** el SII dice a qué se dedica cada pyme, su tamaño y su comuna, pero no si tiene vacantes. El match sugiere pymes donde tus habilidades sirven, no ofertas confirmadas.

## Otras fuentes abiertas útiles

- INE: encuestas de empleo (ine.gob.cl)
- Mercado Público / ChileCompra: API de licitaciones y órdenes de compra (chilecompra.cl/api)
- Sence: cursos y programas de capacitación
- datos.gob.cl: portal de datos abiertos del Estado

Para agregar una fuente: sumarla a la tabla de arriba con su URL, fecha y limpieza. Si es ficticia, decir cómo se generó (script, LLM o a mano) y guardar el script en `data/scripts/`.
