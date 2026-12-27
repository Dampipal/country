import type { ShapeSet, Values } from "../types.js";

/** NamedValue is a number with the name of the place it is for. */
export type NamedValue = { name: string; value: number };

/** Matched is the values by shape id, and the names no shape has. */
export type Matched = { values: Values; names: Record<string, string>; unmatched: NamedValue[] };

// Words that say what a place is, not which one.
const KINDS = /\b(province|state|prefecture|region|county|governorate|district|department|oblast|krai|republic|territory|municipality|city|emirate|capital|autonomous|national|metropolitan|special|administrative|of|the|de|do|da)\b/g;

/** plain is a name without accents, punctuation or case: "Île-de-France" → "ile de france". */
function plain(name: string): string {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** core is a plain name without the words for its kind: "Tokyo Prefecture" → "tokyo". */
function core(name: string): string {
  const all = plain(name);
  return all.replace(KINDS, " ").replace(/\s+/g, " ").trim() || all;
}

/**
 * matchNames finds the shape for each name, whatever the spelling: accents,
 * case, "Province" and other known names don't matter. Two names of one shape
 * are added up. `names` gives back the name you used for each shape, to
 * filter by.
 */
export function matchNames(set: ShapeSet, rows: readonly NamedValue[]): Matched {
  const exact = new Map<string, string>();
  const loose = new Map<string, string>();
  const put = (map: Map<string, string>, key: string, id: string) => {
    if (key && !map.has(key)) map.set(key, id);
  };
  const shapes = set.shapes.filter((s) => s.id);
  // A shape's own name wins over what another one is also called.
  for (const s of shapes) put(exact, plain(s.name), s.id);
  for (const s of shapes) for (const name of s.aka ?? []) put(exact, plain(name), s.id);
  for (const s of shapes) put(loose, core(s.name), s.id);
  for (const s of shapes) for (const name of s.aka ?? []) put(loose, core(name), s.id);

  const found: Matched = { values: {}, names: {}, unmatched: [] };
  for (const row of rows) {
    const id = exact.get(plain(row.name)) ?? loose.get(core(row.name));
    if (id === undefined) {
      found.unmatched.push(row);
      continue;
    }
    found.values[id] = (found.values[id] ?? 0) + row.value;
    found.names[id] ??= row.name;
  }
  return found;
}
