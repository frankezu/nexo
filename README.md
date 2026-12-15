# Hackatón Samsung Innovation Campus 2026

> **Estado:** eligiendo idea. Completar las secciones marcadas con _(completar)_ cuando el equipo decida.

## Desafío

**Tecnología al servicio de la empleabilidad juvenil.** ¿Cómo podemos usar IA, datos y tecnología para que más jóvenes en Chile consigan, creen o mantengan un trabajo digno?

- 24,4% de desocupación en jóvenes de 15 a 24 años, 2,5 veces la tasa nacional (INE, julio a septiembre 2026).
- 48% del empleo del país está en micro, pequeñas y medianas empresas.

**Línea elegida:** 2. Pymes que generan empleo. ¿Cómo podemos fortalecer a las pymes, con más demanda y nuevas formas de producir, para que generen más y mejores oportunidades laborales para jóvenes?

**Idea:** _(en definición, ver [`docs/ideas.md`](docs/ideas.md))_ · **Tecnologías:** _(por definir)_

Más contexto en [`docs/desafio.md`](docs/desafio.md) y opciones en [`docs/ideas.md`](docs/ideas.md).

## Problema
_(completar: el problema en 2 o 3 líneas, con un dato y su fuente.)_

## Usuario
_(completar: quién es, qué edad o tipo de empresa, dónde está y qué le duele. Incluir la evidencia: dato, entrevista o experiencia propia.)_

## Solución
_(completar: qué hace el prototipo, en 3 bullets como máximo.)_
- 
- 
- 

## Impacto
_(completar: cuántos jóvenes podría ayudar, con un dato, y qué cambia para ellos: conseguir, crear o mantener un trabajo.)_

## Uso de IA y datos
_(completar: qué modelo o técnica se usa, para qué, y por qué es el centro de la solución.)_

| Componente | Qué hace | Tecnología |
|---|---|---|
| | | |

## Datos y privacidad
- Solo usamos datos **abiertos o ficticios**. Cada fuente está documentada en [`data/README.md`](data/README.md), con cómo se limpió e integró.
- En la vida real: _(completar: consentimiento, datos mínimos, anonimización, no enviar datos personales al modelo sin necesidad, derecho a borrar.)_

## Cómo ejecutarlo

```bash
# 1. Variables de entorno
cp .env.example .env   # y completar los valores

# 2. Backend
cd backend
# (completar: instalar dependencias y comando para levantar)

# 3. Frontend
cd frontend
# (completar: instalar dependencias y comando para levantar)
```

## Viabilidad
_(completar: quién lo usa, quién lo paga o sostiene y cuál sería el primer paso para implementarlo.)_

## Equipo

| Rol | Persona | Responsabilidades |
|---|---|---|
| Líder / producto | _(nombre)_ | Alcance, prioridades, pitch |
| Backend | _(nombre)_ | API, base de datos, integraciones |
| Frontend | _(nombre)_ | Interfaz y experiencia de usuario |
| Datos / IA | _(nombre)_ | Modelos, prompts, lógica principal |
| Diseño + demo | _(nombre)_ | Mockups, presentación, video, QA final |

## Estructura del repositorio

```
frontend/     Interfaz de usuario
backend/      API y lógica del servidor
ml/           Modelos, prompts y análisis de datos
data/         Datos abiertos o ficticios, con sus fuentes
docs/         Desafío, ideas, decisiones, contrato de API, pitch y notas
.env.example  Variables de entorno de ejemplo (copiar a .env)
```

## Forma de trabajo
- Una rama por persona o funcionalidad (`feat/...`), PRs cortos y merge a `main` seguido. `main` siempre funciona.
- Primero acordamos el contrato de la API ([`docs/api.md`](docs/api.md)) para que front y back avancen en paralelo con datos falsos.
- Todo el equipo tiene que poder explicar el código, aunque se haya escrito con ayuda de IA.
