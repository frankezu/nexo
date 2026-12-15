# Ideas en evaluación

**Línea 2 elegida:** las ideas en juego son 2A a 2D (las de línea 1 quedan como referencia).

Documento completo con ventajas, desventajas y ejemplos de demo en la carpeta de Drive del equipo (01 Idea y alcance).

| Idea | Línea | Resumen |
|---|---|---|
| 1A CV sin experiencia | 1 | El joven cuenta lo que ha hecho y la IA lo traduce a competencias y a un CV. |
| 1B Simulador de entrevistas | 1 | Entrevista simulada con feedback y puntaje. |
| 1C Ruta según tu comuna | 1 | Cruza demanda laboral y cursos gratuitos para recomendar una ruta al empleo. |
| 1D ¿Es digna esta oferta? | 1 | Analiza un aviso y alerta señales de trabajo precario. |
| 2A Primer Talento | 2 | Ayuda a una pyme a contratar a su primer joven: aviso por habilidades, desafío, inducción y subsidios. |
| 2B Jóvenes digitalizan pymes | 2 | Diagnóstico digital de la pyme y micro-trabajos para jóvenes. |
| 2C ¿Cuándo contratar? | 2 | Predice la demanda de la pyme y sugiere contrataciones juveniles en temporada alta. |
| 2D Licitaciones para pymes | 2 | Encuentra licitaciones de Mercado Público que la pyme puede ganar y estima el personal que necesitaría. |

## 2D a fondo: licitaciones para pymes

- **Dato para el pitch:** en el primer semestre de 2026, las empresas de menor tamaño se quedaron con el 32,7% de lo transado en Mercado Público, casi el triple de su peso en la economía (12%). En Compra Ágil ganan el 80,5% del monto. Fuente: ChileCompra, noviembre 2026.
- **API:** gratuita, requiere ticket (se pide con Clave Única en api.mercadopublico.cl), 10.000 consultas diarias. Citar a la Dirección ChileCompra como fuente.
  - Licitaciones: `https://api.mercadopublico.cl/servicios/v1/publico/licitaciones.json?estado=activas&ticket=TICKET`
  - Por fecha `?fecha=ddmmaaaa`, por código `?codigo=...` (detalle completo), por organismo `&CodigoOrganismo=...`.
  - Órdenes de compra: `.../publico/ordenesdecompra.json` (mismos parámetros).
- **Ángulo juvenil:** (1) gana y contrata: estimar personal y generar el aviso para jóvenes; (2) oficio nuevo de "gestor joven de licitaciones"; (3) métrica de empleos que podría generar cada licitación.
- **Riesgos:** las bases vienen en PDF y la API no las entrega; la API puede fallar en la demo (guardar un JSON de respaldo); ya existen buscadores privados.
