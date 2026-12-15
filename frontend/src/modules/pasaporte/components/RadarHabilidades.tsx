import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";

export type Habilidad = { nombre: string; nivel: number };

/** Gráfico radar de habilidades (nivel de 0 a 5). */
export function RadarHabilidades({ datos }: { datos: Habilidad[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={datos} outerRadius="75%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis dataKey="nombre" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
        <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
        <Radar dataKey="nivel" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
