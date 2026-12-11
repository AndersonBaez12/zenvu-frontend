import { MOCK_ADMIN_CATEGORIES, MOCK_ADMIN_COMPANIES, MOCK_ADMIN_EVENTS, MOCK_ADMIN_OVERVIEW, MOCK_ADMIN_RETURNS, MOCK_ADMIN_ROLES, MOCK_ADMIN_SETTINGS, MOCK_ADMIN_USERS, MOCK_ADMIN_ACCOUNT, MOCK_ADMIN_COUPONS, MOCK_ADMIN_NOTIFICATIONS, MOCK_ADMIN_BOT } from '../data/adminMock';
import type { BotSettings } from '../types/bot';
import type { AppNotification } from '../types/notification';
import { validateBotSettings } from '../utils/botSettings';
import type { PersonalData } from '../types/account';
import type { AdminCategory, AdminCompany, AdminCompanyDraft, AdminCompanyStatus, AdminEvent, AdminEventCategory, AdminEventLevel, AdminOverview, AdminPermission, AdminResult, AdminReturnCase, AdminRole, AdminSession, AdminSettings, AdminUser, AdminCoupon, AdminCouponDraft, AdminCouponChanges } from '../types/admin';
import { childrenOf, totalProducts } from '../utils/adminCategories';
import { normalizeCouponCode } from '../utils/couponCode';
import { cleanPersonalData, validatePersonalData } from '../utils/personalData';

const NIT_PATTERN = /^\d{3}\.?\d{3}\.?\d{3}-\d$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const RETURN_NOTE_MIN = 10;
export const RETURN_NOTE_MAX = 255;

const ALLOWED_CHANGES: Record<AdminCompanyStatus, readonly AdminCompanyStatus[]> = {
  pending: ['active', 'rejected'],
  active: ['suspended'],
  suspended: ['active'],
  rejected: [],
};

const STATUS_EVENT: Record<AdminCompanyStatus, string> = {
  active: 'Empresa activada',
  pending: 'Empresa pendiente',
  suspended: 'Empresa suspendida',
  rejected: 'Empresa rechazada',
};

const ok = <T,>(data: T): AdminResult<T> => ({ ok: true, data });
const fail = <T,>(code: 'FORBIDDEN' | 'INVALID' | 'NOT_FOUND', message: string): AdminResult<T> => ({ ok: false, error: { code, message } });
const digits = (value: string): string => value.replace(/\D/g, '');

/**
 * Servicio demo de administrador: datos en memoria.
 * La autorización real debe repetirse en el backend; aquí solo evita usos fuera de rol.
 */
export class MockAdminService {
  private companies: AdminCompany[] = [...MOCK_ADMIN_COMPANIES];
  private categories: AdminCategory[] = [...MOCK_ADMIN_CATEGORIES];
  private roles: AdminRole[] = [...MOCK_ADMIN_ROLES];
  private users: AdminUser[] = [...MOCK_ADMIN_USERS];
  private events: AdminEvent[] = [...MOCK_ADMIN_EVENTS];
  private settings: AdminSettings = MOCK_ADMIN_SETTINGS;
  private sequence = 0;
  private returns: AdminReturnCase[] = [...MOCK_ADMIN_RETURNS];
  private account: PersonalData = MOCK_ADMIN_ACCOUNT;
  private coupons: AdminCoupon[] = [...MOCK_ADMIN_COUPONS];
  private notifications: readonly AppNotification[] = MOCK_ADMIN_NOTIFICATIONS;
  private bot: BotSettings = MOCK_ADMIN_BOT;

  constructor(private readonly session: AdminSession | null, private readonly now: () => Date = () => new Date()) {}

  /** Cada cambio queda en el registro de actividad. */
  private record(category: AdminEventCategory, level: AdminEventLevel, title: string, subject: string): void {
    this.sequence += 1;
    this.events = [{ id: `ev-new-${this.sequence}`, category, level, title, detail: `${subject} · por ${this.account.email}`, atIso: this.now().toISOString() }, ...this.events];
  }

