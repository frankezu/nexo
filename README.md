# Hackatón 2026

> **Idea en una frase:** _(completar: qué problema resolvemos y para quién)_

## Problema
_(Describe el problema en 2 o 3 líneas.)_

## Solución (MVP)
_(Qué hace la demo, en 3 bullets como máximo.)_
- 
- 
- 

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
frontend/   Interfaz de usuario
backend/    API y base de datos
ml/         Modelos, prompts y lógica principal
docs/       Decisiones, pitch y notas
.env.example  Variables de entorno de ejemplo (copiar a .env)
```

## Cómo correrlo

```bash
# 1. Variables de entorno
cp .env.example .env   # y completa los valores

# 2. Backend
cd backend
# (completar: instalar dependencias y comando para levantar)

# 3. Frontend
cd frontend
# (completar: instalar dependencias y comando para levantar)
```

## Forma de trabajo
- Una rama por persona o por funcionalidad (`feat/login`, `fix/api-error`).
- PRs cortos y merge a `main` varias veces al día.
- `main` siempre tiene que funcionar.
- Primero acordamos el contrato de la API (ver `docs/api.md`) para que front y back avancen en paralelo con datos falsos.
