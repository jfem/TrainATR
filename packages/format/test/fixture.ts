import type { WeekFile } from "../src";

/** Semana de ejemplo (sin planHash), basada en la semana 1 del documento de diseño. */
export const sampleWeek = (): Omit<WeekFile, "plan"> & { plan: Omit<WeekFile["plan"], "planHash"> } => ({
  schemaVersion: 1,
  programId: "prg_jose_2026",
  weekId: "w01",
  weekIndex: 1,
  weekStart: "2026-12-14",
  phase: { block: "A", weekInBlock: 1, blockLength: 4 },
  context: {
    e1rm: { back_squat: { kg: 110, confidence: 0.35 } },
    runPaces: { easy: "5:20-5:50", threshold: "4:30", interval: "4:10" },
  },
  explanation: "Semana 1 de acumulación: volumen moderado y todo por RPE.",
  plan: {
    sessions: [
      {
        id: "s1",
        plannedDate: "2026-12-14",
        discipline: "strength",
        title: "Fuerza A: sentadilla + empuje",
        durationMin: 60,
        blocks: [
          { id: "b1", movement: "back_squat", sets: 4, reps: 6, prescription: { mode: "rpe", target: 7 }, log: ["load_kg", "reps", "rpe"] },
          { id: "b2", movement: "nordic_curl", sets: 3, reps: 5, prescription: { mode: "check" }, log: ["done"] },
        ],
      },
      {
        id: "s2",
        plannedDate: "2026-12-15",
        discipline: "running",
        title: "Series 5×1000 m",
        durationMin: 45,
        blocks: [
          { id: "b1", movement: "interval_run", sets: 5, distanceKm: 1, prescription: { mode: "fixed", pace: "4:30" }, log: ["time_s", "rpe"] },
        ],
      },
    ],
  },
  results: {},
  wellness: {},
});
