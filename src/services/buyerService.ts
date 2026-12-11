import { MOCK_BUYER_CART_ITEMS, MOCK_BUYER_ORDERS, MOCK_BUYER_PROFILE, MOCK_BUYER_RESERVATIONS, MOCK_BUYER_SCORING, MOCK_BUYER_VARIANTS } from '../data/buyerMock';
import { formatBogotaDate } from '../utils/formatters';
import { refundDeadline } from '../utils/returns';
import { MOCK_PRODUCTS } from '../data/catalogMock';
import type {
  BuyerCatalogFilters,
  BuyerCatalogSortOption,
  BuyerDashboardSummary,
  BuyerError,
  BuyerOrderTab,
  BuyerOrderSummary,
  BuyerReservationSummary,
  BuyerResult,
  CartItem,
  CartSummary,
  ReservationRequestPayload, BuyerCartOptions } from '../types/buyer';
import { DEFAULT_RESERVATION_DEPOSIT_RATIO, MAX_CART_ITEM_QUANTITY, requiresDeliveryPinForTotal } from '../types/buyer';
import type { Product } from '../types/domain';
import { filterAndSortProducts } from './catalogService';
import type { PaginatedResult } from './catalogService';

export const BUYER_API_ENDPOINTS = {
  dashboard: '/api/v1/buyer/dashboard',
  catalog: '/api/v1/buyer/catalog',
  productDetail: '/api/v1/buyer/catalog/:id',
  cart: '/api/v1/buyer/cart',
  cartItems: '/api/v1/buyer/cart/items',
  orders: '/api/v1/buyer/orders',
  reservations: '/api/v1/buyer/reservations',
} as const;

export const DEFAULT_BUYER_CATALOG_FILTERS: BuyerCatalogFilters = {
  categoryId: 'all',
  searchQuery: '',
  sortBy: 'featured',
  onlyDiscounted: false,
  onlyVerifiedSellers: false,
  onlyAvailable: true,
  collectionTab: 'recommended',
};

export function countBuyerActiveFilters(filters: BuyerCatalogFilters): number {
  return Number(filters.categoryId !== 'all') +
    Number(filters.onlyDiscounted) +
    Number(filters.onlyVerifiedSellers) +
    Number(filters.minPriceCop !== undefined || filters.maxPriceCop !== undefined);
}

export interface BuyerService {
  getDashboardSummary(favoriteIds: readonly string[], signal?: AbortSignal): Promise<BuyerResult<BuyerDashboardSummary>>;
  listCatalogProducts(filters: BuyerCatalogFilters, page?: number, pageSize?: number, signal?: AbortSignal): Promise<BuyerResult<PaginatedResult<Product>>>;
  getProductDetail(productId: string, signal?: AbortSignal): Promise<BuyerResult<Product>>;
  getCart(signal?: AbortSignal): Promise<BuyerResult<CartSummary>>;
  addToCart(productId: string, quantity?: number, idempotencyKey?: string, signal?: AbortSignal, options?: BuyerCartOptions): Promise<BuyerResult<CartSummary>>;
  updateCartItemQuantity(productId: string, quantity: number, signal?: AbortSignal): Promise<BuyerResult<CartSummary>>;
  removeCartItem(productId: string, signal?: AbortSignal): Promise<BuyerResult<CartSummary>>;
  clearCart(signal?: AbortSignal): Promise<BuyerResult<CartSummary>>;
  registerMockOrder(order: BuyerOrderSummary): void;
  listOrders(tab?: Exclude<BuyerOrderTab, 'reservations'>, signal?: AbortSignal): Promise<BuyerResult<readonly BuyerOrderSummary[]>>;
  listReservations(signal?: AbortSignal): Promise<BuyerResult<readonly BuyerReservationSummary[]>>;
  createReservation(payload: ReservationRequestPayload, idempotencyKey?: string, signal?: AbortSignal): Promise<BuyerResult<BuyerReservationSummary>>;
  cancelReservation(reservationId: string, signal?: AbortSignal): Promise<BuyerResult<BuyerReservationSummary>>;
}

function failure<T>(error: BuyerError): BuyerResult<T> {
  return { ok: false, error };
}

