/** Fechas dd/mm/aaaa en hora de Colombia (UTC-5, sin horario de verano). */
export function formatShortDate(iso: string): string {
  const [year, month, day] = new Date(new Date(iso).getTime() - 5 * 3_600_000).toISOString().slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

/** Devuelve el instante en que empieza o termina ese día, o null si la fecha no existe. */
export function parseShortDate(text: string, edge: 'start' | 'end'): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return `${check.toISOString().slice(0, 10)}T${edge === 'start' ? '00:00' : '23:59'}:00-05:00`;
}
