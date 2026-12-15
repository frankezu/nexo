# Frontend de NEXO (React + Vite)

La aplicación web que usan la pyme y el joven. Está pensada primero para celular. No tiene cuentas: en la portada eliges "Soy pyme" o "Soy joven" y el menú muestra solo las pantallas de ese lado. Toda la lógica pesada (IA, reglas legales, match) está en el backend; el frontend la pide por `/api`.

Dueño: _(nombre)_

## Framework y por qué

| Pieza | Para qué | Por qué la elegimos |
|---|---|---|
| **React 19** | Interfaz por componentes | Lo conoce el equipo y cada pantalla se arma con piezas reutilizables (tarjetas, chat, calendario). |
| **Vite 8** | Servidor de desarrollo y build | Arranca en segundos, recarga al guardar y tiene un proxy que manda `/api` al backend local. Vercel lo publica sin configuración. |
| **TypeScript** | Tipos | Los tipos de cada `api.ts` copian el contrato de [`docs/api.md`](../docs/api.md), así un cambio en la API se nota antes de correr la app. |
| **Tailwind CSS 4** | Estilos | Clases en el mismo componente, sin archivos CSS sueltos. Los colores de la marca son variables en `src/index.css`. |
| **shadcn/ui** (Radix) | Botones, tarjetas, inputs | Componentes accesibles que se copian al repo (`src/components/ui/`) y se pueden editar, no una librería cerrada. |
| **React Router 7** | Rutas | Cada módulo declara sus rutas y el menú se arma solo. |
| **Recharts** | Gráficos | Barras de demanda y el radar de habilidades del pasaporte. |
| **lucide-react** | Íconos | Livianos y consistentes. |
| **Web Speech API** | Dictar por voz en los chats | Viene en el navegador, es gratis y el audio no pasa por nuestro backend. Funciona en Chrome, Edge y Safari, no en Firefox. |

## Instalar y correr

Requisito: Node.js 20.19 o 22.12 o más (lo pide Vite 8). Ver la versión con `node --version`.

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

El backend tiene que estar corriendo en el puerto 8000 (ver [`backend/README.md`](../backend/README.md)). `vite.config.ts` manda todo lo que empieza con `/api` a `http://localhost:8000`. Si el backend no está, las pantallas cargan pero muestran errores al pedir datos.

Otros comandos:

```bash
npm run build        # revisa los tipos (tsc) y genera dist/ para producción
npm run preview      # sirve dist/ para probar el build
```

No necesita variables de entorno. `VITE_API_URL` solo se usa si el backend está en otra URL; en Vercel van en la misma y queda vacía.

## Cómo se usa

1. En la portada (`/`) eliges **Soy pyme** o **Soy joven**. El rol se guarda en el navegador y el ícono de cuenta, arriba a la derecha, permite cambiarlo.
2. El color del encabezado y del botón principal cambia según el rol (`<html data-rol>`), el resto de la página es neutra.
3. Lo que hace cada persona se guarda en `localStorage` de ese navegador. Para empezar de cero, borra los datos del sitio en el navegador.

| Clave en `localStorage` | Qué guarda |
|---|---|
| `nexo.rol` | Lado activo: pyme o joven |
| `nexo:perfil` | Perfil del joven que sale de la entrevista |
| `nexo:perfiles` | Perfiles guardados, para el match del lado pyme |
| `nexo:vacantes` | Vacantes publicadas por la pyme |
| `nexo:postulaciones` | Postulaciones del joven |
| `nexo:asistente`, `nexo:derechos` | Conversación de cada asistente IA |

## Módulos y pantallas

Cada módulo vive en `src/modules/<modulo>/` y tiene el mismo nombre que su módulo del backend.