  private guard<T>(): AdminResult<T> | null {
    return this.session?.role === 'admin' ? null : fail<T>('FORBIDDEN', 'No tienes permiso para esta acción.');
  }

  listNotifications(): AdminResult<readonly AppNotification[]> {
    return this.guard<readonly AppNotification[]>() ?? ok(this.notifications);
  }

  /** Sin id marca todas. */
  markNotificationsRead(notificationId?: string): AdminResult<readonly AppNotification[]> {
    const denied = this.guard<readonly AppNotification[]>();
    if (denied) return denied;
    this.notifications = this.notifications.map((item) => (!notificationId || item.id === notificationId ? { ...item, isRead: true } : item));
    return ok(this.notifications);
  }

  getBot(): AdminResult<BotSettings> {
    return this.guard<BotSettings>() ?? ok(this.bot);
  }

  saveBot(settings: BotSettings): AdminResult<BotSettings> {
    const denied = this.guard<BotSettings>();
    if (denied) return denied;
    const error = validateBotSettings(settings);
    if (error) return fail('INVALID', error);
    this.bot = settings;
    this.record('system', 'ok', 'Bot de la plataforma actualizado', 'Canales de soporte y ventas');
    return ok(this.bot);
  }

  getAccount(): AdminResult<PersonalData> {
    return this.guard<PersonalData>() ?? ok(this.account);
  }

  saveAccount(draft: PersonalData): AdminResult<PersonalData> {
    const denied = this.guard<PersonalData>();
    if (denied) return denied;
    const error = validatePersonalData(draft);
    if (error) return fail('INVALID', error);
    const clean = cleanPersonalData(draft);
    const previous = this.account.email;
    if (clean.email !== previous && this.users.some((item) => item.email === clean.email)) return fail('INVALID', 'Ya existe una cuenta con ese correo.');
    this.account = clean;
    this.users = this.users.map((item) => (item.email === previous ? { ...item, email: clean.email } : item));
    this.record('security', 'ok', 'Datos de la cuenta actualizados', clean.email);
    return ok(clean);
  }

  listCoupons(): AdminResult<readonly AdminCoupon[]> {
    return this.guard<readonly AdminCoupon[]>() ?? ok([...this.coupons]);
  }

  createCoupon(draft: AdminCouponDraft): AdminResult<AdminCoupon> {
    const denied = this.guard<AdminCoupon>();
    if (denied) return denied;
    const code = normalizeCouponCode(draft.code.trim());
    if (!/^[A-Z0-9-]{4,24}$/.test(code)) return fail('INVALID', 'El código lleva de 4 a 24 letras, números o guiones.');
    if (this.coupons.some((item) => item.code === code)) return fail('INVALID', 'Ya existe un cupón con ese código.');
    const error = this.checkCoupon(draft.discountType, draft, 0);
    if (error) return fail('INVALID', error);
    if (!(new Date(draft.endsAtIso).getTime() > new Date(draft.startsAtIso).getTime())) return fail('INVALID', 'La fecha final debe ser después de la inicial.');
    const coupon: AdminCoupon = { ...draft, code, id: `coupon-${this.coupons.length + 1}`, usedCount: 0, isActive: true };
    this.coupons = [...this.coupons, coupon];
    this.record('system', 'ok', 'Cupón creado', code);
    return ok(coupon);
  }

  /** El código no cambia: puede estar ya compartido. */
  updateCoupon(couponId: string, changes: AdminCouponChanges): AdminResult<AdminCoupon> {
    const denied = this.guard<AdminCoupon>();
    if (denied) return denied;
    const current = this.coupons.find((item) => item.id === couponId);
    if (!current) return fail('NOT_FOUND', 'No encontramos el cupón.');
    const error = this.checkCoupon(current.discountType, changes, current.usedCount);
    if (error) return fail('INVALID', error);
    return ok(this.replaceCoupon({ ...current, ...changes }, 'Cupón editado'));
  }

