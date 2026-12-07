import { describe, expect, it } from "vitest";
import { estimate1rm, loadForPercent, loadForRepsAtRpe } from "../src";

describe("fuerza", () => {
  it("un single a RPE 10 es el 1RM", () => {
    expect(estimate1rm(110, 1, 10)).toBe(110);
  });
  it("tiene en cuenta las repeticiones en reserva", () => {
    // 80 kg × 6 a RPE 7 = 9 reps al fallo → 80 × 1,3 = 104
    expect(estimate1rm(80, 6, 7)).toBeCloseTo(104);
  });
  it("loadForRepsAtRpe es la inversa, redondeada a 2,5 kg", () => {
    expect(loadForRepsAtRpe(104, 6, 7)).toBe(80);
  });
  it("redondea porcentajes al incremento de discos", () => {
    expect(loadForPercent(110, 75)).toBe(82.5);
  });
});
