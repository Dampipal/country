# Country

Coloured maps for React: the whole world, and the regions of 212 countries.

- **Nothing to sign up for.** No map tiles, no API key, no request to anyone's server. The shapes are in the package.
- **Light.** No dependencies. The world is about 45 KB compressed; a country's regions load only when you show them, most under 10 KB.
- **Forgiving with names.** `Sao Paulo`, `São Paulo` and `State of São Paulo` are the same place.
- **Yours to style.** Any CSS colour or variable, light and dark.

## Install

```sh
npm install @viakite/country
```

React 18 or later. The package is ES modules only.

## The world

```tsx
import { WorldMap } from "@viakite/country";

<WorldMap
  label="Visitors by country"
  values={{ IN: 638, US: 173, DE: 32 }}
  onSelect={(code) => console.log(code)}
/>;
```

`values` is a number per [ISO 3166 code](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2). Places without a number stay grey and can't be clicked.

## One country

```tsx
import { RegionMap } from "@viakite/country";

<RegionMap
  country="IN"
  label="Visitors in India by region"
  regions={[
    { name: "Maharashtra", value: 210 },
    { name: "Karnataka", value: 180 },
  ]}
  missing={<p>No map of this country.</p>}
/>;
```

`onSelect` and `selected` use the names as you gave them, so they fit straight into your own filters.

## Props

Both maps take:

| Prop | What it does |
|---|---|
| `label` | What the map shows, for screen readers. Required |
| `colors` | Colours from few to many. Default: five oranges |
| `emptyColor`, `borderColor` | Places without a number, and the lines between places |
| `format` | Writes a number: `(n) => string` |
| `nameOf` | Renames a place, for instance into your reader's language |
| `onSelect` | Makes places with a number clickable |
| `selected` | The place to outline |
| `borders` | `"default"` or `"in"`; see [Borders](#borders) |
| `fallback` | What shows while the map loads |
| `className`, `tooltipClassName` | Your own styles; with `tooltipClassName` the box beside the pointer keeps only its position |

`RegionMap` also takes `missing`, for a country with no map of its regions (`hasRegions(code)` tells you first).

You can also set the CSS variables `--country-empty`, `--country-border`, `--country-outline`, `--country-tip` and `--country-tip-text`.

`MapLegend` is the key under a map: `<MapLegend max={638} />`.

A map can't be read place by place with a keyboard or a screen reader. Show the same numbers in a list beside it.

## Without waiting for the map

The maps load their shapes after the page. To draw one at once, or on a server, import the shapes yourself:

```tsx
import { ShapeMap } from "@viakite/country";
import world from "@viakite/country/data/world";

<ShapeMap shapes={world} label="World" values={{ IN: 638 }} />;
```

A country's regions are at `@viakite/country/data/regions/IN`.

## Matching names yourself

```ts
import { loadRegions, matchNames } from "@viakite/country";

const brazil = await loadRegions("BR");
if (brazil) {
  const { values, unmatched } = matchNames(brazil, [{ name: "Sao Paulo", value: 9 }]);
}
```

`unmatched` is what no region is called, so nothing goes missing without you knowing.

## Borders

Countries disagree about borders, and no map can please everyone. The default is [Natural Earth's](https://www.naturalearthdata.com/about/disputed-boundaries-policy/): who holds the land today. `borders="in"` draws them as India does. If you show maps in a country with laws about this, check which one you need.

Regions far from the rest of their country (the Azores, the Canary Islands) are left out of its map; keep them in your list.

## Working on it

```sh
pnpm install
pnpm demo    # the demo page
pnpm check   # lint, types, tests, build
```

`src/data` is built from Natural Earth by `scripts/build-data.mjs`; the top of that file says how. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). The shapes come from [Natural Earth](https://www.naturalearthdata.com), which is in the public domain.
