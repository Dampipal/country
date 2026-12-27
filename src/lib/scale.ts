/** DEFAULT_COLORS go from few to many. */
export const DEFAULT_COLORS = ["#FFD9BF", "#FFB27A", "#FF8A47", "#E8590F", "#A83803"];

/**
 * stepOf is which of `steps` colours a value gets, or -1 for nothing. It
 * follows the square root, so one very large country doesn't leave all the
 * others in the first colour.
 */
export function stepOf(value: number, max: number, steps: number): number {
  if (!(value > 0) || !(max > 0) || steps < 1) return -1;
  return Math.min(steps - 1, Math.floor(Math.sqrt(value / max) * steps));
}