  setCouponActive(couponId: string, isActive: boolean): AdminResult<AdminCoupon> {
    const denied = this.guard<AdminCoupon>();
    if (denied) return denied;
    const current = this.coupons.find((item) => item.id === couponId);
    if (!current) return fail('NOT_FOUND', 'No encontramos el cupón.');
    return ok(this.replaceCoupon({ ...current, isActive }, isActive ? 'Cupón activado' : 'Cupón desactivado'));
  }

  private checkCoupon(discountType: AdminCoupon['discountType'], terms: AdminCouponChanges, used: number): string | null {
    const fixed = discountType === 'fixed';
    if (!Number.isInteger(terms.value) || terms.value < 1 || (!fixed && terms.value > 90)) return fixed ? 'Escribe el valor del descuento.' : 'El descuento debe estar entre 1% y 90%.';
    if (!Number.isInteger(terms.maxUses) || terms.maxUses < Math.max(1, used)) return used > 0 ? `Ya se usó ${used} veces: el tope no puede ser menor.` : 'Escribe cuántas veces se puede usar.';
    if (!Number.isInteger(terms.minAmountCop) || terms.minAmountCop < 0) return 'Escribe la compra mínima en pesos.';
    if (!(new Date(terms.endsAtIso).getTime() > this.now().getTime())) return 'El cupón debe terminar en una fecha futura.';
    return null;
  }

  private replaceCoupon(next: AdminCoupon, event: string): AdminCoupon {
    this.coupons = this.coupons.map((item) => (item.id === next.id ? next : item));
    this.record('system', 'ok', event, next.code);
    return next;
  }

  listCompanies(): AdminResult<readonly AdminCompany[]> {
    return this.guard<readonly AdminCompany[]>() ?? ok([...this.companies]);
  }

  listCategories(): AdminResult<readonly AdminCategory[]> {
    return this.guard<readonly AdminCategory[]>() ?? ok([...this.categories]);
  }

  getOverview(): AdminResult<AdminOverview> {
    const active = (list: readonly AdminCompany[]) => list.filter((item) => item.status === 'active').length;
    return this.guard<AdminOverview>()
      ?? ok({ ...MOCK_ADMIN_OVERVIEW, users: this.roles.reduce((sum, role) => sum + role.userCount, 0), activeCompanies: MOCK_ADMIN_OVERVIEW.activeCompanies + active(this.companies) - active(MOCK_ADMIN_COMPANIES) });
  }

  listReturnCases(): AdminResult<readonly AdminReturnCase[]> {
    return this.guard<readonly AdminReturnCase[]>() ?? ok([...this.returns]);
  }

  /** Aprobar o rechazar una devolución objetada exige explicar por qué; la decisión es definitiva. */
  resolveReturn(caseId: string, decision: 'Aprobada' | 'Rechazada', note: string): AdminResult<AdminReturnCase> {
    const denied = this.guard<AdminReturnCase>();
    if (denied) return denied;
    const current = this.returns.find((item) => item.id === caseId);
    if (!current) return fail('NOT_FOUND', 'No encontramos esa devolución.');
    if (current.status !== 'Objetada') return fail('INVALID', 'Esta devolución ya se resolvió.');
    const clean = note.trim();
    if (clean.length < RETURN_NOTE_MIN) return fail('INVALID', `Explica tu decisión en al menos ${RETURN_NOTE_MIN} caracteres.`);
    if (clean.length > RETURN_NOTE_MAX) return fail('INVALID', `El motivo no puede pasar de ${RETURN_NOTE_MAX} caracteres.`);
    const next: AdminReturnCase = { ...current, status: decision, resolutionNote: clean };
    this.returns = this.returns.map((item) => (item.id === caseId ? next : item));
    this.record('system', 'ok', decision === 'Aprobada' ? 'Devolución aprobada' : 'Devolución rechazada', `${current.orderCode} · ${current.productName}`);
    return ok(next);
  }