function aborted<T>(): BuyerResult<T> {
  return failure({ code: 'ABORTED', message: 'La solicitud fue cancelada.' });
}

export function filterBuyerCatalogProducts(
  products: readonly Product[],
  filters: BuyerCatalogFilters,
): readonly Product[] {
  const filtered = filterAndSortProducts(products, { ...filters, sortBy: 'featured' });
  const collection = filters.collectionTab === 'recommended'
    ? filtered.filter((product) => product.isFeatured)
    : filters.collectionTab === 'deals'
      ? filtered.filter((product) => (product.discountPercent ?? 0) > 0)
      : filtered;
  const defaultSort: BuyerCatalogSortOption = filters.collectionTab === 'recommended'
    ? 'rating_desc'
    : filters.collectionTab === 'best_sellers'
      ? 'reviews_desc'
      : filters.collectionTab === 'deals'
        ? 'discount_desc'
        : 'featured';
  return sortBuyerProducts(collection, filters.sortBy === 'featured' ? defaultSort : filters.sortBy);
}

function sortBuyerProducts(
  products: readonly Product[],
  sortBy: BuyerCatalogSortOption,
): readonly Product[] {
  const sorted = [...products];
  switch (sortBy) {
    case 'reviews_desc':
      return sorted.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);
    case 'price_asc':
      return sorted.sort((a, b) => a.priceCop - b.priceCop);
    case 'price_desc':
      return sorted.sort((a, b) => b.priceCop - a.priceCop);
    case 'rating_desc':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'discount_desc':
      return sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    case 'featured':
    default:
      return sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }
}

export function createCartSummary(items: readonly CartItem[]): CartSummary {
  let subtotalCop = 0;
  let estimatedVatCop = 0;
  let estimatedShippingCop = 0;
  let hasPendingShippingQuote = false;
  let extraVatCop = 0;
  let totalItems = 0;

  for (const item of items) {
    const lineTotal = item.product.priceCop * item.quantity;
    subtotalCop += lineTotal;
    totalItems += item.quantity;
    if (item.product.includesIva) {
      estimatedVatCop += Math.round((lineTotal * 19) / 119);
    } else {
      const vat = Math.round(lineTotal * 0.19);
      estimatedVatCop += vat;
      extraVatCop += vat;
    }
    const shipping = item.product.shippingCostCop;
    if (shipping === null) hasPendingShippingQuote = true;
    else estimatedShippingCop += shipping;
  }

  const totalCop = subtotalCop + estimatedShippingCop + extraVatCop;
  return {
    items,
    totalItems,
    subtotalCop,
    estimatedVatCop,
    estimatedShippingCop,
    hasPendingShippingQuote,
    vatIncludedInSubtotal: items.every((item) => item.product.includesIva),
    totalCop,
    requiresDeliveryPin: requiresDeliveryPinForTotal(totalCop),
  };
}

export class MockBuyerService implements BuyerService {
  private readonly products: readonly Product[];
  private orders: readonly BuyerOrderSummary[] = [...MOCK_BUYER_ORDERS];
  private reservations = [...MOCK_BUYER_RESERVATIONS];
  private readonly cartItems = new Map<string, CartItem>();
  private lineSequence = 1;
  private readonly cartIdempotency = new Map<string, BuyerResult<CartSummary>>();
  private readonly reservationIdempotency = new Map<string, BuyerResult<BuyerReservationSummary>>();
  private reservationSequence = 15;

  constructor(options?: {
    readonly products?: readonly Product[];
    readonly orders?: readonly BuyerOrderSummary[];
    readonly reservations?: readonly BuyerReservationSummary[];
    readonly cartItems?: readonly CartItem[];
  }) {
    this.products = options?.products ?? MOCK_PRODUCTS;
    this.orders = [...(options?.orders ?? MOCK_BUYER_ORDERS)];
    this.reservations = [...(options?.reservations ?? MOCK_BUYER_RESERVATIONS)];
    for (const item of options?.cartItems ?? MOCK_BUYER_CART_ITEMS) {
      this.cartItems.set(item.lineId ?? item.productId, item);
    }
  }

