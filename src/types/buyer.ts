import type { CatalogFilters, CatalogSortOption, Product, ProductMedia } from './domain';
import type { UiErrorInfo, UiAsyncState } from './ui';
import type { DockTabId } from './navigation';

export const DELIVERY_PIN_THRESHOLD_COP = 300_000 as const;
export const DEFAULT_RESERVATION_DEPOSIT_RATIO = 0.2 as const;
export const MAX_CART_ITEM_QUANTITY = 10 as const;

export function requiresDeliveryPinForTotal(totalCop: number): boolean {
  return Number.isFinite(totalCop) && totalCop > DELIVERY_PIN_THRESHOLD_COP;
}

export interface BuyerProfilePreview {
  readonly id: string;
  readonly role: 'buyer';
  readonly firstName: string;
  readonly displayName: string;
  readonly city: string;
  readonly verifiedEmail: boolean;
}

export interface BuyerScoringSummary {
  readonly score: number;
  readonly tierLabel: string;
  readonly completedOrdersCount: number;
  readonly onTimePaymentsRatio: number;
  readonly disputesCount: number;
  readonly rulesExplanation: readonly string[];
}

export interface BuyerDashboardKpis {
  readonly inTransitCount: number;
  readonly favoritesCount: number;
  readonly pendingReservationsCount: number;
  readonly unreadNotificationsCount: number;
}

export interface BuyerDashboardSummary {
  readonly greeting: string;
  readonly profile: BuyerProfilePreview;
  readonly scoring: BuyerScoringSummary;
  readonly kpis: BuyerDashboardKpis;
  readonly recentOrders: readonly BuyerOrderSummary[];
}

export type BuyerCatalogTab = 'recommended' | 'best_sellers' | 'deals' | 'all';

export type BuyerCatalogSortOption = CatalogSortOption | 'reviews_desc';

export interface BuyerCatalogFilters extends Omit<CatalogFilters, 'sortBy'> {
  readonly sortBy: BuyerCatalogSortOption;
  readonly collectionTab: BuyerCatalogTab;
}

export interface BuyerProductVariant {
  readonly id: string;
  readonly color: string;
  readonly size: string;
  readonly stock: number;
  readonly extraPriceCop: number;
}

export interface BuyerPersonalization {
  readonly text: string;
  readonly fileName?: string;
}

export interface BuyerCartOptions {
  readonly variantId?: string;
  readonly personalization?: BuyerPersonalization;
}

export interface CartItem {
  /** Distingue dos líneas del mismo producto. Sin valor, la línea es el producto. */
  readonly lineId?: string;
  readonly variantId?: string;
  readonly variantLabel?: string;
  readonly personalization?: BuyerPersonalization;
  readonly productId: string;
  readonly product: Product;
  readonly quantity: number;
  readonly lineTotalCop: number;
  readonly addedAtIso: string;
}

export interface CartSummary {
  readonly items: readonly CartItem[];
  readonly totalItems: number;
  readonly subtotalCop: number;
  readonly estimatedVatCop: number;
  readonly estimatedShippingCop: number;
  readonly hasPendingShippingQuote: boolean;
  readonly vatIncludedInSubtotal: boolean;
  readonly totalCop: number;
  readonly requiresDeliveryPin: boolean;
}

export interface BuyerCheckoutSellerSummary {
  readonly sellerId: string;
  readonly sellerName: string;
  readonly city: string;
  readonly verified: boolean;
  readonly maxDeliveryCalendarDays: number;
  readonly deliveryPromiseText: string;
  readonly withdrawalLegalNotice: string;
  readonly personalizedItemsCount: number;
}

export type BuyerVatTreatment = 'included' | 'added' | 'mixed';

export interface BuyerPaymentRiskContext {
  readonly isNewAccount: boolean;
  readonly buyerScoring: number;
}

export type BuyerPaymentMethod = 'card' | 'pse' | 'wompi' | 'mercado_pago' | 'epayco';
export type BuyerStepUpKycReason = 'new_account_amount' | 'low_scoring' | null;

