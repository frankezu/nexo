"""Base legal de NEXO: lo que una pyme chilena debe saber para contratar bien a una persona joven.

Es el contexto del asistente con IA (se agrega al prompt) y también la fuente de las respuestas
del plan B sin IA. Cada tema está en lenguaje simple y cita su fuente oficial.
Valores revisados el 15-12-2026. Antes de usarlo con empresas reales, revisar en bcn.cl y dt.gob.cl.
"""
import re
import unicodedata

from modules.condiciones.service import (
    HORAS_MAXIMAS,
    HORAS_PARCIAL,
    INGRESO_MINIMO,
    VALOR_HORA_MINIMO,
    pesos,
)

# Cotizaciones de cargo del empleador (se pagan aparte, no se descuentan del sueldo).
COTIZACIONES_EMPLEADOR = {
    "Seguro de cesantía (contrato indefinido)": 0.024,
    "Seguro de cesantía (plazo fijo, obra o faena)": 0.03,
    "Seguro de invalidez y sobrevivencia (SIS, aprox.)": 0.015,
    "Mutual de seguridad, tasa básica Ley 16.744 (aprox.)": 0.0093,
    "Aporte del empleador de la reforma de pensiones (desde ago-2026)": 0.035,
}


def costo_empleador(pago: int, tipo_contrato: str) -> dict:
    """Costo aproximado para la pyme: pago bruto + cotizaciones de cargo del empleador."""
    plazo = "indefinido" not in (tipo_contrato or "").lower()
    tasa = 0.0
    for nombre, t in COTIZACIONES_EMPLEADOR.items():
        if "cesantía" in nombre and ("plazo fijo" in nombre) != plazo:
            continue
        tasa += t
    return {"pago": pago, "tasa": round(tasa, 4), "cotizaciones": round(pago * tasa), "total": round(pago * (1 + tasa))}


