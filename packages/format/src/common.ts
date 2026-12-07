import { z } from "zod";

/** Fecha de calendario sin hora, en formato ISO (AAAA-MM-DD). */
export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha ISO AAAA-MM-DD");
export type IsoDate = z.infer<typeof IsoDate>;

/** Ritmo de carrera "m:ss" por km. */
export const Pace = z.string().regex(/^\d{1,2}:[0-5]\d$/, "Ritmo m:ss/km");

/** Identificador corto y estable (sesiones, bloques, movimientos...). */
export const Id = z.string().min(1).max(64).regex(/^[a-z0-9_-]+$/i, "Identificador alfanumérico");

export const DisciplineId = z.enum(["strength", "weightlifting", "running", "metcon"]);
export type DisciplineId = z.infer<typeof DisciplineId>;

export const AtrBlock = z.enum(["A", "T", "R"]);
export type AtrBlock = z.infer<typeof AtrBlock>;

export const CompetitionPriority = z.enum(["A", "B", "C"]);
export type CompetitionPriority = z.infer<typeof CompetitionPriority>;

/** Métricas que el móvil puede pedir registrar. Las declara cada módulo de disciplina. */
export const MetricKey = z.enum([
  "load_kg",
  "reps",
  "rpe",
  "rounds",
  "extra_reps",
  "time_s",
  "pace",
  "distance_km",
  "duration_min",
  "done",
]);
export type MetricKey = z.infer<typeof MetricKey>;
