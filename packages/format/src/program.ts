import { z } from "zod";
import { CompetitionPriority, DisciplineId, Id, IsoDate } from "./common";

export const EquipmentId = z.enum([
  "barbell",
  "plates",
  "rack",
  "bench",
  "pullup_bar",
  "rings",
  "dumbbells",
  "kettlebells",
  "box",
  "jump_rope",
  "rower",
  "bike_erg",
  "ski_erg",
  "assault_bike",
  "ghd",
  "wall_ball",
  "sled",
  "cable_machine",
  "leg_machines",
  "bands",
  "track",
  "treadmill",
]);
export type EquipmentId = z.infer<typeof EquipmentId>;

export const Competition = z.object({
  id: Id,
  name: z.string().min(1).max(200),
  date: IsoDate,
  discipline: DisciplineId,
  /** Distancia o formato, texto libre ("10 km", "cross"). */
  format: z.string().max(100).optional(),
  priority: CompetitionPriority,
});
export type Competition = z.infer<typeof Competition>;

export const ReferenceMark = z.object({
  /** Movimiento ("back_squat") o prueba ("run_5k", "run_10k", "run_half"). */
  key: Id,
  /** kg para fuerza, segundos para pruebas de tiempo. */
  value: z.number().positive(),
  unit: z.enum(["kg", "s"]),
  /** Fecha aproximada de la marca, si se conoce. */
  date: IsoDate.optional(),
  /** "Declarada de memoria" frente a medida recientemente. */
  source: z.enum(["declared", "measured"]).default("declared"),
});
export type ReferenceMark = z.infer<typeof ReferenceMark>;

export const DisciplineGoal = z.object({
  discipline: DisciplineId,
  goal: z.string().max(500),
  /** Peso relativo en el programa, 0 a 1. */
  weight: z.number().min(0).max(1),
  sessionsPerWeek: z.number().int().min(0).max(14),
  sessionTypes: z.array(Id).default([]),
  /** Volumen semanal objetivo (min y km para carrera, por ejemplo). */
  weeklyVolume: z
    .object({
      minutes: z.tuple([z.number(), z.number()]).optional(),
      km: z.tuple([z.number(), z.number()]).optional(),
    })
    .optional(),
});
export type DisciplineGoal = z.infer<typeof DisciplineGoal>;

/** Especificación del programa: entrada fija del motor cada semana. */
export const ProgramSpec = z.object({
  schemaVersion: z.literal(1),
  programId: Id,
  startDate: IsoDate,
  athlete: z.object({
    name: z.string().max(100),
    birthYear: z.number().int().min(1900).max(2100).optional(),
    weightKg: z.number().positive().optional(),
    injuries: z.array(z.string().max(200)).default([]),
    avoidMovements: z.array(Id).default([]),
    marks: z.array(ReferenceMark).default([]),
  }),
  availability: z.object({
    daysPerWeek: z.number().int().min(1).max(7),
    typicalSessionMin: z.number().positive(),
    allowDoubles: z.boolean().default(false),
  }),
  equipment: z.object({
    template: z.enum(["crossfit_box", "commercial_gym", "home_equipped", "bodyweight"]),
    items: z.array(EquipmentId),
  }),
  disciplines: z.array(DisciplineGoal).min(1),
  preferences: z.object({
    mustInclude: z.array(Id).default([]),
    secondaryFormats: z.array(z.enum(["amrap", "emom", "for_time", "intervals"])).default([]),
    transferFocus: z.string().max(500).optional(),
  }),
  competitions: z.array(Competition).default([]),
});
export type ProgramSpec = z.infer<typeof ProgramSpec>;

/** Días disponibles de la semana a planificar (los días no son fijos). */
export const WeeklyAvailability = z.object({
  weekStart: IsoDate,
  days: z.array(z.object({ date: IsoDate, minutes: z.number().int().min(0) })).min(1).max(7),
});
export type WeeklyAvailability = z.infer<typeof WeeklyAvailability>;
