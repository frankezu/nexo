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
# Backend (FastAPI) en http://localhost:8000, docs en /docs
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (React + Vite) en http://localhost:5173, en otra terminal
cd frontend
npm install
npm run dev
```

Despliegue: un solo proyecto de Vercel desde la raíz del repo. El archivo [`vercel.json`](vercel.json) usa Vercel Services: `/api/*` va al backend y todo lo demás al frontend, con una sola URL. Detalle en [`docs/stack.md`](docs/stack.md).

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

Todo es modular: cada funcionalidad es un módulo en el backend y otro en el frontend, con el mismo nombre.

| Módulo | Backend `backend/modules/` | Frontend `frontend/src/modules/` |
|---|---|---|
| Perfil del joven y descubrimiento | `jovenes` | `jovenes` |
| Perfil de la pyme | `pymes` | `pymes` |
| Desafíos evaluados con IA | `desafios` | `desafios` |
| Pasaporte de habilidades | `pasaporte` | `pasaporte` |
| Medallas por trabajos hechos (joven y pyme) | `medallas` | `medallas` |
| Condiciones laborales según normativa chilena | `condiciones` | `condiciones` |
| Vacantes en lenguaje simple con IA | `vacantes` | `vacantes` |
| Matching explicable | `matching` | `matching` |

```
frontend/     React + Vite + TypeScript + Tailwind + shadcn/ui
backend/      FastAPI: core/ (config, store, IA) y modules/
ml/           Pruebas de prompts y análisis de datos
data/         Fuentes de datos abiertos o ficticios, documentadas
docs/         Desafío, ideas, stack, decisiones, contrato de API, pitch y notas
.env.example  Variables de entorno de ejemplo (copiar a .env)
```

## Forma de trabajo
- Una rama por persona o funcionalidad (`feat/...`), PRs cortos y merge a `main` seguido. `main` siempre funciona.
- Primero acordamos el contrato de la API ([`docs/api.md`](docs/api.md)) para que front y back avancen en paralelo con datos falsos.
- Todo el equipo tiene que poder explicar el código, aunque se haya escrito con ayuda de IA.
