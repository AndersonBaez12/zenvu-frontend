import { MOCK_BUYER_CART_ITEMS } from '../../src/data/buyerMock';
import { MOCK_PRODUCTS } from '../../src/data/catalogMock';
import {
  BUYER_CHECKOUT_COUPON,
  NEW_ACCOUNT_STEP_UP_KYC_THRESHOLD_COP,
  createBuyerCheckoutQuote,
  MockBuyerCheckoutService,
  requiresBuyerStepUpKyc,
} from '../../src/services/buyerCheckoutService';
import type { BuyerPaymentRiskContext } from '../../src/types/buyer';
import { requiresDeliveryPinForTotal } from '../../src/types/buyer';

describe('buyer checkout service — pago tokenizado en memoria', () => {
  test('calcula cupón, IVA, envío, vendedores y umbrales desde productos', () => {
    const establishedBuyer: BuyerPaymentRiskContext = { isNewAccount: false, buyerScoring: 4.85 };
    const regular = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, null, establishedBuyer);
    const discounted = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, BUYER_CHECKOUT_COUPON, establishedBuyer);

    expect(regular.ok).toBe(true);
    expect(discounted.ok).toBe(true);
    if (!regular.ok || !discounted.ok) return;
    expect(regular.data.subtotalCop).toBe(5_098_000);
    expect(regular.data.estimatedShippingCop).toBe(0);
    expect(regular.data.sellers).toHaveLength(2);
    expect(regular.data.requiresStepUpKyc).toBe(false);
    expect(regular.data.requiresDeliveryPin).toBe(true);
    expect(discounted.data.discountCop).toBe(254_900);
    expect(discounted.data.totalCop).toBe(4_843_100);
    expect(discounted.data.requiresStepUpKyc).toBe(false);
    expect(BUYER_CHECKOUT_COUPON).toBe('ZENVU-PROMO-26');
  });

  test('etiqueta IVA incluido, añadido y mixto de acuerdo con cada producto', () => {
    const source = MOCK_BUYER_CART_ITEMS[0];
    const second = MOCK_BUYER_CART_ITEMS[1];
    if (!source || !second) throw new Error('Faltan productos base para probar IVA.');
    const included = createBuyerCheckoutQuote([source], null);
    const addedProduct = { ...source.product, includesIva: false };
    const added = createBuyerCheckoutQuote([{ ...source, product: addedProduct }], null);
    const mixed = createBuyerCheckoutQuote([source, { ...second, product: { ...second.product, includesIva: false } }], null);

    if (!included.ok || !added.ok || !mixed.ok) throw new Error('No se pudieron calcular todos los tratamientos de IVA.');
    expect(included.data.vatTreatment).toBe('included');
    expect(added.data.vatTreatment).toBe('added');
    expect(mixed.data.vatTreatment).toBe('mixed');
    expect(added.data.totalCop).toBe(added.data.subtotalCop + added.data.estimatedVatCop + added.data.estimatedShippingCop);
  });

  test('Step-Up KYC requiere cuenta nueva sobre $1.500.000 o scoring menor a 3.0', () => {
    const newAccount: BuyerPaymentRiskContext = { isNewAccount: true, buyerScoring: 4.85 };
    const establishedAccount: BuyerPaymentRiskContext = { isNewAccount: false, buyerScoring: 4.85 };
    const lowScoring: BuyerPaymentRiskContext = { isNewAccount: false, buyerScoring: 2.99 };
    expect(NEW_ACCOUNT_STEP_UP_KYC_THRESHOLD_COP).toBe(1_500_000);
    expect(requiresBuyerStepUpKyc(1_500_000, newAccount)).toBe(false);
    expect(requiresBuyerStepUpKyc(1_500_001, newAccount)).toBe(true);
    expect(requiresBuyerStepUpKyc(9_000_000, { isNewAccount: false, buyerScoring: 3 })).toBe(false);
    expect(requiresBuyerStepUpKyc(9_000_000, { isNewAccount: true, buyerScoring: 3 })).toBe(true);
    expect(requiresBuyerStepUpKyc(5_098_000, establishedAccount)).toBe(false);
    expect(requiresBuyerStepUpKyc(300_000, lowScoring)).toBe(true);
  });

  test('rechaza scoring del comprador no finito o fuera del rango 0..5', () => {
    for (const buyerScoring of [Number.NaN, Number.POSITIVE_INFINITY, -0.01, 5.01]) {
      const invalidQuote = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, null, { isNewAccount: false, buyerScoring });
      expect(invalidQuote).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
      expect(() => requiresBuyerStepUpKyc(100_000, { isNewAccount: false, buyerScoring })).toThrow(RangeError);
    }
  });

  test('rechaza un cupón desconocido y detiene el pago si el envío está pendiente', () => {
    const unknownCoupon = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, 'NO-EXISTE');
    const shippingProduct = MOCK_PRODUCTS.find((product) => product.id === 'prod-cargador-gan');
    if (!shippingProduct) throw new Error('Falta el producto de envío pendiente para la prueba.');
    const shippingItem = { productId: shippingProduct.id, product: shippingProduct, quantity: 1, lineTotalCop: shippingProduct.priceCop, addedAtIso: '2026-12-06T12:00:00.000Z' };
    const pendingShipping = createBuyerCheckoutQuote([shippingItem], null);

    expect(unknownCoupon).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    expect(pendingShipping.ok && pendingShipping.data.hasPendingShippingQuote).toBe(true);
  });

  test('aplica el PIN solo cuando el total supera $300.000 COP', () => {
    expect(requiresDeliveryPinForTotal(300_000)).toBe(false);
    expect(requiresDeliveryPinForTotal(300_001)).toBe(true);
  });

  test('incluye el aviso legal completo cuando hay productos personalizados', () => {
    const product = MOCK_PRODUCTS.find((item) => item.id === 'prod-sneakers-blancos');
    if (!product) throw new Error('Falta el producto personalizado para la prueba.');
    const item = { productId: product.id, product, quantity: 1, lineTotalCop: product.priceCop, addedAtIso: '2026-12-06T12:00:00.000Z' };
    const quote = createBuyerCheckoutQuote([item], null);
    if (!quote.ok) throw new Error('No se pudo calcular el checkout personalizado.');

    expect(quote.data.sellers[0]?.personalizedItemsCount).toBe(1);
    expect(quote.data.sellers[0]?.withdrawalLegalNotice).toContain('artículo 47 numeral 3');
    expect(quote.data.sellers[0]?.withdrawalLegalNotice).toContain('5 a 7 días hábiles');
  });

  test('requiere 3DS y Step-Up cuando aplica, confirma con token y hace idempotente el pago', async () => {
    const quoteResult = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, null, { isNewAccount: true, buyerScoring: 4.85 });
    if (!quoteResult.ok) throw new Error('No se pudo preparar el carrito de prueba.');
    const gateway = new MockBuyerCheckoutService();
    const idempotencyKey = 'payment-f6-once';
    const gatewayToken = gateway.issueGatewayToken(idempotencyKey);
    expect(gateway.issueGatewayToken(idempotencyKey)).toBe(gatewayToken);
    expect(gateway.issueGatewayToken('payment-f6-next')).not.toBe(gatewayToken);
    const baseRequest = {
      gatewayToken,
      totalCop: quoteResult.data.totalCop,
      paymentMethod: 'card' as const,
      threeDSAuthenticated: true,
      stepUpKycApproved: true,
      idempotencyKey,
    } as const;

    const invalidToken = await gateway.submitTokenizedPayment(quoteResult.data, { ...baseRequest, gatewayToken: 'not-a-gateway-token' });
    expect(invalidToken).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    const missingKyc = await gateway.submitTokenizedPayment(quoteResult.data, { ...baseRequest, stepUpKycApproved: false });
    expect(missingKyc).toMatchObject({ ok: false, error: { code: 'FORBIDDEN_ROLE' } });
    const missing3ds = await gateway.submitTokenizedPayment(quoteResult.data, { ...baseRequest, threeDSAuthenticated: false });
    expect(missing3ds).toMatchObject({ ok: false, error: { code: 'FORBIDDEN_ROLE' } });

    const paid = await gateway.submitTokenizedPayment(quoteResult.data, baseRequest);
    const retry = await gateway.submitTokenizedPayment(quoteResult.data, baseRequest);
    const reusedKeyWithDifferentAmount = await gateway.submitTokenizedPayment(quoteResult.data, {
      ...baseRequest,
      totalCop: baseRequest.totalCop + 1,
    });
    expect(paid.ok).toBe(true);
    expect(retry).toBe(paid);
    expect(reusedKeyWithDifferentAmount).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    if (paid.ok) {
      expect(paid.data.deliveryPinRequired).toBe(true);
      expect(paid.data.stepUpKycCompleted).toBe(true);
      expect(paid.data.order.totalCop).toBe(quoteResult.data.totalCop);
    }
  });

  test('no exige KYC ni PIN para una compra de $300.000 COP exactos', async () => {
    const source = MOCK_BUYER_CART_ITEMS[0];
    if (!source) throw new Error('Falta producto base para la prueba.');
    const product = { ...source.product, priceCop: 300_000, shippingCostCop: 0 };
    const item = { ...source, product, lineTotalCop: 300_000, quantity: 1 };
    const quote = createBuyerCheckoutQuote([item], null);
    if (!quote.ok) throw new Error('No se pudo calcular el carrito de $300.000.');
    const gateway = new MockBuyerCheckoutService();
    const result = await gateway.submitTokenizedPayment(quote.data, {
      gatewayToken: gateway.issueGatewayToken('payment-low-once'),
      totalCop: quote.data.totalCop,
      paymentMethod: 'pse',
      threeDSAuthenticated: true,
      stepUpKycApproved: false,
      idempotencyKey: 'payment-low-once',
    });

    expect(quote.data.requiresDeliveryPin).toBe(false);
    expect(quote.data.requiresStepUpKyc).toBe(false);
    expect(result.ok && result.data.deliveryPinRequired).toBe(false);
  });
});
