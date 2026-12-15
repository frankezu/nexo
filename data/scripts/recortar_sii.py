"""Recorta la base pública de empresas del SII a pymes de la Región Metropolitana.

Entrada (no se versiona, pesa ~800 MB): PUB_EMPRESAS_PJ_2025.txt y PUB_NOM_ACTECOS.txt
del SII (Estadísticas de empresas, personas jurídicas), en data/raw/ o la ruta que se pase.

Salida en data/pymes/:
- pymes_rm.csv        una fila por pyme (para el backend con pandas)
- resumen_rm.json     conteos por comuna y rubro (para gráficos en el front)
- demo_pymes.json     muestra chica de pymes para la demo (front sin backend)
- ../pymes.json       ~10.000 pymes de todas las comunas para el backend (match habilidad→pyme),
                      con rubro, subrubro y actividad tal como los publica el SII

Uso: python data/scripts/recortar_sii.py [carpeta_raw]
"""
import json
import sys
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
RAW = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / "raw"
SALIDA = RAIZ / "pymes"

# Tramos de ventas del SII: 1 sin ventas, 2-4 micro, 5-9 pequeña, 10-12 mediana, 13 grande.
TAMANO = {**{t: "Micro" for t in (2, 3, 4)}, **{t: "Pequeña" for t in range(5, 10)},
          **{t: "Mediana" for t in (10, 11, 12)}}

RUBRO_CORTO = {
    "COMERCIO AL POR MAYOR Y AL POR MENOR; REPARACION DE VEHICULOS AUTOMOTORES Y MOTOCICLETAS": "Comercio",
    "ACTIVIDADES PROFESIONALES, CIENTIFICAS Y TECNICAS": "Servicios profesionales",
    "CONSTRUCCION": "Construcción",
    "INDUSTRIA MANUFACTURERA": "Manufactura",
    "ACTIVIDADES DE ATENCION DE LA SALUD HUMANA Y DE ASISTENCIA SOCIAL": "Salud",
    "TRANSPORTE Y ALMACENAMIENTO": "Transporte y logística",
    "OTRAS ACTIVIDADES DE SERVICIOS": "Otros servicios",
    "ACTIVIDADES DE SERVICIOS ADMINISTRATIVOS Y DE APOYO": "Servicios administrativos",
    "INFORMACION Y COMUNICACIONES": "Tecnología y comunicaciones",
    "ACTIVIDADES INMOBILIARIAS": "Inmobiliaria",
    "ACTIVIDADES DE ALOJAMIENTO Y DE SERVICIO DE COMIDAS": "Gastronomía y alojamiento",
    "ACTIVIDADES FINANCIERAS Y DE SEGUROS": "Finanzas y seguros",
    "ENSEÑANZA": "Educación",
    "AGRICULTURA, GANADERIA, SILVICULTURA Y PESCA": "Agricultura",
    "ACTIVIDADES ARTISTICAS, DE ENTRETENIMIENTO Y RECREATIVAS": "Arte y entretenimiento",
    "SUMINISTRO DE AGUA; EVACUACION DE AGUAS RESIDUALES, GESTION DE DESECHOS Y DESCONTAMINACION": "Agua y reciclaje",
    "SUMINISTRO DE ELECTRICIDAD, GAS, VAPOR Y AIRE ACONDICIONADO": "Energía",
    "EXPLOTACION DE MINAS Y CANTERAS": "Minería",
}

# Nombres oficiales de comunas (el SII las publica sin tildes ni eñes)
COMUNA = {
    "Alhue": "Alhué", "Calera De Tango": "Calera de Tango", "Conchali": "Conchalí", "Curacavi": "Curacaví",
    "Est Central": "Estación Central", "Isla De Maipo": "Isla de Maipo", "Maipu": "Maipú",
    "Maria Pinto": "María Pinto", "Nunoa": "Ñuñoa", "Penaflor": "Peñaflor", "Penalolen": "Peñalolén",
    "San Joaquin": "San Joaquín", "San Jose De Maipo": "San José de Maipo", "San Ramon": "San Ramón",
    "Til-Til": "Tiltil",
}


def leer(nombre, **kw):
    df = pd.read_csv(RAW / nombre, sep="\t", dtype=str, encoding="utf-8", **kw)
    df.columns = [c.strip() for c in df.columns]
    return df


