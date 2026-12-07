import { describe, expect, it } from "vitest";
import { combinedVdot, formatPace, parsePace, runPacesFromVdot, vdotFromRace } from "../src";

describe("carrera", () => {
  it("las marcas de Jose dan un VDOT en torno a 47", () => {
    for (const [d, t] of [[5000, 1229], [10000, 2595], [21097.5, 5843]] as const) {
      const v = vdotFromRace(d, t);
      expect(v).toBeGreaterThan(46);
      expect(v).toBeLessThan(48.5);
    }
    const v = combinedVdot([
      { key: "run_5k", timeS: 1229 },
      { key: "run_10k", timeS: 2595 },
      { key: "run_half", timeS: 5843 },
    ])!;
    expect(v).toBeGreaterThan(46);
    expect(v).toBeLessThan(48);
  });

  it("deriva ritmos coherentes con el documento de diseño", () => {
    const p = runPacesFromVdot(47);
    const s = (x: string) => parsePace(x);
    expect(s(p.threshold)).toBeGreaterThanOrEqual(s("4:25"));
    expect(s(p.threshold)).toBeLessThanOrEqual(s("4:35"));
    expect(s(p.interval)).toBeLessThan(s(p.threshold));
    expect(s(p.repetition)).toBeLessThan(s(p.interval));
    expect(s(p.marathon)).toBeGreaterThan(s(p.threshold));
  });

  it("formatea y lee ritmos", () => {
    expect(formatPace(270)).toBe("4:30");
    expect(parsePace("5:05")).toBe(305);
  });
});
