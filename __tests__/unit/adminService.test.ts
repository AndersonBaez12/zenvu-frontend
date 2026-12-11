import { MOCK_ADMIN_SESSION } from '../../src/data/adminMock';
import { MockAdminService } from '../../src/services/adminService';

const service = (): MockAdminService => new MockAdminService(MOCK_ADMIN_SESSION);

describe('servicio de administrador', () => {
  it('no responde sin sesión de administrador', () => {
    const anonymous = new MockAdminService(null);
    expect(anonymous.listCompanies()).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } });
    expect(anonymous.setCompanyStatus('co-sneakerhead', 'active')).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } });
    expect(anonymous.deleteCategory('cat-pets')).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } });
  });

  it('aprueba una pendiente, actualiza la cifra y no permite cambios imposibles', () => {
    const admin = service();
    expect(admin.setCompanyStatus('co-sneakerhead', 'active')).toMatchObject({ ok: true });
    expect(admin.getOverview()).toMatchObject({ ok: true, data: { activeCompanies: 86 } });
    expect(admin.setCompanyStatus('co-sneakerhead', 'rejected')).toMatchObject({ ok: false });
  });

  it('registra como pendiente y rechaza NIT repetido o sin términos', () => {
    const admin = service();
    const draft = { name: 'Nueva', nit: '901.000.111-2', email: 'a@nueva.example', about: '', acceptedTerms: true };
    expect(admin.registerCompany({ ...draft, acceptedTerms: false })).toMatchObject({ ok: false });
    expect(admin.registerCompany({ ...draft, nit: '9015552041-1' })).toMatchObject({ ok: false });
    expect(admin.registerCompany({ ...draft, nit: '901555204-1' })).toMatchObject({ ok: false });
    expect(admin.registerCompany(draft)).toMatchObject({ ok: true, data: { status: 'pending' } });
  });

  it('resuelve una devolución objetada solo con motivo y una sola vez', () => {
    const admin = service();
    expect(admin.resolveReturn('case-0087', 'Aprobada', '  corto ')).toMatchObject({ ok: false });
    expect(admin.resolveReturn('case-0087', 'Rechazada', 'La foto muestra uso evidente.')).toMatchObject({ ok: true, data: { status: 'Rechazada', resolutionNote: 'La foto muestra uso evidente.' } });
    expect(admin.resolveReturn('case-0087', 'Aprobada', 'Cambio de opinión posterior.')).toMatchObject({ ok: false });
    expect(new MockAdminService(null).listReturnCases()).toMatchObject({ ok: false });
  });

  it('solo elimina categorías sin productos y valida el orden', () => {
    const admin = service();
    expect(admin.deleteCategory('cat-phones')).toMatchObject({ ok: false });
    expect(admin.deleteCategory('cat-pets')).toMatchObject({ ok: true });
    expect(admin.createCategory('gaming', null)).toMatchObject({ ok: false });
    expect(admin.reorderCategories(['cat-home'])).toMatchObject({ ok: false });
    expect(admin.reorderCategories(['cat-home', 'cat-gaming', 'cat-computing', 'cat-phones'])).toMatchObject({ ok: true });
  });

  it('protege la cuenta propia y el rol administrador', () => {
    const admin = service();
    expect(admin.setUserBlocked('U-1002', true)).toMatchObject({ ok: false });
    expect(admin.setUserRole('U-1002', 'role-buyer')).toMatchObject({ ok: false });
    expect(admin.savePermissions('role-admin', ['catalog'])).toMatchObject({ ok: false });
    expect(admin.deleteRole('role-buyer')).toMatchObject({ ok: false });
  });

  it('cuenta usuarios por rol y anota cada cambio', () => {
    const admin = new MockAdminService(MOCK_ADMIN_SESSION, () => new Date('2026-12-10T12:00:00-05:00'));
    expect(admin.createRole('Soporte')).toMatchObject({ ok: true });
    const created = admin.createUser('Nueva@Correo.example', 'role-buyer');
    expect(created).toMatchObject({ ok: true, data: { email: 'nueva@correo.example' } });
    expect(admin.createUser('nueva@correo.example', 'role-buyer')).toMatchObject({ ok: false });
    expect(admin.getOverview()).toMatchObject({ ok: true, data: { users: 1241 } });
    const events = admin.listEvents();
    expect(events.ok && events.data[0]?.title).toBe('Usuario creado');
  });

  it('no deja leer el registro sin sesión', () => {
    expect(new MockAdminService(null).listEvents()).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } });
  });
});
