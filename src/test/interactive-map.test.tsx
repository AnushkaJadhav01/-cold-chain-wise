import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act, fireEvent } from "@testing-library/react";
import InteractiveMap from "@/components/InteractiveMap";

// jsdom has no SVG geometry API; real browsers do. Leaflet needs it to pick its SVG renderer for polylines.
vi.hoisted(() => {
  (SVGElement.prototype as unknown as { createSVGRect: () => object }).createSVGRect = () => ({});
});

const shipments = [
  { id: "SH-001", from: "Nashik", to: "Mumbai", temp: 4, eta: "2h 15m", risk: 12, progress: 0.4, product: "Dairy" },
  { id: "SH-002", from: "Pune", to: "Bangalore", temp: 6.5, eta: "8h 30m", risk: 40, progress: 0.2, product: "Vaccines" },
];

const props = {
  depot: "Nashik", cities: ["Mumbai", "Bangalore", "Delhi"], optimized: true,
  simulationActive: false, shipments, product: "Vaccines", targetTemp: 4, priority: "Express",
};

describe("InteractiveMap", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("renders a Leaflet map with depot, stop markers, planned truck and route lines", () => {
    const { container } = render(<InteractiveMap {...props} />);
    expect(container.querySelector(".leaflet-container")).toBeTruthy();
    expect(container.querySelector(".leaflet-tile-pane")).toBeTruthy();
    // depot + 3 stops + 1 consolidated planned truck (optimized)
    expect(container.querySelectorAll(".leaflet-marker-icon").length).toBe(5);
    expect(container.querySelectorAll("path.leaflet-interactive").length).toBeGreaterThanOrEqual(1);
  });

  it("uses one truck per destination for traditional routes and adds fleet trucks while simulating", () => {
    const { container, rerender } = render(<InteractiveMap {...props} optimized={false} />);
    expect(container.querySelectorAll(".leaflet-marker-icon").length).toBe(1 + 3 + 3);
    rerender(<InteractiveMap {...props} optimized={false} simulationActive />);
    expect(container.querySelectorAll(".leaflet-marker-icon").length).toBe(1 + 3 + 3 + 2);
  });

  it("moves planned trucks while the simulation runs and shows full details in the popup", () => {
    const { container } = render(<InteractiveMap {...props} simulationActive />);
    // fleet trucks are added first; the planned truck (PLN-01) is the last truck marker
    const truck = () => Array.from(container.querySelectorAll<HTMLElement>(".leaflet-marker-icon")).filter(m => m.querySelector("svg rect")).pop()!;
    const where = () => { const s = truck().style; return `${s.transform}|${s.left}|${s.top}`; };
    const before = where();
    act(() => { vi.advanceTimersByTime(2000); });
    expect(where()).not.toBe(before);
    fireEvent.click(truck());
    const popup = container.querySelector(".leaflet-popup-content")?.textContent ?? "";
    for (const text of ["PLN-01", "Nashik", "Vaccines", "Temperature", "Target", "4°C", "ETA", "Risk", "Delivery progress", "Express"]) {
      expect(popup).toContain(text);
    }
  });

  it("handles unknown depot / empty selection without crashing", () => {
    const { container } = render(<InteractiveMap {...props} depot="Nowhere" cities={[]} />);
    expect(container.querySelector(".leaflet-container")).toBeTruthy();
  });
});