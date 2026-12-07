import { describe, expect, it } from "vitest";
import { availableMovements, EQUIPMENT_TEMPLATES, getMovement, MOVEMENTS } from "../src";
import { DISCIPLINES } from "@trainatr/disciplines";

describe("catálogo", () => {
  it("los ids son únicos", () => {
    expect(new Set(MOVEMENTS.map((m) => m.id)).size).toBe(MOVEMENTS.length);
  });

  it("en un box de CrossFit están los imprescindibles de Jose", () => {
    const ids = availableMovements(EQUIPMENT_TEMPLATES.crossfit_box).map((m) => m.id);
    for (const id of ["bench_press", "strict_press", "pull_up", "deadlift", "back_squat", "hip_thrust", "nordic_curl", "snatch", "clean", "jerk"]) {
      expect(ids).toContain(id);
    }
  });

  it("sin material solo quedan ejercicios sin material, y se respetan los vetados", () => {
    const list = availableMovements([], ["burpee"]);
    expect(list.every((m) => m.equipment.length === 0)).toBe(true);
    expect(list.map((m) => m.id)).not.toContain("burpee");
    expect(list.map((m) => m.id)).toContain("easy_run");
  });

  it("cada movimiento pertenece a una disciplina con módulo", () => {
    for (const m of MOVEMENTS) expect(DISCIPLINES[m.discipline]).toBeDefined();
    expect(getMovement("clean")?.loadable).toBe(true);
  });
});
