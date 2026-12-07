import type { Prescription } from "@trainatr/format";

export interface ModeThresholds {
  /** Por debajo: RPE. */
  percentFrom: number;
  /** Desde aquí: carga o ritmo fijo. */
  fixedFrom: number;
}

export const DEFAULT_MODE_THRESHOLDS: ModeThresholds = { percentFrom: 0.4, fixedFrom: 0.75 };

export type PrescriptionMode = Prescription["mode"];

/** Modo de prescripción según la confianza en la estimación del ejercicio. */
export function prescriptionModeFor(
  confidence: number | undefined,
  thresholds: ModeThresholds = DEFAULT_MODE_THRESHOLDS,
): Exclude<PrescriptionMode, "check"> {
  if (confidence === undefined || confidence < thresholds.percentFrom) return "rpe";
  if (confidence < thresholds.fixedFrom) return "percent";
  return "fixed";
}

/**
 * Ajuste de carga del siguiente escalón según la diferencia entre RPE real y objetivo.
 * Devuelve un multiplicador sobre la carga prevista.
 */
export function rpeAdjustment(targetRpe: number, actualRpes: number[], tolerance = 1.5, step = 0.05): number {
  if (actualRpes.length === 0) return 1;
  const avg = actualRpes.reduce((a, b) => a + b, 0) / actualRpes.length;
  const diff = avg - targetRpe;
  if (diff >= tolerance) return 1 - step;
  if (diff <= -tolerance) return 1 + step;
  return 1;
}
