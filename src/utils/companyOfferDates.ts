export type OfferDuration = 'week' | 'fortnight' | 'month';

export const OFFER_DURATIONS: readonly { readonly id: OfferDuration; readonly label: string }[] = [
  { id: 'week', label: '7 días' },
  { id: 'fortnight', label: '15 días' },
  { id: 'month', label: 'Fin de mes' },
];

/** Último minuto del día en que termina la oferta, en hora de Colombia (UTC-5, sin horario de verano). */
export function offerEndsAtIso(duration: OfferDuration, now: Date): string {
  const bogota = new Date(now.getTime() - 5 * 3_600_000);
  const year = bogota.getUTCFullYear();
  const month = bogota.getUTCMonth();
  const end = duration === 'month'
    ? new Date(Date.UTC(year, month + 1, 0))
    : new Date(Date.UTC(year, month, bogota.getUTCDate() + (duration === 'week' ? 7 : 15)));
  return `${end.toISOString().slice(0, 10)}T23:59:00-05:00`;
}
