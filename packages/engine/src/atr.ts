import type { AtrBlock, Competition } from "@trainatr/format";
import { addDays, mondayOf, weeksBetween } from "./dates";

export interface PlannedWeek {
  weekIndex: number;
  weekStart: string;
  block: AtrBlock;
  weekInBlock: number;
  blockLength: number;
  /** Competición A a la que apunta este ciclo, si la hay. */
  targetCompetitionId?: string;
}

export interface AtrRules {
  /** Ciclo por defecto sin competiciones A. */
  defaultCycle: { A: number; T: number; R: number };
  /** Longitudes mínimas de A y T para preparar una competición A. */
  minA: number;
  minT: number;
  maxA: number;
  maxT: number;
}

export const DEFAULT_ATR_RULES: AtrRules = {
  defaultCycle: { A: 4, T: 3, R: 1 },
  minA: 2,
  minT: 2,
  maxA: 5,
  maxT: 4,
};

/** Semanas mínimas (incluida la de la competición) para preparar una A con T y R completos. */
export const minWeeksForA = (rules: AtrRules = DEFAULT_ATR_RULES) => rules.minA + rules.minT + 1;

type Segment = { block: AtrBlock; length: number; target?: string };

/** Forma de un ciclo de `length` semanas que termina en su semana R. */
function cycleShape(length: number, rules: AtrRules): { A: number; T: number; R: number } {
  const R = 1;
  let T = Math.min(rules.maxT, Math.max(rules.minT, Math.round((length - R) * 0.4)));
  if (length - R - T > rules.maxA) T = Math.min(rules.maxT, length - R - rules.maxA);
  return { A: length - R - T, T, R };
}

/**
 * Reparte `length` semanas que terminan en una competición A en uno o varios ciclos ATR
 * de longitud parecida, de forma que ningún bloque A supere `maxA`.
 */
function cycleToCompetition(length: number, target: string, rules: AtrRules): Segment[] {
  const maxCycle = rules.maxA + rules.maxT + 1;
  const n = Math.ceil(length / maxCycle);
  const base = Math.floor(length / n);
  const out: Segment[] = [];
  for (let i = 0; i < n; i++) {
    const len = base + (i < length % n ? 1 : 0);
    const { A, T, R } = cycleShape(len, rules);
    const tag = i === n - 1 ? { target } : {};
    out.push({ block: "A", length: A, ...tag }, { block: "T", length: T, ...tag }, { block: "R", length: R, ...tag });
  }
  return out;
}

/**
 * Plan de bloques ATR desde `startDate` durante `horizonWeeks` semanas.
 * Cada competición A cierra un ciclo con su semana R en la semana de la competición.
 * Las A sin margen suficiente se ignoran aquí (el calendario ya avisa de ellas).
 */
export function planBlocks(
  startDate: string,
  horizonWeeks: number,
  competitions: Competition[],
  rules: AtrRules = DEFAULT_ATR_RULES,
): PlannedWeek[] {
  const start = mondayOf(startDate);
  const aComps = competitions
    .filter((c) => c.priority === "A")
    .map((c) => ({ id: c.id, week: weeksBetween(start, c.date) }))
    .filter((c) => c.week >= 0 && c.week < horizonWeeks)
    .sort((a, b) => a.week - b.week);

  const segments: Segment[] = [];
  let cursor = 0;
  for (const c of aComps) {
    const length = c.week - cursor + 1;
    if (length < minWeeksForA(rules)) continue;
    segments.push(...cycleToCompetition(length, c.id, rules));
    cursor = c.week + 1;
  }
  const { A, T, R } = rules.defaultCycle;
  // Tras la última A (o sin ninguna), ciclos por defecto hasta cubrir el horizonte.
  while (cursor < horizonWeeks) {
    segments.push({ block: "A", length: A }, { block: "T", length: T }, { block: "R", length: R });
    cursor += A + T + R;
  }

  const weeks: PlannedWeek[] = [];
  for (const seg of segments) {
    for (let i = 0; i < seg.length && weeks.length < horizonWeeks; i++) {
      weeks.push({
        weekIndex: weeks.length + 1,
        weekStart: addDays(start, weeks.length * 7),
        block: seg.block,
        weekInBlock: i + 1,
        blockLength: seg.length,
        ...(seg.target ? { targetCompetitionId: seg.target } : {}),
      });
    }
  }
  return weeks;
}
