import { MOCK_COMPANY_ORDERS, MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { getCompanyProductStatus, MockCompanyService } from '../../src/services/companyService';
import { isCompanyScreenId, PHASE8_PREVIEW_SCREENS } from '../../src/preview/previewConfig';
import type { CompanyProduct, CompanyProductDraft } from '../../src/types/company';

const validDraft: CompanyProductDraft = {
  name: 'Audífonos de prueba',
  priceCop: 299_000,
  stock: 4,
  categoryId: 'audio',
  description: 'Descripción de prueba para la tienda.',
  isCustom: false,
  tiempoPreparacion: '',
};

describe('servicio B2B company con tenant obligatorio', () => {
  test('el preview de empresa permite solo los cinco ids de Fase 8', () => {
    expect(PHASE8_PREVIEW_SCREENS.map((screen) => screen.id)).toEqual([
      'p30-company-dashboard', 'p31-company-inventory', 'p31a-product-form', 'p31b-product-media', 'p31c-stock-control', 'p32-company-orders', 'p32a-order-status', 'p33-company-reservations', 'p33a-reservation-rules', 'p34-promotions-coupons',
      'p34a-new-promotion', 'p34b-new-coupon', 'p35-order-dispatch', 'p35a-tracking-guides', 'p36-company-profile', 'p36a-store-activation', 'p37-company-returns', 'p38-company-team', 'p39-company-account', 'p39a-company-activity', 'p40-company-branches', 'p41-company-notifications', 'p42-company-bot',
    ]);
    expect(isCompanyScreenId('p30-company-dashboard')).toBe(true);
    expect(isCompanyScreenId('p31c-stock-control')).toBe(true);
  });

  test('el resumen inicial contiene 24 productos, 3 en stock bajo y 4 órdenes recientes', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION, undefined, undefined, () => new Date('2026-12-10T12:00:00-05:00'));
    const [dashboard, products] = await Promise.all([
      service.getDashboard(MOCK_COMPANY_SESSION.tenantId),
      service.listProducts(MOCK_COMPANY_SESSION.tenantId, { search: '', status: 'all' }, 1, 24),
    ]);

    expect(dashboard.ok && dashboard.data.kpis).toEqual({
      monthlyRevenueCop: 12_500_000,
      pendingOrders: MOCK_COMPANY_ORDERS.filter((order) => order.status === 'Pendiente' || order.status === 'En preparación').length,
      lowStockProducts: 3,
      shipments: MOCK_COMPANY_ORDERS.filter((order) => order.status === 'Enviado').length,
      promotions: 3, // una de las cuatro ofertas de muestra está pausada
      reservations: 3,
    });
    expect(dashboard.ok && dashboard.data.kpis.lowStockProducts).toBe(3);
    expect(dashboard.ok && dashboard.data.recentOrders).toHaveLength(4);
    expect(products.ok && products.data.totalCount).toBe(24);
  });

  test('calcula las métricas de otro tenant solo con sus productos y órdenes', async () => {
    const sourceProduct = MOCK_COMPANY_PRODUCTS[0];
    const sourceOrder = MOCK_COMPANY_ORDERS[0];
    if (!sourceProduct || !sourceOrder) throw new Error('Faltan datos base para el segundo tenant');
    const tenantId = 'tenant-second-authorized';
    const product = { ...sourceProduct, id: 'other-product-01', tenantId, stock: 3 };
    const order = { ...sourceOrder, id: 'other-order-01', tenantId, status: 'Enviado' as const, totalCop: 75_000 };
    const session = { ...MOCK_COMPANY_SESSION, tenantId, commercialName: 'Otra tienda' };
    const service = new MockCompanyService(session, [product], [order]);

    const dashboard = await service.getDashboard(tenantId);

    expect(dashboard).toMatchObject({ ok: true, data: {
      kpis: { monthlyRevenueCop: 75_000, pendingOrders: 0, lowStockProducts: 1, shipments: 1, promotions: 0, reservations: 0 },
      recentOrders: [order],
    } });
  });

  test('rechaza otro tenant y un rol distinto de empresa en cada operación', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const foreignTenant = 'tenant-other';
    const foreignRoleService = new MockCompanyService({ ...MOCK_COMPANY_SESSION, role: 'seller' });
    const imageProduct = MOCK_COMPANY_PRODUCTS[0];
    if (!imageProduct) throw new Error('Falta producto demo para prueba RBAC');

    const results = await Promise.all([
      service.getDashboard(foreignTenant),
      service.listProducts(foreignTenant, { search: '', status: 'all' }),
      service.getProduct(foreignTenant, imageProduct.id),
      service.saveProduct(foreignTenant, validDraft),
      service.saveMedia(foreignTenant, imageProduct.id, imageProduct.images),
      service.updateStock(foreignTenant, imageProduct.id, 8),
      foreignRoleService.getDashboard(MOCK_COMPANY_SESSION.tenantId),
    ]);

    expect(results.every((result) => !result.ok && result.error.code === 'FORBIDDEN_TENANT')).toBe(true);
  });

  test('valida producto personalizado y guarda el plazo de preparación', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const invalid = await service.saveProduct(MOCK_COMPANY_SESSION.tenantId, { ...validDraft, isCustom: true, tiempoPreparacion: '' });
    const saved = await service.saveProduct(MOCK_COMPANY_SESSION.tenantId, { ...validDraft, isCustom: true, tiempoPreparacion: '5 a 7 días hábiles' });

    expect(invalid).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    expect(saved.ok && saved.data).toMatchObject({ isCustom: true, tiempoPreparacion: '5 a 7 días hábiles' });
  });

  test('elige el siguiente id libre si company-product-25 ya existe en el tenant', async () => {
    const firstProduct = MOCK_COMPANY_PRODUCTS[0];
    if (!firstProduct) throw new Error('Falta producto demo para la prueba de colisión');
    const collision: CompanyProduct = { ...firstProduct, id: 'company-product-25', name: 'Producto 25 existente' };
    const service = new MockCompanyService(MOCK_COMPANY_SESSION, [...MOCK_COMPANY_PRODUCTS, collision]);

    const created = await service.saveProduct(MOCK_COMPANY_SESSION.tenantId, validDraft);
    const preserved = await service.getProduct(MOCK_COMPANY_SESSION.tenantId, 'company-product-25');
    const next = await service.getProduct(MOCK_COMPANY_SESSION.tenantId, 'company-product-26');

    expect(created.ok && created.data.id).toBe('company-product-26');
    expect(preserved.ok && preserved.data.name).toBe('Producto 25 existente');
    expect(next.ok && next.data.name).toBe(validDraft.name);
  });

  test('whitelistea campos y reemplaza por tenant e id compuestos', async () => {
    const ownProduct = MOCK_COMPANY_PRODUCTS[0];
    if (!ownProduct) throw new Error('Falta producto demo para prueba de aislamiento');
    const foreignProduct: CompanyProduct = { ...ownProduct, tenantId: 'tenant-other', name: 'Producto de otro tenant' };
    const service = new MockCompanyService(MOCK_COMPANY_SESSION, [ownProduct, foreignProduct]);
    const forgedDraft = {
      ...validDraft,
      id: 'forged-id',
      tenantId: 'tenant-other',
      updatedAtIso: '2000-01-01T00:00:00.000Z',
    };

    const saved = await service.saveProduct(MOCK_COMPANY_SESSION.tenantId, forgedDraft, ownProduct.id);
    expect(saved.ok && saved.data).toMatchObject({
      id: ownProduct.id,
      tenantId: MOCK_COMPANY_SESSION.tenantId,
      name: validDraft.name,
    });
    expect(saved.ok && saved.data.updatedAtIso).not.toBe(forgedDraft.updatedAtIso);

    await service.saveMedia(MOCK_COMPANY_SESSION.tenantId, ownProduct.id, ownProduct.images);
    await service.updateStock(MOCK_COMPANY_SESSION.tenantId, ownProduct.id, 0);
    const storedProducts = (service as unknown as { readonly products: readonly CompanyProduct[] }).products;
    expect(storedProducts.find((item) => item.tenantId === MOCK_COMPANY_SESSION.tenantId && item.id === ownProduct.id)?.stock).toBe(0);
    expect(storedProducts.find((item) => item.tenantId === foreignProduct.tenantId && item.id === foreignProduct.id)).toEqual(foreignProduct);
  });

  test('filtra y pagina por estado de stock, y distingue agotado de bajo', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const lowStock = await service.listProducts(MOCK_COMPANY_SESSION.tenantId, { search: '', status: 'low_stock' }, 1, 2);
    const exhausted = await service.listProducts(MOCK_COMPANY_SESSION.tenantId, { search: '', status: 'out_of_stock' });

    expect(lowStock.ok && lowStock.data.items).toHaveLength(2);
    expect(lowStock.ok && lowStock.data.totalCount).toBe(3);
    expect(lowStock.ok && lowStock.data.pageCount).toBe(2);
    expect(exhausted.ok && exhausted.data.totalCount).toBe(1);
    expect(getCompanyProductStatus(0)).toBe('out_of_stock');
    expect(getCompanyProductStatus(2)).toBe('low_stock');
    expect(getCompanyProductStatus(6)).toBe('available');
  });

  test('la galería exige ids únicos y una imagen principal en la primera posición', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const product = MOCK_COMPANY_PRODUCTS[0];
    if (!product) throw new Error('Falta producto demo para prueba de galería');
    const invalid = await service.saveMedia(MOCK_COMPANY_SESSION.tenantId, product.id, product.images.map((image) => ({ ...image, isPrimary: false })));
    const valid = await service.saveMedia(MOCK_COMPANY_SESSION.tenantId, product.id, product.images);

    expect(invalid).toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    expect(valid.ok && valid.data.images[0]?.isPrimary).toBe(true);
  });
});
