/**
 * Modelo de rendimiento en carrera tipo VDOT (fórmulas de Daniels y Gilbert).
 * Da un índice único a partir de marcas de distintas distancias y deriva ritmos de entrenamiento.
 */

/** Coste de oxígeno (ml/kg/min) a una velocidad en m/min. */
const vo2AtVelocity = (v: number) => -4.6 + 0.182258 * v + 0.000104 * v * v;

/** Fracción del VO2max sostenible durante `t` minutos. */
const fractionForDuration = (t: number) =>
  0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);

/** Índice VDOT de una marca: distancia en metros, tiempo en segundos. */
export function vdotFromRace(distanceM: number, timeS: number): number {
  const minutes = timeS / 60;
  return vo2AtVelocity(distanceM / minutes) / fractionForDuration(minutes);
}

/** Velocidad (m/min) que exige una fracción dada del VDOT. */
function velocityAtFraction(vdot: number, fraction: number): number {
  const c = -(4.6 + fraction * vdot);
  return (-0.182258 + Math.sqrt(0.182258 ** 2 - 4 * 0.000104 * c)) / (2 * 0.000104);
}

/** Segundos por km a partir de una velocidad en m/min. */
const secPerKm = (v: number) => 60_000 / v;

export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function parsePace(pace: string): number {
  const [m, s] = pace.split(":").map(Number);
  if (m === undefined || s === undefined || Number.isNaN(m) || Number.isNaN(s)) throw new RangeError(`Ritmo inválido: ${pace}`);
  return m * 60 + s;
}

/** Fracciones del VDOT para cada zona. Valores iniciales, configurables. */
export const PACE_ZONES = {
  easyFast: 0.74,
  easySlow: 0.65,
  marathon: 0.81,
  threshold: 0.88,
  interval: 0.975,
  repetition: 1.05,
} as const;

export interface RunPaces {
  /** Rango "rápido-lento". */
  easy: string;
  marathon: string;
  threshold: string;
  interval: string;
  repetition: string;
}

export function runPacesFromVdot(vdot: number): RunPaces {
  const p = (f: number) => formatPace(secPerKm(velocityAtFraction(vdot, f)));
  return {
    easy: `${p(PACE_ZONES.easyFast)}-${p(PACE_ZONES.easySlow)}`,
    marathon: p(PACE_ZONES.marathon),
    threshold: p(PACE_ZONES.threshold),
    interval: p(PACE_ZONES.interval),
    repetition: p(PACE_ZONES.repetition),
  };
}

/** Distancias de las pruebas de referencia, en metros. */
export const RACE_DISTANCES_M: Record<string, number> = {
  run_1k: 1000,
  run_3k: 3000,
  run_5k: 5000,
  run_10k: 10000,
  run_half: 21097.5,
  run_marathon: 42195,
};

/**
 * VDOT combinado de varias marcas: media ponderada que favorece las más recientes y las de distancias
 * intermedias (5k-media), que suelen representar mejor el nivel actual.
 */
export function combinedVdot(marks: { key: string; timeS: number; ageDays?: number }[]): number | undefined {
  let sum = 0;
  let weights = 0;
  for (const m of marks) {
    const distance = RACE_DISTANCES_M[m.key];
    if (!distance) continue;
    const recency = Math.exp(-(m.ageDays ?? 0) / 180);
    const distanceWeight = distance >= 5000 && distance <= 21097.5 ? 1 : 0.6;
    const w = recency * distanceWeight;
    sum += vdotFromRace(distance, m.timeS) * w;
    weights += w;
  }
  return weights > 0 ? sum / weights : undefined;
}
