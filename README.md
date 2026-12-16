<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="frontend/public/marca/nexo-logo-negativo.svg">
    <img src="frontend/public/marca/nexo-logo-color.svg" alt="NEXO" width="320">
  </picture>
</p>

# NEXO: la primera experiencia laboral, verificada por una pyme

> Proyecto desarrollado para la **Hackathon 2026 de Samsung Innovation Campus Chile** (15 de diciembre de 2026, Hub Metropolitano, Santiago).
> Desafío: *Tecnología al servicio de la empleabilidad juvenil* · **Línea 2: Pymes que generan empleo**

**Integrantes del equipo**

- Franco Bernal
- Hugo Palomino
- Paula Enríquez
- Felipe Romero
- Ariel Leiva

NEXO conecta a pymes que necesitan una mano con jóvenes de 18 a 24 años que no tienen CV ni experiencia. La pyme describe su problema en palabras simples y la IA le arma un empleo juvenil que cumple la ley. El joven responde una entrevista conversada y la IA descubre sus habilidades. Un match explicable los junta. Cada trabajo terminado deja una medalla que da la pyme, y esa medalla es la experiencia que hoy le falta al joven para conseguir el siguiente trabajo.

**Demo en vivo:** https://hackaton2026-gamma.vercel.app (la API se prueba en https://hackaton2026-gamma.vercel.app/docs)

---

## Problema

- En Chile, el 24,4% de los jóvenes de 15 a 24 años que buscan trabajo no lo encuentra, 2,5 veces la tasa nacional (INE, julio a septiembre 2026).
- El 48% del empleo del país está en micro, pequeñas y medianas empresas. Son quienes más podrían dar un primer trabajo.
- El círculo se cierra solo: **sin experiencia no te contratan, y sin trabajo no hay experiencia.** El CV no sirve para alguien que nunca ha trabajado formalmente.
- Del otro lado, la pyme no sabe cuándo le conviene contratar, cuánto le cuesta de verdad ni qué contrato hacer, y no tiene tiempo para filtrar postulantes.

## Usuario

| | Quién es | Qué le duele |
|---|---|---|
| **Joven** | 18 a 24 años, Región Metropolitana, sin experiencia formal ni CV. Puede tener experiencia informal (negocio familiar, ventas por redes, voluntariado). | No sabe qué habilidades tiene ni cómo demostrarlas. No conoce sus derechos laborales y le ofrecen trabajos informales. |
| **Pyme** | Micro o pequeña empresa de la Región Metropolitana. Hay 145.219 pymes vigentes de 1 a 49 trabajadores (SII, 2025). Ejemplos de la demo: panadería, botillería, almacén. | Le faltan manos en días peak o le bajan las ventas, pero no sabe qué puesto crear, cuánto cuesta ni si está cumpliendo la ley. |

Evidencia: datos del INE y del SII citados arriba. Los casos de la demo (Camila, Panadería Don Lucho) son **ilustrativos**.

## Solución

1. **La pyme cuenta su problema y la IA le arma el empleo.** El Asistente IA conversa sobre el negocio ("el sábado no damos abasto"), propone un puesto juvenil y lo publica solo si pasa el validador legal (sueldo mínimo, 42 horas, contrato). Con un CSV de ventas, NEXO le muestra qué días conviene contratar y cuánto cuesta.
2. **El joven descubre sus habilidades sin CV.** Una entrevista de 6 preguntas que se adapta a sus respuestas arma un perfil con habilidades y la evidencia de cada una. También tiene un asistente de derechos laborales que revisa si una oferta es legal.
3. **Match explicable y medallas.** El puntaje de 0 a 100 dice el porqué de cada punto. Cada trabajo deja una medalla verificada por la pyme en el pasaporte del joven, y la pyme gana la insignia de "Pyme formadora".

**Qué nos diferencia:** NEXO no vende habilidades, crea experiencia. El ciclo es: la pyme crea un puesto, hay match, el joven trabaja, gana una medalla y sube de nivel. A su vez, la pyme se vuelve formadora, accede a apoyo y abre más puestos.

## Impacto

Si solo el 1% de las 145.219 pymes de la Región Metropolitana con 1 a 49 trabajadores (SII) crea un puesto juvenil con NEXO, son **más de 1.400 primeros empleos**, cada uno con una medalla que el joven puede mostrar en el siguiente. Es una estimación para dimensionar, no una meta medida.

## Uso de IA y datos

La IA está donde hay lenguaje natural: entender a una pyme o a un joven que escribe como habla. Las decisiones que afectan a personas (el puntaje del match y si un empleo es legal) son **reglas deterministas y explicables**, para que se puedan auditar y repetir.

