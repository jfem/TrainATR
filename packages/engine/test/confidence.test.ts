import { describe, expect, it } from "vitest";
import { estimateWithConfidence, prescriptionModeFor, rpeAdjustment } from "../src";

describe("confianza y modo de prescripción", () => {
  it("un RM de memoria da confianza baja → RPE", () => {
    const e = estimateWithConfidence([{ date: "2026-06-01", estimate: 110, source: "declared" }], "2026-12-14")!;
    expect(e.value).toBe(110);
    expect(prescriptionModeFor(e.confidence)).toBe("rpe");
  });

  it("varias series recientes y coherentes suben a carga fija", () => {
    const obs = ["2026-11-20", "2026-11-24", "2026-11-27", "2026-12-01", "2026-12-04", "2026-12-08"].map((date, i) => ({
      date,
      estimate: 104 + (i % 2),
      source: "measured" as const,
    }));
    const e = estimateWithConfidence(obs, "2026-12-10")!;
    expect(e.confidence).toBeGreaterThan(0.75);
    expect(prescriptionModeFor(e.confidence)).toBe("fixed");
  });

  it("pocas series dejan el ejercicio en porcentaje", () => {
    const obs = ["2026-12-01", "2026-12-04", "2026-12-08"].map((date) => ({ date, estimate: 104, source: "measured" as const }));
    expect(prescriptionModeFor(estimateWithConfidence(obs, "2026-12-09")!.confidence)).toBe("percent");
  });

  it("la confianza decae sin datos", () => {
    const obs = Array.from({ length: 6 }, () => ({ date: "2026-12-01", estimate: 104, source: "measured" as const }));
    const fresh = estimateWithConfidence(obs, "2026-12-02")!.confidence;
    const later = estimateWithConfidence(obs, "2027-01-10")!.confidence;
    expect(later).toBeLessThan(fresh);
  });

  it("ajusta la carga por RPE real", () => {
    expect(rpeAdjustment(7, [8.5, 9])).toBeLessThan(1);
    expect(rpeAdjustment(7, [5, 5.5])).toBeGreaterThan(1);
    expect(rpeAdjustment(7, [7.5])).toBe(1);
  });
});
