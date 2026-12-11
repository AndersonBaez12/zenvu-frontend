import { MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { MockCompanyService, RUT_MAX_BYTES } from '../../src/services/companyService';

const NOW = new Date('2026-12-10T12:00:00-05:00');
const tenant = MOCK_COMPANY_SESSION.tenantId;
const service = (): MockCompanyService => new MockCompanyService(MOCK_COMPANY_SESSION, undefined, undefined, () => NOW);

describe('activación de la tienda (Plan Escudo)', () => {
  it('arranca en borrador con los datos del RUES y sin documentos', async () => {
    const result = await service().getActivation(tenant);
    expect(result.ok && result.data).toMatchObject({ identity: 'pending', rut: 'pending', rutFileName: null, legalName: 'TechStore S.A.S.' });
  });

  it('no abre la verificación sin autorización de datos biométricos', async () => {
    const result = await service().startIdentityVerification(tenant, 'natural', false);
    expect(result.ok).toBe(false);
  });

  it('abre un enlace de Didit que vence en 10 minutos y deja la identidad en revisión', async () => {
    const s = service();
    const started = await s.startIdentityVerification(tenant, 'legal', true);
    expect(started.ok && new Date(started.data.expiresAtIso).getTime() - NOW.getTime()).toBe(10 * 60 * 1000);
    const done = await s.completeIdentityVerification(tenant);
    expect(done.ok && done.data.identity).toBe('in_review');
  });

  it('acepta el RUT solo en PDF, JPG o PNG de máximo 5 MB', async () => {
    const s = service();
    expect((await s.uploadRut(tenant, { name: 'rut.docx', sizeBytes: 1000, mimeType: 'application/msword' })).ok).toBe(false);
    expect((await s.uploadRut(tenant, { name: 'rut.pdf', sizeBytes: RUT_MAX_BYTES + 1, mimeType: 'application/pdf' })).ok).toBe(false);
    const ok = await s.uploadRut(tenant, { name: 'rut-techstore.pdf', sizeBytes: 200_000, mimeType: 'application/pdf' });
    expect(ok.ok && ok.data).toMatchObject({ rut: 'in_review', rutFileName: 'rut-techstore.pdf' });
  });

  it('otra empresa no puede ver ni tocar la activación', async () => {
    expect((await service().getActivation('otra-empresa')).ok).toBe(false);
    expect((await service().uploadRut('otra-empresa', { name: 'a.pdf', sizeBytes: 10, mimeType: 'application/pdf' })).ok).toBe(false);
  });
});
