# Registro de decisiones

Anota cada decisión importante en una línea: qué se decidió, por qué y quién.

| Hora | Decisión | Por qué | Quién |
|---|---|---|---|
| 10:00 | Estructura del repo y carpeta de Drive | Partir ordenados | Equipo |
| 11:00 | Línea elegida: 2. Pymes que generan empleo | Afinidad con el Hub y el dato del 48%, más viabilidad | Equipo |
| | Idea elegida: _(completar, ver docs/ideas.md)_ | | |
| | Tecnologías: _(completar)_ | | |
| | Flujo de la demo: _(completar)_ | | |

## Horario del día
| Hora | Qué |
|---|---|
| 10:00 a 10:30 | Elegir idea y flujo de la demo |
| 10:30 a 13:30 | Construir |
| 13:30 a 14:30 | Integrar y dejar la demo estable |
| 14:30 | Congelar funcionalidades |
| 14:30 a 15:30 | README, ensayo del pitch (4 min) y video de respaldo |

## Alcance del MVP
**Dentro (lo que se ve en la demo de 1 minuto):**
- 

**Fuera (solo si sobra tiempo):**
- 

**Diseño (15-dic, 12:55):**
- Estilo E "Bloques rectos": esquinas rectas, borde 2px ink, sombra dura. Paleta café (13:05, adaptada de la foto de Franco): terracota #A13A1E (pyme), porcelana #88B8CE (joven), miel #F1C166 (logros), espresso #542916 (marca), eau trouble #B79858 (detalles), fondo nuage de lait #FBF6EA, texto #3A1D10.
- El color del rol va solo en el header y en el botón principal (`<html data-rol>`); el fondo de la página es el mismo para todos.
- Letras: Schibsted Grotesk (títulos y logo) + Hanken Grotesk (texto). Logo "Cruce" (14:05): la misma X del fondo, un trazo noir (joven) y uno cherry (pyme) cruzados, también como la X de NEXO. Grande en la portada con la leyenda joven/pyme. SVG en `frontend/public/marca/`.
- Logo "Curvas entrelazadas" y paleta suavizada (14:20): la X del logo ahora son dos trazos curvos con puntas redondas que se cruzan entrelazados (pyme por delante), para que se lea como conexión y no como rechazo. Lo eligió Franco entre 4 formas. Paleta más pastel: joven humo #6B6164, pyme rosewood #B0444C, marca #7D2B33, ink #2B2426, joven-soft #E2DCDB, pyme-soft #F3E0DF. Fondo cotton #EDEBDD y logro #D6D0B4 se mantienen.
- Logo "Eslabones" (14:20, lo eligió Franco entre 4): dos anillos enlazados (humo joven, rosewood pyme) + "nexo" en minúsculas con Sora 600 (Franco eligió la 7 de 8 letras, 14:27; antes Nunito 900). La X curva entrelazada pasa a ser solo el fondo (components/marca/XCurva.tsx).
- La X de fondo (noir joven + cherry pyme cruzados) en la esquina inferior derecha de cada pantalla. Header y footer toman el tono del rol (footer maroon neutro, noir joven, cherry pyme). Móvil primero, quiebre en 640px.
