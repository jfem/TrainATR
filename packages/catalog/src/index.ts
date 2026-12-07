import type { DisciplineId, EquipmentId, MetricKey } from "@trainatr/format";

export type MovementPattern =
  | "squat"
  | "hinge"
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "lunge"
  | "olympic"
  | "core"
  | "plyometric"
  | "carry"
  | "monostructural"
  | "gymnastics";

export interface Movement {
  id: string;
  name: string;
  pattern: MovementPattern;
  discipline: DisciplineId;
  /** Todo el material de la lista es necesario. Vacío = sin material. */
  equipment: EquipmentId[];
  /** Métricas que tiene sentido registrar. */
  metrics: MetricKey[];
  /** Disciplinas a las que transfiere, además de la suya. */
  transfersTo: DisciplineId[];
  /** Admite estimación de 1RM y prescripción por %. */
  loadable: boolean;
}

const STRENGTH: MetricKey[] = ["load_kg", "reps", "rpe"];
const BODYWEIGHT: MetricKey[] = ["reps", "rpe"];
const BAR: EquipmentId[] = ["barbell", "plates"];

/** Catálogo inicial. Ampliable con movimientos propios del atleta. */
export const MOVEMENTS: Movement[] = [
  // Fuerza
  { id: "back_squat", name: "Sentadilla trasera", pattern: "squat", discipline: "strength", equipment: [...BAR, "rack"], metrics: STRENGTH, transfersTo: ["running", "weightlifting"], loadable: true },
  { id: "front_squat", name: "Sentadilla frontal", pattern: "squat", discipline: "strength", equipment: [...BAR, "rack"], metrics: STRENGTH, transfersTo: ["weightlifting"], loadable: true },
  { id: "deadlift", name: "Peso muerto", pattern: "hinge", discipline: "strength", equipment: BAR, metrics: STRENGTH, transfersTo: ["running", "weightlifting"], loadable: true },
  { id: "romanian_deadlift", name: "Peso muerto rumano", pattern: "hinge", discipline: "strength", equipment: BAR, metrics: STRENGTH, transfersTo: ["running"], loadable: true },
  { id: "bench_press", name: "Press banca", pattern: "horizontal_push", discipline: "strength", equipment: [...BAR, "bench", "rack"], metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "strict_press", name: "Press militar", pattern: "vertical_push", discipline: "strength", equipment: [...BAR, "rack"], metrics: STRENGTH, transfersTo: ["weightlifting"], loadable: true },
  { id: "pull_up", name: "Dominada estricta", pattern: "vertical_pull", discipline: "strength", equipment: ["pullup_bar"], metrics: BODYWEIGHT, transfersTo: [], loadable: false },
  { id: "weighted_pull_up", name: "Dominada lastrada", pattern: "vertical_pull", discipline: "strength", equipment: ["pullup_bar", "dumbbells"], metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "barbell_row", name: "Remo con barra", pattern: "horizontal_pull", discipline: "strength", equipment: BAR, metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "hip_thrust", name: "Hip thrust", pattern: "hinge", discipline: "strength", equipment: [...BAR, "bench"], metrics: STRENGTH, transfersTo: ["running"], loadable: true },
  { id: "nordic_curl", name: "Curl nórdico", pattern: "hinge", discipline: "strength", equipment: [], metrics: BODYWEIGHT, transfersTo: ["running"], loadable: false },
  { id: "bulgarian_split_squat", name: "Sentadilla búlgara", pattern: "lunge", discipline: "strength", equipment: ["dumbbells", "bench"], metrics: STRENGTH, transfersTo: ["running"], loadable: true },
  { id: "single_leg_calf_raise", name: "Elevación de talón a una pierna", pattern: "plyometric", discipline: "strength", equipment: [], metrics: BODYWEIGHT, transfersTo: ["running"], loadable: false },
  { id: "box_jump", name: "Salto al cajón", pattern: "plyometric", discipline: "strength", equipment: ["box"], metrics: ["reps", "done"], transfersTo: ["running"], loadable: false },
  { id: "plank", name: "Plancha", pattern: "core", discipline: "strength", equipment: [], metrics: ["time_s", "done"], transfersTo: ["running"], loadable: false },
  // Halterofilia
  { id: "snatch", name: "Arrancada", pattern: "olympic", discipline: "weightlifting", equipment: BAR, metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "clean", name: "Cargada", pattern: "olympic", discipline: "weightlifting", equipment: BAR, metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "jerk", name: "Jerk", pattern: "olympic", discipline: "weightlifting", equipment: [...BAR, "rack"], metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "clean_and_jerk", name: "Dos tiempos", pattern: "olympic", discipline: "weightlifting", equipment: BAR, metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "power_snatch", name: "Arrancada de potencia", pattern: "olympic", discipline: "weightlifting", equipment: BAR, metrics: STRENGTH, transfersTo: [], loadable: true },
  { id: "power_clean", name: "Cargada de potencia", pattern: "olympic", discipline: "weightlifting", equipment: BAR, metrics: STRENGTH, transfersTo: [], loadable: true },
  // Metcon / gimnásticos / ergos
  { id: "muscle_up", name: "Muscle up en anillas", pattern: "gymnastics", discipline: "metcon", equipment: ["rings"], metrics: BODYWEIGHT, transfersTo: [], loadable: false },
  { id: "toes_to_bar", name: "Toes to bar", pattern: "gymnastics", discipline: "metcon", equipment: ["pullup_bar"], metrics: BODYWEIGHT, transfersTo: [], loadable: false },
  { id: "double_under", name: "Dobles de comba", pattern: "monostructural", discipline: "metcon", equipment: ["jump_rope"], metrics: ["reps", "done"], transfersTo: ["running"], loadable: false },
  { id: "row_erg", name: "Remo ergómetro", pattern: "monostructural", discipline: "metcon", equipment: ["rower"], metrics: ["distance_km", "time_s", "rpe"], transfersTo: ["running"], loadable: false },
  { id: "bike_erg", name: "Bike erg", pattern: "monostructural", discipline: "metcon", equipment: ["bike_erg"], metrics: ["distance_km", "time_s", "rpe"], transfersTo: ["running"], loadable: false },
  { id: "ski_erg", name: "Ski erg", pattern: "monostructural", discipline: "metcon", equipment: ["ski_erg"], metrics: ["distance_km", "time_s", "rpe"], transfersTo: [], loadable: false },
  { id: "wall_ball", name: "Wall ball", pattern: "squat", discipline: "metcon", equipment: ["wall_ball"], metrics: BODYWEIGHT, transfersTo: [], loadable: false },
  { id: "burpee", name: "Burpee", pattern: "monostructural", discipline: "metcon", equipment: [], metrics: BODYWEIGHT, transfersTo: [], loadable: false },
  { id: "kb_swing", name: "Swing con kettlebell", pattern: "hinge", discipline: "metcon", equipment: ["kettlebells"], metrics: ["load_kg", "reps"], transfersTo: ["running"], loadable: false },
  // Carrera
  { id: "easy_run", name: "Rodaje suave", pattern: "monostructural", discipline: "running", equipment: [], metrics: ["distance_km", "duration_min", "pace", "rpe"], transfersTo: [], loadable: false },
  { id: "long_run", name: "Tirada larga", pattern: "monostructural", discipline: "running", equipment: [], metrics: ["distance_km", "duration_min", "pace", "rpe"], transfersTo: [], loadable: false },
  { id: "tempo_run", name: "Tempo / umbral", pattern: "monostructural", discipline: "running", equipment: [], metrics: ["distance_km", "duration_min", "pace", "rpe"], transfersTo: [], loadable: false },
  { id: "interval_run", name: "Series", pattern: "monostructural", discipline: "running", equipment: [], metrics: ["distance_km", "time_s", "pace", "rpe"], transfersTo: [], loadable: false },
  { id: "strides", name: "Progresivos / rectas", pattern: "monostructural", discipline: "running", equipment: [], metrics: ["done"], transfersTo: [], loadable: false },
];

