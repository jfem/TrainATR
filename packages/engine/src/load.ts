import type { WeekFile } from "@trainatr/format";

/** Carga interna de sesión: RPE de sesión × minutos (método de Foster). */
export const sessionLoad = (sessionRpe: number, minutes: number): number => sessionRpe * minutes;

export interface WeekSummary {
  plannedSessions: number;
  completed: number;
  partial: number;
  skipped: number;
  /** 0 a 1. Las parciales cuentan la mitad. */
  compliance: number;
  internalLoad: number;
  /** Días con bienestar malo (media de las cuatro escalas ≤ 2,5). */
  poorWellnessDays: number;
}

export function summarizeWeek(week: WeekFile): WeekSummary {
  const sessions = week.plan.sessions;
  let completed = 0;
  let partial = 0;
  let skipped = 0;
  let internalLoad = 0;
  for (const s of sessions) {
    const r = week.results[s.id];
    if (!r || r.status === "pending" || r.status === "skipped") {
      if (r?.status === "skipped") skipped++;
      continue;
    }
    if (r.status === "done") completed++;
    else partial++;
    if (r.sessionRpe !== undefined) internalLoad += sessionLoad(r.sessionRpe, r.durationMin ?? s.durationMin);
  }
  const poorWellnessDays = Object.values(week.wellness).filter(
    (w) => (w.sleep + w.fatigue + w.soreness + w.mood) / 4 <= 2.5,
  ).length;
  return {
    plannedSessions: sessions.length,
    completed,
    partial,
    skipped,
    compliance: sessions.length ? (completed + partial * 0.5) / sessions.length : 0,
    internalLoad,
    poorWellnessDays,
  };
}

export interface LoadRules {
  /** Subida máxima de carga semana a semana. */
  maxWeeklyIncrease: number;
  /** Cumplimiento mínimo para progresar. */
  minComplianceToProgress: number;
  /** Días de bienestar malo a partir de los cuales se rebaja la carga. */
  poorWellnessDaysToDeload: number;
  /** Rebaja aplicada por bienestar malo. */
  wellnessDeload: number;
}

export const DEFAULT_LOAD_RULES: LoadRules = {
  maxWeeklyIncrease: 0.1,
  minComplianceToProgress: 0.6,
  poorWellnessDaysToDeload: 3,
  wellnessDeload: 0.15,
};

export type LoadDecision = "progress" | "repeat" | "deload";

/**
 * Carga interna objetivo de la semana siguiente.
 * `desiredIncrease` es lo que pediría el bloque ATR (por ejemplo +8 % en acumulación).
 */
export function nextWeekLoadTarget(
  last: WeekSummary,
  previousLoads: number[],
  desiredIncrease: number,
  rules: LoadRules = DEFAULT_LOAD_RULES,
): { target: number; decision: LoadDecision; acwr: number | undefined } {
  const chronic = previousLoads.length ? previousLoads.reduce((a, b) => a + b, 0) / previousLoads.length : undefined;
  const acwr = chronic ? last.internalLoad / chronic : undefined;

  if (last.poorWellnessDays >= rules.poorWellnessDaysToDeload) {
    return { target: last.internalLoad * (1 - rules.wellnessDeload), decision: "deload", acwr };
  }
  if (last.compliance < rules.minComplianceToProgress) {
    return { target: last.internalLoad, decision: "repeat", acwr };
  }
  const increase = Math.min(desiredIncrease, rules.maxWeeklyIncrease);
  return { target: last.internalLoad * (1 + increase), decision: increase > 0 ? "progress" : "repeat", acwr };
}
