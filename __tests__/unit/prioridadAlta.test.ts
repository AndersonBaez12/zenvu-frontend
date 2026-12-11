import { MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { MockBuyerAccountService } from '../../src/services/buyerAccountService';
import { MockCompanyService } from '../../src/services/companyService';

const tenant = MOCK_COMPANY_SESSION.tenantId;
const company = (now = '2026-12-10T12:00:00-05:00'): MockCompanyService => new MockCompanyService(MOCK_COMPANY_SESSION, undefined, undefined, () => new Date(now));
const draft = { name: 'Finca', line: 'Vereda La Hoya km 3', city: 'Tunja', department: 'Boyacá', postalCode: '', reference: '', isPrimary: true };
const photo = { name: 'foto.jpg', sizeBytes: 1000, mimeType: 'image/jpeg' };

describe('direcciones del comprador (RF-87, BR-62)', () => {
  it('solo deja una principal', async () => {
    const result = await new MockBuyerAccountService().saveAddress(draft);
    expect(result.ok && result.data.filter((a) => a.isPrimary).map((a) => a.name)).toEqual(['Finca']);
  });

  it('no cambia los datos de una dirección con envío en curso ni elimina una usada', async () => {
    const s = new MockBuyerAccountService();
    expect((await s.saveAddress({ ...draft, name: 'Oficina', isPrimary: false }, 'address-2')).ok).toBe(false);
    expect((await s.removeAddress('address-2')).ok).toBe(false);
    expect((await s.removeAddress('address-3')).ok).toBe(true);
  });
});

describe('retracto (RF-89, BR-64)', () => {
  it('rechaza personalizados y plazos vencidos', async () => {
    expect((await new MockBuyerAccountService().requestReturn(['return-item-3'])).ok).toBe(false);
    expect((await new MockBuyerAccountService(() => new Date('2026-12-30T00:00:00-05:00')).requestReturn(['return-item-1'])).ok).toBe(false);
  });

  it('pasa de solicitada a enviada al registrar la guía', async () => {
    const s = new MockBuyerAccountService();
    await s.requestReturn(['return-item-1']);
    const result = await s.registerReturnGuide('Inter Rapidísimo', '000091');
    expect(result.ok && result.data.items[0]?.returnStatus).toBe('Enviada');
  });

  it('la tienda solo objeta con evidencia y dentro de los 8 días', async () => {
    expect((await company().objectReturn(tenant, 'return-2481', 'Usado', null)).ok).toBe(false);
    expect((await company('2026-12-20T00:00:00-05:00').objectReturn(tenant, 'return-2481', 'Usado', photo)).ok).toBe(false);
    const result = await company().objectReturn(tenant, 'return-2481', 'Usado', photo);
    expect(result.ok && result.data.status).toBe('Objetada');
  });
});

describe('reservas y equipo de la empresa (RF-60, RF-11)', () => {
  it('solo cancela reservas vigentes y de su propia tienda', async () => {
    const s = company();
    expect((await s.cancelReservation(tenant, 'received-1038')).ok).toBe(false);
    expect((await s.cancelReservation('otra', 'received-1042')).ok).toBe(false);
    expect((await s.cancelReservation(tenant, 'received-1042')).ok).toBe(true);
  });

  it('no deja la tienda sin administrador ni repite personas', async () => {
    const s = company();
    expect((await s.updateMemberRoles(tenant, 'member-1', ['Vendedor'])).ok).toBe(false);
    expect((await s.removeMember(tenant, 'member-1')).ok).toBe(false);
    expect((await s.addMember(tenant, 'camila@techstore.example', ['Soporte'])).ok).toBe(false);
    expect((await s.addMember(tenant, 'nuevo@techstore.example', [])).ok).toBe(false);
    expect((await s.addMember(tenant, 'nuevo@techstore.example', ['Soporte'])).ok).toBe(true);
  });
});
