// Builds src/data: every country of the world, and the regions of each
// country, as SVG paths. The shapes are Natural Earth's (public domain).
//
//   node scripts/build-data.mjs <folder with the downloads>
//
// The folder holds three files of natural-earth-vector v5.1.2 (geojson/):
//   ne_50m_admin_0_countries.geojson
//   ne_10m_admin_0_countries_ind.geojson
//   ne_10m_admin_1_states_provinces.geojson
//
// Needs mapshaper (`npm i --no-save mapshaper`), which simplifies borders
// two shapes share as one line, so no gaps open between neighbours.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const from = process.argv[2];
if (!from) throw new Error("Usage: node scripts/build-data.mjs <folder with the downloads>");
const require = createRequire(join(process.env.MAPSHAPER ?? process.cwd(), "x.js"));
const mapshaper = require("mapshaper");
const out = join(dirname(fileURLToPath(import.meta.url)), "../src/data");
const WIDTH = 1000;
const BANNER = "// Built by scripts/build-data.mjs from Natural Earth (public domain). Do not edit by hand.\n";

const read = (name) => JSON.parse(readFileSync(join(from, name), "utf8"));
const collection = (features) => ({ type: "FeatureCollection", features });
const polygonsOf = (g) => (!g ? [] : g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);

/** shape runs mapshaper's commands on named GeoJSON inputs and returns the features. */
async function shape(inputs, commands) {
  const files = Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, JSON.stringify(v)]));
  const res = await mapshaper.applyCommands(`${commands} -o out.json format=geojson`, files);
  const result = JSON.parse(res["out.json"]);
  return result.features ?? [];
}

const areaOf = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return sum + x * b - a * y; }, 0)) / 2;

const boxOfRing = (ring) => [Math.min(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[1]))];
const join2 = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
/** gap is how far apart two boxes are. */
const gap = (a, b) => Math.hypot(Math.max(0, a[0] - b[2], b[0] - a[2]), Math.max(0, a[1] - b[3], b[1] - a[3]));

/**
 * frameOf is the box a map is framed around: the largest piece, then every
 * piece near what is in the box already. An archipelago chains together,
 * while islands an ocean away (the Azores, Bonaire) don't shrink the rest.
 */
function frameOf(features) {
  const pieces = features.flatMap((f) => polygonsOf(f.geometry)).map((p) => ({ box: boxOfRing(p[0]), area: areaOf(p[0]) })).sort((a, b) => b.area - a.area);
  const total = pieces.reduce((sum, p) => sum + p.area, 0);
  let box = pieces[0].box;
  let left = pieces.slice(1).filter((p) => p.area > total * 0.0002);
  for (let grew = true; grew; ) {
    grew = false;
    left = left.filter((p) => {
      if (gap(box, p.box) > 0.35 * Math.hypot(box[2] - box[0], box[3] - box[1])) return true;
      box = join2(box, p.box);
      grew = true;
      return false;
    });
  }
  return box;
}

