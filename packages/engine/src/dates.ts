/** Utilidades de fecha sobre ISO AAAA-MM-DD, siempre en UTC para evitar saltos por zona horaria. */
const DAY_MS = 86_400_000;

export const toDayNumber = (iso: string): number => Date.parse(`${iso}T00:00:00Z`) / DAY_MS;
export const fromDayNumber = (n: number): string => new Date(n * DAY_MS).toISOString().slice(0, 10);
export const addDays = (iso: string, days: number): string => fromDayNumber(toDayNumber(iso) + days);
export const daysBetween = (from: string, to: string): number => toDayNumber(to) - toDayNumber(from);

/** Lunes de la semana que contiene la fecha. */
export function mondayOf(iso: string): string {
  const n = toDayNumber(iso);
  const weekday = (new Date(n * DAY_MS).getUTCDay() + 6) % 7; // 0 = lunes
  return fromDayNumber(n - weekday);
}

/** Semanas completas (lunes a lunes) entre el lunes de `from` y el lunes de `to`. */
export const weeksBetween = (from: string, to: string): number =>
  Math.round(daysBetween(mondayOf(from), mondayOf(to)) / 7);
