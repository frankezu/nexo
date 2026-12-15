// Formatos compartidos para mostrar montos y textos del SII de forma consistente en toda la app.

/** 158143 -> "$158.143" */
export const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-CL");

/** 653000 -> "$653k", 1250000 -> "$1.3M" (para gráficos y calendarios). */
export const pesosCorto = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1).replace(".", ",")}M` : `$${Math.round(n / 1000)}k`;

/** 10154 -> "10.154" */
export const numero = (n: number) => n.toLocaleString("es-CL");

/** Textos del SII vienen en mayúsculas: "VENTA AL POR MENOR" -> "Venta al por menor". */
export const capitalizar = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