export interface BuyerCheckoutQuote {
  readonly items: readonly CartItem[];
  readonly sellers: readonly BuyerCheckoutSellerSummary[];
  readonly couponCode: string | null;
  readonly subtotalCop: number;
  readonly discountCop: number;
  readonly estimatedVatCop: number;
  readonly vatTreatment: BuyerVatTreatment;
  readonly estimatedShippingCop: number;
  readonly hasPendingShippingQuote: boolean;
  readonly totalCop: number;
  readonly requiresDeliveryPin: boolean;
  readonly requiresStepUpKyc: boolean;
  readonly stepUpKycReason: BuyerStepUpKycReason;
}

export interface BuyerPaymentRequest {
  readonly gatewayToken: string;
  readonly paymentMethod: BuyerPaymentMethod;
  readonly totalCop: number;
  readonly threeDSAuthenticated: boolean;
  readonly stepUpKycApproved: boolean;
  readonly idempotencyKey: string;
  readonly deliveryDetails?: BuyerDeliveryDetails;
}

export interface BuyerDeliveryDetails {
  readonly name: string;
  readonly shippingAddress: string;
  readonly email: string;
  /** Dirección guardada que se eligió, si aplica. */
  readonly addressId?: string;
}

export interface BuyerPaymentConfirmation {
  readonly paymentReference: string;
  readonly order: BuyerOrderSummary;
  readonly deliveryPinRequired: boolean;
  readonly stepUpKycCompleted: boolean;
}

export type BuyerOrderStatus = 'preparing' | 'in_transit' | 'delivered' | 'cancelled';
export type BuyerOrderTab = 'active' | 'history' | 'reservations';

export interface BuyerOrderItemSummary {
  readonly variantLabel?: string;
  readonly personalization?: BuyerPersonalization;
  readonly productId: string;
  readonly productName: string;
  readonly quantity: number;
  readonly unitPriceCop: number;
  readonly thumbnail: ProductMedia;
}

export interface BuyerOrderSummary {
  readonly id: string;
  readonly orderCode: string;
  readonly status: BuyerOrderStatus;
  readonly createdAtIso: string;
  readonly estimatedDeliveryText: string;
  readonly sellerId: string;
  readonly sellerName: string;
  readonly sellerCity: string;
  readonly sellerVerified: boolean;
  readonly primaryProductId: string;
  readonly primaryProductName: string;
  readonly thumbnail: ProductMedia;
  readonly itemsCount: number;
  readonly items: readonly BuyerOrderItemSummary[];
  readonly totalCop: number;
  readonly requiresDeliveryPin: boolean;
  readonly isPersonalizedOrder: boolean;
  readonly withdrawalPolicySummary: string;
  readonly deliveryDetails?: BuyerDeliveryDetails;
}

export interface ReservationRequestPayload {
  readonly productId: string;
  readonly quantity: number;
  readonly depositCop: number;
  readonly remainingCop: number;
  readonly sellerConditions: string;
  readonly variantId?: string;
  readonly personalization?: BuyerPersonalization;
}

export type BuyerReservationStatus =
  | 'pending_deposit'
  | 'active'
  | 'converted'
  | 'cancelled'
  | 'expired';

export interface BuyerReservationSummary {
  readonly id: string;
  readonly reservationCode: string;
  readonly productId: string;
  readonly productName: string;
  readonly thumbnail: ProductMedia;
  readonly sellerName: string;
  readonly sellerVerified: boolean;
  readonly quantity: number;
  readonly totalCop: number;
  readonly depositCop: number;
  readonly paidCop?: number;
  readonly remainingCop: number;
  readonly sellerConditions: string;
  readonly createdAtIso: string;
  readonly expiresAtIso: string;
  readonly status: BuyerReservationStatus;
  readonly variantLabel?: string;
  readonly personalization?: BuyerPersonalization;
  readonly requiresDeliveryPin: boolean;
}

export type BuyerReservationPaymentMethod = 'card' | 'wompi' | 'pse';

export interface BuyerReservationPaymentRequest {
  readonly reservationId: string;
  readonly amountCop: number;
  readonly method: BuyerReservationPaymentMethod;
  readonly threeDSAuthenticated: boolean;
  readonly idempotencyKey: string;
}

