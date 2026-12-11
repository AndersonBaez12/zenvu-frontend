/** Plazos del derecho de retracto (BR-64). */
export const RETURN_WINDOW_DAYS = 15;
export const RETURN_REVIEW_DAYS = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

export function returnDeadline(deliveredAtIso: string): Date {
  return new Date(new Date(deliveredAtIso).getTime() + RETURN_WINDOW_DAYS * DAY_MS);
}

/** Días que le quedan a la tienda para responder; 0 cuando el plazo ya venció. */
export function reviewDaysLeft(guideAtIso: string, now: Date): number {
  const end = new Date(guideAtIso).getTime() + RETURN_REVIEW_DAYS * DAY_MS;
  return Math.max(0, Math.ceil((end - now.getTime()) / DAY_MS));
}

export const REFUND_DAYS = 15;

/** El reembolso corre desde que se registra la guía (BR-65). */
export function refundDeadline(guideAtIso: string): Date {
  return new Date(new Date(guideAtIso).getTime() + REFUND_DAYS * DAY_MS);
}
