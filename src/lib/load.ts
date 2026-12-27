import type { Borders, ShapeSet } from "../types.js";

import regions from "../data/regions.js";

/** loadWorld loads the map of the world, about 45 KB compressed. */
export async function loadWorld(borders: Borders = "default"): Promise<ShapeSet> {
  const file = borders === "in" ? import("../data/world-in.js") : import("../data/world.js");
  return (await file).default;
}

/** hasRegions says whether there is a map of a country's regions. */
export function hasRegions(country: string): boolean {
  return Object.hasOwn(regions, country);
}

/** loadRegions loads the map of a country's regions by its ISO code, or null when there is none. */
export async function loadRegions(country: string, borders: Borders = "default"): Promise<ShapeSet | null> {
  if (!hasRegions(country)) return null;
  const set = (await regions[country]?.())?.default;
  if (!set) return null;
  return borders === "in" ? set : { ...set, shapes: set.shapes.filter((s) => !s.disputed) };
}