| Componente | Qué hace | Tecnología | Módulo |
|---|---|---|---|
| Entrevista adaptativa | Genera las preguntas 3 a 6 según lo que respondió el joven y arma su perfil: habilidades con evidencia, rubros del SII afines y palabras clave | IA: DeepSeek `deepseek-flash` en modo JSON | `jovenes` |
| Asistente IA de la pyme | Conversa sobre el negocio, propone un empleo juvenil, arma la vacante y responde dudas legales | IA + base legal con fuentes. Plan B por reglas si no hay IA | `vacantes` |
| Mis derechos (joven) | Responde dudas laborales y revisa si una oferta cumple la ley | IA + la misma base legal. Plan B por temas | `condiciones` |
| Validador legal | Revisa sueldo, jornada, contrato y horario, y da el sello "Cumple con la normativa laboral" | Reglas con fuente (Código del Trabajo, Ley 21.830, Ley 21.561) | `condiciones` |
| Matching explicable | Cruza el perfil del joven con 10.154 pymes reales y ordena jóvenes para una vacante | Puntaje determinista de 0 a 100 con motivos | `matching` |
| Demanda de la pyme | Lee ventas diarias y dice qué días están sobre el promedio y cuánto costaría un turno | Estadística simple (promedio por día de la semana) | `demanda` |
| Datos de pymes | Recorte de la base pública de empresas del SII | Datos abiertos, limpiados con pandas | `pymes`, [`data/`](data/README.md) |

Detalle del modelo, los prompts y el plan B en [`ml/README.md`](ml/README.md).

## Datos y privacidad

- Solo usamos **datos abiertos o ficticios**. Las pymes son reales y vienen de la base pública del SII (personas jurídicas). Las ventas diarias, las jornadas y los 30 postulantes de la demo son ficticios. Cada fuente y cómo se limpió está en [`data/README.md`](data/README.md).
- En el prototipo no hay cuentas ni base de datos. El perfil del joven, las vacantes y las postulaciones se guardan en el navegador (`localStorage`). El backend solo los recibe para calcular y no los guarda.
- A la IA solo se envían las respuestas de la entrevista o del chat, sin nombre, RUT ni contacto. La API key vive en el servidor y nunca llega al navegador.
- **En la vida real:** consentimiento explícito al crear la cuenta; datos mínimos (habilidades y comuna, sin foto, edad exacta ni CV); anonimizar antes de enviar a la IA; el joven decide qué pyme ve su perfil; derecho a ver, corregir y borrar sus datos, como pide la Ley 21.719 de protección de datos personales; servidores con cifrado y registro de accesos.

## Cómo ejecutarlo

**Requisitos:** Python 3.12 o más, Node.js 20.19 o 22.12 o más, y git. La key de DeepSeek es **opcional**: sin ella todo funciona en modo demo con respuestas de respaldo.

```bash
git clone https://github.com/frankezu/hackaton2026.git
cd hackaton2026
```

