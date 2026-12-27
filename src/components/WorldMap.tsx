"use client";

import type { ReactNode } from "react";

import { useShapes } from "../hooks/useShapes.js";
import type { Borders, Values } from "../types.js";
import { ShapeMap } from "./ShapeMap.js";
import type { MapStyle } from "./ShapeMap.js";

/** WorldMapProps is a number per country by ISO code ({ IN: 638 }), whose borders to draw, and what shows while the map loads. */
export type WorldMapProps = MapStyle & { values: Values; borders?: Borders; fallback?: ReactNode };

/** WorldMap is every country, coloured by its number. The shapes load on their own, after the page. */
export function WorldMap({ borders, fallback = null, ...map }: WorldMapProps) {
  const { shapes } = useShapes(undefined, borders);
  return shapes ? <ShapeMap {...map} shapes={shapes} /> : fallback;
}