TEMAS: list[dict] = [
    {
        "id": "contrato",
        "joven": "Si trabajas **con horario y siguiendo instrucciones**, tienes derecho a **contrato escrito**, aunque te digan que no hace falta. Te lo deben pasar **dentro de 15 días** (5 si el trabajo dura menos de 30 días). Revisa que diga **qué harás, dónde, cuánto te pagan y tu horario**. Firma solo lo que entiendes y guarda tu copia.",
        "titulo": "El contrato de trabajo",
        "claves": ["contrato", "firmar", "escrito", "papel", "formal", "que debe decir", "clausula"],
        "resumen": (
            "Si alguien trabaja para ti **con horario y bajo tus instrucciones**, hay contrato de trabajo aunque no firmen nada. "
            "Debe quedar **por escrito dentro de 15 días** (5 días si dura menos de 30 días o es por obra). "
            "Tiene que decir: lugar y fecha, datos de ambos, **qué hará y dónde**, **sueldo y cómo se paga**, **jornada y horario** y cuánto dura."
        ),
        "fuente": "Código del Trabajo, arts. 7, 8, 9 y 10",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "tipos",
        "joven": "**Indefinido**: no tiene fecha de término. **Plazo fijo**: máximo 1 año; si te lo renuevan por segunda vez o sigues trabajando después de la fecha, **pasa a indefinido**. **Part-time**: hasta 28 horas a la semana, con los mismos derechos proporcionales. Para un solo día también corresponde un contrato a plazo fijo.",
        "titulo": "Tipos de contrato",
        "claves": ["que contrato", "tipo de contrato", "plazo fijo", "indefinido", "obra", "faena", "part time", "part-time", "temporal", "por dia", "por el dia"],
        "resumen": (
            "**Indefinido**: sin fecha de término. **Plazo fijo**: hasta **1 año**; si se renueva por segunda vez, o la persona sigue trabajando después del plazo, **pasa a indefinido**. "
            "**Por obra o faena**: termina cuando se acaba esa tarea concreta. **Part-time** (jornada parcial): hasta 2/3 de la jornada, o sea "
            f"**{HORAS_PARCIAL} horas a la semana**. Para un solo día de peak sirve un plazo fijo corto."
        ),
        "fuente": "Código del Trabajo, art. 159 n° 4 y 5, y art. 40 bis",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "prueba",
        "joven": "En Chile **no existe un \"período de prueba\" sin contrato**. Si te dicen \"trabaja unos días a prueba\", igual te deben **pagar esos días y hacerte contrato**. Lo legal es partir con un **plazo fijo** corto.",
        "titulo": "Período de prueba",
        "claves": ["prueba", "periodo de prueba", "probar", "a prueba"],
        "resumen": (
            "En Chile **no existe un período de prueba legal**. Lo que se usa es partir con un **contrato a plazo fijo** (por ejemplo, 1 a 3 meses) "
            "y, si funciona, renovarlo o pasarlo a indefinido. En NEXO, el **desafío práctico** reemplaza la entrevista eterna."
        ),
        "fuente": "Código del Trabajo, art. 159 n° 4 (Dirección del Trabajo)",
        "url": "https://www.dt.gob.cl/portal/1628/w3-channel.html",
    },
    {
        "id": "sueldo",
        "joven": "Por jornada completa (42 h) te deben pagar **al menos $553.553 brutos al mes**. Si trabajas menos horas, es **proporcional**: la hora vale como mínimo unos **$3.075**. Por un turno de 6 horas, mínimo **$18.450**.",
        "titulo": "Sueldo mínimo",
        "claves": ["sueldo minimo", "minimo", "cuanto pagar", "cuanto le pago", "sueldo", "pago", "remuneracion", "lucas", "valor hora", "por hora"],
        "resumen": (
            f"El ingreso mínimo es **{pesos(INGRESO_MINIMO)} al mes** para 18 a 65 años, por la jornada completa de {HORAS_MAXIMAS} horas. "
            f"Si son menos horas, se paga **proporcional**: la hora sale a unos **{pesos(VALOR_HORA_MINIMO)}**. "
            "Se reajustará de nuevo en enero de 2027 según el IPC."
        ),
        "fuente": "Ley 21.830 (desde el 1-5-2026) y art. 44 del Código del Trabajo",
        "url": "https://www.bcn.cl/leychile/navegar?idLey=21830",
    },
    {
        "id": "jornada",
        "joven": "Lo máximo son **42 horas a la semana** y **10 horas al día**, repartidas en 5 o 6 días. Tienes derecho a **al menos 30 minutos de colación**, que no cuentan como horas de trabajo.",
        "titulo": "Jornada, horas y descansos",
        "claves": ["jornada", "horas", "40 horas", "42 horas", "horario", "colacion", "almuerzo", "descanso", "cuantas horas", "dias a la semana"],
        "resumen": (
            f"Desde el 26-4-2026 la jornada máxima es **{HORAS_MAXIMAS} horas a la semana** (bajará a 40 en abril de 2028). "
            "Se reparte en **5 o 6 días**, con **máximo 10 horas ordinarias al día**. La **colación es de al menos 30 minutos** y no cuenta como jornada."
        ),
        "fuente": "Ley 21.561 (40 horas); Código del Trabajo, arts. 22, 28 y 34",
        "url": "https://www.mintrab.gob.cl/40horas/",
    },
    {
        "id": "extras",
        "joven": "Si te quedas más de tu horario, son **horas extra**: se pagan con **50% más** que la hora normal, máximo **2 al día**, y deben estar **pactadas por escrito**. No tienes que regalar horas.",
        "titulo": "Horas extra",
        "claves": ["horas extra", "extra", "sobretiempo", "quedarse mas"],
        "resumen": (
            "Las horas extra se pactan **por escrito**, solo para necesidades temporales, **máximo 2 al día**, "
            "y se pagan con **50% de recargo** sobre el valor hora."
        ),
        "fuente": "Código del Trabajo, arts. 30, 31 y 32",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "domingos",
        "joven": "Si trabajas en comercio puedes trabajar domingos, pero te corresponde **un día libre a la semana a cambio** y **al menos 2 domingos libres al mes**.",
        "titulo": "Fines de semana y domingos",
        "claves": ["domingo", "fin de semana", "sabado", "feriado", "festivo"],
        "resumen": (
            "El comercio puede trabajar domingos y festivos, pero hay que dar un **día de descanso compensatorio** a la semana "
            "y **al menos 2 domingos libres al mes**. Si la persona solo trabaja fines de semana, se pacta así en el contrato."
        ),
        "fuente": "Código del Trabajo, arts. 35 y 38",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "costo",
        "joven": "Tu sueldo **bruto** no es lo que recibes. Te descuentan la **AFP (10% + comisión)**, la **salud (7%)** y, si tu contrato es indefinido, **0,6% de seguro de cesantía**. Lo que llega a tu cuenta es el **sueldo líquido**: más o menos un **80% del bruto**. Esos descuentos son tuyos: van a tu pensión y a tu salud.",
        "titulo": "Cuánto cuesta contratar (cotizaciones)",
        "claves": ["descuento", "descontar", "liquido", "bruto", "cuanto me llega", "cuanto recibo", "cuanto me cuesta", "costo", "cotizacion", "imposiciones", "afp", "salud", "fonasa", "seguro", "previred", "reforma de pensiones", "total"],
        "resumen": (
            "Del sueldo bruto se **descuentan** la AFP, la salud (7%) y parte del seguro de cesantía: eso lo paga la persona. "
            "**Además**, tú pagas aparte: seguro de cesantía (**2,4%** indefinido o **3%** plazo fijo), SIS (~1,5%), mutual (~0,93%) "
            "y el **aporte de la reforma de pensiones (3,5% desde agosto 2026)**. En total, **unos 8 a 9% sobre el sueldo**. Se pagan en Previred."
        ),
        "fuente": "Ley 19.728 (seguro de cesantía), Ley 16.744 (mutual), Ley 21.735 (reforma de pensiones)",
        "url": "https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones",
    },
    {
        "id": "subsidio",
        "joven": "Si tienes **18 a 24 años**, estuviste **6 meses o más sin trabajo formal** y estás en el 40% del Registro Social de Hogares, con el **Subsidio Unificado al Empleo (SUE)** puedes recibir **hasta 10% extra de tu sueldo** (mínimo $13.839 al mes). Se postula con **Clave Única** en sence.cl.",
        "titulo": "Subsidio para contratar jóvenes",
        "claves": ["subsidio", "bono", "ayuda del estado", "sence", "beneficio", "financiamiento", "sue", "empleo joven"],
        "resumen": (
            "Con el **Subsidio Unificado al Empleo (SUE)** de Sence, si contratas a una persona de **18 a 24 años** que estuvo "
            "al menos 6 meses sin trabajo formal, tu pyme puede recibir **hasta 20% de su sueldo**. Se postula online con Clave Única "
            "dentro de los **3 primeros meses del contrato**, estando al día en cotizaciones."
        ),
        "fuente": "Ley 21.808, Sence (desde el 1-10-2026)",
        "url": "https://www.mintrab.gob.cl/subsidio-unificado-al-empleo/",
    },
    {
        "id": "honorarios",
        "joven": "Si cumples **horario y recibes órdenes**, te corresponde **contrato**, no boleta de honorarios. Trabajar \"en negro\" te deja **sin seguro de accidentes, sin cotizaciones y sin seguro de cesantía**. Puedes consultar gratis en la **Dirección del Trabajo**.",
        "titulo": "¿Boleta de honorarios o contrato?",
        "claves": ["honorarios", "boleta", "informal", "en negro", "sin contrato", "pagarle en efectivo"],
        "resumen": (
            "Si la persona cumple **horario, recibe instrucciones y trabaja en tu local**, es trabajo **dependiente** y corresponde **contrato**, "
            "no boleta de honorarios. Pagar \"en negro\" te expone a multas de la Dirección del Trabajo y deja a la persona sin seguro ni pensión."
        ),
        "fuente": "Código del Trabajo, arts. 7 y 8",
        "url": "https://www.dt.gob.cl/portal/1628/w3-channel.html",
    },
    {
        "id": "vacaciones",
        "joven": "Después de **1 año** trabajando tienes **15 días hábiles de vacaciones pagadas**. Si te vas antes, te pagan las **vacaciones proporcionales** en el finiquito.",
        "titulo": "Vacaciones y gratificación",
        "claves": ["vacaciones", "feriado anual", "gratificacion", "aguinaldo", "utilidades"],
        "resumen": (
            "Después de **1 año** la persona tiene **15 días hábiles de vacaciones** pagadas (si se va antes, se pagan proporcionales en el finiquito). "
            "Si tu empresa tiene utilidades debes pagar **gratificación**; lo más común es el **25% del sueldo con tope de 4,75 ingresos mínimos al año**."
        ),
        "fuente": "Código del Trabajo, arts. 47, 50 y 67",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "termino",
        "joven": "Si tu contrato es a plazo fijo, termina en la fecha que dice. Si te despiden antes por \"necesidades de la empresa\", te deben **avisar con 30 días o pagarte un mes**. Al salir, siempre te corresponde un **finiquito** firmado ante notario o la Inspección del Trabajo, con lo que te deben.",
        "titulo": "Término del contrato y finiquito",
        "claves": ["despedir", "despido", "finiquito", "terminar", "renuncia", "indemnizacion", "aviso"],
        "resumen": (
            "Un plazo fijo **termina solo** al cumplirse la fecha. Si despides antes por **necesidades de la empresa**, debes avisar con **30 días** "
            "(o pagar un mes) y, con más de 1 año, pagar **1 mes por año trabajado**. Todo término se cierra con **finiquito firmado ante ministro de fe**."
        ),
        "fuente": "Código del Trabajo, arts. 159, 161, 162, 163 y 177",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "igualdad",
        "joven": "No te pueden rechazar por tu **edad, género, apariencia, origen, religión o dónde vives**. Tampoco te pueden pedir foto ni test de embarazo. En NEXO te eligen por **lo que sabes hacer**.",
        "titulo": "Contratar sin discriminar",
        "claves": ["discriminar", "foto", "edad", "genero", "cv", "curriculum", "requisitos", "pedir", "experiencia"],
        "resumen": (
            "La ley prohíbe elegir por **raza, sexo, edad, estado civil, religión, origen, apariencia u otras razones** que no tengan que ver con el trabajo. "
            "Por eso en NEXO se pide lo que la persona **sabe hacer**, sin foto ni CV."
        ),
        "fuente": "Código del Trabajo, art. 2",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=207436",
    },
    {
        "id": "karin",
        "joven": "Tienes derecho a trabajar **sin acoso ni malos tratos**. Toda empresa debe tener un **protocolo para denunciar acoso** (Ley Karin). Si te pasa, puedes denunciar en la empresa o en la **Dirección del Trabajo**.",
        "titulo": "Ley Karin y reglamento interno",
        "claves": ["karin", "acoso", "protocolo", "reglamento interno", "reglamento"],
        "resumen": (
            "Toda empresa, aunque tenga 1 trabajador, debe tener un **protocolo de prevención del acoso** laboral y sexual (Ley Karin). "
            "Con **10 o más trabajadores** además necesitas un **reglamento interno**."
        ),
        "fuente": "Ley 21.643 (Ley Karin); Código del Trabajo, art. 153",
        "url": "https://www.dt.gob.cl/portal/1628/w3-channel.html",
    },
    {
        "id": "pyme",
        "joven": "Las pymes son empresas pequeñas: la mayoría tiene menos de 50 trabajadores y dan **casi la mitad del empleo en Chile**. Muchas veces es donde se consigue el **primer trabajo** y se aprende de todo un poco.",
        "titulo": "¿Qué es una pyme?",
        "claves": ["que es una pyme", "pyme", "microempresa", "pequena empresa", "mediana", "tamano"],
        "resumen": (
            "Por ventas anuales: **micro** hasta 2.400 UF, **pequeña** hasta 25.000 UF y **mediana** hasta 100.000 UF. "
            "Por trabajadores: micro 1 a 9, pequeña 10 a 49 y mediana 50 a 199. El 48% del empleo en Chile está en estas empresas."
        ),
        "fuente": "Ley 20.416 (Estatuto Pyme); Código del Trabajo, art. 505 bis",
        "url": "https://www.bcn.cl/leychile/navegar?idNorma=1010668",
    },
]


