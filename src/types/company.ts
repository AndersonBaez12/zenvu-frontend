import type { MediaAssetSource } from './domain';

export type CompanyRole = 'company' | 'buyer' | 'seller' | 'admin';
export type CompanyCategoryId = 'laptops' | 'audio' | 'gaming' | 'wearables' | 'accessories';
export type CompanyProductStatus = 'available' | 'low_stock' | 'out_of_stock';

export interface CompanySession {
  readonly userId: string;
  readonly tenantId: string;
  readonly role: CompanyRole;
  readonly commercialName: string;
  readonly verified: boolean;
}

export interface CompanyImage {
  readonly id: string;
  readonly source: MediaAssetSource;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly isPrimary: boolean;
}

export interface CompanyVariant {
  readonly id: string;
  readonly color: string;
  readonly size: string;
  readonly sku: string;
  readonly stock: number;
  readonly extraPriceCop: number;
}

export interface CompanyProduct {
  readonly id: string;
  readonly tenantId: string;
  readonly name: string;
  readonly priceCop: number;
  readonly stock: number;
  readonly categoryId: CompanyCategoryId;
  readonly categoryLabel: string;
  readonly description: string;
  readonly reservationEnabled: boolean;
  readonly isCustom: boolean;
  readonly tiempoPreparacion: string;
  readonly images: readonly CompanyImage[];
  readonly updatedAtIso: string;
  /** Un producto oculto no sale en el catálogo. Sin valor significa visible. */
  readonly isActive?: boolean;
  /** Con variantes, las existencias del producto son la suma de las suyas. */
  readonly variants?: readonly CompanyVariant[];
}

export interface CompanyProductDraft {
  readonly variants?: readonly CompanyVariant[];
  readonly name: string;
  readonly priceCop: number;
  readonly stock: number;
  readonly categoryId: CompanyCategoryId;
  readonly description: string;
  readonly isCustom: boolean;
  readonly tiempoPreparacion: string;
  readonly images?: readonly CompanyImage[];
}

export interface CompanyReservationRule {
  readonly tenantId: string;
  readonly productId: string;
  readonly enabled: boolean;
  readonly depositCop: number;
  readonly conditions: string;
}

export interface CompanyOffer {
  readonly id: string;
  readonly tenantId: string;
  readonly kind: 'promotion' | 'coupon';
  readonly title: string;
  readonly detail: string;
  readonly endsAtIso: string;
  /** Porcentaje o valor fijo en pesos (Cupon.tipoDescuento). */
  readonly discountType: 'percent' | 'fixed';
  readonly value: number;
  readonly isActive: boolean;
  /** Solo cupones. Sin maxUses no hay tope. */
  readonly usedCount?: number;
  readonly maxUses?: number;
  readonly minAmountCop?: number;
}

export interface CompanyOfferChanges {
  readonly value: number;
  readonly endsAtIso: string;
  readonly maxUses?: number;
  readonly minAmountCop?: number;
}

export type CompanyActivityKind = 'orders' | 'products' | 'offers' | 'team';

/** Una operación de la tienda (RF-73), como la tabla Auditoria. */
export interface CompanyActivity {
  readonly id: string;
  readonly tenantId: string;
  readonly kind: CompanyActivityKind;
  readonly title: string;
  readonly actor: string;
  readonly atIso: string;
}

/** Transportadora, repartidor propio, servicio externo o centro de acopio. */
export type CompanyDispatchMethod = 'carrier' | 'own' | 'external' | 'hub';

export interface CompanyDriver {
  readonly id: string;
  readonly tenantId: string;
  readonly name: string;
  readonly phone: string;
  readonly vehicle: string;
  readonly plate: string;
  readonly active: boolean;
}

export type CompanyDriverDraft = Pick<CompanyDriver, 'name' | 'phone' | 'vehicle' | 'plate'>;

export interface CompanyHub {
  readonly id: string;
  readonly tenantId: string;
  readonly name: string;
}

export interface CompanyDispatch {
  readonly method: CompanyDispatchMethod;
  readonly carrier: string;
  readonly guide: string;
  readonly driverId?: string;
  readonly driverLabel?: string;
  readonly externalName?: string;
  readonly externalReference?: string;
  /** Bodega de origen. Obligatoria solo cuando el mecanismo es el centro de acopio. */
  readonly hubId?: string;
  readonly hubName?: string;
}

export type CompanyOfferDraft =
  | { readonly kind: 'promotion'; readonly percent: number; readonly productId: string | null; readonly endsAtIso: string }
  | { readonly kind: 'coupon'; readonly percent: number; readonly code: string; readonly singleUse: boolean; readonly endsAtIso: string; readonly maxUses?: number };

export interface CompanyStoreProfile {
  readonly tenantId: string;
  readonly name: string;
  readonly description: string;
  readonly email: string;
}

