import type { ShapeSet } from "../types.js";

/** Every country that has regions, by its code, loaded when asked for. */
declare const regions: Record<string, () => Promise<{ default: ShapeSet }>>;
export default regions;
