import { DEFAULT_COLORS } from "../lib/scale.js";

/** MapLegendProps is the map's colours, its largest number, and the words. */
export type MapLegendProps = { max: number; colors?: readonly string[]; emptyColor?: string; format?: (value: number) => string; none?: string; className?: string };

/** MapLegend is the key under a map: no data, then the colours from 1 to the largest number. */
export function MapLegend({ max, colors = DEFAULT_COLORS, emptyColor = "var(--country-empty, #ECE9E5)", format = String, none = "None", className }: MapLegendProps) {
  const swatch = (color: string) => <span key={color} aria-hidden style={{ width: 20, height: 8, borderRadius: 3, background: color, display: "inline-block" }} />;
  return (
    <div className={className} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
      {swatch(emptyColor)}
      <span style={{ marginRight: 8 }}>{none}</span>
      {max > 0 && (
        <>
          <span>1</span>
          <span style={{ display: "flex", gap: 3 }}>{colors.map(swatch)}</span>
          <span>{format(max)}</span>
        </>
      )}
    </div>
  );
}
