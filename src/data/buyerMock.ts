import { formatProductCondition, resolvePurchaseConditions } from '../utils/resolvePurchaseConditions';
import { MOCK_PRODUCTS } from './catalogMock';
import type {
  BuyerOrderSummary,
  BuyerPaymentRiskContext,
  BuyerProfilePreview,
  BuyerReservationSummary,
  BuyerScoringSummary,
  CartItem, BuyerProductVariant } from '../types/buyer';
import type { Product } from '../types/domain';

function getProduct(productId: string): Product {
  const product = MOCK_PRODUCTS.find((item) => item.id === productId);
  if (!product) throw new Error(`No existe el producto demo ${productId}.`);
  return product;
}

function makeCartItem(productId: string): CartItem {
  const product = getProduct(productId);
  return {
    productId,
    product,
    quantity: 1,
    lineTotalCop: product.priceCop,
    addedAtIso: '2026-12-06T09:00:00-05:00',
  };
}

/** El resumen muestra el producto principal; el resto solo suma al conteo. */
function withExtraItems(order: BuyerOrderSummary, extra: number): BuyerOrderSummary {
  return { ...order, itemsCount: order.itemsCount + extra };
}

function makeOrder(
  order: Omit<BuyerOrderSummary, 'thumbnail' | 'items' | 'itemsCount' | 'primaryProductId' | 'primaryProductName' | 'sellerId' | 'sellerName' | 'sellerCity' | 'sellerVerified' | 'isPersonalizedOrder' | 'withdrawalPolicySummary'> & {
    readonly productId: string;
  },
): BuyerOrderSummary {
  const product = getProduct(order.productId);
  const thumbnail = product.media[0];
  if (!thumbnail) throw new Error(`El producto ${product.id} no tiene imagen.`);
  return {
    ...order,
    sellerId: product.seller.id,
    sellerName: product.seller.commercialName,
    sellerCity: product.seller.city,
    sellerVerified: product.seller.verified,
    primaryProductId: product.id,
    primaryProductName: product.name,
    thumbnail,
    itemsCount: 1,
    items: [
      {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPriceCop: product.priceCop,
        thumbnail,
      },
    ],
    isPersonalizedOrder: resolvePurchaseConditions(product).isPersonalized,
    withdrawalPolicySummary: formatProductCondition(product, `${product.seller.commercialName} · ${product.name}`),
  };
}

export const MOCK_BUYER_PROFILE: BuyerProfilePreview = {
  id: 'buyer-demo-01',
  role: 'buyer',
  firstName: 'Camila',
  displayName: 'Camila Rojas',
  city: 'Bogotá D.C.',
  verifiedEmail: true,
};

export const MOCK_BUYER_SCORING: BuyerScoringSummary = {
  score: 4.85,
  tierLabel: 'Comprador confiable',
  completedOrdersCount: 14,
  onTimePaymentsRatio: 0.98,
  disputesCount: 0,
  rulesExplanation: [
    'Los pagos y abonos confirmados dentro del plazo fortalecen la puntualidad de tu cuenta.',
    'Las entregas recibidas sin novedades reflejan una coordinación confiable.',
    'El historial de disputas se revisa con contexto y no penaliza el ejercicio de tus derechos.',
    'Puedes solicitar una revisión humana de tu puntuación desde PQRS.',
  ],
};

export const MOCK_BUYER_PAYMENT_RISK_CONTEXT: BuyerPaymentRiskContext = {
  isNewAccount: false,
  buyerScoring: MOCK_BUYER_SCORING.score,
};

// El precio adicional se suma al del producto
export const MOCK_BUYER_VARIANTS: Readonly<Record<string, readonly BuyerProductVariant[]>> = {
  'prod-sneakers-blancos': [
    { id: 'sneaker-blanco-38', color: 'Blanco', size: '38', stock: 6, extraPriceCop: 0 },
    { id: 'sneaker-blanco-39', color: 'Blanco', size: '39', stock: 4, extraPriceCop: 20_000 },
    { id: 'sneaker-blanco-41', color: 'Blanco', size: '41', stock: 0, extraPriceCop: 0 },
    { id: 'sneaker-negro-40', color: 'Negro', size: '40', stock: 3, extraPriceCop: 0 },
  ],
};

export const MOCK_BUYER_CART_ITEMS: readonly CartItem[] = [
  makeCartItem('prod-laptop-z15'),
  makeCartItem('prod-audifonos-pro-x'),
];

export const MOCK_BUYER_ORDERS: readonly BuyerOrderSummary[] = [
  makeOrder({
    id: 'order-0091',
    orderCode: 'ORD-0091',
    productId: 'prod-laptop-z15',
    status: 'in_transit',
    createdAtIso: '2026-12-03T14:20:00-05:00',
    estimatedDeliveryText: 'Entrega estimada: 10 dic 2026',
    totalCop: 4_199_000,
    requiresDeliveryPin: true,
  }),
  makeOrder({
    id: 'order-0088',
    orderCode: 'ORD-0088',
    productId: 'prod-sneakers-blancos',
    status: 'preparing',
    createdAtIso: '2026-12-04T09:15:00-05:00',
    estimatedDeliveryText: 'Preparación estimada: 5 a 7 días hábiles',
    totalCop: 429_000,
    requiresDeliveryPin: true,
  }),
  withExtraItems(makeOrder({
    id: 'order-0082',
    orderCode: 'ORD-0082',
    productId: 'prod-cargador-gan',
    status: 'delivered',
    createdAtIso: '2026-11-21T16:40:00-05:00',
    estimatedDeliveryText: 'Entregado el 28 nov 2026',
    totalCop: 289_700,
    requiresDeliveryPin: false,
  }), 2),
  makeOrder({
    id: 'order-0076',
    orderCode: 'ORD-0076',
    productId: 'prod-control-pro-gaming',
    status: 'cancelled',
    createdAtIso: '2026-11-12T11:05:00-05:00',
    estimatedDeliveryText: 'Pedido cancelado',
    totalCop: 373_900,
    requiresDeliveryPin: true,
  }),
];

export const MOCK_BUYER_RESERVATIONS: readonly BuyerReservationSummary[] = [
  {
    id: 'reservation-0014',
    reservationCode: 'RES-0014',
    productId: 'prod-audifonos-pro-x',
    productName: 'Audífonos Pro X',
    thumbnail: getProduct('prod-audifonos-pro-x').media[0],
    sellerName: 'Sonora Estudio Colombia S.A.S.',
    sellerVerified: true,
    quantity: 1,
    totalCop: 899_000,
    depositCop: 179_800,
    remainingCop: 719_200,
    sellerConditions:
      'El abono del 20 % mantiene la reserva durante siete días calendario. El saldo se confirma antes del despacho.',
    createdAtIso: '2026-12-05T11:20:00-05:00',
    expiresAtIso: '2026-12-12T23:59:00-05:00',
    status: 'active',
    requiresDeliveryPin: true,
  },
];