  setCompanyStatus(companyId: string, status: AdminCompanyStatus): AdminResult<AdminCompany> {
    const denied = this.guard<AdminCompany>();
    if (denied) return denied;
    const current = this.companies.find((item) => item.id === companyId);
    if (!current) return fail('NOT_FOUND', 'No encontramos la empresa.');
    if (!ALLOWED_CHANGES[current.status].includes(status)) return fail('INVALID', 'Ese cambio no está permitido.');
    const next = { ...current, status };
    this.companies = this.companies.map((item) => (item.id === companyId ? next : item));
    this.record('system', status === 'active' ? 'ok' : 'warn', STATUS_EVENT[status], current.name);
    return ok(next);
  }

  registerCompany(draft: AdminCompanyDraft): AdminResult<AdminCompany> {
    const denied = this.guard<AdminCompany>();
    if (denied) return denied;
    const name = draft.name.trim();
    const nit = draft.nit.trim();
    const email = draft.email.trim();
    if (!name) return fail('INVALID', 'Escribe el nombre comercial.');
    if (!NIT_PATTERN.test(nit)) return fail('INVALID', 'El NIT debe tener 9 dígitos, guion y dígito de verificación.');
    if (this.companies.some((item) => digits(item.nit) === digits(nit))) return fail('INVALID', 'Ya hay una empresa con ese NIT.');
    if (!EMAIL_PATTERN.test(email)) return fail('INVALID', 'Escribe un correo válido.');
    if (!draft.acceptedTerms) return fail('INVALID', 'Falta confirmar los términos comerciales.');
    this.sequence += 1;
    const company: AdminCompany = { id: `co-new-${this.sequence}`, name, nit, email, about: draft.about.trim(), status: 'pending' };
    this.companies = [company, ...this.companies];
    this.record('system', 'ok', 'Empresa registrada', name);
    this.notifications = [{ id: `admin-notice-new-${this.sequence}`, title: 'Empresa por revisar', message: `${name} quedó registrada.`, createdAtIso: this.now().toISOString(), isRead: false }, ...this.notifications];
    return ok(company);
  }

  private nameTaken(name: string, parentId: string | null, exceptId?: string): boolean {
    const wanted = name.toLocaleLowerCase('es-CO');
    return childrenOf(this.categories, parentId).some((item) => item.id !== exceptId && item.name.toLocaleLowerCase('es-CO') === wanted);
  }

  createCategory(rawName: string, parentId: string | null): AdminResult<AdminCategory> {
    const denied = this.guard<AdminCategory>();
    if (denied) return denied;
    const name = rawName.trim();
    if (!name) return fail('INVALID', 'Escribe el nombre.');
    if (parentId !== null && !this.categories.some((item) => item.id === parentId && item.parentId === null)) return fail('NOT_FOUND', 'No encontramos la categoría principal.');
    if (this.nameTaken(name, parentId)) return fail('INVALID', 'Ya existe una categoría con ese nombre.');
    this.sequence += 1;
    const category: AdminCategory = { id: `cat-new-${this.sequence}`, name, parentId, products: 0 };
    this.categories = [...this.categories, category];
    this.record('system', 'ok', 'Categoría creada', name);
    return ok(category);
  }

  renameCategory(categoryId: string, rawName: string): AdminResult<AdminCategory> {
    const denied = this.guard<AdminCategory>();
    if (denied) return denied;
    const current = this.categories.find((item) => item.id === categoryId);
    if (!current) return fail('NOT_FOUND', 'No encontramos la categoría.');
    const name = rawName.trim();
    if (!name) return fail('INVALID', 'Escribe el nombre.');
    if (this.nameTaken(name, current.parentId, categoryId)) return fail('INVALID', 'Ya existe una categoría con ese nombre.');
    const next = { ...current, name };
    this.categories = this.categories.map((item) => (item.id === categoryId ? next : item));
    this.record('system', 'ok', 'Categoría renombrada', `${current.name} a ${name}`);
    return ok(next);
  }

