import { describe, expect, it } from "vitest";

import regions from "../src/data/regions.js";
import { hasRegions, loadRegions, loadWorld, matchNames, stepOf } from "../src/index.js";
import type { Borders } from "../src/index.js";

const map = async (code: string) => {
  const set = await loadRegions(code);
  if (!set) throw new Error(`no map of ${code}`);
  return set;
};

describe("stepOf", () => {
  it("gives nothing for no value, the first colour to one and the last to the most", () => {
    expect([0, -1, Number.NaN].map((v) => stepOf(v, 100, 5))).toEqual([-1, -1, -1]);
    expect([1, 5, 30, 100].map((v) => stepOf(v, 100, 5))).toEqual([0, 1, 2, 4]);
    expect(stepOf(5, 0, 5)).toBe(-1);
  });
});

describe("matchNames", () => {
  // The spellings Amazon CloudFront and MaxMind send.
  it.each([
    ["FR", "Ile-de-France", "Île-de-France"],
    ["JP", "Tokyo", "Tokyo"],
    ["BR", "Sao Paulo", "São Paulo"],
    ["AE", "Dubai", "Emirate of Dubai"],
    ["GB", "England", "England"],
    ["IN", "National Capital Territory of Delhi", "Delhi"],
    ["DE", "Bayern", "Bavaria"],
    ["NL", "Noord-Holland", "North Holland"],
    ["US", "WASHINGTON", "Washington"],
    ["CA", "Québec", "Quebec"],
  ])("%s: finds %s", async (code, given, name) => {
    const set = await map(code);
    const { values, unmatched } = matchNames(set, [{ name: given, value: 3 }]);
    expect(unmatched).toEqual([]);
    const [id] = Object.keys(values);
    expect(set.shapes.find((s) => s.id === id)?.name).toBe(name);
  });
  it("adds up two spellings of one place, and gives back what it can't place", async () => {
    const found = matchNames(await map("BR"), [{ name: "Sao Paulo", value: 3 }, { name: "São Paulo", value: 2 }, { name: "Atlantis", value: 1 }]);
    expect(Object.values(found.values)).toEqual([5]);
    expect(Object.values(found.names)).toEqual(["Sao Paulo"]);
    expect(found.unmatched).toEqual([{ name: "Atlantis", value: 1 }]);
  });
});

describe("the maps", () => {
  it("has every large country once, by code", async () => {
    for (const borders of ["default", "in"] as const) {
      const ids = (await loadWorld(borders)).shapes.map((s) => s.id).filter(Boolean);
      expect(new Set(ids).size).toBe(ids.length);
      for (const code of ["IN", "US", "CN", "FR", "NO", "TW", "SG", "ZA", "BR"]) expect(ids).toContain(code);
    }
  });
  it("has Kosovo where the borders do: India draws it within Serbia", async () => {
    const has = async (borders: Borders) => (await loadWorld(borders)).shapes.some((s) => s.id === "XK");
    expect([await has("default"), await has("in")]).toEqual([true, false]);
  });
  it("draws what India claims only with India's borders", async () => {
    expect((await loadRegions("IN"))?.shapes.some((s) => s.disputed)).toBe(false);
    expect((await loadRegions("IN", "in"))?.shapes.some((s) => s.disputed)).toBe(true);
  });
  it("has shapes with unique ids and a drawing in every country it lists", async () => {
    for (const code of Object.keys(regions)) {
      const set = await map(code);
      const ids = set.shapes.map((s) => s.id).filter(Boolean);
      expect(set.shapes.length, code).toBeGreaterThan(0);
      expect(set.height, code).toBeGreaterThan(50);
      expect(new Set(ids).size, code).toBe(ids.length);
      expect(set.shapes.every((s) => /^M[-\d.]/.test(s.d) && !s.d.includes("NaN")), code).toBe(true);
    }
  });
  it("says there is no map of a place it doesn't know", async () => {
    expect(hasRegions("ZZ")).toBe(false);
    expect(hasRegions("toString")).toBe(false);
    expect(await loadRegions("ZZ")).toBeNull();
  });
});
