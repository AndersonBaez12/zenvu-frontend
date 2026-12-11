import { normalizeCouponCode } from '../utils/couponCode';
import { nextOrderStatuses } from '../utils/companyOrderStatus';
import { MOCK_COMPANY_CATEGORIES, MOCK_COMPANY_DASHBOARD, MOCK_COMPANY_OFFERS, MOCK_COMPANY_ORDERS, MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_RESERVATION_RULES, MOCK_COMPANY_SESSION, MOCK_STORE_ACTIVATION, MOCK_COMPANY_RECEIVED_RESERVATIONS, MOCK_COMPANY_RETURNS, MOCK_COMPANY_TEAM, MOCK_COMPANY_DRIVERS, MOCK_COMPANY_HUBS, MOCK_COMPANY_ACCOUNT, MOCK_COMPANY_ACTIVITY, MOCK_COMPANY_BRANCHES, MOCK_COMPANY_NOTIFICATIONS, MOCK_COMPANY_BOT } from '../data/companyMock';
import type { BotSettings } from '../types/bot';
import type { AppNotification } from '../types/notification';
import { validateBotSettings } from '../utils/botSettings';
import type { PersonalData } from '../types/account';
import { formatCop } from '../utils/formatters';
import { cleanPersonalData, validatePersonalData } from '../utils/personalData';
import { reviewDaysLeft } from '../utils/returns';
import type { CompanyDashboardData, CompanyOrderSummary, CompanyPage, CompanyProduct, CompanyProductDraft, CompanyReservationRule, CompanyProductStatus, CompanyResult, CompanySession, CompanyStockFilters, CompanyDispatch, CompanyOffer, CompanyOfferDraft, CompanyStoreProfile, IdentitySession, LegalPersonType, StoreActivation, UploadedFileInfo, CompanyMember, CompanyMemberRole, CompanyReservation, CompanyReturn, ReturnCause, CompanyVariant, CompanyDriver, CompanyDriverDraft, CompanyActivity, CompanyActivityKind, CompanyOfferChanges, CompanyBranch, CompanyBranchDraft } from '../types/company';

const LOW_STOCK_THRESHOLD = 5;

export function getCompanyProductStatus(stock: number): CompanyProductStatus {
  if (stock === 0) return 'out_of_stock';
  return stock <= LOW_STOCK_THRESHOLD ? 'low_stock' : 'available';
}

function failure<T>(code: 'FORBIDDEN_TENANT' | 'NOT_FOUND' | 'VALIDATION_ERROR', message: string): CompanyResult<T> {
  return { ok: false, error: { code, message } };
}

export const RUT_TYPES: readonly string[] = ['application/pdf', 'image/jpeg', 'image/png'];
export const RUT_MAX_BYTES = 5 * 1024 * 1024;

export const EVIDENCE_TYPES = RUT_TYPES;

export class MockCompanyService {
  private reservations: readonly CompanyReservation[] = MOCK_COMPANY_RECEIVED_RESERVATIONS;
  private returns: readonly CompanyReturn[] = MOCK_COMPANY_RETURNS;
  private team: readonly CompanyMember[] = MOCK_COMPANY_TEAM;
  private memberSequence = MOCK_COMPANY_TEAM.length + 1;
  private products: readonly CompanyProduct[];
  private orders: readonly CompanyOrderSummary[];
  private rules: readonly CompanyReservationRule[] = MOCK_COMPANY_RESERVATION_RULES;
  private offers: readonly CompanyOffer[] = MOCK_COMPANY_OFFERS;
  private offerSequence = 1;
  private activation: StoreActivation = MOCK_STORE_ACTIVATION;
  private productSequence = MOCK_COMPANY_PRODUCTS.length + 1;

  private drivers: readonly CompanyDriver[] = MOCK_COMPANY_DRIVERS;
  private account: PersonalData = MOCK_COMPANY_ACCOUNT;
  private activity: readonly CompanyActivity[] = MOCK_COMPANY_ACTIVITY;
  private activitySequence = MOCK_COMPANY_ACTIVITY.length + 1;
  private branches: readonly CompanyBranch[] = MOCK_COMPANY_BRANCHES;
  private branchSequence = MOCK_COMPANY_BRANCHES.length + 1;
  private notifications: readonly AppNotification[] = MOCK_COMPANY_NOTIFICATIONS;
  private noticeSequence = MOCK_COMPANY_NOTIFICATIONS.length + 1;
  private bot: BotSettings = MOCK_COMPANY_BOT;

  constructor(private readonly session: CompanySession, products: readonly CompanyProduct[] = MOCK_COMPANY_PRODUCTS, orders: readonly CompanyOrderSummary[] = MOCK_COMPANY_ORDERS, private readonly now: () => Date = () => new Date()) {
    this.products = [...products];
    this.orders = [...orders];
  }

