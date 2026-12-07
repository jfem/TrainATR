import type { DisciplineId, MetricKey } from "@trainatr/format";

export interface SessionType {
  id: string;
  name: string;
  /** Métricas por defecto que se piden al registrar. */
  defaultLog: MetricKey[];
  /** Sesión intensa: el motor evita ponerla tras otra intensa de la misma zona corporal. */
  intense: boolean;
}

export type IntensityModel = "rpe_percent_load" | "pace_zones" | "time_rounds";

/** Contrato de un módulo de disciplina. Añadir una disciplina = añadir un módulo. */
export interface DisciplineModule {
  id: DisciplineId;
  name: string;
  intensityModel: IntensityModel;
  sessionTypes: SessionType[];
  /** Preguntas extra que el módulo añade al asistente de creación del programa. */
  onboardingQuestions: { id: string; question: string }[];
}

export const strength: DisciplineModule = {
  id: "strength",
  name: "Fuerza",
  intensityModel: "rpe_percent_load",
  sessionTypes: [
    { id: "strength_lower", name: "Fuerza tren inferior", defaultLog: ["load_kg", "reps", "rpe"], intense: true },
    { id: "strength_upper", name: "Fuerza tren superior", defaultLog: ["load_kg", "reps", "rpe"], intense: false },
    { id: "strength_full", name: "Fuerza cuerpo completo", defaultLog: ["load_kg", "reps", "rpe"], intense: true },
    { id: "accessory_run", name: "Complementario para carrera", defaultLog: ["reps", "rpe"], intense: false },
  ],
  onboardingQuestions: [
    { id: "strength_rms", question: "¿Conoces tus RM en los ejercicios principales? ¿De cuándo son?" },
    { id: "strength_must", question: "¿Qué ejercicios no pueden faltar?" },
  ],
};

export const weightlifting: DisciplineModule = {
  id: "weightlifting",
  name: "Halterofilia",
  intensityModel: "rpe_percent_load",
  sessionTypes: [
    { id: "wl_technique", name: "Técnica", defaultLog: ["load_kg", "reps", "rpe"], intense: false },
    { id: "wl_heavy", name: "Pesada", defaultLog: ["load_kg", "reps", "rpe"], intense: true },
  ],
  onboardingQuestions: [{ id: "wl_rms", question: "¿Tus RM de arrancada, cargada y jerk?" }],
};

export const running: DisciplineModule = {
  id: "running",
  name: "Carrera",
  intensityModel: "pace_zones",
  sessionTypes: [
    { id: "run_easy", name: "Rodaje suave", defaultLog: ["distance_km", "duration_min", "rpe"], intense: false },
    { id: "run_long", name: "Tirada larga", defaultLog: ["distance_km", "duration_min", "rpe"], intense: false },
    { id: "run_tempo", name: "Tempo / umbral", defaultLog: ["distance_km", "duration_min", "pace", "rpe"], intense: true },
    { id: "run_intervals", name: "Series", defaultLog: ["time_s", "pace", "rpe"], intense: true },
  ],
  onboardingQuestions: [
    { id: "run_marks", question: "¿Tus mejores marcas recientes en 5k, 10k o media maratón?" },
    { id: "run_volume", question: "¿Cuántos minutos y km corres ahora a la semana, y a cuánto quieres llegar?" },
  ],
};

export const metcon: DisciplineModule = {
  id: "metcon",
  name: "Metcon / WOD",
  intensityModel: "time_rounds",
  sessionTypes: [
    { id: "amrap", name: "AMRAP", defaultLog: ["rounds", "extra_reps", "rpe"], intense: true },
    { id: "emom", name: "EMOM", defaultLog: ["done", "rpe"], intense: false },
    { id: "for_time", name: "For Time", defaultLog: ["time_s", "rpe"], intense: true },
  ],
  onboardingQuestions: [{ id: "metcon_role", question: "¿Los WODs son prioritarios o secundarios para ti?" }],
};

export const DISCIPLINES: Record<DisciplineId, DisciplineModule> = { strength, weightlifting, running, metcon };
