/** Shape is one country or region: its code, its name, and its outline as an SVG path. */
export type Shape = {
  /** id is the ISO 3166 code ("IN", "IN-MH"), or the name where a region has no code. Empty for land that has neither. */
  id: string;
  name: string;
  d: string;
  /** at is the middle of its largest piece. */
  at?: [number, number];
  /** aka is what else it is called, to match other people's names with. */
  aka?: string[];
  /** small marks a shape too small to see, which is drawn with a dot. */
  small?: boolean;
  /** disputed marks land a country claims and doesn't hold: drawn only with that country's borders. */
  disputed?: boolean;
};

/** ShapeSet is a map: the box its paths are drawn in, and its shapes. */
export type ShapeSet = { width: number; height: number; shapes: Shape[] };

/**
 * Borders is whose borders the map draws where countries disagree: "default"
 * is Natural Earth's (who holds the land today), "in" is India's own.
 */
export type Borders = "default" | "in";

/** Values are the numbers to colour by, keyed by a shape's id. */
export type Values = Record<string, number>;
