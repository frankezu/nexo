# Base legal del asistente de NEXO

Contexto que usa el chatbot de la pyme para que toda vacante que arme sea legal en Chile, y para explicarle a la pyme cómo funciona (modo aprender). Vive en `backend/modules/condiciones/conocimiento.py`: se agrega al prompt de DeepSeek y responde las preguntas del plan B sin IA. El validador determinista está en `backend/modules/condiciones/service.py`.

Valores revisados el 15-12-2026. Antes de usarlo con empresas reales, verificar en [bcn.cl](https://www.bcn.cl) y [dt.gob.cl](https://www.dt.gob.cl).

## Reglas que revisa el validador antes de publicar

| Regla | Qué revisa | Fuente |
|---|---|---|
| Sueldo | Pago ≥ ingreso mínimo ($553.553) proporcional a las horas; valor hora $3.075 | Ley 21.830; art. 44 Código del Trabajo |
| Jornada | ≤ 42 h semanales, ≤ 10 h al día, ≤ 6 días | Ley 21.561; arts. 22 y 28 |
| Contrato | Tipo declarado (indefinido, plazo fijo, obra o faena, part-time) y escrito | Arts. 9 y 10 |
| Horario | Días y horario declarados | Art. 10 |

Además calcula el costo total aproximado para la pyme: sueldo + cotizaciones de cargo del empleador:

- Seguro de cesantía (contrato indefinido): 2,40%
- Seguro de cesantía (plazo fijo, obra o faena): 3,00%
- Seguro de invalidez y sobrevivencia (SIS, aprox.): 1,50%
- Mutual de seguridad, tasa básica Ley 16.744 (aprox.): 0,93%
- Aporte del empleador de la reforma de pensiones (desde ago-2026): 3,50%

## Temas que el chatbot sabe explicar

### El contrato de trabajo

Si alguien trabaja para ti **con horario y bajo tus instrucciones**, hay contrato de trabajo aunque no firmen nada. Debe quedar **por escrito dentro de 15 días** (5 días si dura menos de 30 días o es por obra). Tiene que decir: lugar y fecha, datos de ambos, **qué hará y dónde**, **sueldo y cómo se paga**, **jornada y horario** y cuánto dura.

Fuente: [Código del Trabajo, arts. 7, 8, 9 y 10](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Tipos de contrato

**Indefinido**: sin fecha de término. **Plazo fijo**: hasta **1 año**; si se renueva por segunda vez, o la persona sigue trabajando después del plazo, **pasa a indefinido**. **Por obra o faena**: termina cuando se acaba esa tarea concreta. **Part-time** (jornada parcial): hasta 2/3 de la jornada, o sea **28 horas a la semana**. Para un solo día de peak sirve un plazo fijo corto.

Fuente: [Código del Trabajo, art. 159 n° 4 y 5, y art. 40 bis](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Período de prueba

En Chile **no existe un período de prueba legal**. Lo que se usa es partir con un **contrato a plazo fijo** (por ejemplo, 1 a 3 meses) y, si funciona, renovarlo o pasarlo a indefinido. En NEXO, el **desafío práctico** reemplaza la entrevista eterna.

Fuente: [Código del Trabajo, art. 159 n° 4 (Dirección del Trabajo)](https://www.dt.gob.cl/portal/1628/w3-channel.html)

### Sueldo mínimo

El ingreso mínimo es **$553.553 al mes** para 18 a 65 años, por la jornada completa de 42 horas. Si son menos horas, se paga **proporcional**: la hora sale a unos **$3.075**. Se reajustará de nuevo en enero de 2027 según el IPC.

Fuente: [Ley 21.830 (desde el 1-5-2026) y art. 44 del Código del Trabajo](https://www.bcn.cl/leychile/navegar?idLey=21830)

### Jornada, horas y descansos

Desde el 26-4-2026 la jornada máxima es **42 horas a la semana** (bajará a 40 en abril de 2028). Se reparte en **5 o 6 días**, con **máximo 10 horas ordinarias al día**. La **colación es de al menos 30 minutos** y no cuenta como jornada.

Fuente: [Ley 21.561 (40 horas); Código del Trabajo, arts. 22, 28 y 34](https://www.mintrab.gob.cl/40horas/)

### Horas extra

Las horas extra se pactan **por escrito**, solo para necesidades temporales, **máximo 2 al día**, y se pagan con **50% de recargo** sobre el valor hora.

Fuente: [Código del Trabajo, arts. 30, 31 y 32](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Fines de semana y domingos

El comercio puede trabajar domingos y festivos, pero hay que dar un **día de descanso compensatorio** a la semana y **al menos 2 domingos libres al mes**. Si la persona solo trabaja fines de semana, se pacta así en el contrato.

Fuente: [Código del Trabajo, arts. 35 y 38](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Cuánto cuesta contratar (cotizaciones)

Del sueldo bruto se **descuentan** la AFP, la salud (7%) y parte del seguro de cesantía: eso lo paga la persona. **Además**, tú pagas aparte: seguro de cesantía (**2,4%** indefinido o **3%** plazo fijo), SIS (~1,5%), mutual (~0,93%) y el **aporte de la reforma de pensiones (3,5% desde agosto 2026)**. En total, **unos 8 a 9% sobre el sueldo**. Se pagan en Previred.

Fuente: [Ley 19.728 (seguro de cesantía), Ley 16.744 (mutual), Ley 21.735 (reforma de pensiones)](https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones)

### Subsidio para contratar jóvenes

Con el **Subsidio Unificado al Empleo (SUE)** de Sence, si contratas a una persona de **18 a 24 años** que estuvo al menos 6 meses sin trabajo formal, tu pyme puede recibir **hasta 20% de su sueldo**. Se postula online con Clave Única dentro de los **3 primeros meses del contrato**, estando al día en cotizaciones.

Fuente: [Ley 21.808, Sence (desde el 1-10-2026)](https://www.mintrab.gob.cl/subsidio-unificado-al-empleo/)

### ¿Boleta de honorarios o contrato?

Si la persona cumple **horario, recibe instrucciones y trabaja en tu local**, es trabajo **dependiente** y corresponde **contrato**, no boleta de honorarios. Pagar "en negro" te expone a multas de la Dirección del Trabajo y deja a la persona sin seguro ni pensión.

Fuente: [Código del Trabajo, arts. 7 y 8](https://www.dt.gob.cl/portal/1628/w3-channel.html)

### Vacaciones y gratificación

Después de **1 año** la persona tiene **15 días hábiles de vacaciones** pagadas (si se va antes, se pagan proporcionales en el finiquito). Si tu empresa tiene utilidades debes pagar **gratificación**; lo más común es el **25% del sueldo con tope de 4,75 ingresos mínimos al año**.

Fuente: [Código del Trabajo, arts. 47, 50 y 67](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Término del contrato y finiquito

Un plazo fijo **termina solo** al cumplirse la fecha. Si despides antes por **necesidades de la empresa**, debes avisar con **30 días** (o pagar un mes) y, con más de 1 año, pagar **1 mes por año trabajado**. Todo término se cierra con **finiquito firmado ante ministro de fe**.

Fuente: [Código del Trabajo, arts. 159, 161, 162, 163 y 177](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Contratar sin discriminar

La ley prohíbe elegir por **raza, sexo, edad, estado civil, religión, origen, apariencia u otras razones** que no tengan que ver con el trabajo. Por eso en NEXO se pide lo que la persona **sabe hacer**, sin foto ni CV.

Fuente: [Código del Trabajo, art. 2](https://www.bcn.cl/leychile/navegar?idNorma=207436)

### Ley Karin y reglamento interno

Toda empresa, aunque tenga 1 trabajador, debe tener un **protocolo de prevención del acoso** laboral y sexual (Ley Karin). Con **10 o más trabajadores** además necesitas un **reglamento interno**.

Fuente: [Ley 21.643 (Ley Karin); Código del Trabajo, art. 153](https://www.dt.gob.cl/portal/1628/w3-channel.html)

### ¿Qué es una pyme?

Por ventas anuales: **micro** hasta 2.400 UF, **pequeña** hasta 25.000 UF y **mediana** hasta 100.000 UF. Por trabajadores: micro 1 a 9, pequeña 10 a 49 y mediana 50 a 199. El 48% del empleo en Chile está en estas empresas.

Fuente: [Ley 20.416 (Estatuto Pyme); Código del Trabajo, art. 505 bis](https://www.bcn.cl/leychile/navegar?idNorma=1010668)

## La misma base para los jóvenes

Cada tema tiene también su versión para la persona joven (sus derechos, descuentos, subsidio SUE para el trabajador y dónde reclamar). El joven la usa en **Mis derechos** (`/joven/derechos`, `POST /api/condiciones/asistente`): pregunta dudas o cuenta una oferta ("me ofrecen $15.000 por 8 horas el sábado") y el asistente le dice si es legal, con la ley citada. `GET /api/condiciones/temas?rol=joven` devuelve esa versión.

## Cómo decide el chatbot

- Si tiene lo necesario (el problema y, para trabajos por días, qué días), **propone la vacante al tiro** con valores legales.
- Si le falta un dato clave o no está seguro, hace **una contrapregunta con opciones** para tocar.
- Si algo no cumple una regla, dice cuál y por qué, y ofrece **opciones para corregirlo** (subir el pago, bajar horas, elegir contrato).
- Si la pyme pregunta por leyes, costos o subsidios, **explica en simple con la fuente** y mantiene la vacante.
