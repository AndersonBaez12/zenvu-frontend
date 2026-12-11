import type { BuyerPaymentRecord } from '../types/buyer';
import { MOCK_PRODUCTS } from './catalogMock';
import type {
  BuyerNotification,
  BuyerOperationRecord,
  BuyerOrderTracking,
  BuyerProfileDetails,
  BuyerReservationSummary,
} from '../types/buyer';
import type { Product } from '../types/domain';

function productById(id: string): Product {
  const product = MOCK_PRODUCTS.find((item) => item.id === id);
  if (!product) throw new Error(`No existe el producto demo ${id}.`);
  return product;
}

export const MOCK_BUYER_FAVORITE_IDS: readonly string[] = [
  ...MOCK_PRODUCTS.map((product) => product.id),
  'archived-favorite-09',
  'archived-favorite-10',
  'archived-favorite-11',
  'archived-favorite-12',
];

export interface ArchivedBuyerFavorite {
  readonly id: string;
  readonly name: string;
  readonly sellerName: string;
  readonly priceCop: number;
}

export const MOCK_BUYER_ARCHIVED_FAVORITES: readonly ArchivedBuyerFavorite[] = [
  { id: 'archived-favorite-09', name: 'Cámara compacta Aura', sellerName: 'Luz Nómada S.A.S.', priceCop: 749_000 },
  { id: 'archived-favorite-10', name: 'Teclado mecánico Slate', sellerName: 'TecnoAndes S.A.S.', priceCop: 329_000 },
  { id: 'archived-favorite-11', name: 'Parlante portátil Brisa', sellerName: 'Sonora Estudio Colombia S.A.S.', priceCop: 219_000 },
  { id: 'archived-favorite-12', name: 'Monitor Studio 27', sellerName: 'TecnoAndes S.A.S.', priceCop: 1_199_000 },
];

export const MOCK_BUYER_AFTERSALES_RESERVATIONS: readonly BuyerReservationSummary[] = [
  {
    id: 'reservation-0042',
    reservationCode: 'RES-0042',
    productId: 'prod-laptop-z15',
    productName: productById('prod-laptop-z15').name,
    thumbnail: productById('prod-laptop-z15').media[0],
    sellerName: productById('prod-laptop-z15').seller.commercialName,
    sellerVerified: true,
    quantity: 1,
    totalCop: 1_000_000,
    depositCop: 200_000,
    paidCop: 650_000,
    remainingCop: 350_000,
    sellerConditions: 'El saldo debe pagarse antes de la fecha límite indicada por el vendedor. El plazo de reserva y la entrega dependen de sus condiciones publicadas.',
    createdAtIso: '2026-12-02T10:00:00-05:00',
    expiresAtIso: '2026-12-12T23:59:00-05:00',
    status: 'active',
    requiresDeliveryPin: true,
  },
  {
    id: 'reservation-0067',
    reservationCode: 'RES-0067',
    productId: 'prod-audifonos-pro-x',
    productName: productById('prod-audifonos-pro-x').name,
    thumbnail: productById('prod-audifonos-pro-x').media[0],
    sellerName: productById('prod-audifonos-pro-x').seller.commercialName,
    sellerVerified: true,
    quantity: 1,
    totalCop: 899_000,
    depositCop: 179_800,
    paidCop: 899_000,
    remainingCop: 0,
    sellerConditions: 'Pago completo confirmado. La reserva queda confirmada según las condiciones de entrega del vendedor.',
    createdAtIso: '2026-11-25T12:30:00-05:00',
    expiresAtIso: '2026-12-02T23:59:00-05:00',
    status: 'converted',
    requiresDeliveryPin: true,
  },
];

export const MOCK_BUYER_TRACKING: BuyerOrderTracking = {
  orderId: 'order-0091',
  orderCode: 'ORD-0091',
  carrierName: 'Servientrega',
  trackingNumber: '9956 3210 8842',
  timeline: [
    { id: 'confirmed', label: 'Pedido confirmado', status: 'complete', occurredAtIso: '2026-12-03T14:20:00-05:00' },
    { id: 'in_transit', label: 'En camino', status: 'current', occurredAtIso: '2026-12-05T08:30:00-05:00' },
    { id: 'delivered', label: 'Entregado', status: 'upcoming', occurredAtIso: '2026-12-10T17:00:00-05:00' },
  ],
};

