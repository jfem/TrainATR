import { describe, expect, it } from "vitest";
import type { Competition } from "@trainatr/format";
import { checkCompetition, planBlocks } from "../src";

const comp = (id: string, date: string, priority: Competition["priority"]): Competition => ({
  id,
  name: id,
  date,
  discipline: "running",
  priority,
});

const pattern = (weeks: ReturnType<typeof planBlocks>) => weeks.map((w) => w.block).join("");

describe("plan de bloques ATR", () => {
  it("sin competiciones A usa ciclos A4 T3 R1", () => {
    const weeks = planBlocks("2026-12-14", 16, []);
    expect(pattern(weeks)).toBe("AAAATTTRAAAATTTR");
    expect(weeks[0]).toMatchObject({ weekIndex: 1, weekStart: "2026-12-14", weekInBlock: 1, blockLength: 4 });
    expect(weeks[15]?.weekStart).toBe("2027-03-29");
  });

  it("una competición A cae en la semana R", () => {
    // Competición en la semana 10 (índice 9)
    const weeks = planBlocks("2026-12-14", 12, [comp("maraton", "2027-02-21", "A")]);
    const compWeek = weeks[9]!;
    expect(compWeek.block).toBe("R");
    expect(compWeek.targetCompetitionId).toBe("maraton");
    expect(weeks[8]?.block).toBe("T");
    expect(weeks.length).toBe(12);
  });

  it("una A lejana mete ciclos completos antes", () => {
    const weeks = planBlocks("2026-12-14", 20, [comp("a", "2027-05-02", "A")]); // domingo de la semana 20
    expect(weeks[19]?.block).toBe("R");
    expect(pattern(weeks)).toBe("AAAAATTTTRAAAAATTTTR");
  });

  it("ignora las B y C al construir bloques", () => {
    expect(pattern(planBlocks("2026-12-14", 8, [comp("b", "2027-01-10", "B")]))).toBe("AAAATTTR");
  });
});

describe("margen de competiciones", () => {
  it("una carrera a 4 semanas desde acumulación no cabe como A, sí como B", () => {
    // Caso del documento: 10KCPC a 4 semanas
    const r = checkCompetition("2026-10-26", "2026-11-21", "A", "A");
    expect(r.weeksAvailable).toBe(4);
    expect(r.accepted).toBe(false);
    expect(r.maxPriority).toBe("B");
    expect(r.warning).toMatch(/B/);
  });

  it("con margen suficiente acepta una A", () => {
    expect(checkCompetition("2026-12-14", "2027-02-21", "A", "A").accepted).toBe(true);
  });

  it("una C siempre cabe", () => {
    expect(checkCompetition("2026-12-14", "2026-12-16", "C", "T").accepted).toBe(true);
  });
});
