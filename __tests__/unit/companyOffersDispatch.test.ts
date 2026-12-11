import { MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { MockCompanyService } from '../../src/services/companyService';
import { offerEndsAtIso } from '../../src/utils/companyOfferDates';

const { tenantId } = MOCK_COMPANY_SESSION;
const NOW = new Date('2026-12-10T12:00:00-05:00');
const service = (): MockCompanyService => new MockCompanyService(MOCK_COMPANY_SESSION, undefined, undefined, () => NOW);

describe('ofertas, despacho y perfil de la tienda', () => {
  it('calcula el fin de la oferta en hora de Colombia', () => {
    expect(offerEndsAtIso('month', NOW)).toBe('2026-12-31T23:59:00-05:00');
    expect(offerEndsAtIso('week', NOW)).toBe('2026-12-17T23:59:00-05:00');
    // A las 23:00 en Bogotá ya es el día siguiente en UTC
    expect(offerEndsAtIso('week', new Date('2026-12-10T23:00:00-05:00'))).toBe('2026-12-17T23:59:00-05:00');
  });

  it('crea un cupón y rechaza código repetido o descuento fuera de rango', async () => {
    const company = service();
    const draft = { kind: 'coupon' as const, code: 'navidad-26', percent: 15, singleUse: true, endsAtIso: offerEndsAtIso('month', NOW) };
    await expect(company.createOffer(tenantId, draft)).resolves.toMatchObject({ ok: true, data: { title: 'NAVIDAD-26' } });
    await expect(company.createOffer(tenantId, draft)).resolves.toMatchObject({ ok: false });
    await expect(company.createOffer(tenantId, { ...draft, code: 'OTRO-1', percent: 95 })).resolves.toMatchObject({ ok: false });
    await expect(company.createOffer('tenant-other', draft)).resolves.toMatchObject({ ok: false, error: { code: 'FORBIDDEN_TENANT' } });
  });

  it('despacha con guía y no deja despachar dos veces', async () => {
    const company = service();
    await expect(company.dispatchOrder(tenantId, 'company-order-1', { method: 'carrier', carrier: 'Envía', guide: ' ' })).resolves.toMatchObject({ ok: false });
    await expect(company.dispatchOrder(tenantId, 'company-order-1', { method: 'carrier', carrier: 'Envía', guide: '77' })).resolves.toMatchObject({ ok: true, data: { status: 'Enviado', dispatch: { guide: '77' } } });
    await expect(company.dispatchOrder(tenantId, 'company-order-1', { method: 'own', carrier: '', guide: '' })).resolves.toMatchObject({ ok: false });
    await expect(company.updateGuide(tenantId, 'company-order-1', '88')).resolves.toMatchObject({ ok: true, data: { dispatch: { carrier: 'Envía', guide: '88' } } });
  });

  it('valida el correo del perfil', async () => {
    await expect(service().saveStoreProfile(tenantId, { name: 'TechStore', description: 'x', email: 'mal' })).resolves.toMatchObject({ ok: false });
  });
});