  deleteCategory(categoryId: string): AdminResult<string> {
    const denied = this.guard<string>();
    if (denied) return denied;
    const current = this.categories.find((item) => item.id === categoryId);
    if (!current) return fail('NOT_FOUND', 'No encontramos la categoría.');
    if (totalProducts(this.categories, current) > 0) return fail('INVALID', 'Solo se puede eliminar una categoría sin productos.');
    this.categories = this.categories.filter((item) => item.id !== categoryId && item.parentId !== categoryId);
    this.record('system', 'warn', 'Categoría eliminada', current.name);
    return ok(categoryId);
  }

  /** `orderedIds` debe contener exactamente las categorías principales. */
  reorderCategories(orderedIds: readonly string[]): AdminResult<readonly AdminCategory[]> {
    const denied = this.guard<readonly AdminCategory[]>();
    if (denied) return denied;
    const roots = childrenOf(this.categories, null);
    const ordered = orderedIds.map((id) => roots.find((item) => item.id === id)).filter((item): item is AdminCategory => Boolean(item));
    if (new Set(orderedIds).size !== roots.length || ordered.length !== roots.length) return fail('INVALID', 'El orden no coincide con las categorías actuales.');
    this.categories = [...ordered, ...this.categories.filter((item) => item.parentId !== null)];
    return ok([...this.categories]);
  }

  listRoles(): AdminResult<readonly AdminRole[]> {
    return this.guard<readonly AdminRole[]>() ?? ok([...this.roles]);
  }

  listUsers(): AdminResult<readonly AdminUser[]> {
    return this.guard<readonly AdminUser[]>() ?? ok([...this.users]);
  }

  listEvents(): AdminResult<readonly AdminEvent[]> {
    return this.guard<readonly AdminEvent[]>() ?? ok([...this.events].sort((a, b) => Date.parse(b.atIso) - Date.parse(a.atIso)));
  }

  getSettings(): AdminResult<AdminSettings> {
    return this.guard<AdminSettings>() ?? ok(this.settings);
  }

  private countUser(roleId: string, step: 1 | -1): void {
    this.roles = this.roles.map((role) => (role.id === roleId ? { ...role, userCount: role.userCount + step } : role));
  }

  createUser(rawEmail: string, roleId: string): AdminResult<AdminUser> {
    const denied = this.guard<AdminUser>();
    if (denied) return denied;
    const email = rawEmail.trim().toLocaleLowerCase('es-CO');
    if (!EMAIL_PATTERN.test(email)) return fail('INVALID', 'Escribe un correo válido.');
    if (this.users.some((item) => item.email === email)) return fail('INVALID', 'Ya existe una cuenta con ese correo.');
    const role = this.roles.find((item) => item.id === roleId);
    if (!role) return fail('NOT_FOUND', 'No encontramos el rol.');
    const user: AdminUser = { id: `U-${1001 + this.users.length}`, email, roleId, blocked: false };
    this.users = [user, ...this.users];
    this.countUser(roleId, 1);
    this.record('security', 'ok', 'Usuario creado', `${email} como ${role.name}`);
    return ok(user);
  }

  /** Nadie cambia su propio acceso: evita quedarse sin administrador por error. */
  private editableUser(userId: string): AdminResult<AdminUser> {
    const denied = this.guard<AdminUser>();
    if (denied) return denied;
    const user = this.users.find((item) => item.id === userId);
    if (!user) return fail('NOT_FOUND', 'No encontramos la cuenta.');
    if (user.email === this.session?.email) return fail('INVALID', 'No puedes cambiar tu propia cuenta.');
    return ok(user);
  }