**1. Backend (FastAPI)** en http://localhost:8000, con la documentación interactiva en http://localhost:8000/docs

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # en Windows: .venv\Scripts\activate
pip install -r requirements.txt
export IA_API_KEY=sk-...           # opcional. En Windows PowerShell: $env:IA_API_KEY="sk-..."
uvicorn main:app --reload --port 8000
```

El backend lee las variables del entorno, no del archivo `.env`. Por eso la key se exporta antes de correr uvicorn. Para comprobarlo, abre http://localhost:8000/api/health: `"demo_mode": false` significa que la IA está activa.

**2. Frontend (React + Vite)** en http://localhost:5173, en otra terminal

```bash
cd frontend
npm install
npm run dev
```

Vite manda todas las llamadas a `/api` al backend del puerto 8000, así que tienen que estar los dos corriendo.

**Despliegue:** un solo proyecto de Vercel desde la raíz del repo. [`vercel.json`](vercel.json) usa Vercel Services: `/api/*`, `/docs` y `/openapi.json` van al backend y todo lo demás al frontend, en una sola URL. La key va en Vercel, en Settings → Environment Variables → `IA_API_KEY`. Cada push a `main` se publica solo.

### Cómo probarlo (flujo de la demo)

En la portada elige **Soy pyme** o **Soy joven**. El ícono de cuenta, arriba a la derecha, cambia de lado sin contraseña.

**Como pyme**
1. **Asistente IA** (`/pyme/vacantes/nueva`): escribe "tengo problemas de ventas" o "el sábado no damos abasto con la atención". El asistente propone un empleo. Prueba "le pago 15 lucas" para ver cómo lo frena el validador legal. Cuando cumple, publícalo.
2. **Ver jóvenes con match**: los postulantes (ficticios) ordenados por compatibilidad, con el porqué de cada uno y sus días disponibles. La pyme elige a quién contratar.
3. **Demanda** (`/pyme/demanda`): elige la panadería de ejemplo o sube un CSV con `fecha,ventas` y mira qué días conviene contratar.

**Como joven**
1. **Descubrir** (`/joven/descubrir`): responde las 6 preguntas y recibe tu perfil de habilidades con pymes reales que calzan contigo.
2. **Ofertas** (`/joven/ofertas`): postula a la vacante que publicó la pyme.
3. **Pasaporte** (`/joven/pasaporte`): habilidades, nivel y medallas.
4. **Asistente IA** (`/joven/derechos`): pregunta "¿me pueden pagar menos del mínimo por ser joven?" o pega una oferta para revisarla.

**Plan B:** si falla la IA o internet, el backend usa respuestas de respaldo (`DEMO_MODE=true` lo fuerza) y se puede correr todo local con los comandos de arriba.

## Viabilidad

- **Quién lo usa:** pymes de la Región Metropolitana y jóvenes de 18 a 24 años que buscan su primer trabajo.
- **Quién lo sostiene:** es una propuesta, no un acuerdo. La idea es operar junto a quienes ya conectan pymes y jóvenes, como las OMIL municipales, Sercotec y Sence. La insignia "Pyme formadora" puede ser el requisito para acceder a apoyos como el Subsidio Unificado al Empleo de Sence, de modo que formar jóvenes le convenga a la pyme.
- **Costo de operar:** cada mensaje a la IA cuesta cerca de 0,0005 USD con `deepseek-flash`, así que una entrevista completa cuesta menos de un centavo de dólar. Sin base de datos, el prototipo corre gratis en Vercel.
- **Primer paso:** un piloto con la OMIL de una comuna y 20 pymes del rubro comercio y alimentación, midiendo cuántos jóvenes terminan un primer trabajo con medalla.
- **Qué falta para llevarlo a la realidad:** cuentas y base de datos, el cierre del trabajo donde la pyme otorga la medalla, los desafíos evaluados con IA, revisión legal de un abogado laboral y una evaluación de privacidad.

## Estado del prototipo

| Módulo | Qué hace | Estado |
|---|---|---|
| `jovenes` | Entrevista adaptativa con IA y perfil de habilidades | Funciona |
| `pymes` | Pymes reales del SII y panel de la pyme | Funciona |
| `vacantes` | Asistente IA de la pyme, publicar vacantes, ofertas para el joven | Funciona |
| `condiciones` | Validador legal y asistente "Mis derechos" | Funciona |
| `matching` | Pymes para un joven y jóvenes para una vacante | Funciona |
| `postulantes` | Jóvenes ficticios que postulan a cada vacante publicada, para que la pyme elija | Funciona (30 personas ficticias) |
| `demanda` | Días peak de la pyme desde un CSV de ventas | Funciona (con ejemplos ficticios) |
| `jornadas` | Calendario de días trabajados del joven | Funciona (con datos ficticios) |
| `pasaporte` y `medallas` | Pasaporte con 22 insignias, calculadas en el navegador | Pantalla lista. Falta el endpoint del backend y que la pyme otorgue la medalla |
| `desafios` | Desafíos prácticos evaluados con IA y rúbrica; los aprobados dejan insignias en camino en el pasaporte | Funciona (6 de práctica con pymes ficticias, más el de cada oferta) |

## Estructura del repositorio

Cada funcionalidad es un módulo con el mismo nombre en el backend (`backend/modules/<modulo>`) y en el frontend (`frontend/src/modules/<modulo>`).

```
frontend/     React + Vite + TypeScript + Tailwind + shadcn/ui    → frontend/README.md
backend/      FastAPI (Python): core/ (config, almacén, IA) y modules/ → backend/README.md
ml/           Modelo de IA, prompts, plan B y cómo probarlos     → ml/README.md
data/         Datos abiertos (SII) y ficticios, con scripts de limpieza → data/README.md
docs/         Desafío, decisiones, contrato de la API, base legal y pitch → docs/README.md
vercel.json   Despliegue de front y back en una sola URL
.env.example  Variables de entorno de referencia
```

**Por qué este stack:** React y FastAPI son lo que el equipo ya conoce, y separados permiten que front y back avancen en paralelo con el contrato de [`docs/api.md`](docs/api.md). FastAPI genera `/docs` solo, lo que sirve para probar y mostrar la API. Python es el mismo lenguaje de la limpieza de datos. Vercel despliega los dos gratis en una URL. No hay base de datos ni login porque en un día no suman a la demo y cuestan horas. Más detalle en [`docs/stack.md`](docs/stack.md).

## Forma de trabajo

- Una rama por funcionalidad, PRs cortos y merge a `main` seguido. `main` siempre funciona y se publica solo en Vercel.
- Primero se acuerda el contrato de la API ([`docs/api.md`](docs/api.md)) para que front y back avancen en paralelo.
- Todo el equipo tiene que poder explicar el código, aunque se haya escrito con ayuda de IA. Cada carpeta tiene su README con qué hay, por qué y cómo se usa.

## Licencia y datos

© 2026 Franco Bernal, Hugo Palomino, Paula Enríquez, Felipe Romero y Ariel Leiva. **Todos los derechos reservados** (ver [`LICENSE`](LICENSE)). El código es público solo para verlo y evaluarlo en la hackathon: no se puede usar, copiar ni modificar sin permiso por escrito de los autores.

Los datos de empresas vienen de la nómina pública de personas jurídicas del SII (2025) y las cifras de desempleo, del INE. Los jóvenes postulantes, las vacantes y los casos de la demo son ficticios.
