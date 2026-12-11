import { MOCK_BUYER_AFTERSALES_RESERVATIONS } from '../../src/data/buyerAfterSalesMock';
import { createReservationPaymentHandler } from '../../src/services/buyerAfterSalesService';
import type { BuyerReservationPaymentRequest, BuyerReservationSummary } from '../../src/types/buyer';

describe('buyer after-sales reservation payments', () => {
  test('same-key Promise.all and retries after success apply one balance deduction', async () => {
    let reservations: readonly BuyerReservationSummary[] = MOCK_BUYER_AFTERSALES_RESERVATIONS;
    const paymentFingerprints = new Map<string, string>();
    const onPaymentCommitted = jest.fn();
    const submitPayment = createReservationPaymentHandler(
      () => reservations,
      (next) => { reservations = next; },
      paymentFingerprints,
      onPaymentCommitted,
    );
    const request: BuyerReservationPaymentRequest = {
      reservationId: 'reservation-0042',
      amountCop: 350_000,
      method: 'pse',
      threeDSAuthenticated: true,
      idempotencyKey: 'reservation-payment-concurrent-0042',
    };

    await expect(Promise.all([submitPayment(request), submitPayment(request)])).resolves.toEqual([true, true]);
    const paidReservation = reservations.find((item) => item.id === request.reservationId);
    expect(paidReservation).toMatchObject({ paidCop: 1_000_000, remainingCop: 0, status: 'converted' });
    expect(onPaymentCommitted).toHaveBeenCalledTimes(1);
    await expect(submitPayment(request)).resolves.toBe(true);
    expect(onPaymentCommitted).toHaveBeenCalledTimes(1);
  });

  test('a reused key with a different payload is rejected before balance validation', async () => {
    let reservations: readonly BuyerReservationSummary[] = MOCK_BUYER_AFTERSALES_RESERVATIONS;
    const submitPayment = createReservationPaymentHandler(
      () => reservations,
      (next) => { reservations = next; },
      new Map<string, string>(),
      jest.fn(),
    );
    const request: BuyerReservationPaymentRequest = {
      reservationId: 'reservation-0042',
      amountCop: 350_000,
      method: 'card',
      threeDSAuthenticated: true,
      idempotencyKey: 'reservation-payment-conflict-0042',
    };

    await expect(submitPayment(request)).resolves.toBe(true);
    await expect(submitPayment({ ...request, amountCop: 350_001 })).resolves.toBe(false);
    expect(reservations.find((item) => item.id === request.reservationId)?.remainingCop).toBe(0);
  });
});
