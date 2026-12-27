// Builds dist: the compiled source, its types, and the map data as it is.
import { execFileSync } from "node:child_process";
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (...path) => join(root, ...path);

rmSync(at("dist"), { recursive: true, force: true });
execFileSync(process.execPath, [at("node_modules/typescript/bin/tsc"), "-p", at("tsconfig.build.json")], { stdio: "inherit" });
cpSync(at("src/data"), at("dist/data"), { recursive: true });
// What `import x from "@viakite/country/data/…"` is typed as.
writeFileSync(at("dist/data/shape-set.d.ts"), 'import type { ShapeSet } from "../types.js";\ndeclare const shapes: ShapeSet;\nexport default shapes;\n');
