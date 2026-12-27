"use client";

import { useMemo, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";

import { DEFAULT_COLORS, stepOf } from "../lib/scale.js";
import type { Shape, ShapeSet, Values } from "../types.js";
import { MapTooltip } from "./MapTooltip.js";

/** MapStyle is how a map looks and what it answers to; every map takes it. */
export type MapStyle = {
  /** colors go from few to many; any CSS colour works, variables too. */
  colors?: readonly string[];
  /** emptyColor fills places without a value, borderColor draws the lines between places. */
  emptyColor?: string;
  borderColor?: string;
  /** label says what the map shows, for screen readers. */
  label: string;
  /** format writes a value: 1900 → "1.9K". */
  format?: (value: number) => string;
  /** nameOf renames a place, for instance into the reader's language. */
  nameOf?: (shape: Shape) => string;
  /** onSelect makes places with a value clickable. */
  onSelect?: (id: string, shape: Shape) => void;
  /** selected is the id of the place to outline. */
  selected?: string;
  className?: string;
  tooltipClassName?: string;
};

/** ShapeMapProps is a map's shapes and the numbers to colour them by. */
export type ShapeMapProps = MapStyle & { shapes: ShapeSet; values: Values };

type Pointed = { id: string; x: number; y: number; width: number };

const whole = new Intl.NumberFormat("en");
const wholeNumber = (n: number) => whole.format(n);

/** idAt is the shape an event happened on. */
const idAt = (e: { target: EventTarget }) => (e.target instanceof Element ? e.target.closest("[data-id]")?.getAttribute("data-id") ?? "" : "");

/**
 * ShapeMap draws shapes coloured by their values, with the name and number
 * of the place under the pointer. It listens once for the whole map, so 240
 * countries stay light. Give the same numbers as a list beside it: a map
 * can't be read with a keyboard or a screen reader place by place.
 */
export function ShapeMap({ shapes: set, values, colors = DEFAULT_COLORS, emptyColor = "var(--country-empty, #ECE9E5)", borderColor = "var(--country-border, #fff)", label, format = wholeNumber, nameOf = (s) => s.name, onSelect, selected, className, tooltipClassName }: ShapeMapProps) {
  const [pointed, setPointed] = useState<Pointed | null>(null);
  const byId = useMemo(() => new Map(set.shapes.filter((s) => s.id).map((s) => [s.id, s])), [set]);
  const max = Math.max(0, ...Object.keys(values).filter((id) => byId.has(id)).map((id) => values[id] ?? 0));
  const colorOf = (id: string) => colors[stepOf(values[id] ?? 0, max, colors.length)] ?? emptyColor;
  const canSelect = (id: string) => Boolean(onSelect && id && (values[id] ?? 0) > 0);
  const over = pointed ? byId.get(pointed.id) : undefined;

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const id = idAt(e);
    if (!id) return setPointed(null);
    const box = e.currentTarget.getBoundingClientRect();
    setPointed({ id, x: e.clientX - box.left, y: e.clientY - box.top, width: box.width });
  };
  const onClick = (e: MouseEvent) => {
    const shape = byId.get(idAt(e));
    if (shape && canSelect(shape.id)) onSelect?.(shape.id, shape);
  };

  const outlined = [selected, pointed?.id].map((id) => (id ? byId.get(id) : undefined)).filter((s) => s !== undefined);
  return (
    <div className={className} style={{ position: "relative" }} onPointerMove={onPointerMove} onPointerLeave={() => setPointed(null)} onClick={onClick}>
      <svg viewBox={`0 0 ${set.width} ${set.height}`} role="img" aria-label={label} style={{ display: "block", width: "100%", height: "100%" }}>
        <g stroke={borderColor} strokeWidth={0.6} strokeLinejoin="round">
          {set.shapes.map((s, i) => (
            <path key={s.id || `land-${i}`} d={s.d} data-id={s.id || undefined} fill={colorOf(s.id)} vectorEffect="non-scaling-stroke" style={{ cursor: canSelect(s.id) ? "pointer" : undefined, transition: "fill 200ms" }} />
          ))}
          {/* A place smaller than a dot gets one, once it has a value. */}
          {set.shapes.map((s) => s.small && s.at && (values[s.id] ?? 0) > 0 && (
            <circle key={s.id} cx={s.at[0]} cy={s.at[1]} r={4} data-id={s.id} fill={colorOf(s.id)} vectorEffect="non-scaling-stroke" style={{ cursor: canSelect(s.id) ? "pointer" : undefined }} />
          ))}
        </g>
        {outlined.map((s, i) => (
          <path key={`${s.id}-${i}`} d={s.d} fill="none" stroke="var(--country-outline, currentColor)" strokeWidth={1.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
        ))}
      </svg>
      {pointed && over && <MapTooltip x={pointed.x} y={pointed.y} width={pointed.width} name={nameOf(over)} value={format(values[over.id] ?? 0)} className={tooltipClassName} />}
    </div>
  );
}
