import { daysBetween } from "./dates";

export interface Observation {
  date: string;
  /** Estimación (1RM en kg, o VDOT) que da esta observación. */
  estimate: number;
  /** "declared" = dato de memoria; "measured" = registrado o importado. */
  source: "declared" | "measured";
}

export interface ConfidenceParams {
  /** Observaciones medidas para llegar al máximo de confianza por cantidad. */
  fullAt: number;
  /** Ventana en días en la que una observación cuenta como reciente. */
  windowDays: number;
  /** Semivida en días de la confianza sin datos nuevos. */
  halfLifeDays: number;
  /** Confianza que aporta solo un dato declarado de memoria. */
  declaredConfidence: number;
}

export const DEFAULT_CONFIDENCE: ConfidenceParams = {
  fullAt: 6,
  windowDays: 42,
  halfLifeDays: 45,
  declaredConfidence: 0.35,
};

export interface Estimate {
  value: number;
  confidence: number;
}

/**
 * Estimación actual y confianza (0 a 1) a partir de observaciones.
 * Sube con observaciones medidas recientes y coherentes entre sí; baja con el tiempo sin datos.
 */
export function estimateWithConfidence(
  observations: Observation[],
  today: string,
  params: ConfidenceParams = DEFAULT_CONFIDENCE,
): Estimate | undefined {
  if (observations.length === 0) return undefined;
  const measured = observations.filter((o) => o.source === "measured" && daysBetween(o.date, today) <= params.windowDays);

  if (measured.length === 0) {
    const latest = [...observations].sort((a, b) => daysBetween(b.date, a.date))[0]!;
    return { value: latest.estimate, confidence: params.declaredConfidence };
  }

  // Se toma el máximo de las tres mejores: un RPE alto en un mal día no debe hundir la estimación.
  const values = measured.map((o) => o.estimate).sort((a, b) => b - a);
  const top = values.slice(0, 3);
  const value = top.reduce((a, b) => a + b, 0) / top.length;

  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length);
  const cv = mean > 0 ? sd / mean : 1;

  const quantity = Math.min(1, measured.length / params.fullAt);
  const coherence = Math.max(0, 1 - cv / 0.1); // CV del 10 % o más = incoherente
  const lastDate = measured.map((o) => o.date).sort().at(-1)!;
  const decay = Math.pow(0.5, daysBetween(lastDate, today) / params.halfLifeDays);

  const confidence = Math.max(params.declaredConfidence * decay, quantity * (0.5 + 0.5 * coherence) * decay);
  return { value, confidence: Math.min(1, confidence) };
}
