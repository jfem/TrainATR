import { z } from "zod";
import { computePlanHash } from "./hash";
import { SCHEMA_VERSION, WeekFile } from "./week";

export class WeekFileError extends Error {
  constructor(
    message: string,
    readonly issues: string[] = [],
  ) {
    super(message);
    this.name = "WeekFileError";
  }
}

const formatIssues = (e: z.ZodError) => e.issues.map((i) => `${i.path.join(".") || "(raíz)"}: ${i.message}`);

/**
 * Lee un archivo .atrw: valida el esquema y comprueba que el plan no ha sido modificado.
 * Si se indica `expect`, también comprueba programa y semana.
 */
export async function parseWeekFile(
  text: string,
  expect?: { programId?: string; weekId?: string },
): Promise<WeekFile> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new WeekFileError("El archivo no es JSON válido");
  }
  const version = (raw as { schemaVersion?: unknown } | null)?.schemaVersion;
  if (version !== SCHEMA_VERSION) {
    throw new WeekFileError(`Versión de formato no soportada: ${String(version)}`);
  }
  const parsed = WeekFile.safeParse(raw);
  if (!parsed.success) throw new WeekFileError("El archivo no cumple el formato .atrw", formatIssues(parsed.error));
  const week = parsed.data;

  const hash = await computePlanHash(week.plan.sessions);
  if (hash !== week.plan.planHash) throw new WeekFileError("El plan de la semana ha sido modificado (planHash no coincide)");
  if (expect?.programId && expect.programId !== week.programId) {
    throw new WeekFileError(`El archivo es de otro programa (${week.programId})`);
  }
  if (expect?.weekId && expect.weekId !== week.weekId) {
    throw new WeekFileError(`Se esperaba la semana ${expect.weekId} y el archivo es la ${week.weekId}`);
  }
  return week;
}

/** Serializa un .atrw. Recalcula el planHash para que el archivo exportado sea siempre coherente. */
export async function serializeWeekFile(week: Omit<WeekFile, "plan"> & { plan: Omit<WeekFile["plan"], "planHash"> & { planHash?: string } }): Promise<string> {
  const planHash = await computePlanHash(week.plan.sessions);
  const full = { ...week, plan: { ...week.plan, planHash } };
  const checked = WeekFile.safeParse(full);
  if (!checked.success) throw new WeekFileError("La semana no cumple el formato .atrw", formatIssues(checked.error));
  return JSON.stringify(checked.data, null, 2);
}