  async getDashboard(tenantId: string): Promise<CompanyResult<CompanyDashboardData>> {
    const access = this.authorize<CompanyDashboardData>(tenantId);
    if (access) return access;
    const scopedProducts = this.products.filter((item) => item.tenantId === tenantId);
    const scopedOrders = this.orders.filter((order) => order.tenantId === tenantId);
    const lowStockProducts = scopedProducts.filter((item) => getCompanyProductStatus(item.stock) === 'low_stock').length;
    const now = this.now().getTime();
    const countOrders = (status: CompanyOrderSummary['status']): number => scopedOrders.filter((order) => order.status === status).length;
    const kpis = {
      // La muestra no tiene el detalle de ventas del mes de la tienda principal
      monthlyRevenueCop: tenantId === MOCK_COMPANY_SESSION.tenantId
        ? MOCK_COMPANY_DASHBOARD.kpis.monthlyRevenueCop
        : scopedOrders.reduce((total, order) => total + order.totalCop, 0),
      pendingOrders: countOrders('Pendiente') + countOrders('En preparación'),
      lowStockProducts,
      shipments: countOrders('Enviado'),
      promotions: this.offers.filter((offer) => offer.tenantId === tenantId && offer.isActive && new Date(offer.endsAtIso).getTime() >= now).length,
      reservations: this.rules.filter((rule) => rule.tenantId === tenantId && rule.enabled).length,
    };
    return {
      ok: true,
      data: {
        kpis,
        recentOrders: scopedOrders.slice(0, 4),
      },
    };
  }

  async listOrders(tenantId: string): Promise<CompanyResult<readonly CompanyOrderSummary[]>> {
    const access = this.authorize<readonly CompanyOrderSummary[]>(tenantId);
    if (access) return access;
    return { ok: true, data: this.orders.filter((order) => order.tenantId === tenantId) };
  }

  async updateOrderStatus(tenantId: string, orderId: string, status: CompanyOrderSummary['status']): Promise<CompanyResult<CompanyOrderSummary>> {
    const access = this.authorize<CompanyOrderSummary>(tenantId);
    if (access) return access;
    const order = this.orders.find((item) => item.tenantId === tenantId && item.id === orderId);
    if (!order) return failure('NOT_FOUND', 'No encontramos ese pedido en esta empresa.');
    if (!nextOrderStatuses(order.status).includes(status)) return failure('VALIDATION_ERROR', 'El pedido no puede pasar a ese estado.');
    const updated: CompanyOrderSummary = { ...order, status, history: [...(order.history ?? []), { label: status, atIso: new Date().toISOString() }] };
    this.orders = this.orders.map((item) => (item === order ? updated : item));
    this.record(tenantId, 'orders', status === 'Enviado' ? `Enviaste ${order.orderCode}` : status === 'En preparación' ? `Pusiste ${order.orderCode} en preparación` : `${order.orderCode} quedó ${status.toLocaleLowerCase('es-CO')}`);
    return { ok: true, data: updated };
  }

  async saveReservationRule(tenantId: string, draft: Omit<CompanyReservationRule, 'tenantId'>): Promise<CompanyResult<CompanyReservationRule>> {
    const access = this.authorize<CompanyReservationRule>(tenantId);
    if (access) return access;
    const product = this.products.find((item) => item.tenantId === tenantId && item.id === draft.productId);
    if (!product) return failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
    if (!Number.isInteger(draft.depositCop) || draft.depositCop < 0 || (draft.enabled && (draft.depositCop < 1 || draft.depositCop >= product.priceCop))) {
      return failure('VALIDATION_ERROR', 'El abono debe ser mayor que cero y menor que el precio.');
    }
    const rule: CompanyReservationRule = { ...draft, tenantId };
    this.rules = [...this.rules.filter((item) => item.tenantId !== tenantId || item.productId !== rule.productId), rule];
    this.products = this.products.map((item) => (item === product ? { ...item, reservationEnabled: rule.enabled } : item));
    this.record(tenantId, 'products', `Cambiaste las condiciones de reserva de ${product.name}`);
    return { ok: true, data: rule };
  }

  async listOffers(tenantId: string): Promise<CompanyResult<readonly CompanyOffer[]>> {
    const access = this.authorize<readonly CompanyOffer[]>(tenantId);
    if (access) return access;
    return { ok: true, data: this.offers.filter((item) => item.tenantId === tenantId) };
  }

  async createOffer(tenantId: string, draft: CompanyOfferDraft): Promise<CompanyResult<CompanyOffer>> {
    const access = this.authorize<CompanyOffer>(tenantId);
    if (access) return access;
    if (!Number.isInteger(draft.percent) || draft.percent < 1 || draft.percent > 90) return failure('VALIDATION_ERROR', 'El descuento debe estar entre 1% y 90%.');
    if (!(new Date(draft.endsAtIso).getTime() > this.now().getTime())) return failure('VALIDATION_ERROR', 'La oferta debe terminar en una fecha futura.');
    let title: string;
    let detail: string;
    if (draft.kind === 'coupon') {
      title = normalizeCouponCode(draft.code.trim());
      if (!/^[A-Z0-9-]{4,24}$/.test(title)) return failure('VALIDATION_ERROR', 'El código lleva de 4 a 24 letras, números o guiones.');
      if (this.offers.some((item) => item.tenantId === tenantId && item.title === title)) return failure('VALIDATION_ERROR', 'Ya tienes una oferta con ese código.');
      if (draft.maxUses !== undefined && (!Number.isInteger(draft.maxUses) || draft.maxUses < 1)) return failure('VALIDATION_ERROR', 'Escribe cuántas veces se puede usar.');
      detail = `Cupón de ${draft.percent}% en tu compra${draft.singleUse ? ' · un uso por cliente' : ''}`;
    } else {
      const product = draft.productId ? this.products.find((item) => item.tenantId === tenantId && item.id === draft.productId) : undefined;
      if (draft.productId && !product) return failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
      title = product ? `${product.name} ${draft.percent}%` : `Promoción general ${draft.percent}%`;
      detail = product ? 'En un producto' : 'En todo el catálogo';
    }
    const offer: CompanyOffer = { id: `offer-new-${this.offerSequence++}`, tenantId, kind: draft.kind, title, detail, endsAtIso: draft.endsAtIso, discountType: 'percent', value: draft.percent, isActive: true, ...(draft.kind === 'coupon' ? { usedCount: 0, minAmountCop: 0, maxUses: draft.maxUses } : {}) };
    this.offers = [...this.offers, offer];
    this.record(tenantId, 'offers', draft.kind === 'coupon' ? `Creaste el cupón ${title}` : `Creaste ${title}`);
    return { ok: true, data: offer };
  }

