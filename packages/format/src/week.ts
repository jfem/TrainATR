import { z } from "zod";
import { AtrBlock, DisciplineId, Id, IsoDate, MetricKey, Pace } from "./common";

export const SCHEMA_VERSION = 1 as const;

/** Cómo se prescribe la intensidad de un bloque. */
export const Prescription = z.discriminatedUnion("mode", [
  /** Trabajar por sensación de esfuerzo. */
  z.object({ mode: z.literal("rpe"), target: z.number().min(1).max(10) }),
  /** Porcentaje de un 1RM estimado, con techo de RPE opcional. */
  z.object({
    mode: z.literal("percent"),
    percent: z.number().min(10).max(110),
    of: Id,
    maxRpe: z.number().min(1).max(10).optional(),
  }),
  /** Carga, ritmo o tiempo fijo. */
  z.object({
    mode: z.literal("fixed"),
    loadKg: z.number().nonnegative().optional(),
    pace: Pace.optional(),
    timeS: z.number().int().positive().optional(),
  }),
  /** Solo confirmar que se ha hecho. */
  z.object({ mode: z.literal("check") }),
]);
export type Prescription = z.infer<typeof Prescription>;

export const PlannedBlock = z.object({
  id: Id,
  /** Movimiento del catálogo, o un formato (p. ej. "amrap") con su contenido en `description`. */
  movement: Id,
  description: z.string().max(500).optional(),
  sets: z.number().int().positive().optional(),
  reps: z.number().int().positive().optional(),
  distanceKm: z.number().positive().optional(),
  durationMin: z.number().positive().optional(),
  prescription: Prescription,
  /** Qué debe registrar el atleta en este bloque. */
  log: z.array(MetricKey).min(1),
  /** Test opcional (RM, 5k...): sus resultados recalibran el contexto. */
  isTest: z.boolean().optional(),
});
export type PlannedBlock = z.infer<typeof PlannedBlock>;

export const PlannedSession = z.object({
  id: Id,
  plannedDate: IsoDate,
  discipline: DisciplineId,
  title: z.string().min(1).max(120),
  durationMin: z.number().positive(),
  blocks: z.array(PlannedBlock).min(1),
  notes: z.string().max(1000).optional(),
});
export type PlannedSession = z.infer<typeof PlannedSession>;

export const WeekPlan = z.object({
  /** sha256 del plan canónico (sin este campo). El móvil nunca modifica el plan. */
  planHash: z.string().regex(/^sha256:[0-9a-f]{64}$/),
  sessions: z.array(PlannedSession).min(1),
});
export type WeekPlan = z.infer<typeof WeekPlan>;

export const E1rmEntry = z.object({
  kg: z.number().positive(),
  confidence: z.number().min(0).max(1),
});

export const WeekContext = z.object({
  e1rm: z.record(Id, E1rmEntry).default({}),
  runPaces: z
    .object({
      easy: z.string(),
      marathon: Pace,
      threshold: Pace,
      interval: Pace,
      repetition: Pace,
    })
    .partial()
    .default({}),
});
export type WeekContext = z.infer<typeof WeekContext>;

/** Un set o tramo registrado: solo aparecen las métricas pedidas en `log`. */
export const LoggedEntry = z
  .object({
    load_kg: z.number().nonnegative(),
    reps: z.number().int().nonnegative(),
    rpe: z.number().min(1).max(10),
    rounds: z.number().int().nonnegative(),
    extra_reps: z.number().int().nonnegative(),
    time_s: z.number().nonnegative(),
    pace: Pace,
    distance_km: z.number().nonnegative(),
    duration_min: z.number().nonnegative(),
    done: z.boolean(),
  })
  .partial();
export type LoggedEntry = z.infer<typeof LoggedEntry>;

export const SessionStatus = z.enum(["pending", "done", "partial", "skipped"]);

export const SessionResult = z.object({
  status: SessionStatus,
  actualDate: IsoDate.optional(),
  sessionRpe: z.number().min(1).max(10).optional(),
  durationMin: z.number().nonnegative().optional(),
  skipReason: z.string().max(300).optional(),
  notes: z.string().max(1000).optional(),
  blocks: z.record(Id, z.array(LoggedEntry)).default({}),
});
export type SessionResult = z.infer<typeof SessionResult>;

/** Bienestar subjetivo diario, escala 1 (muy mal) a 5 (muy bien). */
const Scale = z.number().int().min(1).max(5);
export const Wellness = z.object({
  sleep: Scale,
  fatigue: Scale,
  soreness: Scale,
  mood: Scale,
});
export type Wellness = z.infer<typeof Wellness>;

export const WeekFile = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    programId: Id,
    weekId: Id,
    weekIndex: z.number().int().positive(),
    weekStart: IsoDate,
    phase: z.object({
      block: AtrBlock,
      weekInBlock: z.number().int().positive(),
      blockLength: z.number().int().positive(),
    }),
    context: WeekContext,
    explanation: z.string().max(5000),
    plan: WeekPlan,
    results: z.record(Id, SessionResult).default({}),
    wellness: z.record(IsoDate, Wellness).default({}),
  })
  .superRefine((w, ctx) => {
    const ids = new Set(w.plan.sessions.map((s) => s.id));
    if (ids.size !== w.plan.sessions.length) {
      ctx.addIssue({ code: "custom", path: ["plan", "sessions"], message: "Ids de sesión repetidos" });
    }
    if (w.phase.weekInBlock > w.phase.blockLength) {
      ctx.addIssue({ code: "custom", path: ["phase"], message: "weekInBlock mayor que blockLength" });
    }
    for (const [sessionId, result] of Object.entries(w.results)) {
      const session = w.plan.sessions.find((s) => s.id === sessionId);
      if (!session) {
        ctx.addIssue({ code: "custom", path: ["results", sessionId], message: "Resultado de una sesión que no existe" });
        continue;
      }
      for (const blockId of Object.keys(result.blocks)) {
        if (!session.blocks.some((b) => b.id === blockId)) {
          ctx.addIssue({
            code: "custom",
            path: ["results", sessionId, "blocks", blockId],
            message: "Resultado de un bloque que no existe",
          });
        }
      }
    }
  });
export type WeekFile = z.infer<typeof WeekFile>;