  setUserBlocked(userId: string, blocked: boolean): AdminResult<AdminUser> {
    const found = this.editableUser(userId);
    if (!found.ok) return found;
    const next = { ...found.data, blocked };
    this.users = this.users.map((item) => (item.id === userId ? next : item));
    this.record('security', blocked ? 'warn' : 'ok', blocked ? 'Cuenta bloqueada' : 'Cuenta desbloqueada', next.email);
    return ok(next);
  }

  setUserRole(userId: string, roleId: string): AdminResult<AdminUser> {
    const found = this.editableUser(userId);
    if (!found.ok) return found;
    const role = this.roles.find((item) => item.id === roleId);
    if (!role) return fail('NOT_FOUND', 'No encontramos el rol.');
    if (found.data.roleId === roleId) return found;
    const next = { ...found.data, roleId };
    this.users = this.users.map((item) => (item.id === userId ? next : item));
    this.countUser(found.data.roleId, -1);
    this.countUser(roleId, 1);
    this.record('security', 'warn', 'Cambio de rol', `${next.email} pasó a ${role.name}`);
    return ok(next);
  }

  createRole(rawName: string): AdminResult<AdminRole> {
    const denied = this.guard<AdminRole>();
    if (denied) return denied;
    const name = rawName.trim();
    if (name.length < 3) return fail('INVALID', 'Escribe un nombre de al menos 3 letras.');
    if (this.roles.some((item) => item.name.toLocaleLowerCase('es-CO') === name.toLocaleLowerCase('es-CO'))) return fail('INVALID', 'Ya existe un rol con ese nombre.');
    this.sequence += 1;
    const role: AdminRole = { id: `role-new-${this.sequence}`, name, base: false, permissions: [], userCount: 0 };
    this.roles = [...this.roles, role];
    this.record('security', 'ok', 'Rol creado', name);
    return ok(role);
  }

  deleteRole(roleId: string): AdminResult<string> {
    const denied = this.guard<string>();
    if (denied) return denied;
    const role = this.roles.find((item) => item.id === roleId);
    if (!role) return fail('NOT_FOUND', 'No encontramos el rol.');
    if (role.base) return fail('INVALID', 'Los roles base no se pueden eliminar.');
    if (role.userCount > 0) return fail('INVALID', 'Cambia de rol a sus usuarios antes de eliminarlo.');
    this.roles = this.roles.filter((item) => item.id !== roleId);
    this.record('security', 'warn', 'Rol eliminado', role.name);
    return ok(roleId);
  }

  savePermissions(roleId: string, permissions: readonly AdminPermission[]): AdminResult<AdminRole> {
    const denied = this.guard<AdminRole>();
    if (denied) return denied;
    const role = this.roles.find((item) => item.id === roleId);
    if (!role) return fail('NOT_FOUND', 'No encontramos el rol.');
    if (role.id === 'role-admin' && !permissions.includes('users')) return fail('INVALID', 'El administrador no puede perder el permiso de usuarios.');
    const next = { ...role, permissions: [...permissions] };
    this.roles = this.roles.map((item) => (item.id === roleId ? next : item));
    this.record('security', 'warn', 'Permisos cambiados', `Rol ${role.name}`);
    return ok(next);
  }

  saveSettings(draft: AdminSettings): AdminResult<AdminSettings> {
    const denied = this.guard<AdminSettings>();
    if (denied) return denied;
    const platformName = draft.platformName.trim();
    if (platformName.length < 2 || platformName.length > 40) return fail('INVALID', 'El nombre debe tener entre 2 y 40 caracteres.');
    const maintenanceChanged = draft.maintenance !== this.settings.maintenance;
    this.settings = { ...draft, platformName };
    this.record('system', draft.maintenance ? 'warn' : 'ok', maintenanceChanged ? (draft.maintenance ? 'Mantenimiento activado' : 'Mantenimiento desactivado') : 'Configuración guardada', platformName);
    return ok(this.settings);
  }
}
