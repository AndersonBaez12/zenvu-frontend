import type {
  BuyerCheckoutQuote,
  BuyerCheckoutSellerSummary,
  BuyerError,
  BuyerPaymentConfirmation,
  BuyerPaymentMethod,
  BuyerPaymentRequest,
  BuyerPaymentRiskContext,
  BuyerResult,
  BuyerStepUpKycReason,
  CartItem,
  BuyerVatTreatment,
} from '../types/buyer';
import { requiresDeliveryPinForTotal } from '../types/buyer';
import { formatProductCondition, resolvePurchaseConditions } from '../utils/resolvePurchaseConditions';

export const BUYER_CHECKOUT_COUPON = 'ZENVU-PROMO-26';
export const BUYER_CHECKOUT_DISCOUNT_PERCENT = 5;
export const NEW_ACCOUNT_STEP_UP_KYC_THRESHOLD_COP = 1_500_000;
const BUYER_SCORING_MIN = 0;
const BUYER_SCORING_MAX = 5;
const BUYER_PAYMENT_METHODS: readonly BuyerPaymentMethod[] = ['card', 'pse', 'wompi', 'mercado_pago', 'epayco'];

function failure<T>(code: BuyerError['code'], message: string): BuyerResult<T> {
  return { ok: false, error: { code, message } };
}

function normalizeCouponCode(code: string): string {
  return [...code.trim()].map((character) => {
    const value = character.charCodeAt(0);
    return value >= 97 && value <= 122 ? String.fromCharCode(value - 32) : character;
  }).join('');
}

function joinUniqueCopy(previous: string | undefined, next: string): string {
  return previous?.includes(next) ? previous : previous ? `${previous} ${next}` : next;
}

export function createBuyerCheckoutQuote(
  items: readonly CartItem[],
  rawCouponCode: string | null,
  paymentRiskContext?: BuyerPaymentRiskContext,
): BuyerResult<BuyerCheckoutQuote> {
  const couponCode = rawCouponCode ? normalizeCouponCode(rawCouponCode) || null : null;
  if (items.length === 0) {
    return failure('VALIDATION_ERROR', 'Agrega un producto antes de continuar.');
  }
  if (couponCode && couponCode !== BUYER_CHECKOUT_COUPON) {
    return failure('VALIDATION_ERROR', 'No reconocemos ese cupón. Revisa el código e inténtalo de nuevo.');
  }
  if (paymentRiskContext && !isValidBuyerScoring(paymentRiskContext.buyerScoring)) {
    return failure('VALIDATION_ERROR', 'El scoring del comprador debe ser un valor entre 0 y 5.');
  }

  let subtotalCop = 0;
  let discountCop = 0;
  let estimatedVatCop = 0;
  let extraVatCop = 0;
  let estimatedShippingCop = 0;
  let hasPendingShippingQuote = false;
  const sellers = new Map<string, BuyerCheckoutSellerSummary>();

  for (const item of items) {
    const lineTotal = item.product.priceCop * item.quantity;
    const lineDiscount = couponCode
      ? Math.round((lineTotal * BUYER_CHECKOUT_DISCOUNT_PERCENT) / 100)
      : 0;
    const discountedLine = lineTotal - lineDiscount;
    subtotalCop += lineTotal;
    discountCop += lineDiscount;
    if (item.product.includesIva) {
      estimatedVatCop += Math.round((discountedLine * 19) / 119);
    } else {
      const lineVat = Math.round(discountedLine * 0.19);
      estimatedVatCop += lineVat;
      extraVatCop += lineVat;
    }
    if (item.product.shippingCostCop === null) hasPendingShippingQuote = true;
    else estimatedShippingCop += item.product.shippingCostCop;

    const seller = item.product.seller;
    const existing = sellers.get(seller.id);
    sellers.set(seller.id, {
      sellerId: seller.id,
      sellerName: seller.commercialName,
      city: seller.city,
      verified: seller.verified,
      maxDeliveryCalendarDays: Math.max(existing?.maxDeliveryCalendarDays ?? 0, seller.maxDeliveryCalendarDays),
      deliveryPromiseText: joinUniqueCopy(existing?.deliveryPromiseText, seller.deliveryPromiseText),
      // Una línea por producto: la condición depende del bien, no del vendedor.
      withdrawalLegalNotice: [existing?.withdrawalLegalNotice, formatProductCondition(item.product)].filter(Boolean).join('\n'),
      personalizedItemsCount: (existing?.personalizedItemsCount ?? 0) + Number(resolvePurchaseConditions(item.product).isPersonalized),
    });
  }

  const totalCop = subtotalCop - discountCop + estimatedShippingCop + extraVatCop;
  const includesIva = items.some((item) => item.product.includesIva);
  const addsIva = items.some((item) => !item.product.includesIva);
  const vatTreatment: BuyerVatTreatment = includesIva && addsIva ? 'mixed' : includesIva ? 'included' : 'added';
  const stepUpKycReason = paymentRiskContext ? getBuyerStepUpKycReason(totalCop, paymentRiskContext) : null;
  return {
    ok: true,
    data: {
      items: [...items],
      sellers: [...sellers.values()],
      couponCode,
      subtotalCop,
      discountCop,
      estimatedVatCop,
      vatTreatment,
      estimatedShippingCop,
      hasPendingShippingQuote,
      totalCop,
      requiresDeliveryPin: requiresDeliveryPinForTotal(totalCop),
      requiresStepUpKyc: stepUpKycReason !== null,
      stepUpKycReason,
    },
  };
}

