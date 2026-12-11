import { MOCK_BUYER_CART_ITEMS } from '../../src/data/buyerMock';
import { MOCK_PRODUCTS } from '../../src/data/catalogMock';
import {
  countBuyerActiveFilters,
  createCartSummary,
  DEFAULT_BUYER_CATALOG_FILTERS,
  filterBuyerCatalogProducts,
  MockBuyerService,
} from '../../src/services/buyerService';
import { DEFAULT_RESERVATION_DEPOSIT_RATIO, requiresDeliveryPinForTotal } from '../../src/types/buyer';

describe('buyer service — reglas de sesión', () => {
  test('solicita PIN solo cuando el total supera $300.000 COP', () => {
    expect(requiresDeliveryPinForTotal(300_000)).toBe(false);
    expect(requiresDeliveryPinForTotal(300_001)).toBe(true);
    expect(requiresDeliveryPinForTotal(Number.NaN)).toBe(false);
  });

  test('resume cantidades y totales de la bolsa de demo', () => {
    const summary = createCartSummary(MOCK_BUYER_CART_ITEMS);

    expect(summary.totalItems).toBe(2);
    expect(summary.subtotalCop).toBe(
      MOCK_BUYER_CART_ITEMS.reduce(
        (total, item) => total + item.product.priceCop * item.quantity,
        0,
      ),
    );
    expect(summary.requiresDeliveryPin).toBe(true);
    expect(summary.vatIncludedInSubtotal).toBe(
      MOCK_BUYER_CART_ITEMS.every((item) => item.product.includesIva),
    );
  });

  test('Más vendidos ordena por reviewCount descendente y los defaults no cuentan como filtro elegido', () => {
    const sorted = filterBuyerCatalogProducts(MOCK_PRODUCTS, {
      ...DEFAULT_BUYER_CATALOG_FILTERS,
      collectionTab: 'all',
      sortBy: 'reviews_desc',
    });
    const reviewCounts = sorted.map((product) => product.reviewCount);

    expect(reviewCounts).toEqual([...reviewCounts].sort((a, b) => b - a));
    expect(DEFAULT_BUYER_CATALOG_FILTERS.onlyAvailable).toBe(true);
    expect(countBuyerActiveFilters(DEFAULT_BUYER_CATALOG_FILTERS)).toBe(0);
    expect(countBuyerActiveFilters({
      ...DEFAULT_BUYER_CATALOG_FILTERS,
      categoryId: 'laptops',
      onlyAvailable: false,
    })).toBe(1);
  });

  test('la misma clave de idempotencia no añade dos veces el producto', async () => {
    const service = new MockBuyerService({ cartItems: [] });
    const product = MOCK_PRODUCTS.find((item) => item.id === 'prod-laptop-z15');
    if (!product) throw new Error('Falta producto de demo prod-laptop-z15');

    const first = await service.addToCart(product.id, 1, 'buyer-cart-once');
    const retry = await service.addToCart(product.id, 1, 'buyer-cart-once');
    const cart = await service.getCart();

    expect(first.ok).toBe(true);
    expect(retry).toBe(first);
    expect(cart.ok && cart.data.totalItems).toBe(1);
  });

  test('valida reserva, conserva el split del pago y hace idempotente la creación', async () => {
    const service = new MockBuyerService({ cartItems: [], reservations: [] });
    const product = MOCK_PRODUCTS.find((item) => item.id === 'prod-laptop-z15');
    if (!product) throw new Error('Falta producto de demo prod-laptop-z15');
    const payload = {
      productId: product.id,
      quantity: 1,
      depositCop: Math.round(product.priceCop * DEFAULT_RESERVATION_DEPOSIT_RATIO),
      remainingCop: product.priceCop - Math.round(product.priceCop * DEFAULT_RESERVATION_DEPOSIT_RATIO),
      sellerConditions: 'Abono del 20 % y saldo antes del despacho.',
    };

    const first = await service.createReservation(payload, 'buyer-reservation-once');
    const retry = await service.createReservation(payload, 'buyer-reservation-once');
    const reservations = await service.listReservations();

    expect(first.ok).toBe(true);
    expect(retry).toBe(first);
    if (first.ok) {
      expect(first.data.depositCop + first.data.remainingCop).toBe(product.priceCop);
      expect(first.data.requiresDeliveryPin).toBe(true);
    }
    expect(reservations.ok && reservations.data).toHaveLength(1);
  });

  test('rechaza una reserva cuyo split suma el total pero no cumple el 20/80', async () => {
    const service = new MockBuyerService({ cartItems: [], reservations: [] });
    const product = MOCK_PRODUCTS.find((item) => item.id === 'prod-laptop-z15');
    if (!product) throw new Error('Falta producto de demo prod-laptop-z15');
    const depositCop = Math.round(product.priceCop * 0.1);
    const result = await service.createReservation({
      productId: product.id,
      quantity: 1,
      depositCop,
      remainingCop: product.priceCop - depositCop,
      sellerConditions: 'Condiciones con split inválido.',
    });

    expect(result).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    const reservations = await service.listReservations();
    expect(reservations.ok && reservations.data).toHaveLength(0);
  });

  test('el listado de catálogo mantiene la paginación pedida y el corte de pedidos', async () => {
    const service = new MockBuyerService({ cartItems: [] });
    const catalog = await service.listCatalogProducts(
      { ...DEFAULT_BUYER_CATALOG_FILTERS, collectionTab: 'all' },
      1,
      2,
    );
    const activeOrders = await service.listOrders('active');
    const history = await service.listOrders('history');

    expect(catalog.ok && catalog.data.items).toHaveLength(2);
    expect(catalog.ok && catalog.data.hasMore).toBe(true);
    expect(activeOrders.ok && activeOrders.data.every((item) => ['preparing', 'in_transit'].includes(item.status))).toBe(true);
    expect(history.ok && history.data.every((item) => ['delivered', 'cancelled'].includes(item.status))).toBe(true);
  });
});
