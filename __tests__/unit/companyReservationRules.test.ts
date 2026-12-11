import { MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_RESERVATION_RULES, MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { MockCompanyService } from '../../src/services/companyService';

const { tenantId } = MOCK_COMPANY_SESSION;
const rule = MOCK_COMPANY_RESERVATION_RULES[0]!;
const product = MOCK_COMPANY_PRODUCTS.find((item) => item.id === rule.productId)!;

describe('la reserva tiene una sola fuente de verdad', () => {
  it('los datos de muestra coinciden entre producto y condiciones', () => {
    const reservable = MOCK_COMPANY_PRODUCTS.filter((item) => item.reservationEnabled).map((item) => item.id).sort();
    expect(reservable).toEqual(MOCK_COMPANY_RESERVATION_RULES.filter((item) => item.enabled).map((item) => item.productId).sort());
  });

  it('se apaga si el precio baja hasta el abono', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const draft = { name: product.name, priceCop: rule.depositCop, stock: product.stock, categoryId: product.categoryId, description: product.description, isCustom: false, tiempoPreparacion: '' };
    await expect(service.saveProduct(tenantId, draft, product.id)).resolves.toMatchObject({ ok: true, data: { reservationEnabled: false } });
    const rules = await service.listReservationRules(tenantId);
    expect(rules.ok && rules.data.find((item) => item.productId === product.id)?.enabled).toBe(false);
  });

  it('guardar las condiciones cambia el producto', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    await service.saveReservationRule(tenantId, { ...rule, enabled: false });
    await expect(service.getProduct(tenantId, product.id)).resolves.toMatchObject({ ok: true, data: { reservationEnabled: false } });
  });
});