  /** El código de un cupón no cambia: puede estar ya compartido. */
  async updateOffer(tenantId: string, offerId: string, changes: CompanyOfferChanges): Promise<CompanyResult<CompanyOffer>> {
    const access = this.authorize<CompanyOffer>(tenantId);
    if (access) return access;
    const current = this.offers.find((item) => item.tenantId === tenantId && item.id === offerId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa oferta.');
    const fixed = current.discountType === 'fixed';
    if (!Number.isInteger(changes.value) || changes.value < 1 || (!fixed && changes.value > 90)) {
      return failure('VALIDATION_ERROR', fixed ? 'Escribe el valor del descuento.' : 'El descuento debe estar entre 1% y 90%.');
    }
    if (!(new Date(changes.endsAtIso).getTime() > this.now().getTime())) return failure('VALIDATION_ERROR', 'La oferta debe terminar en una fecha futura.');
    const used = current.usedCount ?? 0;
    if (changes.maxUses !== undefined && (!Number.isInteger(changes.maxUses) || changes.maxUses < Math.max(1, used))) {
      return failure('VALIDATION_ERROR', used > 0 ? `Ya se usó ${used} veces: el tope no puede ser menor.` : 'El tope de usos empieza en 1.');
    }
    if (changes.minAmountCop !== undefined && (!Number.isInteger(changes.minAmountCop) || changes.minAmountCop < 0)) return failure('VALIDATION_ERROR', 'Escribe la compra mínima en pesos.');
    const amount = fixed ? formatCop(changes.value) : `${changes.value}%`;
    const isCoupon = current.kind === 'coupon';
    const next: CompanyOffer = {
      ...current,
      value: changes.value,
      endsAtIso: changes.endsAtIso,
      title: isCoupon ? current.title : current.title.replace(/\d+%$/, amount),
      detail: isCoupon ? current.detail.replace(/\d+%|\$\s?[\d.]+/, amount) : current.detail,
      ...(isCoupon ? { maxUses: changes.maxUses, minAmountCop: changes.minAmountCop ?? 0 } : {}),
    };
    this.replaceOffer(next);
    this.record(tenantId, 'offers', `Editaste ${next.title}`);
    return { ok: true, data: next };
  }

  /** Desactivar no toca las compras ya pagadas. */
  async setOfferActive(tenantId: string, offerId: string, isActive: boolean): Promise<CompanyResult<CompanyOffer>> {
    const access = this.authorize<CompanyOffer>(tenantId);
    if (access) return access;
    const current = this.offers.find((item) => item.tenantId === tenantId && item.id === offerId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa oferta.');
    const next: CompanyOffer = { ...current, isActive };
    this.replaceOffer(next);
    this.record(tenantId, 'offers', `${isActive ? 'Activaste' : 'Pausaste'} ${next.title}`);
    return { ok: true, data: next };
  }

  async listBranches(tenantId: string): Promise<CompanyResult<readonly CompanyBranch[]>> {
    const access = this.authorize<readonly CompanyBranch[]>(tenantId);
    if (access) return access;
    return { ok: true, data: this.branches.filter((item) => item.tenantId === tenantId) };
  }

  /** Solo quien administra la empresa gestiona sus sucursales (RF-88). */
  async saveBranch(tenantId: string, draft: CompanyBranchDraft, branchId?: string): Promise<CompanyResult<CompanyBranch>> {
    const access = this.requireAdmin<CompanyBranch>(tenantId);
    if (access) return access;
    const clean = { name: draft.name.trim(), city: draft.city.trim(), address: draft.address.trim(), phone: draft.phone.trim() };
    if (!clean.name || !clean.city || !clean.address) return failure('VALIDATION_ERROR', 'Escribe nombre, ciudad y dirección.');
    if (!/^[0-9 +()-]{7,15}$/.test(clean.phone)) return failure('VALIDATION_ERROR', 'Escribe el teléfono de la sede.');
    const current = branchId ? this.branches.find((item) => item.tenantId === tenantId && item.id === branchId) : undefined;
    if (branchId && !current) return failure('NOT_FOUND', 'No encontramos esa sucursal.');
    const next: CompanyBranch = { ...clean, id: current?.id ?? `branch-${this.branchSequence++}`, tenantId, isOpen: current?.isOpen ?? true };
    this.branches = current ? this.branches.map((item) => (item === current ? next : item)) : [...this.branches, next];
    this.record(tenantId, 'team', `${current ? 'Editaste' : 'Registraste'} la sucursal ${next.name}`);
    return { ok: true, data: next };
  }

  async setBranchOpen(tenantId: string, branchId: string, isOpen: boolean): Promise<CompanyResult<CompanyBranch>> {
    const access = this.requireAdmin<CompanyBranch>(tenantId);
    if (access) return access;
    const current = this.branches.find((item) => item.tenantId === tenantId && item.id === branchId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa sucursal.');
    const next = { ...current, isOpen };
    this.branches = this.branches.map((item) => (item === current ? next : item));
    this.record(tenantId, 'team', `${isOpen ? 'Reabriste' : 'Cerraste'} la sucursal ${next.name}`);
    return { ok: true, data: next };
  }

  async removeBranch(tenantId: string, branchId: string): Promise<CompanyResult<CompanyBranch>> {
    const access = this.requireAdmin<CompanyBranch>(tenantId);
    if (access) return access;
    const current = this.branches.find((item) => item.tenantId === tenantId && item.id === branchId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa sucursal.');
    this.branches = this.branches.filter((item) => item !== current);
    this.record(tenantId, 'team', `Eliminaste la sucursal ${current.name}`);
    return { ok: true, data: current };
  }

  async listNotifications(tenantId: string): Promise<CompanyResult<readonly AppNotification[]>> {
    const access = this.authorize<readonly AppNotification[]>(tenantId);
    if (access) return access;
    return { ok: true, data: this.notifications };
  }

  /** Sin id marca todas. */
  async markNotificationsRead(tenantId: string, notificationId?: string): Promise<CompanyResult<readonly AppNotification[]>> {
    const access = this.authorize<readonly AppNotification[]>(tenantId);
    if (access) return access;
    this.notifications = this.notifications.map((item) => (!notificationId || item.id === notificationId ? { ...item, isRead: true } : item));
    return { ok: true, data: this.notifications };
  }

  async saveBot(tenantId: string, settings: BotSettings): Promise<CompanyResult<BotSettings>> {
    const access = this.requireAdmin<BotSettings>(tenantId);
    if (access) return access;
    const error = validateBotSettings(settings);
    if (error) return failure('VALIDATION_ERROR', error);
    this.bot = settings;
    this.record(tenantId, 'team', 'Cambiaste la configuración del bot');
    return { ok: true, data: this.bot };
  }

  private requireAdmin<T>(tenantId: string): CompanyResult<T> | null {
    const access = this.authorize<T>(tenantId);
    if (access) return access;
    const self = this.team.find((item) => item.tenantId === tenantId && item.isSelf);
    return self?.roles.includes('Administrador') ? null : failure('FORBIDDEN_TENANT', 'Solo un administrador de la tienda puede hacer esto.');
  }

  private notify(title: string, message: string): void {
    this.notifications = [{ id: `company-notice-${this.noticeSequence++}`, title, message, createdAtIso: this.now().toISOString(), isRead: false }, ...this.notifications];
  }

  async getAccount(tenantId: string): Promise<CompanyResult<PersonalData>> {
    const access = this.authorize<PersonalData>(tenantId);
    if (access) return access;
    return { ok: true, data: this.account };
  }

  async saveAccount(tenantId: string, draft: PersonalData): Promise<CompanyResult<PersonalData>> {
    const access = this.authorize<PersonalData>(tenantId);
    if (access) return access;
    const error = validatePersonalData(draft);
    if (error) return failure('VALIDATION_ERROR', error);
    const clean = cleanPersonalData(draft);
    if (this.team.some((item) => !item.isSelf && item.email === clean.email)) return failure('VALIDATION_ERROR', 'Ese correo ya lo usa otra persona.');
    this.account = clean;
    this.team = this.team.map((item) => (item.tenantId === tenantId && item.isSelf ? { ...item, name: `${clean.firstName} ${clean.lastName}`, email: clean.email } : item));
    return { ok: true, data: clean };
  }

  async listActivity(tenantId: string): Promise<CompanyResult<readonly CompanyActivity[]>> {
    const access = this.authorize<readonly CompanyActivity[]>(tenantId);
    if (access) return access;
    return { ok: true, data: this.activity.filter((item) => item.tenantId === tenantId) };
  }

  private record(tenantId: string, kind: CompanyActivityKind, title: string): void {
    const entry: CompanyActivity = { id: `activity-${this.activitySequence++}`, tenantId, kind, title, actor: this.account.firstName, atIso: this.now().toISOString() };
    this.activity = [entry, ...this.activity];
  }

  private replaceOffer(next: CompanyOffer): void {
    this.offers = this.offers.map((item) => (item.id === next.id && item.tenantId === next.tenantId ? next : item));
  }

  async dispatchOrder(tenantId: string, orderId: string, dispatch: CompanyDispatch): Promise<CompanyResult<CompanyOrderSummary>> {
    const access = this.authorize<CompanyOrderSummary>(tenantId);
    if (access) return access;
    const clean = this.cleanDispatch(tenantId, dispatch);
    if (typeof clean === 'string') return failure('VALIDATION_ERROR', clean);
    const result = await this.updateOrderStatus(tenantId, orderId, 'Enviado');
    if (!result.ok) return result;
    return { ok: true, data: this.replaceOrder({ ...result.data, dispatch: clean }) };
  }

  async addDriver(tenantId: string, draft: CompanyDriverDraft): Promise<CompanyResult<CompanyDriver>> {
    const access = this.authorize<CompanyDriver>(tenantId);
    if (access) return access;
    const name = draft.name.trim();
    const phone = draft.phone.trim();
    const vehicle = draft.vehicle.trim();
    const plate = draft.plate.replace(/\s/g, '');
    if (!name || !vehicle || !/^[0-9 +()-]{7,15}$/.test(phone)) return failure('VALIDATION_ERROR', 'Escribe nombre, teléfono y tipo de vehículo.');
    if (!plate || plate.length > 10) return failure('VALIDATION_ERROR', 'Escribe la placa del vehículo.');
    const driver: CompanyDriver = { id: `driver-${this.drivers.length + 1}`, tenantId, name, phone, vehicle, plate, active: true };
    this.drivers = [...this.drivers, driver];
    this.record(tenantId, 'team', `Registraste al repartidor ${driver.name}`);
    return { ok: true, data: driver };
  }

  /** Devuelve el envío limpio o el motivo por el que no se puede confirmar. */
  private cleanDispatch(tenantId: string, dispatch: CompanyDispatch): CompanyDispatch | string {
    const hub = MOCK_COMPANY_HUBS.find((item) => item.tenantId === tenantId && item.id === dispatch.hubId);
    const origin = hub ? { hubId: hub.id, hubName: hub.name } : {};
    const base = { method: dispatch.method, carrier: '', guide: '', ...origin };
    if (dispatch.method === 'carrier') {
      const carrier = dispatch.carrier.trim();
      const guide = dispatch.guide.trim();
      return carrier && guide ? { ...base, carrier, guide } : 'Elige la transportadora y escribe el número de guía.';
    }
    if (dispatch.method === 'own') {
      const driver = this.drivers.find((item) => item.tenantId === tenantId && item.id === dispatch.driverId && item.active);
      return driver ? { ...base, driverId: driver.id, driverLabel: `${driver.name} · ${driver.vehicle} · ${driver.plate}` } : 'Elige un repartidor activo.';
    }
    if (dispatch.method === 'external') {
      const externalName = dispatch.externalName?.trim();
      const externalReference = dispatch.externalReference?.trim();
      return externalName && externalReference ? { ...base, externalName, externalReference } : 'Escribe el nombre del servicio y su referencia.';
    }
    return hub ? base : 'Elige el centro de acopio.';
  }

  async updateGuide(tenantId: string, orderId: string, guide: string): Promise<CompanyResult<CompanyOrderSummary>> {
    const access = this.authorize<CompanyOrderSummary>(tenantId);
    if (access) return access;
    const order = this.orders.find((item) => item.tenantId === tenantId && item.id === orderId);
    if (!order) return failure('NOT_FOUND', 'No encontramos ese pedido en esta empresa.');
    if (order.status !== 'Enviado' || (order.dispatch && order.dispatch.method !== 'carrier')) return failure('VALIDATION_ERROR', 'Ese pedido no admite número de guía.');
    if (!guide.trim()) return failure('VALIDATION_ERROR', 'Escribe el número de guía.');
    this.record(tenantId, 'orders', `Actualizaste la guía de ${order.orderCode}`);
    return { ok: true, data: this.replaceOrder({ ...order, dispatch: { ...order.dispatch, method: 'carrier', carrier: order.dispatch?.carrier ?? '', guide: guide.trim() } }) };
  }

  async saveStoreProfile(tenantId: string, draft: Omit<CompanyStoreProfile, 'tenantId'>): Promise<CompanyResult<CompanyStoreProfile>> {
    const access = this.authorize<CompanyStoreProfile>(tenantId);
    if (access) return access;
    const profile = { tenantId, name: draft.name.trim(), description: draft.description.trim(), email: draft.email.trim() };
    if (!profile.name || !profile.description) return failure('VALIDATION_ERROR', 'Escribe el nombre y la descripción de la tienda.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) return failure('VALIDATION_ERROR', 'Escribe un correo válido.');
    this.record(tenantId, 'team', 'Actualizaste el perfil de la tienda');
    return { ok: true, data: profile };
  }

  async getActivation(tenantId: string): Promise<CompanyResult<StoreActivation>> {
    const access = this.authorize<StoreActivation>(tenantId);
    if (access) return access;
    return { ok: true, data: this.activation };
  }

  /** Abre una verificación con Didit. Los datos biométricos exigen autorización expresa (Ley 1581, art. 6). */
  async startIdentityVerification(tenantId: string, personType: LegalPersonType, biometricConsent: boolean): Promise<CompanyResult<IdentitySession>> {
    const access = this.authorize<IdentitySession>(tenantId);
    if (access) return access;
    if (!biometricConsent) return failure('VALIDATION_ERROR', 'Para verificarte necesitamos tu autorización para usar datos biométricos.');
    if (this.activation.identity === 'done') return failure('VALIDATION_ERROR', 'Tu identidad ya está verificada.');
    const expires = new Date(this.now().getTime() + 10 * 60 * 1000);
    return { ok: true, data: { url: `https://didit.example/v/zenvu-${tenantId}-${personType}`, expiresAtIso: expires.toISOString() } };
  }

  /** En la demostración Didit responde al instante; en producción llega por webhook. */
  async completeIdentityVerification(tenantId: string): Promise<CompanyResult<StoreActivation>> {
    const access = this.authorize<StoreActivation>(tenantId);
    if (access) return access;
    this.activation = { ...this.activation, identity: 'in_review' };
    return { ok: true, data: this.activation };
  }

  async uploadRut(tenantId: string, file: UploadedFileInfo): Promise<CompanyResult<StoreActivation>> {
    const access = this.authorize<StoreActivation>(tenantId);
    if (access) return access;
    if (!RUT_TYPES.includes(file.mimeType)) return failure('VALIDATION_ERROR', 'El RUT debe ser un PDF, JPG o PNG.');
    if (file.sizeBytes <= 0 || file.sizeBytes > RUT_MAX_BYTES) return failure('VALIDATION_ERROR', 'El archivo debe pesar máximo 5 MB.');
    this.activation = { ...this.activation, rut: 'in_review', rutFileName: file.name.slice(0, 120) };
    return { ok: true, data: this.activation };
  }

  /** La empresa cancela una reserva vigente: vuelve el inventario y lo abonado queda por reembolsar (BR-60). */
  async cancelReservation(tenantId: string, reservationId: string): Promise<CompanyResult<CompanyReservation>> {
    const access = this.authorize<CompanyReservation>(tenantId);
    if (access) return access;
    const current = this.reservations.find((item) => item.id === reservationId && item.tenantId === tenantId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa reserva.');
    if (current.status !== 'Vigente') return failure('VALIDATION_ERROR', 'Solo se puede cancelar una reserva vigente.');
    const next: CompanyReservation = { ...current, status: 'Cancelada' };
    this.reservations = this.reservations.map((item) => (item.id === next.id ? next : item));
    this.record(tenantId, 'orders', `Cancelaste la reserva ${next.code}`);
    return { ok: true, data: next };
  }

  async confirmReturn(tenantId: string, returnId: string): Promise<CompanyResult<CompanyReturn>> {
    const access = this.authorize<CompanyReturn>(tenantId);
    if (access) return access;
    const current = this.returns.find((item) => item.id === returnId && item.tenantId === tenantId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa devolución.');
    if (current.status !== 'Enviada') return failure('VALIDATION_ERROR', 'Solo puedes confirmar un producto que ya viene en camino.');
    this.record(tenantId, 'orders', `Aprobaste la devolución de ${current.orderCode}`);
    return { ok: true, data: this.replaceReturn({ ...current, status: 'Aprobada' }) };
  }

  /** Objetar exige causal y evidencia, dentro de los 8 días desde la guía (BR-64). */
  async objectReturn(tenantId: string, returnId: string, cause: ReturnCause, evidence: UploadedFileInfo | null): Promise<CompanyResult<CompanyReturn>> {
    const access = this.authorize<CompanyReturn>(tenantId);
    if (access) return access;
    const current = this.returns.find((item) => item.id === returnId && item.tenantId === tenantId);
    if (!current) return failure('NOT_FOUND', 'No encontramos esa devolución.');
    if (current.status !== 'Enviada' || !current.guideAtIso) return failure('VALIDATION_ERROR', 'Esta devolución ya no se puede objetar.');
    if (reviewDaysLeft(current.guideAtIso, this.now()) === 0) return failure('VALIDATION_ERROR', 'El plazo de 8 días para objetar ya venció.');
    if (!evidence) return failure('VALIDATION_ERROR', 'Adjunta una foto o un PDF como evidencia.');
    if (!EVIDENCE_TYPES.includes(evidence.mimeType) || evidence.sizeBytes > RUT_MAX_BYTES) return failure('VALIDATION_ERROR', 'La evidencia debe ser PDF, JPG o PNG de máximo 5 MB.');
    this.record(tenantId, 'orders', `Objetaste la devolución de ${current.orderCode}`);
    return { ok: true, data: this.replaceReturn({ ...current, status: 'Objetada', cause }) };
  }

  async addMember(tenantId: string, email: string, roles: readonly CompanyMemberRole[]): Promise<CompanyResult<CompanyMember>> {
    const access = this.authorize<CompanyMember>(tenantId);
    if (access) return access;
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return failure('VALIDATION_ERROR', 'Escribe un correo válido.');
    if (roles.length === 0) return failure('VALIDATION_ERROR', 'Elige al menos un rol.');
    if (this.team.some((item) => item.tenantId === tenantId && item.email === clean)) return failure('VALIDATION_ERROR', 'Esa persona ya está en tu equipo.');
    const name = clean.split('@')[0] ?? clean;
    const member: CompanyMember = { id: `member-${this.memberSequence}`, tenantId, name, email: clean, roles: [...new Set(roles)], isSelf: false };
    this.memberSequence += 1;
    this.team = [...this.team, member];
    this.record(tenantId, 'team', `Agregaste a ${clean} al equipo`);
    return { ok: true, data: member };
  }

  async updateMemberRoles(tenantId: string, memberId: string, roles: readonly CompanyMemberRole[]): Promise<CompanyResult<CompanyMember>> {
    const access = this.authorize<CompanyMember>(tenantId);
    if (access) return access;
    const current = this.team.find((item) => item.id === memberId && item.tenantId === tenantId);
    if (!current) return failure('NOT_FOUND', 'No encontramos a esa persona.');
    if (roles.length === 0) return failure('VALIDATION_ERROR', 'Elige al menos un rol.');
    const next: CompanyMember = { ...current, roles: [...new Set(roles)] };
    const team = this.team.map((item) => (item.id === memberId ? next : item));
    if (!team.some((item) => item.tenantId === tenantId && item.roles.includes('Administrador'))) return failure('VALIDATION_ERROR', 'La tienda necesita al menos un administrador.');
    this.team = team;
    this.record(tenantId, 'team', `Cambiaste los roles de ${next.name}`);
    return { ok: true, data: next };
  }

  async removeMember(tenantId: string, memberId: string): Promise<CompanyResult<CompanyMember>> {
    const access = this.authorize<CompanyMember>(tenantId);
    if (access) return access;
    const current = this.team.find((item) => item.id === memberId && item.tenantId === tenantId);
    if (!current) return failure('NOT_FOUND', 'No encontramos a esa persona.');
    if (current.isSelf) return failure('VALIDATION_ERROR', 'No puedes quitarte a ti mismo.');
    this.team = this.team.filter((item) => item.id !== memberId);
    this.record(tenantId, 'team', `Quitaste a ${current.name} del equipo`);
    return { ok: true, data: current };
  }

  private replaceReturn(next: CompanyReturn): CompanyReturn {
    this.returns = this.returns.map((item) => (item.id === next.id ? next : item));
    return next;
  }

  private replaceOrder(next: CompanyOrderSummary): CompanyOrderSummary {
    this.orders = this.orders.map((item) => (item.id === next.id && item.tenantId === next.tenantId ? next : item));
    return next;
  }

  async listReservationRules(tenantId: string): Promise<CompanyResult<readonly CompanyReservationRule[]>> {
    const access = this.authorize<readonly CompanyReservationRule[]>(tenantId);
    if (access) return access;
    return { ok: true, data: this.rules.filter((item) => item.tenantId === tenantId) };
  }

  async listProducts(tenantId: string, filters: CompanyStockFilters, page = 1, pageSize = 8): Promise<CompanyResult<CompanyPage<CompanyProduct>>> {
    const access = this.authorize<CompanyPage<CompanyProduct>>(tenantId);
    if (access) return access;
    const normalized = filters.search.trim().toLocaleLowerCase('es-CO');
    const matching = this.products.filter((item) => item.tenantId === tenantId).filter((item) => {
      const matchesSearch = !normalized || `${item.name} ${item.categoryLabel}`.toLocaleLowerCase('es-CO').includes(normalized);
      const matchesStatus = filters.status === 'all' || getCompanyProductStatus(item.stock) === filters.status;
      return matchesSearch && matchesStatus;
    });
    const safePageSize = Math.max(1, Math.min(24, Math.floor(pageSize)));
    const pageCount = Math.max(1, Math.ceil(matching.length / safePageSize));
    const safePage = Math.min(pageCount, Math.max(1, Math.floor(page)));
    const start = (safePage - 1) * safePageSize;
    return { ok: true, data: { items: matching.slice(start, start + safePageSize), page: safePage, pageSize: safePageSize, totalCount: matching.length, pageCount } };
  }

  async getProduct(tenantId: string, productId: string): Promise<CompanyResult<CompanyProduct>> {
    const access = this.authorize<CompanyProduct>(tenantId);
    if (access) return access;
    const product = this.products.find((item) => item.tenantId === tenantId && item.id === productId);
    return product ? { ok: true, data: product } : failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
  }

  async saveProduct(tenantId: string, draft: CompanyProductDraft, productId?: string): Promise<CompanyResult<CompanyProduct>> {
    const access = this.authorize<CompanyProduct>(tenantId);
    if (access) return access;
    if (!draft.name.trim() || !draft.description.trim() || !Number.isInteger(draft.priceCop) || draft.priceCop < 1 || !Number.isInteger(draft.stock) || draft.stock < 0 || (draft.isCustom && !draft.tiempoPreparacion.trim())) {
      return failure('VALIDATION_ERROR', 'Completa nombre, precio, existencias, descripción y plazo de preparación si es personalizado.');
    }
    const draftImages = draft.images;
    if (draftImages && draftImages.length > 0 && (draftImages.filter((image) => image.isPrimary).length !== 1 || !draftImages[0]?.isPrimary)) {
      return failure('VALIDATION_ERROR', 'La primera imagen de la galería debe ser la principal.');
    }
    const existing = productId ? this.products.find((item) => item.id === productId && item.tenantId === tenantId) : undefined;
    if (productId && !existing) return failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
    const variants = draft.variants ?? existing?.variants ?? [];
    const variantError = this.checkVariants(tenantId, variants, productId);
    if (variantError) return failure('VALIDATION_ERROR', variantError);
    const id = existing?.id ?? this.nextProductId(tenantId);
    // La reserva solo se enciende en las condiciones (P33A). Si el precio ya no supera el abono, se apaga.
    const rule = this.rules.find((item) => item.tenantId === tenantId && item.productId === id);
    const reservationEnabled = Boolean(rule?.enabled) && (rule?.depositCop ?? 0) < draft.priceCop;
    if (rule?.enabled && !reservationEnabled) {
      this.rules = this.rules.map((item) => (item === rule ? { ...rule, enabled: false } : item));
    }
    const next: CompanyProduct = {
      id,
      tenantId,
      name: draft.name,
      priceCop: draft.priceCop,
      stock: variants.length > 0 ? variants.reduce((total, variant) => total + variant.stock, 0) : draft.stock,
      categoryId: draft.categoryId,
      categoryLabel: MOCK_COMPANY_CATEGORIES.find((category) => category.id === draft.categoryId)?.label ?? 'Accesorios',
      description: draft.description,
      reservationEnabled,
      isCustom: draft.isCustom,
      tiempoPreparacion: draft.tiempoPreparacion,
      images: draftImages ?? existing?.images ?? [],
      updatedAtIso: new Date().toISOString(),
      isActive: existing?.isActive ?? true,
      ...(variants.length > 0 ? { variants } : {}),
    };
    this.products = existing ? this.products.map((item) => item.tenantId === tenantId && item.id === id ? next : item) : [...this.products, next];
    this.record(tenantId, 'products', `${existing ? 'Editaste' : 'Registraste'} ${next.name}`);
    return { ok: true, data: next };
  }

  async saveMedia(tenantId: string, productId: string, images: CompanyProduct['images']): Promise<CompanyResult<CompanyProduct>> {
    const access = this.authorize<CompanyProduct>(tenantId);
    if (access) return access;
    const existing = this.products.find((item) => item.id === productId && item.tenantId === tenantId);
    if (!existing) return failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
    if (images.length === 0 || images.filter((image) => image.isPrimary).length !== 1 || !images[0]?.isPrimary || new Set(images.map((image) => image.id)).size !== images.length) return failure('VALIDATION_ERROR', 'La galería debe tener imágenes únicas y una imagen principal en primer lugar.');
    const next = { ...existing, images, updatedAtIso: new Date().toISOString() };
    this.products = this.products.map((item) => item.tenantId === tenantId && item.id === productId ? next : item);
    this.record(tenantId, 'products', `Cambiaste las fotos de ${next.name}`);
    return { ok: true, data: next };
  }

  async updateStock(tenantId: string, productId: string, stock: number): Promise<CompanyResult<CompanyProduct>> {
    const access = this.authorize<CompanyProduct>(tenantId);
    if (access) return access;
    if (!Number.isInteger(stock) || stock < 0) return failure('VALIDATION_ERROR', 'Ingresa existencias como número entero desde cero.');
    const existing = this.products.find((item) => item.id === productId && item.tenantId === tenantId);
    if (!existing) return failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
    if (existing.variants?.length) return failure('VALIDATION_ERROR', 'Este producto maneja existencias por variante. Cámbialas al editarlo.');
    const next = { ...existing, stock, updatedAtIso: new Date().toISOString() };
    this.products = this.products.map((item) => item.tenantId === tenantId && item.id === productId ? next : item);
    this.record(tenantId, 'products', `Dejaste ${next.name} en ${stock} unidades`);
    if (getCompanyProductStatus(stock) !== 'available') this.notify(stock === 0 ? `${next.name} se agotó` : `Quedan pocas unidades de ${next.name}`, stock === 0 ? 'Súmale existencias para volver a venderlo.' : `${stock} en inventario.`);
    return { ok: true, data: next };
  }

  async setProductActive(tenantId: string, productId: string, isActive: boolean): Promise<CompanyResult<CompanyProduct>> {
    const access = this.authorize<CompanyProduct>(tenantId);
    if (access) return access;
    const existing = this.products.find((item) => item.id === productId && item.tenantId === tenantId);
    if (!existing) return failure('NOT_FOUND', 'No encontramos ese producto en esta empresa.');
    const next = { ...existing, isActive, updatedAtIso: new Date().toISOString() };
    this.products = this.products.map((item) => (item === existing ? next : item));
    this.record(tenantId, 'products', `${isActive ? 'Mostraste' : 'Ocultaste'} ${next.name}`);
    return { ok: true, data: next };
  }

  private checkVariants(tenantId: string, variants: readonly CompanyVariant[], productId?: string): string | null {
    const taken = new Set(this.products
      .filter((item) => item.tenantId === tenantId && item.id !== productId)
      .flatMap((item) => item.variants ?? [])
      .map((variant) => variant.sku.toLowerCase()));
    for (const variant of variants) {
      const sku = variant.sku.trim().toLowerCase();
      if (!sku || sku.length > 100 || (!variant.color.trim() && !variant.size.trim())) return 'Cada variante necesita color o talla, y un SKU.';
      if (taken.has(sku)) return `El SKU ${variant.sku} ya está en uso.`;
      taken.add(sku);
      if (!Number.isInteger(variant.stock) || variant.stock < 0 || !Number.isInteger(variant.extraPriceCop) || variant.extraPriceCop < 0) return 'Revisa las unidades y el precio adicional de cada variante.';
    }
    return null;
  }

  private authorize<T>(tenantId: string): CompanyResult<T> | null {
    return this.session.role === 'company' && tenantId === this.session.tenantId
      ? null
      : failure('FORBIDDEN_TENANT', 'La sesión no tiene acceso a los datos de esta empresa.');
  }

  private nextProductId(tenantId: string): string {
    while (true) {
      const candidate = `company-product-${String(this.productSequence++).padStart(2, '0')}`;
      if (!this.products.some((item) => item.tenantId === tenantId && item.id === candidate)) return candidate;
    }
  }
}
