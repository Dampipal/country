// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MapLegend, RegionMap, WorldMap } from "../src/index.js";

afterEach(cleanup);
const place = (container: HTMLElement, id: string) => {
  const el = container.querySelector(`[data-id="${id}"]`);
  if (!el) throw new Error(`${id} isn't drawn`);
  return el;
};

describe("WorldMap", () => {
  it("shows the fallback, then the world coloured by value", async () => {
    const { container } = render(<WorldMap label="Visitors by country" values={{ IN: 100, US: 1 }} colors={["pink", "red"]} emptyColor="gray" fallback="Loading" />);
    expect(container.textContent).toBe("Loading");
    await screen.findByRole("img", { name: "Visitors by country" });
    expect(["IN", "US", "BR"].map((id) => place(container, id).getAttribute("fill"))).toEqual(["red", "pink", "gray"]);
  });
  it("names the place under the pointer, and selects only places with a value", async () => {
    const onSelect = vi.fn();
    const { container } = render(<WorldMap label="World" values={{ IN: 1200 }} onSelect={onSelect} />);
    await screen.findByRole("img");
    fireEvent.pointerMove(place(container, "IN"));
    expect(screen.getByRole("status").textContent).toBe("India 1,200");
    fireEvent.click(place(container, "BR"));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(place(container, "IN"));
    expect(onSelect).toHaveBeenCalledWith("IN", expect.objectContaining({ name: "India" }));
  });
  it("puts a dot on a place too small to see", async () => {
    const { container } = render(<WorldMap label="World" values={{ SG: 5 }} />);
    await screen.findByRole("img");
    expect(container.querySelector('circle[data-id="SG"]')).not.toBeNull();
    expect(container.querySelectorAll("circle")).toHaveLength(1);
  });
  it("renders on a server without the map", () => {
    expect(renderToString(<WorldMap label="World" values={{}} fallback={<p>Loading</p>} />)).toContain("Loading");
  });
});

describe("RegionMap", () => {
  it("matches names, and selects with the name it was given", async () => {
    const onSelect = vi.fn();
    const { container } = render(<RegionMap country="BR" label="Brazil" regions={[{ name: "Sao Paulo", value: 9 }]} onSelect={onSelect} selected="Sao Paulo" />);
    await screen.findByRole("img", { name: "Brazil" });
    fireEvent.click(place(container, "BR-SP"));
    expect(onSelect).toHaveBeenCalledWith("Sao Paulo");
    expect(container.querySelectorAll('path[fill="none"]')).toHaveLength(1);
  });
  it("changes with the country, and says when there is no map", async () => {
    const at = (country: string) => <RegionMap country={country} label={country} regions={[]} missing="No map" />;
    const { container, rerender } = render(at("GB"));
    await screen.findByRole("img", { name: "GB" });
    rerender(at("ZZ"));
    await waitFor(() => expect(container.textContent).toBe("No map"));
  });
});

describe("MapLegend", () => {
  it("goes from 1 to the largest number, and leaves the scale out without one", () => {
    const { container, rerender } = render(<MapLegend max={638} />);
    expect(container.textContent).toBe("None1638");
    rerender(<MapLegend max={0} />);
    expect(container.textContent).toBe("None");
  });
});