export const MOCK_BUYER_OPERATIONS: readonly BuyerOperationRecord[] = [
  { id: 'operation-1', label: 'Abono de reserva', reference: 'RES-0067', status: 'Confirmado', amountCop: 179_800, createdAtIso: '2026-11-25T12:30:00-05:00' },
  { id: 'operation-2', label: 'Pago de saldo', reference: 'RES-0014', status: 'Confirmado', amountCop: 719_200, createdAtIso: '2026-12-01T10:15:00-05:00' },
  { id: 'operation-3', label: 'Abono de reserva', reference: 'RES-2026-0014', status: 'Confirmado', amountCop: 200_000, createdAtIso: '2026-12-04T16:45:00-05:00' },
];

export const MOCK_BUYER_NOTIFICATIONS: readonly BuyerNotification[] = [
  { id: 'notice-order-0091', title: 'Tu pedido va en camino', message: 'ORD-0091 fue recibido por Servientrega.', category: 'order', createdAtIso: '2026-12-05T08:30:00-05:00', isRead: false },
  { id: 'notice-reservation-0042', title: 'Tienes un saldo pendiente', message: 'Paga $ 350.000 COP de RES-0042 antes de la fecha límite.', category: 'reservation', createdAtIso: '2026-12-04T09:00:00-05:00', isRead: false },
  { id: 'notice-account-score', title: 'Tu puntuación se actualizó', message: 'Puedes revisar cómo se calcula en tu perfil.', category: 'account', createdAtIso: '2026-12-02T12:00:00-05:00', isRead: true },
  { id: 'notice-order-0088', title: 'Pedido en preparación', message: 'El vendedor está preparando tus Sneakers taller.', category: 'order', createdAtIso: '2026-12-01T13:20:00-05:00', isRead: false },
];

export const MOCK_BUYER_PROFILE_DETAILS: BuyerProfileDetails = {
  fullName: 'Camila Rojas',
  email: 'camila.rojas@example.test',
  phone: '+57 300 555 0142',
};

export const MOCK_BUYER_PQRS_REFERENCE = 'PQRS-2026-0042';

export const MOCK_BUYER_PAYMENTS: readonly BuyerPaymentRecord[] = [
  { id: 'payment-0088', reference: 'PAY-0088-4412', methodLabel: 'PSE', amountCop: 429_000, createdAtIso: '2026-12-04T09:15:00-05:00', status: 'Aprobado', orders: [{ orderCode: 'ORD-0088', amountCop: 429_000 }] },
  { id: 'payment-0091', reference: 'PAY-0091-2208', methodLabel: 'Tarjeta', amountCop: 4_199_000, createdAtIso: '2026-12-03T14:20:00-05:00', status: 'Aprobado', orders: [{ orderCode: 'ORD-0091', amountCop: 4_199_000 }] },
  { id: 'payment-0085', reference: 'PAY-0085-0937', methodLabel: 'Wompi', amountCop: 189_900, createdAtIso: '2026-12-01T18:05:00-05:00', status: 'En proceso', orders: [] },
  { id: 'payment-0079', reference: 'PAY-0079-1180', methodLabel: 'Tarjeta', amountCop: 899_000, createdAtIso: '2026-11-28T20:11:00-05:00', status: 'Rechazado', orders: [] },
  { id: 'payment-0082', reference: 'PAY-0082-7731', methodLabel: 'PSE', amountCop: 289_700, createdAtIso: '2026-11-21T16:40:00-05:00', status: 'Aprobado', orders: [{ orderCode: 'ORD-0082', amountCop: 289_700 }] },
  { id: 'payment-0076', reference: 'PAY-0076-5520', methodLabel: 'PSE', amountCop: 373_900, createdAtIso: '2026-11-12T11:05:00-05:00', status: 'Reembolsado', orders: [{ orderCode: 'ORD-0076', amountCop: 373_900 }] },
];
