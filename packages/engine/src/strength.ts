/**
 * Estimación de 1RM a partir de carga, repeticiones y RPE.
 * RIR (repeticiones en reserva) = 10 - RPE; se aplica Epley sobre reps + RIR.
 */
export function estimate1rm(loadKg: number, reps: number, rpe = 10): number {
  if (loadKg <= 0 || reps <= 0) throw new RangeError("Carga y repeticiones deben ser positivas");
  const rir = Math.max(0, 10 - rpe);
  const repsToFailure = reps + rir;
  if (repsToFailure <= 1) return loadKg;
  return loadKg * (1 + repsToFailure / 30);
}

/** Carga para un porcentaje de un 1RM, redondeada al incremento de discos disponible. */
export function loadForPercent(e1rmKg: number, percent: number, incrementKg = 2.5): number {
  return Math.round((e1rmKg * percent) / 100 / incrementKg) * incrementKg;
}

/** Carga esperada para hacer `reps` repeticiones a un RPE dado. Inversa de estimate1rm. */
export function loadForRepsAtRpe(e1rmKg: number, reps: number, rpe: number, incrementKg = 2.5): number {
  const repsToFailure = reps + Math.max(0, 10 - rpe);
  const raw = repsToFailure <= 1 ? e1rmKg : e1rmKg / (1 + repsToFailure / 30);
  return Math.round(raw / incrementKg) * incrementKg;
}
