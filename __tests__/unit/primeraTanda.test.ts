import { MOCK_ADMIN_ACCOUNT, MOCK_ADMIN_SESSION } from '../../src/data/adminMock';
import { MOCK_COMPANY_ACCOUNT, MOCK_COMPANY_ORDERS, MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { MockAdminService } from '../../src/services/adminService';
import { MockCompanyService } from '../../src/services/companyService';
import { parseShortDate } from '../../src/utils/shortDate';

const NOW = new Date('2026-12-10T12:00:00-05:00');
const tenant = MOCK_COMPANY_SESSION.tenantId;
const company = () => new MockCompanyService(MOCK_COMPANY_SESSION, MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_ORDERS, () => NOW);
const admin = () => new MockAdminService(MOCK_ADMIN_SESSION, () => NOW);
const later = '2027-03-31T23:59:00-05:00';

describe('datos de la cuenta (RF-08)', () => {
  test('la tienda guarda sus datos y rechaza un correo de otro miembro', async () => {
    const service = company();
    const saved = await service.saveAccount(tenant, { ...MOCK_COMPANY_ACCOUNT, middleName: ' Sofía ', email: 'Nueva@TechStore.example' });
    expect(saved.ok && saved.data).toMatchObject({ middleName: 'Sofía', email: 'nueva@techstore.example' });
    expect((await service.saveAccount(tenant, { ...MOCK_COMPANY_ACCOUNT, email: 'camila@techstore.example' })).ok).toBe(false);
    expect((await service.saveAccount(tenant, { ...MOCK_COMPANY_ACCOUNT, phone: '12' })).ok).toBe(false);
    expect((await service.saveAccount('otra-empresa', MOCK_COMPANY_ACCOUNT)).ok).toBe(false);
  });

  test('el administrador no puede tomar un correo ya registrado', () => {
    const service = admin();
    expect(service.saveAccount({ ...MOCK_ADMIN_ACCOUNT, email: 'j.doe@correo.example' }).ok).toBe(false);
    expect(service.saveAccount({ ...MOCK_ADMIN_ACCOUNT, firstName: '' }).ok).toBe(false);
    expect(service.saveAccount({ ...MOCK_ADMIN_ACCOUNT, email: 'direccion@zenvu.example' }).ok).toBe(true);
    const users = service.listUsers();
    expect(users.ok && users.data.some((user) => user.email === 'direccion@zenvu.example')).toBe(true);
  });
});

describe('editar y desactivar ofertas (RF-36 y RF-37)', () => {
  test('editar una promoción actualiza su nombre y queda en la actividad', async () => {
    const service = company();
    const result = await service.updateOffer(tenant, 'offer-general', { value: 25, endsAtIso: later });
    expect(result.ok && result.data.title).toBe('Promoción general 25%');
    const log = await service.listActivity(tenant);
    expect(log.ok && log.data[0]?.title).toBe('Editaste Promoción general 25%');
  });

  test('un cupón conserva su código y el tope no baja de los usos', async () => {
    const service = company();
    expect((await service.updateOffer(tenant, 'offer-promo26', { value: 12, endsAtIso: later, maxUses: 5 })).ok).toBe(false);
    const result = await service.updateOffer(tenant, 'offer-promo26', { value: 12, endsAtIso: later, maxUses: 50 });
    expect(result.ok && result.data).toMatchObject({ title: 'ZENVU-PROMO-26', detail: 'Cupón de 12% en tu compra', maxUses: 50 });
  });

  test('desactivar baja el conteo del panel y no se toca lo ajeno', async () => {
    const service = company();
    await service.setOfferActive(tenant, 'offer-general', false);
    const dashboard = await service.getDashboard(tenant);
    expect(dashboard.ok && dashboard.data.kpis.promotions).toBe(2);
    expect((await service.setOfferActive('otra-empresa', 'offer-general', true)).ok).toBe(false);
  });

  test('el administrador crea cupones de la plataforma con código único y fechas en orden', () => {
    const service = admin();
    const draft = { code: 'verano-27', discountType: 'percent' as const, value: 5, minAmountCop: 0, maxUses: 100, startsAtIso: '2027-01-01T00:00:00-05:00', endsAtIso: later };
    const created = service.createCoupon(draft);
    expect(created.ok && created.data.code).toBe('VERANO-27');
    expect(service.createCoupon(draft).ok).toBe(false);
    expect(service.createCoupon({ ...draft, code: 'OTRO-27', endsAtIso: draft.startsAtIso }).ok).toBe(false);
    expect(service.createCoupon({ ...draft, code: 'OTRO-27', value: 95 }).ok).toBe(false);
    expect(service.updateCoupon('coupon-1', { value: 40_000, minAmountCop: 0, maxUses: 100, endsAtIso: later }).ok).toBe(false);
    const paused = service.setCouponActive('coupon-1', false);
    expect(paused.ok && paused.data.isActive).toBe(false);
  });

  test('las fechas escritas a mano se validan', () => {
    expect(parseShortDate('31/02/2027', 'end')).toBeNull();
    expect(parseShortDate('2027-02-01', 'end')).toBeNull();
    expect(parseShortDate('1/2/2027', 'start')).toBe('2027-02-01T00:00:00-05:00');
  });
});

describe('actividad de la tienda (RF-73)', () => {
  test('las operaciones se registran de la más reciente a la más antigua y solo para su empresa', async () => {
    const service = company();
    await service.setProductActive(tenant, MOCK_COMPANY_PRODUCTS[0]?.id ?? '', false);
    const log = await service.listActivity(tenant);
    expect(log.ok && log.data[0]).toMatchObject({ kind: 'products', actor: 'Daniela' });
    expect((await service.listActivity('otra-empresa')).ok).toBe(false);
  });
});