/** draw turns projected features into paths in a box WIDTH wide, whole or tenth units, with relative lines to stay small. */
function draw(features, { frame, digits = 0, pad = 8 } = {}) {
  const [x0, y0, x1, y1] = frame ?? features.flatMap((f) => polygonsOf(f.geometry)).map((p) => boxOfRing(p[0])).reduce(join2);
  const k = (WIDTH - pad * 2) / (x1 - x0);
  const height = Math.round((y1 - y0) * k + pad * 2);
  const unit = 10 ** digits;
  const at = ([x, y]) => [Math.round(((x - x0) * k + pad) * unit), Math.round(((y1 - y) * k + pad) * unit)];
  const n = (v) => String(+(v / unit).toFixed(digits)).replace(/^(-?)0\./, "$1.");
  const shapes = features.map((f) => {
    let d = "";
    let best = { area: -1 };
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const polygon of polygonsOf(f.geometry)) {
      polygon.forEach((ring, hole) => {
        const pts = ring.slice(0, -1).map(at).filter((p, i, all) => i === 0 || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
        if (pts.length < 3) return;
        if (pts.every(([x, y]) => x < -WIDTH * unit * 0.2 || x > WIDTH * unit * 1.2 || y < -height * unit * 0.2 || y > height * unit * 1.2)) return;
        d += `M${n(pts[0][0])} ${n(pts[0][1])}l${pts.slice(1).map((p, i) => `${n(p[0] - pts[i][0])} ${n(p[1] - pts[i][1])}`).join(" ").replace(/ -/g, "-")}z`;
        if (hole) return;
        const xs = pts.map((p) => p[0] / unit); const ys = pts.map((p) => p[1] / unit);
        const area = areaOf(pts);
        const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        if (area > best.area) best = { area, x: Math.round((b[0] + b[2]) / 2), y: Math.round((b[1] + b[3]) / 2) };
        box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]); box[2] = Math.max(box[2], b[2]); box[3] = Math.max(box[3], b[3]);
      });
    }
    // Too small to see or point at: a point is drawn on it as well.
    const small = Math.max(box[2] - box[0], box[3] - box[1]) < 7;
    return { ...f.properties, d, ...(best.area < 0 ? {} : { at: [best.x, best.y] }), ...(small ? { small } : {}) };
  }).filter((s) => s.d);
  return { width: WIDTH, height, shapes };
}

const save = (name, set, note = "") => {
  const text = `${BANNER}${note}export default ${JSON.stringify(set)};\n`;
  writeFileSync(join(out, name), text);
  return text.length;
};

/** once joins shapes that share an id (a country and its far reefs) into one, named after the larger. */
function once(set) {
  const seen = new Map();
  for (const s of set.shapes) {
    const first = s.id && seen.get(s.id);
    if (!first) seen.set(s.id || Symbol(s.name), s);
    else {
      const [big, little] = first.d.length >= s.d.length ? [first, s] : [s, first];
      const { small, ...rest } = big;
      seen.set(s.id, { ...rest, d: big.d + little.d, ...(small && little.small ? { small } : {}) });
    }
  }
  return { ...set, shapes: [...seen.values()] };
}

/** codeOf is a country's ISO 3166 code, also where Natural Earth leaves it out. */
const codeOf = (p) => (/^[A-Z]{2}$/.test(p.ISO_A2) ? p.ISO_A2 : /^[A-Z]{2}$/.test(p.ISO_A2_EH) ? p.ISO_A2_EH : p.ADMIN === "Kosovo" ? "XK" : "");

async function world(file, simplify) {
  const features = read(file).features
    .filter((f) => codeOf(f.properties) !== "AQ" && f.properties.ADMIN !== "Antarctica")
    .map((f) => ({ ...f, properties: { id: codeOf(f.properties), name: f.properties.NAME_EN ?? f.properties.NAME } }));
  const projected = await shape({ "in.json": collection(features) }, `-i in.json ${simplify} -proj robin`);
  return once(draw(projected, { digits: 1, pad: 2 }));
}

// Where the regions people know are larger than Natural Earth's (districts, departments, provinces).
const GROUPS = { GB: "geonunit", FR: "region", IT: "region", ES: "region", BE: "region", IE: "", SI: "", LV: "", MK: "", MT: "", PH: "" };

const split = (v) => (v ?? "").split("|").map((s) => s.trim()).filter(Boolean);