| Módulo | Lado | Rutas | Qué muestra | Llama a |
|---|---|---|---|---|
| `inicio` | Los dos | `/` | Portada y selector pyme o joven | |
| `pymes` | Pyme | `/pyme` | Panel de la pyme con sus vacantes publicadas | `/api/pymes` |
| `vacantes` | Pyme | `/pyme/vacantes/nueva` | **Asistente IA**: chat que arma la vacante y la publica si cumple la ley | `/api/vacantes/chat`, `/api/vacantes` |
| `vacantes` | Joven | `/joven/ofertas` | Ofertas publicadas y botón Postular | |
| `matching` | Pyme | `/pyme/vacantes/:vacanteId/candidatos` | Jóvenes ordenados por match, con el porqué | `/api/matching/jovenes` |
| `postulantes` | Pyme | sin ruta propia | Lista de postulantes ficticios, dentro del asistente y de candidatos | `/api/postulantes` |
| `demanda` | Pyme | `/pyme/demanda` | Calendario de ventas y días en que conviene contratar | `/api/demanda/*` |
| `jovenes` | Joven | `/joven`, `/joven/descubrir`, `/joven/perfil` | Mi camino (5 pasos), entrevista con IA y perfil con pymes que calzan | `/api/jovenes/*`, `/api/matching/pymes` |
| `condiciones` | Joven | `/joven/derechos` | **Asistente IA** de derechos laborales | `/api/condiciones/asistente` |
| `pasaporte` | Joven | `/joven/pasaporte` | Habilidades en radar (nivel de 1 a 5) e insignias, desde el perfil guardado | |
| `jornadas` | Joven | `/joven/calendario` | Días trabajados, horas y ganancia (ficticio) | `/api/jornadas` |
| `medallas` | | sin ruta propia | Las 22 insignias (`public/insignias/`), calculadas en el navegador | |
| `desafios` | Joven | `/joven/desafios`, `/joven/desafios/:desafioId`, `/joven/desafios/oferta/:vacanteId` | Lista de desafíos, resolverlos (texto o micrófono) y feedback por criterio; el resultado se guarda en el navegador y suma al pasaporte | `/api/desafios/*` |

`condiciones` también exporta el chequeo legal que se ve en la tarjeta de la vacante.

## Cómo está organizado

```
src/main.tsx                Punto de entrada: monta <App />
src/App.tsx                 Crea el router con las rutas de todos los módulos dentro de AppLayout
src/index.css               Colores de marca y fuentes (variables CSS para Tailwind)
src/lib/api.ts              Cliente HTTP compartido: api() para GET y post() para POST a /api
src/lib/formato.ts          Formatos: pesos, pesosCorto, numero, capitalizar
src/lib/sesion.ts           Perfil del joven guardado en el navegador
src/lib/territorio.ts       16 regiones y 346 comunas de Chile (generado, no editar a mano)
src/components/ui/          Componentes shadcn/ui (button, card, badge, input, select, textarea, label, progress, skeleton)
src/components/layout/      AppLayout (barra superior y menú), Footer, PageHeader, EmptyState, FondoX
src/components/marca/       Logo de NEXO y la X curva de fondo (único lugar donde se dibuja la marca)
src/components/cuenta/      CuentaContext (rol activo) y MenuCuenta
src/components/chat/        Piezas de los chats: sugerencias y negritas
src/components/voz/         Botón de micrófono y dictado
src/components/territorio/  SelectorComuna: región y después comuna, ambas opcionales
src/components/calendario/  CalendarioMes, usado por demanda y jornadas
src/modules/<modulo>/       index.ts (rutas y menú) · api.ts (llamadas y tipos) · pages/ · components/
src/modules/index.ts        Registro de módulos
public/marca/, public/insignias/  Logos e insignias en SVG
```

## Agregar un módulo

1. Copiar una carpeta de `src/modules/` con el nombre nuevo.
2. En su `index.ts`, exportar un `Modulo` con `id`, `rutas` y, si va en el menú, `nav: { label, to, lado }`.
3. Sumarlo en `src/modules/index.ts`. El menú y los enlaces del footer se arman solos.

Reglas para mantenerlo ordenado:
- Montos y textos del SII siempre con `lib/formato.ts`.
- Inputs y selects desde `components/ui`, sin repetir clases.
- Un módulo solo importa de otro lo que ese exporta en su `index.ts` o `api.ts`.
- Más componentes de shadcn/ui: `npx shadcn@latest add dialog` (el `components.json` ya está listo).

## Vercel

Se despliega junto al backend con el `vercel.json` de la raíz, en la misma URL. Todas las rutas que no son `/api` sirven `index.html` para que React Router funcione al recargar. No necesita variables.
