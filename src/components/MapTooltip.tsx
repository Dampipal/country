/** MapTooltipProps is where the pointer is in the map (pixels), how wide the map is, and what to say. */
export type MapTooltipProps = { x: number; y: number; width: number; name: string; value: string; className?: string };

/** MapTooltip is the small box beside the pointer with a place's name and number. It turns to the left near the right edge. */
export function MapTooltip({ x, y, width, name, value, className }: MapTooltipProps) {
  const left = x > width * 0.65;
  return (
    <div
      role="status"
      className={className}
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${left ? "calc(-100% - 14px)" : "14px"}, -50%)`,
        pointerEvents: "none",
        whiteSpace: "nowrap",
        zIndex: 10,
        ...(className ? {} : { padding: "6px 10px", borderRadius: 8, fontSize: 13, color: "var(--country-tip-text, #fff)", background: "var(--country-tip, #1c1a19)" }),
      }}
    >
      <span>{name}</span> <strong style={{ fontWeight: 600, marginLeft: 6 }}>{value}</strong>
    </div>
  );
}
