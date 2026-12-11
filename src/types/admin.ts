export type AdminPreviewScreenId =
  | 'p50-admin-dashboard'
  | 'p51-admin-companies'
  | 'p51a-company-register'
  | 'p52-admin-categories'
  | 'p52a-category-organize'
  | 'p53-admin-access'
  | 'p53a-admin-users'
  | 'p53b-admin-roles'
  | 'p53c-role-permissions'
  | 'p54-admin-audit'
  | 'p54a-activity-log'
  | 'p54b-global-settings'
  | 'p55-admin-returns'
  | 'p56-admin-coupons'
  | 'p56a-admin-coupon-form'
  | 'p57-admin-account'
  | 'p58-admin-notifications'
  | 'p59-admin-bot';

export interface AdminSession {
  readonly email: string;
  readonly role: 'admin';
}

export type AdminCompanyStatus = 'active' | 'pending' | 'suspended' | 'rejected';

export interface AdminCompany {
  readonly id: string;
  readonly name: string;
  readonly nit: string;
  readonly email: string;
  readonly about: string;
  readonly status: AdminCompanyStatus;
}

export interface AdminCompanyDraft {
  readonly name: string;
  readonly nit: string;
  readonly email: string;
  readonly about: string;
  readonly acceptedTerms: boolean;
}

export interface AdminCategory {
  readonly id: string;
  readonly name: string;
  readonly parentId: string | null;
  /** Productos publicados directamente en esta categoría. */
  readonly products: number;
}

export interface AdminOverview {
  readonly activeCompanies: number;
  readonly users: number;
  readonly alerts: number;
  readonly criticalOperations: number;
}

export type AdminPermission = 'catalog' | 'orders' | 'users' | 'audit';

export interface AdminRole {
  readonly id: string;
  readonly name: string;
  /** Los roles base no se eliminan. */
  readonly base: boolean;
  readonly permissions: readonly AdminPermission[];
  readonly userCount: number;
}

export interface AdminUser {
  readonly id: string;
  readonly email: string;
  readonly roleId: string;
  readonly company?: string;
  readonly blocked: boolean;
}

export type AdminEventCategory = 'security' | 'system';
export type AdminEventLevel = 'ok' | 'warn' | 'bad';

export interface AdminEvent {
  readonly id: string;
  readonly category: AdminEventCategory;
  readonly level: AdminEventLevel;
  readonly title: string;
  readonly detail: string;
  readonly atIso: string;
}

export interface AdminSettings {
  readonly maintenance: boolean;
  readonly platformName: string;
  readonly sessionMinutes: 15 | 30 | 60 | 480;
}

export type AdminResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: { readonly code: 'FORBIDDEN' | 'INVALID' | 'NOT_FOUND'; readonly message: string } };

export type AdminReturnCause = 'NoRecibido' | 'Usado' | 'Danado' | 'Incompleto' | 'Distinto';

/** Devolución que la tienda objetó y espera decisión (RF-89). */
export interface AdminReturnCase {
  readonly id: string;
  readonly orderCode: string;
  readonly productName: string;
  readonly storeName: string;
  readonly buyerName: string;
  readonly amountCop: number;
  readonly cause: AdminReturnCause;
  readonly evidenceName: string;
  readonly carrier: string;
  readonly guide: string;
  readonly guideAtIso: string;
  readonly deliveredAtIso: string;
  readonly status: 'Objetada' | 'Aprobada' | 'Rechazada';
  /** Explicación que escribe el administrador al decidir. */
  readonly resolutionNote: string | null;
}

/** Cupón de la plataforma: sirve en cualquier tienda (Cupon sin empresa). */
export interface AdminCoupon {
  readonly id: string;
  readonly code: string;
  readonly discountType: 'percent' | 'fixed';
  readonly value: number;
  readonly minAmountCop: number;
  readonly usedCount: number;
  readonly maxUses: number;
  readonly startsAtIso: string;
  readonly endsAtIso: string;
  readonly isActive: boolean;
}

export type AdminCouponDraft = Pick<AdminCoupon, 'code' | 'discountType' | 'value' | 'minAmountCop' | 'maxUses' | 'startsAtIso' | 'endsAtIso'>;

export type AdminCouponChanges = Pick<AdminCoupon, 'value' | 'minAmountCop' | 'maxUses' | 'endsAtIso'>;