  async getDashboardSummary(favoriteIds: readonly string[], signal?: AbortSignal): Promise<BuyerResult<BuyerDashboardSummary>> {
    if (signal?.aborted) return aborted();
    const activeReservations = this.reservations.filter(
      (item) => item.status === 'active' || item.status === 'pending_deposit',
    ).length;
    return {
      ok: true,
      data: {
        greeting: `Hola, ${MOCK_BUYER_PROFILE.firstName}`,
        profile: MOCK_BUYER_PROFILE,
        scoring: MOCK_BUYER_SCORING,
        kpis: {
          inTransitCount: this.orders.filter((item) => item.status === 'in_transit').length,
          favoritesCount: favoriteIds.length,
          pendingReservationsCount: activeReservations,
          unreadNotificationsCount: 3,
        },
        recentOrders: this.orders.slice(0, 3),
      },
    };
  }

  async listCatalogProducts(filters: BuyerCatalogFilters, page = 1, pageSize = 20, signal?: AbortSignal): Promise<BuyerResult<PaginatedResult<Product>>> {
    if (signal?.aborted) return aborted();
    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.max(1, Math.min(50, Math.floor(pageSize)));
    const matching = filterBuyerCatalogProducts(this.products, filters);
    const start = (safePage - 1) * safePageSize;
    const items = matching.slice(start, start + safePageSize);
    return { ok: true, data: { items, totalCount: matching.length, page: safePage, pageSize: safePageSize, hasMore: start + items.length < matching.length } };
  }

  async getProductDetail(productId: string, signal?: AbortSignal): Promise<BuyerResult<Product>> {
    if (signal?.aborted) return aborted();
    const product = this.products.find((item) => item.id === productId);
    return product ? { ok: true, data: product } : failure({ code: 'NOT_FOUND', message: 'No encontramos este producto.' });
  }

  async getCart(signal?: AbortSignal): Promise<BuyerResult<CartSummary>> {
    if (signal?.aborted) return aborted();
    return { ok: true, data: createCartSummary([...this.cartItems.values()]) };
  }

