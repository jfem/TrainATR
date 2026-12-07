import type { AtrBlock, CompetitionPriority } from "@trainatr/format";
import { weeksBetween } from "./dates";
import { DEFAULT_ATR_RULES, minWeeksForA, type AtrRules } from "./atr";

/** Semanas mínimas (incluida la de la competición) desde la próxima semana por planificar. */
export function minLeadWeeks(priority: CompetitionPriority, currentBlock: AtrBlock, rules: AtrRules = DEFAULT_ATR_RULES): number {
  switch (priority) {
    case "A":
      // Desde T basta con terminar la T y hacer la R; desde A o R hace falta un ciclo de competición entero.
      return currentBlock === "T" ? rules.minT + 1 : minWeeksForA(rules) + 1;
    case "B":
      return 2;
    case "C":
      return 0;
  }
}

export interface CompetitionCheck {
  /** Semanas desde la próxima semana por planificar hasta la de la competición, ambas incluidas. */
  weeksAvailable: number;
  /** Prioridad más alta que se puede preparar con ese margen. */
  maxPriority: CompetitionPriority;
  /** La prioridad pedida cabe. */
  accepted: boolean;
  /** Mensaje para la interfaz cuando no cabe. */
  warning?: string;
}

const ORDER: CompetitionPriority[] = ["A", "B", "C"];

export function checkCompetition(
  nextPlanWeekStart: string,
  competitionDate: string,
  requested: CompetitionPriority,
  currentBlock: AtrBlock,
  rules: AtrRules = DEFAULT_ATR_RULES,
): CompetitionCheck {
  const weeksAvailable = weeksBetween(nextPlanWeekStart, competitionDate) + 1;
  const maxPriority = ORDER.find((p) => weeksAvailable >= minLeadWeeks(p, currentBlock, rules)) ?? "C";
  const accepted = ORDER.indexOf(requested) >= ORDER.indexOf(maxPriority);
  return {
    weeksAvailable,
    maxPriority,
    accepted,
    ...(accepted
      ? {}
      : {
          warning: `Con ${weeksAvailable} semana(s) de margen no da tiempo a prepararla como ${requested}. Se puede guardar como ${maxPriority}.`,
        }),
  };
}
