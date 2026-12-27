# Contributing

Thanks for helping. Bug reports with a country code and a region name are the most useful of all.

## Where things are

```
src/components/  WorldMap and RegionMap (what people use), ShapeMap (the drawing), MapTooltip, MapLegend
src/hooks/       useShapes: loads a map after the page
src/lib/         load (the data), match (names to shapes), scale (numbers to colours)
src/data/        the shapes, built by scripts/build-data.mjs: never edit them by hand
test/            one file for the logic and the data, one for the components
demo/            the page `pnpm demo` opens
```

## Before a pull request

- `pnpm check` passes.
- A fix comes with a test that fails without it. A name that isn't found goes in the table in `test/lib.test.ts`.
- No new dependency.
- One change per pull request, with a line in `CHANGELOG.md`.
