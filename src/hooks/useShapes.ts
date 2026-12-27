"use client";

import { useEffect, useState } from "react";

import { loadRegions, loadWorld } from "../lib/load.js";
import type { Borders, ShapeSet } from "../types.js";

/** ShapesState is a map as it loads: `shapes` is null until it is here, and stays null when there is no such map. */
export type ShapesState = { shapes: ShapeSet | null; status: "loading" | "ready" | "missing" | "failed" };

type Loaded = ShapesState & { key: string };

/** useShapes loads the world, or with a country's code its regions. */
export function useShapes(country?: string, borders: Borders = "default"): ShapesState {
  const key = `${country ?? ""}/${borders}`;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  useEffect(() => {
    let live = true;
    const done = (next: ShapesState) => {
      if (live) setLoaded({ ...next, key });
    };
    (country ? loadRegions(country, borders) : loadWorld(borders)).then(
      (shapes) => done({ shapes, status: shapes ? "ready" : "missing" }),
      () => done({ shapes: null, status: "failed" }),
    );
    return () => {
      live = false;
    };
  }, [country, borders, key]);
  return loaded?.key === key ? { shapes: loaded.shapes, status: loaded.status } : { shapes: null, status: "loading" };
}
