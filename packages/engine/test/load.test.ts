import { describe, expect, it } from "vitest";
import type { WeekFile } from "@trainatr/format";
import { nextWeekLoadTarget, summarizeWeek } from "../src";

const week = (results: WeekFile["results"], wellness: WeekFile["wellness"] = {}): WeekFile =>
  ({
    plan: {
      planHash: "sha256:" + "0".repeat(64),
      sessions: ["s1", "s2", "s3", "s4"].map((id) => ({ id, durationMin: 60 })),
    },
    results,
    wellness,
  }) as unknown as WeekFile;

describe("carga semanal", () => {
  it("resume cumplimiento y carga interna", () => {
    const s = summarizeWeek(
      week({
        s1: { status: "done", sessionRpe: 7, durationMin: 60, blocks: {} },
        s2: { status: "partial", sessionRpe: 6, blocks: {} },
        s3: { status: "skipped", blocks: {} },
      }),
    );
    expect(s).toMatchObject({ completed: 1, partial: 1, skipped: 1, internalLoad: 7 * 60 + 6 * 60 });
    expect(s.compliance).toBeCloseTo(0.375);
  });

  it("progresa con techo del 10 %", () => {
    const s = summarizeWeek(week(Object.fromEntries(["s1", "s2", "s3", "s4"].map((id) => [id, { status: "done", sessionRpe: 5, blocks: {} }]))));
    const r = nextWeekLoadTarget(s, [1000, 1100], 0.2);
    expect(r.decision).toBe("progress");
    expect(r.target).toBeCloseTo(s.internalLoad * 1.1);
  });

  it("repite si se cumple poco y descarga si el bienestar es malo", () => {
    const low = summarizeWeek(week({ s1: { status: "done", sessionRpe: 5, blocks: {} } }));
    expect(nextWeekLoadTarget(low, [], 0.08).decision).toBe("repeat");
    const bad = { sleep: 2, fatigue: 2, soreness: 2, mood: 3 };
    const tired = summarizeWeek(
      week(
        Object.fromEntries(["s1", "s2", "s3", "s4"].map((id) => [id, { status: "done", sessionRpe: 6, blocks: {} }])),
        { "2026-12-14": bad, "2026-12-15": bad, "2026-12-16": bad },
      ),
    );
    expect(nextWeekLoadTarget(tired, [], 0.08).decision).toBe("deload");
  });
});
