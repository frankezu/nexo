/** Texto con **negritas** (el asistente marca así lo importante). */
export function ConNegritas({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(\*\*.+?\*\*|_\(.+?\)_)/g).map((parte, i) =>
        parte.startsWith("**") ? (
          <strong key={i} className="font-bold">{parte.slice(2, -2)}</strong>
        ) : parte.startsWith("_(") ? (
          <span key={i} className="text-[13px] text-muted-foreground">{parte.slice(1, -1)}</span>
        ) : (
          parte
        ),
      )}
    </>
  );
}