  async addToCart(productId: string, quantity = 1, idempotencyKey?: string, signal?: AbortSignal, options: BuyerCartOptions = {}): Promise<BuyerResult<CartSummary>> {
    const key = idempotencyKey?.trim();
    const cached = key ? this.cartIdempotency.get(key) : undefined;
    if (cached) return cached;
    const finish = (result: BuyerResult<CartSummary>): BuyerResult<CartSummary> => {
      if (key) this.cartIdempotency.set(key, result);
      return result;
    };
    if (signal?.aborted) return finish(aborted());
    const product = this.products.find((item) => item.id === productId);
    if (!product) return finish(failure({ code: 'NOT_FOUND', message: 'No encontramos este producto.' }));
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CART_ITEM_QUANTITY) {
      return finish(failure({ code: 'VALIDATION_ERROR', message: 'La cantidad debe estar entre 1 y 10 unidades.' }));
    }
    const variants = MOCK_BUYER_VARIANTS[productId] ?? [];
    const variant = variants.find((item) => item.id === options.variantId);
    if (variants.length > 0 && !variant) return finish(failure({ code: 'VALIDATION_ERROR', message: 'Elige el color y la talla.' }));
    const text = options.personalization?.text.trim() ?? '';
    if (product.isPersonalized && !text) return finish(failure({ code: 'VALIDATION_ERROR', message: 'Escribe qué quieres personalizar.' }));
    const sold = variant
      ? { ...product, priceCop: product.priceCop + variant.extraPriceCop, stockAvailable: variant.stock }
      : product;
    const sameSelection = [...this.cartItems.values()].filter((item) => item.productId === productId && item.variantId === variant?.id);
    const existing = sameSelection.find((item) => (item.personalization?.text ?? '') === text);
    const lineId = existing
      ? existing.lineId ?? productId
      : variant || text ? `${productId}-${variant?.id ?? 'unica'}-${this.lineSequence++}` : productId;
    const currentQuantity = existing?.quantity ?? 0;
    const reserved = sameSelection.reduce((total, item) => total + item.quantity, 0);
    if (sold.stockAvailable < reserved + quantity || currentQuantity + quantity > MAX_CART_ITEM_QUANTITY) {
      return finish(failure({ code: 'OUT_OF_STOCK', message: 'No hay unidades suficientes para completar esta acción.' }));
    }
    const nextQuantity = currentQuantity + quantity;
    this.cartItems.set(lineId, {
      productId,
      product: sold,
      quantity: nextQuantity,
      lineTotalCop: sold.priceCop * nextQuantity,
      addedAtIso: existing?.addedAtIso ?? new Date().toISOString(),
      ...(lineId !== productId ? { lineId } : {}),
      ...(variant ? { variantId: variant.id, variantLabel: `${variant.color} · ${variant.size}` } : {}),
      ...(text ? { personalization: { text, ...(options.personalization?.fileName ? { fileName: options.personalization.fileName } : {}) } } : {}),
    });
    return finish({ ok: true, data: createCartSummary([...this.cartItems.values()]) });
  }

  async updateCartItemQuantity(productId: string, quantity: number, signal?: AbortSignal): Promise<BuyerResult<CartSummary>> {
    if (signal?.aborted) return aborted();
    const item = this.cartItems.get(productId);
    if (!item) return failure({ code: 'NOT_FOUND', message: 'Este producto ya no está en tu carrito.' });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CART_ITEM_QUANTITY) {
      return failure({ code: 'VALIDATION_ERROR', message: 'La cantidad debe estar entre 1 y 10 unidades.' });
    }
    if (quantity > item.product.stockAvailable) {
      return failure({ code: 'OUT_OF_STOCK', message: 'La cantidad supera las unidades disponibles.' });
    }
    const others = [...this.cartItems.entries()]
      .filter(([key, other]) => key !== productId && other.productId === item.productId && other.variantId === item.variantId)
      .reduce((total, [, other]) => total + other.quantity, 0);
    if (quantity + others > item.product.stockAvailable) return failure({ code: 'OUT_OF_STOCK', message: 'La cantidad supera las unidades disponibles.' });
    this.cartItems.set(productId, { ...item, quantity, lineTotalCop: item.product.priceCop * quantity });
    return { ok: true, data: createCartSummary([...this.cartItems.values()]) };
  }

  async updatePersonalization(lineId: string, text: string): Promise<BuyerResult<CartSummary>> {
    const item = this.cartItems.get(lineId);
    if (!item) return failure({ code: 'NOT_FOUND', message: 'Este producto ya no está en tu carrito.' });
    if (!text.trim()) return failure({ code: 'VALIDATION_ERROR', message: 'Escribe qué quieres personalizar.' });
    this.cartItems.set(lineId, { ...item, personalization: { ...item.personalization, text: text.trim() } });
    return { ok: true, data: createCartSummary([...this.cartItems.values()]) };
  }

  async removeCartItem(productId: string, signal?: AbortSignal): Promise<BuyerResult<CartSummary>> {
    if (signal?.aborted) return aborted();
    this.cartItems.delete(productId);
    return { ok: true, data: createCartSummary([...this.cartItems.values()]) };
  }

  async clearCart(signal?: AbortSignal): Promise<BuyerResult<CartSummary>> {
    if (signal?.aborted) return aborted();
    this.cartItems.clear();
    return { ok: true, data: createCartSummary([]) };
  }

  registerMockOrder(order: BuyerOrderSummary): void {
    this.orders = [order, ...this.orders.filter((item) => item.id !== order.id)];
  }

  /** BR-59: solo antes del despacho. Se devuelve lo pagado, envío incluido. */
  async cancelOrder(orderId: string, now: Date = new Date()): Promise<BuyerResult<BuyerOrderSummary>> {
    const order = this.orders.find((item) => item.id === orderId);
    if (!order) return failure({ code: 'NOT_FOUND', message: 'No encontramos ese pedido.' });
    if (order.status !== 'preparing') return failure({ code: 'VALIDATION_ERROR', message: 'El pedido ya salió y no se puede cancelar.' });
    const next: BuyerOrderSummary = { ...order, status: 'cancelled', estimatedDeliveryText: `Reembolso a más tardar el ${formatBogotaDate(refundDeadline(now.toISOString()))}` };
    this.orders = this.orders.map((item) => (item.id === orderId ? next : item));
    return { ok: true, data: next };
  }

  async listOrders(tab: Exclude<BuyerOrderTab, 'reservations'> = 'active', signal?: AbortSignal): Promise<BuyerResult<readonly BuyerOrderSummary[]>> {
    if (signal?.aborted) return aborted();
    const orders = tab === 'active'
      ? this.orders.filter((item) => item.status === 'preparing' || item.status === 'in_transit')
      : this.orders.filter((item) => item.status === 'delivered' || item.status === 'cancelled');
    return { ok: true, data: orders };
  }

  async listReservations(signal?: AbortSignal): Promise<BuyerResult<readonly BuyerReservationSummary[]>> {
    if (signal?.aborted) return aborted();
    return { ok: true, data: this.reservations };
  }

  async createReservation(payload: ReservationRequestPayload, idempotencyKey?: string, signal?: AbortSignal): Promise<BuyerResult<BuyerReservationSummary>> {
    const key = idempotencyKey?.trim();
    const cached = key ? this.reservationIdempotency.get(key) : undefined;
    if (cached) return cached;
    const finish = (result: BuyerResult<BuyerReservationSummary>): BuyerResult<BuyerReservationSummary> => {
      if (key) this.reservationIdempotency.set(key, result);
      return result;
    };
    if (signal?.aborted) return finish(aborted());
    const product = this.products.find((item) => item.id === payload.productId);
    if (!product) return finish(failure({ code: 'NOT_FOUND', message: 'No encontramos este producto.' }));
    const variants = MOCK_BUYER_VARIANTS[product.id] ?? [];
    const variant = variants.find((item) => item.id === payload.variantId);
    if (payload.variantId && !variant) return finish(failure({ code: 'VALIDATION_ERROR', message: 'Elige el color y la talla.' }));
    const totalCop = (product.priceCop + (variant?.extraPriceCop ?? 0)) * payload.quantity;
    const expectedDepositCop = Math.round(totalCop * DEFAULT_RESERVATION_DEPOSIT_RATIO);
    if (!Number.isInteger(payload.quantity) || payload.quantity < 1 || payload.quantity > (variant?.stock ?? product.stockAvailable) || payload.quantity > MAX_CART_ITEM_QUANTITY) {
      return finish(failure({ code: 'OUT_OF_STOCK', message: 'La cantidad supera las unidades disponibles.' }));
    }
    if (payload.depositCop !== expectedDepositCop || payload.remainingCop !== totalCop - payload.depositCop || payload.sellerConditions.trim().length === 0) {
      return finish(failure({ code: 'VALIDATION_ERROR', message: 'El abono debe ser del 20 % y el saldo debe corresponder al 80 % restante.' }));
    }
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const reservation: BuyerReservationSummary = {
      id: `reservation-${this.reservationSequence}`,
      reservationCode: `RES-${String(this.reservationSequence).padStart(4, '0')}`,
      productId: product.id,
      productName: product.name,
      ...(variant ? { variantLabel: `${variant.color} · ${variant.size}` } : {}),
      ...(payload.personalization ? { personalization: payload.personalization } : {}),
      thumbnail: product.media[0],
      sellerName: product.seller.commercialName,
      sellerVerified: product.seller.verified,
      quantity: payload.quantity,
      totalCop,
      depositCop: payload.depositCop,
      remainingCop: payload.remainingCop,
      sellerConditions: payload.sellerConditions.trim(),
      createdAtIso: now.toISOString(),
      expiresAtIso: expires.toISOString(),
      status: 'active',
      requiresDeliveryPin: requiresDeliveryPinForTotal(totalCop),
    };
    this.reservationSequence += 1;
    this.reservations = [reservation, ...this.reservations];
    return finish({ ok: true, data: reservation });
  }

  async cancelReservation(reservationId: string, signal?: AbortSignal): Promise<BuyerResult<BuyerReservationSummary>> {
    if (signal?.aborted) return aborted();
    const current = this.reservations.find((item) => item.id === reservationId);
    if (!current) return failure({ code: 'NOT_FOUND', message: 'No encontramos esta reserva.' });
    if (current.status !== 'active' && current.status !== 'pending_deposit') {
      return failure({ code: 'CONFLICT', message: 'Esta reserva ya no se puede cancelar.' });
    }
    const cancelled = { ...current, status: 'cancelled' as const };
    this.reservations = this.reservations.map((item) => item.id === reservationId ? cancelled : item);
    return { ok: true, data: cancelled };
  }
}
