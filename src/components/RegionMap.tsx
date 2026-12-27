"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";

import { useShapes } from "../hooks/useShapes.js";
import { matchNames } from "../lib/match.js";
import type { NamedValue } from "../lib/match.js";
import type { Borders } from "../types.js";
import { ShapeMap } from "./ShapeMap.js";
import type { MapStyle } from "./ShapeMap.js";

/** RegionMapProps is a country by ISO code, and a number per region by name, spelled in any usual way. */
export type RegionMapProps = Omit<MapStyle, "onSelect" | "selected"> & {
  country: string;
  regions: readonly NamedValue[];
  /** onSelect gets the region's name as you gave it. */
  onSelect?: (name: string) => void;
  /** selected is a region's name as you gave it. */
  selected?: string;
  borders?: Borders;
  /** fallback shows while the map loads, missing when there is no map of this country's regions. */
  fallback?: ReactNode;
  missing?: ReactNode;
};

/** RegionMap is one country's regions, coloured by their numbers. */
export function RegionMap({ country, regions, onSelect, selected, borders, fallback = null, missing = null, ...map }: RegionMapProps) {
  const { shapes, status } = useShapes(country, borders);
  const { values, names } = useMemo(() => (shapes ? matchNames(shapes, regions) : { values: {}, names: {} as Record<string, string> }), [shapes, regions]);
  const picked = useMemo(() => (shapes && selected ? Object.keys(matchNames(shapes, [{ name: selected, value: 1 }]).values)[0] : undefined), [shapes, selected]);
  if (!shapes) return status === "loading" ? fallback : missing;
  return <ShapeMap {...map} shapes={shapes} values={values} selected={picked} onSelect={onSelect && ((id, shape) => onSelect(names[id] ?? shape.name))} />;
}
