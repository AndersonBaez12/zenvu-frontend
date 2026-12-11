import { MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { MockBuyerService } from '../../src/services/buyerService';
import { MockCompanyService } from '../../src/services/companyService';

const tenantId = MOCK_COMPANY_SESSION.tenantId;
const draft = { name: 'Zapato', priceCop: 100_000, stock: 0, categoryId: 'accessories' as const, description: 'Prueba', isCustom: false, tiempoPreparacion: '', images: [] };
const variant = { id: 'v1', color: 'Negro', size: '40', sku: 'ZAP-40', stock: 3, extraPriceCop: 0 };

describe('Productos y variantes (RF-20, RF-23)', () => {
  test('las existencias salen de las variantes y el SKU no se repite', async () => {
    const company = new MockCompanyService(MOCK_COMPANY_SESSION);
    const saved = await company.saveProduct(tenantId, { ...draft, variants: [variant, { ...variant, id: 'v2', sku: 'ZAP-41', stock: 2 }] });
    expect(saved).toMatchObject({ ok: true, data: { stock: 5, isActive: true } });
    await expect(company.saveProduct(tenantId, { ...draft, variants: [variant] })).resolves.toMatchObject({ ok: false });
    if (saved.ok) {
      await expect(company.updateStock(tenantId, saved.data.id, 9)).resolves.toMatchObject({ ok: false });
      await expect(company.setProductActive(tenantId, saved.data.id, false)).resolves.toMatchObject({ ok: true, data: { isActive: false } });
    }
  });
});

describe('Variante y personalización en la compra (RF-44, BR-63)', () => {
  test('exige las dos y las guarda en el carrito con el precio de la variante', async () => {
    const buyer = new MockBuyerService({ cartItems: [] });
    await expect(buyer.addToCart('prod-sneakers-blancos', 1)).resolves.toMatchObject({ ok: false });
    await expect(buyer.addToCart('prod-sneakers-blancos', 1, undefined, undefined, { variantId: 'sneaker-blanco-39' })).resolves.toMatchObject({ ok: false });
    const added = await buyer.addToCart('prod-sneakers-blancos', 1, undefined, undefined, { variantId: 'sneaker-blanco-39', personalization: { text: 'L. G.' } });
    expect(added).toMatchObject({ ok: true, data: { subtotalCop: 449_000, items: [{ variantLabel: 'Blanco · 39', personalization: { text: 'L. G.' } }] } });
  });

  test('dos textos distintos no superan juntos las unidades de la variante', async () => {
    const buyer = new MockBuyerService({ cartItems: [] });
    const add = (text: string, quantity: number) => buyer.addToCart('prod-sneakers-blancos', quantity, undefined, undefined, { variantId: 'sneaker-blanco-39', personalization: { text } });
    await expect(add('A', 3)).resolves.toMatchObject({ ok: true });
    await expect(add('B', 2)).resolves.toMatchObject({ ok: false });
  });
});

describe('Cancelar antes del despacho (BR-59)', () => {
  test('solo un pedido en preparación se cancela', async () => {
    const buyer = new MockBuyerService();
    await expect(buyer.cancelOrder('order-0091')).resolves.toMatchObject({ ok: false });
    await expect(buyer.cancelOrder('order-0088')).resolves.toMatchObject({ ok: true, data: { status: 'cancelled' } });
    await expect(buyer.cancelOrder('order-0088')).resolves.toMatchObject({ ok: false });
  });
});

describe('Mecanismos de entrega (RF-62, RF-64, RF-65)', () => {
  const send = (dispatch: object) => new MockCompanyService(MOCK_COMPANY_SESSION).dispatchOrder(tenantId, 'company-order-2', { method: 'own', carrier: '', guide: '', ...dispatch });

  test('cada mecanismo pide sus datos', async () => {
    await expect(send({})).resolves.toMatchObject({ ok: false });
    await expect(send({ driverId: 'driver-1' })).resolves.toMatchObject({ ok: true, data: { dispatch: { driverLabel: 'Julián Pérez · Moto · ABC12D' } } });
    await expect(send({ method: 'external', externalName: 'Mensajeros' })).resolves.toMatchObject({ ok: false });
    await expect(send({ method: 'external', externalName: 'Mensajeros', externalReference: 'MT-1' })).resolves.toMatchObject({ ok: true });
    await expect(send({ method: 'hub' })).resolves.toMatchObject({ ok: false });
    await expect(send({ method: 'hub', hubId: 'hub-1' })).resolves.toMatchObject({ ok: true, data: { dispatch: { hubName: 'Bodega Centro' } } });
  });

  test('un repartidor sin placa no se registra', async () => {
    const company = new MockCompanyService(MOCK_COMPANY_SESSION);
    await expect(company.addDriver(tenantId, { name: 'Ana', phone: '3001112233', vehicle: 'Moto', plate: ' ' })).resolves.toMatchObject({ ok: false });
  });
});