export function requiresBuyerStepUpKyc(totalCop: number, context: BuyerPaymentRiskContext): boolean {
  if (!isValidBuyerScoring(context.buyerScoring)) {
    throw new RangeError('El scoring del comprador debe ser un valor finito entre 0 y 5.');
  }
  return getBuyerStepUpKycReason(totalCop, context) !== null;
}

function isValidBuyerScoring(buyerScoring: number): boolean {
  return Number.isFinite(buyerScoring) && buyerScoring >= BUYER_SCORING_MIN && buyerScoring <= BUYER_SCORING_MAX;
}

function getBuyerStepUpKycReason(totalCop: number, context: BuyerPaymentRiskContext): BuyerStepUpKycReason {
  if (context.buyerScoring < 3) return 'low_scoring';
  if (context.isNewAccount && totalCop > NEW_ACCOUNT_STEP_UP_KYC_THRESHOLD_COP) return 'new_account_amount';
  return null;
}

export class MockBuyerCheckoutService {
  private tokenSequence = 0;
  private paymentSequence = 1;
  private readonly gatewayTokensByIdempotencyKey = new Map<string, string>();
  private readonly confirmedPayments = new Map<string, {
    readonly fingerprint: string;
    readonly result: BuyerResult<BuyerPaymentConfirmation>;
  }>();

  issueGatewayToken(idempotencyKey: string): string {
    const key = idempotencyKey.trim();
    const previous = this.gatewayTokensByIdempotencyKey.get(key);
    if (previous) return previous;
    this.tokenSequence += 1;
    const token = `tok_zenvu_mock_${this.tokenSequence}`;
    if (key) this.gatewayTokensByIdempotencyKey.set(key, token);
    return token;
  }