const BY_ID = new Map(MOVEMENTS.map((m) => [m.id, m]));

export const getMovement = (id: string): Movement | undefined => BY_ID.get(id);

/** Movimientos posibles con el material disponible, excluyendo los que el atleta debe evitar. */
export function availableMovements(equipment: EquipmentId[], avoid: string[] = [], catalog: Movement[] = MOVEMENTS): Movement[] {
  const have = new Set(equipment);
  const skip = new Set(avoid);
  return catalog.filter((m) => !skip.has(m.id) && m.equipment.every((e) => have.has(e)));
}

/** Plantillas de material: punto de partida que el atleta ajusta. */
export const EQUIPMENT_TEMPLATES: Record<"crossfit_box" | "commercial_gym" | "home_equipped" | "bodyweight", EquipmentId[]> = {
  crossfit_box: ["barbell", "plates", "rack", "bench", "pullup_bar", "rings", "dumbbells", "kettlebells", "box", "jump_rope", "rower", "bike_erg", "ski_erg", "assault_bike", "ghd", "wall_ball", "bands"],
  commercial_gym: ["barbell", "plates", "rack", "bench", "pullup_bar", "dumbbells", "kettlebells", "box", "rower", "cable_machine", "leg_machines", "treadmill", "bands"],
  home_equipped: ["dumbbells", "kettlebells", "pullup_bar", "bands", "jump_rope"],
  bodyweight: [],
};
