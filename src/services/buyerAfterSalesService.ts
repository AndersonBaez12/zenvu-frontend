import type { BuyerReservationPaymentRequest, BuyerReservationSummary } from '../types/buyer';

export function mergeBuyerReservations(
  ...groups: readonly (readonly BuyerReservationSummary[])[]
): readonly BuyerReservationSummary[] {
  const byId = new Map<string, BuyerReservationSummary>();
  for (const group of groups) {
    for (const reservation of group) byId.set(reservation.id, reservation);
  }
  return [...byId.values()];
}

export function createReservationPaymentHandler(
  getReservations: () => readonly BuyerReservationSummary[],
  updateReservations: (next: readonly BuyerReservationSummary[]) => void,
  paymentFingerprints: Map<string, string>,
  onPaymentCommitted: (reservation: BuyerReservationSummary, request: BuyerReservationPaymentRequest) => void,
): (request: BuyerReservationPaymentRequest) => Promise<boolean> {
  return async (request) => {
    if (!request.idempotencyKey) return false;
    const fingerprint = JSON.stringify({
      reservationId: request.reservationId,
      amountCop: request.amountCop,
      method: request.method,
      threeDSAuthenticated: request.threeDSAuthenticated,
    });
    const previous = paymentFingerprints.get(request.idempotencyKey);
    if (previous !== undefined) return previous === fingerprint;

    const current = getReservations();
    const reservation = current.find((item) => item.id === request.reservationId);
    if (!reservation || !request.threeDSAuthenticated || !Number.isInteger(request.amountCop) || request.amountCop < 1 || request.amountCop > reservation.remainingCop) return false;

    const remainingCop = reservation.remainingCop - request.amountCop;
    const updated = current.map((item) => item.id === request.reservationId
      ? { ...item, paidCop: (item.paidCop ?? item.totalCop - item.remainingCop) + request.amountCop, remainingCop, status: remainingCop === 0 ? 'converted' as const : 'active' as const }
      : item);
    const updatedReservation = updated.find((item) => item.id === request.reservationId);
    if (!updatedReservation) return false;

    updateReservations(updated);
    paymentFingerprints.set(request.idempotencyKey, fingerprint);
    onPaymentCommitted(updatedReservation, request);
    return true;
  };
}