export interface CompanyDashboardKpis {
  readonly monthlyRevenueCop: number;
  readonly pendingOrders: number;
  readonly lowStockProducts: number;
  readonly shipments: number;
  readonly promotions: number;
  readonly reservations: number;
}

export interface CompanyOrderSummary {
  readonly id: string;
  readonly tenantId: string;
  readonly orderCode: string;
  readonly customerLabel: string;
  readonly status: 'Pendiente' | 'En preparación' | 'Enviado' | 'Entregado';
  readonly totalCop: number;
  readonly createdAtIso: string;
  readonly productName: string;
  readonly image: CompanyImage;
  readonly history?: readonly { readonly label: string; readonly atIso: string }[];
  readonly dispatch?: CompanyDispatch;
}

export interface CompanyDashboardData {
  readonly kpis: CompanyDashboardKpis;
  readonly recentOrders: readonly CompanyOrderSummary[];
}

export interface CompanyStockFilters {
  readonly search: string;
  readonly status: CompanyProductStatus | 'all';
}

export interface CompanyPage<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalCount: number;
  readonly pageCount: number;
}

export type CompanyErrorCode = 'FORBIDDEN_TENANT' | 'NOT_FOUND' | 'VALIDATION_ERROR';

/** Plan Escudo: la tienda nace en borrador y se activa con estos pasos. */
export type ActivationStepState = 'pending' | 'in_review' | 'done';
export type LegalPersonType = 'natural' | 'legal';

export interface StoreActivation {
  readonly tenantId: string;
  /** NIT y razón social consultados en el RUES, sin pedir certificado de Cámara de Comercio. */
  readonly nit: string;
  readonly legalName: string;
  readonly identity: ActivationStepState;
  readonly rut: ActivationStepState;
  readonly rutFileName: string | null;
}

export interface IdentitySession {
  /** Enlace de Didit para seguir en el celular; caduca a los 10 minutos. */
  readonly url: string;
  readonly expiresAtIso: string;
}

export interface UploadedFileInfo {
  readonly name: string;
  readonly sizeBytes: number;
  readonly mimeType: string;
}

export type CompanyResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: { readonly code: CompanyErrorCode; readonly message: string } };

export type CompanyPreviewScreenId =
  | 'p30-company-dashboard'
  | 'p31-company-inventory'
  | 'p31a-product-form'
  | 'p31b-product-media'
  | 'p31c-stock-control'
  | 'p32-company-orders'
  | 'p32a-order-status'
  | 'p33-company-reservations'
  | 'p33a-reservation-rules'
  | 'p34-promotions-coupons'
  | 'p34a-new-promotion'
  | 'p34b-new-coupon'
  | 'p35-order-dispatch'
  | 'p35a-tracking-guides'
  | 'p36-company-profile'
  | 'p36a-store-activation'
  | 'p37-company-returns'
  | 'p38-company-team'
  | 'p39-company-account'
  | 'p39a-company-activity'
  | 'p40-company-branches'
  | 'p41-company-notifications'
  | 'p42-company-bot';

export type CompanyReservationStatus = 'Vigente' | 'Completada' | 'Cancelada';

export interface CompanyReservation {
  readonly id: string;
  readonly tenantId: string;
  readonly code: string;
  readonly productName: string;
  readonly buyerName: string;
  readonly paidCop: number;
  readonly totalCop: number;
  readonly dueAtIso: string;
  readonly status: CompanyReservationStatus;
}

export type ReturnCause = 'NoRecibido' | 'Usado' | 'Danado' | 'Incompleto' | 'Distinto';

export interface CompanyReturn {
  readonly id: string;
  readonly tenantId: string;
  readonly orderCode: string;
  readonly productName: string;
  readonly amountCop: number;
  readonly status: 'Solicitada' | 'Enviada' | 'Objetada' | 'Aprobada' | 'Rechazada';
  readonly carrier: string | null;
  readonly guide: string | null;
  readonly guideAtIso: string | null;
  readonly cause: ReturnCause | null;
  /** Lo que escribió el administrador al resolver una objeción. */
  readonly resolutionNote?: string;
}

export type CompanyMemberRole = 'Administrador' | 'Vendedor' | 'Soporte' | 'Logística';

export interface CompanyMember {
  readonly id: string;
  readonly tenantId: string;
  readonly name: string;
  readonly email: string;
  readonly roles: readonly CompanyMemberRole[];
  readonly isSelf: boolean;
}

/** Sede física de la tienda (Sucursal). */
export interface CompanyBranch {
  readonly id: string;
  readonly tenantId: string;
  readonly name: string;
  readonly city: string;
  readonly address: string;
  readonly phone: string;
  readonly isOpen: boolean;
}

export type CompanyBranchDraft = Pick<CompanyBranch, 'name' | 'city' | 'address' | 'phone'>;
