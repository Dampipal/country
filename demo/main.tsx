import { useState } from "react";
import { createRoot } from "react-dom/client";

import { MapLegend, RegionMap, WorldMap } from "../src/index.js";
import "./demo.css";

const WORLD = { IN: 638, US: 173, ID: 37, DE: 32, GB: 32, CA: 25, FR: 25, BR: 23, NL: 20, JP: 19, SG: 17, ES: 16, NG: 14, AU: 9, ZA: 6 };
const REGIONS: Record<string, { name: string; value: number }[]> = {
  IN: [{ name: "Maharashtra", value: 210 }, { name: "Karnataka", value: 180 }, { name: "Delhi", value: 96 }, { name: "Telangana", value: 60 }, { name: "West Bengal", value: 12 }],
  US: [{ name: "California", value: 70 }, { name: "New York", value: 55 }, { name: "Texas", value: 30 }, { name: "Washington", value: 18 }],
};
const nameIn = new Intl.DisplayNames(["en"], { type: "region" });

/** Demo is the world; a click on a country opens its regions. */
function Demo() {
  const [country, setCountry] = useState<string>();
  const regions = (country && REGIONS[country]) || [];
  return (
    <main>
      <h1>Country</h1>
      <nav>
        <button type="button" onClick={() => setCountry(undefined)}>World</button>
        {country && <span> / {nameIn.of(country)}</span>}
      </nav>
      {country
        ? <RegionMap key={country} className="map" country={country} regions={regions} label={`Visitors in ${nameIn.of(country)} by region`} missing={<p>No regions here.</p>} />
        : <WorldMap className="map" values={WORLD} label="Visitors by country" onSelect={setCountry} />}
      <MapLegend max={Math.max(0, ...(country ? regions.map((r) => r.value) : Object.values(WORLD)))} />
    </main>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<Demo />);