def main():
    emp = leer("PUB_EMPRESAS_PJ_2025.txt", usecols=lambda c: c.strip() in {
        "RUT", "DV", "Razón social", "Tramo según ventas", "Número de trabajadores dependie",
        "Fecha inicio de actividades vige", "Fecha término de giro", "Tipo de contribuyente",
        "Rubro económico", "Subrubro económico", "Actividad económica", "Región", "Provincia", "Comuna"})

    emp["trabajadores"] = pd.to_numeric(emp["Número de trabajadores dependie"], errors="coerce")
    emp["tramo_ventas"] = pd.to_numeric(emp["Tramo según ventas"], errors="coerce")
    p = emp[
        (emp["Región"] == "XIII REGION METROPOLITANA")
        & emp["Fecha término de giro"].isna()                     # vigentes
        & (emp["Tipo de contribuyente"] == "PERSONA JURIDICA COMERCIAL")
        & emp["trabajadores"].between(1, 49)                      # contratan, hasta 49
        & emp["tramo_ventas"].isin(list(TAMANO))                  # micro, pequeña, mediana
        & emp["Rubro económico"].isin(list(RUBRO_CORTO))
    ].copy()

    # Código de la actividad principal y cuántos giros tiene cada empresa
    act = leer("PUB_NOM_ACTECOS.txt", usecols=["RUT", "CODIGO ACTIVIDAD", "DESC. ACTIVIDAD ECONOMICA"])
    act = act[act["RUT"].isin(set(p["RUT"]))]
    n_act = act.groupby("RUT").size().rename("n_actividades")
    cod = (p[["RUT", "Actividad económica"]]
           .merge(act, left_on=["RUT", "Actividad económica"],
                  right_on=["RUT", "DESC. ACTIVIDAD ECONOMICA"], how="left")
           .drop_duplicates("RUT").set_index("RUT")["CODIGO ACTIVIDAD"])

    out = pd.DataFrame({
        "rut": p["RUT"] + "-" + p["DV"],
        "razon_social": p["Razón social"].str.strip(),
        "tamano": p["tramo_ventas"].astype(int).map(TAMANO),
        "tramo_ventas": p["tramo_ventas"].astype(int),
        "trabajadores": p["trabajadores"].astype(int),
        "anio_inicio": p["Fecha inicio de actividades vige"].str[:4],
        "rubro": p["Rubro económico"].map(RUBRO_CORTO),
        "subrubro": p["Subrubro económico"].str.capitalize(),
        "actividad": p["Actividad económica"].str.capitalize(),
        "codigo_actividad": p["RUT"].map(cod),
        "n_actividades": p["RUT"].map(n_act).fillna(1).astype(int),
        "comuna": p["Comuna"].str.title().replace(COMUNA),
        "provincia": p["Provincia"],
    }).sort_values(["comuna", "rubro", "razon_social"])

    SALIDA.mkdir(exist_ok=True)
    out.to_csv(SALIDA / "pymes_rm.csv", index=False, encoding="utf-8")

    resumen = {
        "fuente": "SII, Estadísticas de empresas personas jurídicas, año comercial 2025",
        "filtro": "RM, vigentes, persona jurídica comercial, 1 a 49 trabajadores, micro a mediana por ventas",
        "total_pymes": int(len(out)),
        "total_trabajadores": int(out["trabajadores"].sum()),
        "por_tamano": out["tamano"].value_counts().to_dict(),
        "por_rubro": out.groupby("rubro").agg(pymes=("rut", "size"), trabajadores=("trabajadores", "sum"))
                        .sort_values("pymes", ascending=False).reset_index().to_dict("records"),
        "por_comuna": out.groupby("comuna").agg(pymes=("rut", "size"), trabajadores=("trabajadores", "sum"))
                         .sort_values("pymes", ascending=False).reset_index().to_dict("records"),
        "comuna_rubro": out.groupby(["comuna", "rubro"]).size().rename("pymes").reset_index().to_dict("records"),
    }
    (SALIDA / "resumen_rm.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1, default=int))

    # Muestra para la demo: hasta 20 pymes por rubro en las 6 comunas con más pymes
    top = out["comuna"].value_counts().head(6).index
    base = out[out["comuna"].isin(top)].sample(frac=1, random_state=2026)
    demo = base.groupby(["comuna", "rubro"]).head(20).sort_values(["comuna", "rubro", "razon_social"])
    (SALIDA / "demo_pymes.json").write_text(
        demo.to_json(orient="records", force_ascii=False, indent=1))

    # Para el backend serverless: muestra estratificada de ~10.000 pymes (proporcional por
    # comuna y rubro, mínimo 1 por grupo), textos del SII sin transformar para cruzar por rubro.
    sii = out.assign(rubro_sii=p.loc[out.index, "Rubro económico"],
                     subrubro_sii=p.loc[out.index, "Subrubro económico"],
                     actividad_sii=p.loc[out.index, "Actividad económica"])
    frac = 10_000 / len(sii)
    muestra = (sii.sample(frac=1, random_state=2026)
               .assign(_i=lambda d: d.groupby(["comuna", "rubro"]).cumcount(),
                       _n=lambda d: d.groupby(["comuna", "rubro"])["rut"].transform("size")))
    muestra = muestra[muestra["_i"] < (muestra["_n"] * frac).round().clip(lower=1)]
    api = pd.DataFrame({
        "rut": muestra["rut"].str.split("-").str[0],
        "razon_social": muestra["razon_social"],
        "rubro": muestra["rubro_sii"],
        "subrubro": muestra["subrubro_sii"],
        "actividad": muestra["actividad_sii"],
        "codigo_actividad": muestra["codigo_actividad"],
        "region": "XIII REGION METROPOLITANA",
        "comuna": muestra["comuna"],
        "tramo_ventas": muestra["tramo_ventas"],
        "trabajadores": muestra["trabajadores"],
    }).sort_values(["comuna", "rubro", "razon_social"])
    (RAIZ / "pymes.json").write_text(api.to_json(orient="records", force_ascii=False))

    print(f"{len(api):,} pymes en pymes.json")
    print(f"{len(out):,} pymes · {len(demo):,} en la muestra demo · {SALIDA}")


if __name__ == "__main__":
    main()