  async submitTokenizedPayment(
    quote: BuyerCheckoutQuote,
    request: BuyerPaymentRequest,
  ): Promise<BuyerResult<BuyerPaymentConfirmation>> {
    const key = request.idempotencyKey.trim();
    const fingerprint = createPaymentFingerprint(quote, request);
    const previous = key ? this.confirmedPayments.get(key) : undefined;
    if (previous) {
      return previous.fingerprint === fingerprint
        ? previous.result
        : failure('VALIDATION_ERROR', 'Esta clave de pago ya se usó con un resumen o autorización diferente.');
    }
    if (!key || !request.gatewayToken.startsWith('tok_zenvu_mock_')) {
      return failure('VALIDATION_ERROR', 'La pasarela no entregó una autorización válida.');
    }
    if (!BUYER_PAYMENT_METHODS.includes(request.paymentMethod)) {
      return failure('VALIDATION_ERROR', 'Selecciona un método de pago disponible.');
    }
    const first = quote.items[0];
    if (!first || quote.hasPendingShippingQuote || request.totalCop !== quote.totalCop) {
      return failure('VALIDATION_ERROR', 'Confirma los productos y el valor de envío antes de pagar.');
    }
    if (!request.threeDSAuthenticated) {
      return failure('FORBIDDEN_ROLE', 'Aprueba el pago con tu banco para continuar.');
    }
    if (quote.requiresStepUpKyc && !request.stepUpKycApproved) {
      return failure('FORBIDDEN_ROLE', 'Confirma tu identidad antes de pagar.');
    }

    const sequence = this.paymentSequence++;
    const seller = first.product.seller;
    const items = quote.items.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      quantity: item.quantity,
      unitPriceCop: item.product.priceCop,
      thumbnail: item.product.media[0],
      ...(item.variantLabel ? { variantLabel: item.variantLabel } : {}),
      ...(item.personalization ? { personalization: item.personalization } : {}),
    }));
    const order = {
      id: `order-f6-${sequence}`,
      orderCode: `ORD-F6-${String(sequence).padStart(4, '0')}`,
      status: 'preparing' as const,
      createdAtIso: new Date().toISOString(),
      estimatedDeliveryText: `Plazo máximo: hasta ${Math.max(...quote.sellers.map((item) => item.maxDeliveryCalendarDays))} días calendario`,
      sellerId: seller.id,
      sellerName: quote.sellers.length > 1 ? `${seller.commercialName} y otros vendedores` : seller.commercialName,
      sellerCity: seller.city,
      sellerVerified: seller.verified,
      primaryProductId: first.productId,
      primaryProductName: first.product.name,
      thumbnail: first.product.media[0],
      itemsCount: quote.items.reduce((total, item) => total + item.quantity, 0),
      items,
      totalCop: quote.totalCop,
      requiresDeliveryPin: requiresDeliveryPinForTotal(quote.totalCop),
      isPersonalizedOrder: quote.items.some((item) => resolvePurchaseConditions(item.product).isPersonalized),
      withdrawalPolicySummary: quote.items
        .map((item) => formatProductCondition(item.product, `${item.product.seller.commercialName} · ${item.product.name}`))
        .join('\n'),
      ...(request.deliveryDetails ? { deliveryDetails: { ...request.deliveryDetails } } : {}),
    };
    const result: BuyerResult<BuyerPaymentConfirmation> = {
      ok: true,
      data: {
        paymentReference: `PAY-F6-${String(sequence).padStart(4, '0')}`,
        order,
        deliveryPinRequired: requiresDeliveryPinForTotal(quote.totalCop),
        stepUpKycCompleted: quote.requiresStepUpKyc,
      },
    };
    this.confirmedPayments.set(key, { fingerprint, result });
    return result;
  }
}

function createPaymentFingerprint(quote: BuyerCheckoutQuote, request: BuyerPaymentRequest): string {
  return JSON.stringify({
    items: quote.items.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      quantity: item.quantity,
      variantLabel: item.variantLabel,
      personalization: item.personalization?.text,
      lineTotalCop: item.lineTotalCop,
      unitPriceCop: item.product.priceCop,
      includesIva: item.product.includesIva,
      shippingCostCop: item.product.shippingCostCop,
      sellerId: item.product.seller.id,
      sellerName: item.product.seller.commercialName,
      isPersonalized: resolvePurchaseConditions(item.product).isPersonalized,
      legalNotice: formatProductCondition(item.product),
    })),
    sellers: quote.sellers,
    couponCode: quote.couponCode,
    subtotalCop: quote.subtotalCop,
    discountCop: quote.discountCop,
    estimatedVatCop: quote.estimatedVatCop,
    vatTreatment: quote.vatTreatment,
    estimatedShippingCop: quote.estimatedShippingCop,
    hasPendingShippingQuote: quote.hasPendingShippingQuote,
    totalCop: quote.totalCop,
    requiresDeliveryPin: quote.requiresDeliveryPin,
    requiresStepUpKyc: quote.requiresStepUpKyc,
    stepUpKycReason: quote.stepUpKycReason,
    payment: {
      gatewayToken: request.gatewayToken,
      totalCop: request.totalCop,
      paymentMethod: request.paymentMethod,
      threeDSAuthenticated: request.threeDSAuthenticated,
      stepUpKycApproved: request.stepUpKycApproved,
      deliveryDetails: request.deliveryDetails,
    },
  });
}