async function regions(code, all, disputed) {
  const field = GROUPS[code];
  const own = all.filter((f) => f.properties.iso_a2 === code && !(code === "FR" && f.properties.geonunit !== "France"));
  if (own.length < 2) return 0;
  const used = new Map();
  const features = own.map(({ properties: p, ...f }) => {
    const name = field ? p[field] || p.name : p.name_en || p.name;
    // Natural Earth gives a few regions a neighbour's code; the second one keeps its own number instead.
    const code2 = p.iso_3166_2 || p.adm1_code;
    const id = field ? name : used.has(code2) && used.get(code2) !== name ? p.adm1_code : code2;
    if (!used.has(code2)) used.set(code2, name);
    return { ...f, properties: { id, name, aka: field ? "" : [...new Set([p.name, ...split(p.name_alt), ...split(p.name_local)])].filter((n) => n && n !== name).join("|") } };
  });
  if (disputed) features.push(disputed);
  const lons = features.flatMap((f) => polygonsOf(f.geometry).flatMap((p) => p[0].map(([x]) => x)));
  // A country on both sides of the 180th meridian is measured as one stretch.
  const wraps = lons.some((x) => x > 170) && lons.some((x) => x < -170);
  const turned = features.map((f) => ({ geometry: { type: "MultiPolygon", coordinates: polygonsOf(f.geometry).map((p) => p.map((ring) => ring.map(([x, y]) => [wraps && x < 0 ? x + 360 : x, y]))) } }));
  const [west, south, east, north] = frameOf(turned);
  const lon = ((west + east) / 2 + 540) % 360 - 180;
  const proj = code === "US" ? "albersusa" : `+proj=laea +lon_0=${lon.toFixed(2)} +lat_0=${((south + north) / 2).toFixed(2)}`;
  const merge = field ? "-dissolve id copy-fields=name,aka" : "";
  const projected = await shape({ "in.json": collection(features) }, `-i in.json ${merge} -proj ${proj}`);
  // Detail for the part that is seen: far islands don't make the rest coarse.
  const frame = frameOf(projected);
  const [x0, y0, x1, y1] = frame;
  const simple = await shape({ "in.json": collection(projected) }, `-i in.json -simplify planar interval=${Math.max(x1 - x0, y1 - y0) / 700} keep-shapes -clean`);
  const set = draw(simple, { frame });
  set.shapes = set.shapes.map(({ aka, id, name, d, at, disputed }) => ({ id, name, d, at, ...(aka ? { aka: aka.split("|") } : {}), ...(disputed ? { disputed } : {}) }));
  return save(`regions/${code}.js`, once(set));
}

rmSync(join(out, "regions"), { recursive: true, force: true });
mkdirSync(join(out, "regions"), { recursive: true });
console.log("world", save("world.js", await world("ne_50m_admin_0_countries.geojson", "-simplify 18% keep-shapes")));
console.log("world-in", save("world-in.js", await world("ne_10m_admin_0_countries_ind.geojson", "-simplify 2.6% keep-shapes"), "// The same world with India's borders as India draws them.\n"));

const states = read("ne_10m_admin_1_states_provinces.geojson").features;
// What India's own map has beyond the states Natural Earth lists for it: drawn with India, and marked.
const india = read("ne_10m_admin_0_countries_ind.geojson").features.filter((f) => codeOf(f.properties) === "IN");
const [beyond] = await shape(
  { "a.json": collection(india.map((f) => ({ ...f, properties: { part: "beyond" } }))), "b.json": collection(states.filter((f) => f.properties.iso_a2 === "IN").map((f) => ({ ...f, properties: {} }))) },
  "-i a.json -erase b.json -filter-slivers min-area=2000km2 -dissolve part",
);
const extra = beyond && { type: "Feature", properties: { id: "", name: "Claimed by India", aka: "", disputed: true }, geometry: beyond.geometry };
const codes = [...new Set(states.map((f) => f.properties.iso_a2))].filter((c) => /^[A-Z]{2}$/.test(c) && c !== "AQ").sort();
const made = [];
let total = 0;
for (const code of codes) {
  const size = await regions(code, states, code === "IN" ? extra : undefined);
  if (size) { made.push(code); total += size; }
}
writeFileSync(join(out, "regions.js"), `${BANNER}export default {\n${made.map((c) => `  ${c}: () => import("./regions/${c}.js"),`).join("\n")}\n};\n`);
console.log(`${made.length} countries with regions, ${Math.round(total / 1024)} KB`);