export interface BuyerTrackingStep {
  readonly id: 'confirmed' | 'in_transit' | 'delivered';
  readonly label: 'Pedido confirmado' | 'En camino' | 'Entregado';
  readonly status: 'complete' | 'current' | 'upcoming';
  readonly occurredAtIso: string;
}

export interface BuyerOrderTracking {
  readonly orderId: string;
  readonly orderCode: string;
  readonly carrierName: string;
  readonly trackingNumber: string;
  readonly timeline: readonly BuyerTrackingStep[];
}

export type BuyerNotificationCategory = 'order' | 'reservation' | 'account';

export interface BuyerNotification {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly category: BuyerNotificationCategory;
  readonly createdAtIso: string;
  readonly isRead: boolean;
}

export interface BuyerOperationRecord {
  readonly id: string;
  readonly label: string;
  readonly reference: string;
  readonly status: string;
  readonly amountCop: number;
  readonly createdAtIso: string;
}

export interface BuyerProfileDetails {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
}

export type BuyerNoticeTone = 'info' | 'success' | 'warning' | 'danger';

export interface BuyerBannerNotice {
  readonly tone: BuyerNoticeTone;
  readonly title: string;
  readonly message: string;
}

export type BuyerErrorCode =
  | 'VALIDATION_ERROR'
  | 'OUT_OF_STOCK'
  | 'NOT_FOUND'
  | 'FORBIDDEN_ROLE'
  | 'CONFLICT'
  | 'NETWORK_OFFLINE'
  | 'SERVER_ERROR'
  | 'ABORTED';

export interface BuyerError {
  readonly code: BuyerErrorCode;
  readonly message: string;
  readonly statusCode?: number;
}

export type BuyerResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: BuyerError };

export interface BuyerScreenBaseProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly bannerNotice?: BuyerBannerNotice | null;
}

export type BuyerNavDestination = 'dashboard' | 'catalog' | 'orders';

export interface BuyerSharedScreenActions {
  readonly cartSummary: CartSummary;
  readonly activeDockTab?: DockTabId;
  readonly onOpenCart: () => void;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onUpdateCartItemQuantity?: (productId: string, quantity: number) => void;
  readonly onRemoveCartItem?: (productId: string) => void;
}

export interface BuyerAddress {
  readonly id: string;
  readonly name: string;
  readonly line: string;
  readonly city: string;
  readonly department: string;
  readonly postalCode: string;
  readonly reference: string;
  readonly isPrimary: boolean;
  /** Tiene un envío o reserva en curso: no se pueden cambiar sus datos (BR-62). */
  readonly inProgress: boolean;
  /** Ya se usó en un envío o reserva: no se puede eliminar (RF-87). */
  readonly used: boolean;
}

export type BuyerAddressDraft = Pick<BuyerAddress, 'name' | 'line' | 'city' | 'department' | 'postalCode' | 'reference' | 'isPrimary'>;

export type ReturnStatus = 'Solicitada' | 'Enviada' | 'Objetada' | 'Aprobada' | 'Rechazada';

export interface BuyerReturnItem {
  readonly id: string;
  readonly name: string;
  readonly amountCop: number;
  readonly personalized: boolean;
  readonly returnStatus: ReturnStatus | null;
  readonly guide: string | null;
  readonly resolutionNote?: string;
}

export interface BuyerReturnOrder {
  readonly orderCode: string;
  readonly deliveredAtIso: string;
  readonly items: readonly BuyerReturnItem[];
}

export type BuyerPaymentStatus = 'Pendiente' | 'En proceso' | 'Aprobado' | 'Rechazado' | 'Reembolsado';

/** Un pago de una compra, que puede cubrir varios pedidos (RF-53). */
export interface BuyerPaymentRecord {
  readonly id: string;
  readonly reference: string;
  readonly methodLabel: string;
  readonly amountCop: number;
  readonly createdAtIso: string;
  readonly status: BuyerPaymentStatus;
  readonly orders: readonly { readonly orderCode: string; readonly amountCop: number }[];
}