# Temas que solo le sirven a la persona joven.
TEMAS.append({
    "id": "ayuda",
    "titulo": "Dónde pedir ayuda",
    "claves": ["denunciar", "reclam", "no me pagaron", "inspeccion", "inspeccion", "direccion del trabajo", "me pagan menos", "no me pagan", "abuso", "ayuda", "consultar"],
    "resumen": "La Dirección del Trabajo orienta gratis a empleadores y trabajadores: 600 450 4000 o dt.gob.cl.",
    "joven": (
        "Si no te pagan, te pagan menos del mínimo o no te hacen contrato, puedes **consultar o denunciar gratis** en la "
        "**Dirección del Trabajo**: **600 450 4000** o **dt.gob.cl**, también de forma **reservada**. Guarda mensajes, horarios y pagos como respaldo."
    ),
    "fuente": "Dirección del Trabajo",
    "url": "https://www.dt.gob.cl/portal/1628/w3-channel.html",
})


def _norm(t: str) -> str:
    t = unicodedata.normalize("NFD", t.lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn")


def buscar(texto: str, limite: int = 1) -> list[dict]:
    """Temas que mejor responden una pregunta (por palabras clave). Gana la clave más larga."""
    t = _norm(texto)
    puntajes = []
    for tema in TEMAS:
        hits = [len(c) for c in tema["claves"] if re.search(rf"\b{re.escape(_norm(c))}", t)]  # prefijo: "reclam" calza "reclamo"
        if hits:
            puntajes.append((max(hits) + len(hits), tema))
    puntajes.sort(key=lambda x: -x[0])
    return [tema for _, tema in puntajes[:limite]]


def es_pregunta(texto: str) -> bool:
    t = _norm(texto).strip()
    return "?" in texto or bool(re.match(r"(que|como|cuanto|cuanta|cuantas|cuantos|cual|cuales|puedo|debo|tengo que|es obligatorio|hay|existe|explica|explicame)\b", t))


def texto(tema: dict, rol: str = "pyme") -> str:
    """El tema explicado para la pyme (cómo contratar bien) o para la persona joven (sus derechos)."""
    return tema.get("joven", tema["resumen"]) if rol == "joven" else tema["resumen"]


def contexto_para_ia(rol: str = "pyme") -> str:
    """Texto que se agrega al prompt del asistente: todos los temas con su fuente, desde el punto de vista del rol."""
    para = "que todo lo que propongas sea legal" if rol == "pyme" else "explicarle sus derechos a la persona joven"
    lineas = [f"BASE LEGAL (Chile, vigente al 15-12-2026). Úsala para {para} y para explicar cuando pregunten:"]
    for tema in TEMAS:
        lineas.append(f"- {tema['titulo']}: {texto(tema, rol)} (Fuente: {tema['fuente']})")
    return "\n".join(lineas)
