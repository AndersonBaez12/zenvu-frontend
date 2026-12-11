const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DAY_MS = 86_400_000;

// Colombia es UTC-5 todo el año
const toBogota = (date: Date): Date => new Date(date.getTime() - 5 * 3_600_000);

export function eventDayLabel(atIso: string, now: Date): string {
  const at = toBogota(new Date(atIso));
  const days = Math.floor(toBogota(now).getTime() / DAY_MS) - Math.floor(at.getTime() / DAY_MS);
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  return `${at.getUTCDate()} de ${MONTHS[at.getUTCMonth()]}`;
}

export function eventTimeLabel(atIso: string): string {
  return toBogota(new Date(atIso)).toISOString().slice(11, 16);
}
