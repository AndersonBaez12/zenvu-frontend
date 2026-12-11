import type { ProductReview } from './review';
import type { SharedChat } from './chat';
import type {
  AuthBannerNotice,
  AuthSessionPreview,
  AuthSocialProvider,
  DemoRolePreset,
  LoginPayload,
  RecoveryOtpVerifyPayload,
  RecoveryRequestConfirmation,
  RecoveryRequestPayload,
  RegisterPayload,
  RegistrationRole,
  ResetPasswordPayload,
} from './auth';
import type { BuyerCatalogFilters, BuyerDeliveryDetails, BuyerDashboardSummary, BuyerCheckoutQuote, BuyerNavDestination, BuyerOrderSummary, BuyerNotification, BuyerOperationRecord,
  BuyerPaymentRecord, BuyerOrderTracking, BuyerOrderTab, BuyerPaymentConfirmation, BuyerPaymentRequest, BuyerProfileDetails, BuyerResult, BuyerReservationSummary, BuyerReservationPaymentRequest, BuyerScoringSummary, BuyerScreenBaseProps, BuyerSharedScreenActions, CartSummary, ReservationRequestPayload, BuyerAddress, BuyerAddressDraft, BuyerReturnOrder,
  BuyerCartOptions,
  BuyerProductVariant,
} from './buyer';
import type { AdminPreviewScreenId } from './admin';
import type { CompanyPreviewScreenId } from './company';
import type {
  CatalogFilters,
  Category,
  CategoryId,
  HeroSlide,
  Product,
} from './domain';
import type { UiAsyncState, UiErrorInfo } from './ui';

export type DockTabId = 'home' | 'categories' | 'zenvu' | 'bag' | 'profile';

export type PreviewScreenId =
  | 'p01-home'
  | 'p02-catalog'
  | 'p02a-product-detail'
  | 'p03-auth-landing'
  | 'p03a-login'
  | 'p03b-register'
  | 'p04-password-recovery'
  | 'p04b-reset-password'
  | 'p10-buyer-dashboard'
  | 'p11-buyer-catalog'
  | 'p11a-buyer-product-detail'
    | 'p12-buyer-orders'
    | 'p12a-cart'
    | 'p12b-checkout'
  | 'p12c-payments'
  | 'p13-favorites'
  | 'p14-reservations'
  | 'p14a-reservation-payment'
  | 'p15-order-tracking'
  | 'p16-history'
  | 'p17-notifications'
  | 'p18-profile'
  | 'p18a-edit-profile'
  | 'p19-addresses'
  | 'p19a-return'
  | CompanyPreviewScreenId
  | AdminPreviewScreenId;

export type BuyerAfterSalesScreenId =
  | 'p13-favorites'
  | 'p14-reservations'
  | 'p14a-reservation-payment'
  | 'p15-order-tracking'
  | 'p16-history'
  | 'p17-notifications'
  | 'p18-profile'
  | 'p18a-edit-profile'
  | 'p19-addresses'
  | 'p19a-return';

/** P01 · Página de inicio (src/screens/p01-home/) */
export interface P01HomeScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly heroSlides: readonly HeroSlide[];
  readonly categories: readonly Category[];
  readonly featuredProducts: readonly Product[];
  readonly favoriteProductIds: readonly string[];
  readonly searchQuery: string;
  readonly activeDockTab?: DockTabId;
  readonly onSearchChange: (query: string) => void;
  readonly onSearchSubmit: (query: string) => void;
  readonly onOpenFilters: () => void;
  readonly onOpenMenu: () => void;
  readonly onHeroCtaPress: (slide: HeroSlide) => void;
  readonly onSelectCategory: (categoryId: CategoryId) => void;
  readonly onViewAllCategories: () => void;
  readonly onViewAllOffers: () => void;
  readonly onSelectProduct: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

/** P02 · Catálogo público (src/screens/p02-catalog/) */
export interface P02CatalogScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly products: readonly Product[];
  readonly totalCount: number;
  readonly categories: readonly Category[];
  readonly filters: CatalogFilters;
  readonly favoriteProductIds: readonly string[];
  readonly activeDockTab?: DockTabId;
  readonly onFiltersChange: (nextFilters: CatalogFilters) => void;
  readonly onResetFilters: () => void;
  readonly onSelectProduct: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onOpenMenu: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

/** P02A · Detalle de producto · Vista pública (src/screens/p02a-product-detail/) */
export interface P02AProductDetailScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly product: Product | null;
  readonly isFavorite: boolean;
  readonly isGuest?: boolean;
  readonly onBack: () => void;
  readonly onSelectNavTab?: (tab: 'home' | 'categories') => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onLoginToBuy: (productId: string) => void;
  readonly onOpenMenu: () => void;
  readonly onRetry: () => void;
  readonly reviews?: readonly ProductReview[];
}

/** P03 · Puerta de entrada de autenticación (src/screens/p03-auth-landing/) */
export interface P03AuthLandingScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly activeSession?: AuthSessionPreview | null;
  /** Contexto breve cuando el usuario viene de P02A (ej. "Para comprar Laptop Gaming Z15") */
  readonly returnContextLabel?: string;
  readonly onContinueToLogin: () => void;
  readonly onContinueToRegister: (preferredRole?: RegistrationRole) => void;
  readonly onContinueToRecovery?: () => void;
  readonly onContinueAsGuest: () => void;
  readonly onSignOutPreview?: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P03A · Iniciar sesión (src/screens/p03a-login/) */
export interface P03ALoginScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly initialEmail?: string;
  readonly activeSession?: AuthSessionPreview | null;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onSubmitLogin: (
    payload: LoginPayload,
  ) => Promise<boolean | void> | boolean | void;
  readonly onSelectDemoPreset: (preset: DemoRolePreset) => Promise<void> | void;
  readonly onSocialLogin?: (
    provider: AuthSocialProvider,
  ) => Promise<void> | void;
  readonly onGoToRegister: () => void;
  readonly onGoToRecovery: (prefillEmail?: string) => void;
  readonly onSignOutPreview?: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P03B · Crear cuenta con rol excluyente y Ley 1581 (src/screens/p03b-register/) */
export interface P03BRegisterScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly initialRole?: RegistrationRole;
  readonly activeSession?: AuthSessionPreview | null;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onSubmitRegister: (
    payload: RegisterPayload,
  ) => Promise<boolean> | boolean;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P04 · Recuperar contraseña y código OTP de 6 dígitos (src/screens/p04-password-recovery/) */
export interface P04PasswordRecoveryScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly initialEmail?: string;
  readonly initialStep?: 'request' | 'verify';
  readonly recoveryConfirmation?: RecoveryRequestConfirmation | null;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onRequestRecovery: (
    payload: RecoveryRequestPayload,
  ) => Promise<boolean> | boolean;
  readonly onVerifyOtp?: (
    payload: RecoveryOtpVerifyPayload,
  ) => Promise<boolean> | boolean;
  readonly onResendOtp: (email: string) => Promise<boolean> | boolean;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P04B · Restablecer contraseña (src/screens/p04b-reset-password/) */
export interface P04BResetPasswordScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly isSubmitting?: boolean;
  readonly email?: string;
  readonly maskedEmail?: string;
  readonly resetSessionId?: string | null;
  readonly isCompleted?: boolean;
  readonly bannerNotice?: AuthBannerNotice | null;
  readonly onSubmitReset: (
    payload: ResetPasswordPayload,
  ) => Promise<boolean> | boolean;
  readonly onResendOtp?: (email: string) => Promise<boolean> | boolean;
  readonly onRequestNewCode: () => void;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  readonly onRetry: () => void;
}

/** P10 · Panel principal del comprador */
export interface P10BuyerDashboardScreenProps extends BuyerScreenBaseProps, BuyerSharedScreenActions {
  readonly summary: BuyerDashboardSummary | null;
  readonly onSelectOrder: (orderId: string) => void;
  readonly onOpenOrdersTab: (tab: BuyerOrderTab) => void;
  readonly onRetry: () => void;
}

/** P11 · Catálogo autenticado del comprador */
export interface P11BuyerCatalogScreenProps extends BuyerScreenBaseProps, BuyerSharedScreenActions {
  readonly products: readonly Product[];
  readonly totalCount: number;
  readonly categories: readonly Category[];
  readonly filters: BuyerCatalogFilters;
  readonly favoriteProductIds: readonly string[];
  readonly isSubmittingProductId?: string | null;
  readonly onFiltersChange: (nextFilters: BuyerCatalogFilters) => void;
  readonly onResetFilters: () => void;
  readonly onSelectProduct: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onAddToCart: (productId: string) => Promise<void> | void;
  readonly onRetry: () => void;
}

/** P11A · Detalle autenticado con compra, reserva y divulgación legal */
export interface P11ABuyerProductDetailScreenProps extends BuyerScreenBaseProps {
  readonly sharedChat?: SharedChat | null;
  readonly onStartSharedChat?: () => void;
  readonly onSendSharedMessage?: (text: string) => string | null;
  readonly onToggleSharedLink?: (enabled: boolean) => void;
  readonly reviews?: readonly ProductReview[];
  readonly product: Product | null;
  readonly isFavorite: boolean;
  readonly cartQuantityForProduct: number;
  readonly cartSummary: CartSummary;
  readonly isSubmittingCart?: boolean;
  readonly isSubmittingReservation?: boolean;
  readonly onBack: () => void;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onAddToCart: (productId: string, quantity: number, options?: BuyerCartOptions) => Promise<boolean> | boolean;
  readonly variants?: readonly BuyerProductVariant[];
  readonly onCreateReservation: (payload: ReservationRequestPayload) => Promise<boolean> | boolean;
  readonly onOpenCart: () => void;
  readonly onOpenReservations: () => void;
  readonly onUpdateCartItemQuantity?: (productId: string, quantity: number) => void;
  readonly onRemoveCartItem?: (productId: string) => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

/** P12 · Mis pedidos, reservas y resumen de carrito */
export interface P12BuyerOrdersScreenProps extends BuyerScreenBaseProps, BuyerSharedScreenActions {
  readonly activeTab: BuyerOrderTab;
  readonly orders: readonly BuyerOrderSummary[];
  readonly reservations: readonly BuyerReservationSummary[];
  readonly initialOrderId?: string | null;
  readonly isSubmittingActionId?: string | null;
  readonly onTabChange: (tab: BuyerOrderTab) => void;
  readonly onSelectProduct: (productId: string) => void;
  readonly onCancelReservation: (reservationId: string) => Promise<boolean> | boolean;
  readonly onExploreCatalog: () => void;
  readonly onReturnOrder?: () => void;
  readonly onCancelOrder?: (orderId: string) => void;
  readonly returnableOrderCode?: string;
  readonly reviews?: readonly ProductReview[];
  readonly onReview?: (orderId: string, productId: string, rating: number, comment: string) => string | null;
  readonly onRetry: () => void;
}

/** P12A · Carrito con cupón y totales COP transparentes */
export interface P12ACartScreenProps extends BuyerScreenBaseProps, BuyerSharedScreenActions {
  readonly onClearCart: () => void;
  readonly onUpdatePersonalization?: (lineId: string, text: string) => void;
  readonly onContinueToCheckout: (couponCode: string | null) => void;
  readonly onRetry: () => void;
}

/** P12B · Confirmación del vendedor, entrega, retracto y resumen de compra */
export type BuyerCheckoutDeliveryDetails = BuyerDeliveryDetails;

export interface P12BCheckoutScreenProps extends BuyerScreenBaseProps {
  readonly checkout: BuyerCheckoutQuote | null;
  readonly cartItemCount: number;
  readonly onBackToCart: () => void;
  readonly onConfirmSummary: (deliveryDetails: BuyerCheckoutDeliveryDetails) => void | Promise<void>;
  /** Con direcciones guardadas se elige una; sin ellas se escribe a mano. */
  readonly addresses?: readonly BuyerAddress[];
  readonly onSaveAddress?: (draft: BuyerAddressDraft) => Promise<BuyerResult<readonly BuyerAddress[]>>;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

/** P12C · Pasarela mock tokenizada, 3DS y Step-Up KYC simulado */
export interface P12CPaymentScreenProps extends BuyerScreenBaseProps {
  readonly checkout: BuyerCheckoutQuote | null;
  readonly deliveryDetails?: BuyerCheckoutDeliveryDetails | null;
  readonly cartItemCount: number;
  readonly confirmation: BuyerPaymentConfirmation | null;
  readonly onSubmitPayment: (request: Omit<BuyerPaymentRequest, 'gatewayToken'>) => Promise<BuyerResult<BuyerPaymentConfirmation>>;
  readonly onBackToCheckout: () => void;
  readonly onViewOrders: () => void;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

export interface BuyerAfterSalesBaseProps extends BuyerScreenBaseProps {
  readonly cartSummary: CartSummary;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

export interface P13FavoritesScreenProps extends BuyerAfterSalesBaseProps {
  readonly favoriteProductIds: readonly string[];
  readonly products: readonly Product[];
  readonly onToggleFavorite: (productId: string) => void;
}

export interface P14ReservationsScreenProps extends BuyerAfterSalesBaseProps {
  readonly reservations: readonly BuyerReservationSummary[];
  readonly onPayRemaining: (reservationId: string) => void;
}

export interface P14AReservationPaymentScreenProps extends BuyerAfterSalesBaseProps {
  readonly reservation: BuyerReservationSummary | null;
  readonly onBackToReservations: () => void;
  readonly onSubmitPayment: (request: BuyerReservationPaymentRequest) => Promise<boolean>;
}

export interface P15OrderTrackingScreenProps extends BuyerAfterSalesBaseProps {
  readonly order: BuyerOrderSummary | null;
  readonly tracking: BuyerOrderTracking | null;
}

export interface P16HistoryScreenProps extends BuyerAfterSalesBaseProps {
  readonly orders: readonly BuyerOrderSummary[];
  readonly operations: readonly BuyerOperationRecord[];
  readonly payments?: readonly BuyerPaymentRecord[];
}

export interface P17NotificationsScreenProps extends BuyerAfterSalesBaseProps {
  readonly notifications: readonly BuyerNotification[];
  readonly onMarkAsRead: (notificationId: string) => void;
}

export interface P18ProfileScreenProps extends BuyerAfterSalesBaseProps {
  readonly profile: BuyerProfileDetails;
  readonly scoring: BuyerScoringSummary;
  readonly orderCount: number;
  readonly favoritesCount: number;
  readonly reservationCount: number;
  readonly onEditProfile: () => void;
  readonly onOpenAddresses?: () => void;
  readonly onSignOut: () => void;
}

export interface P18AEditProfileScreenProps extends BuyerAfterSalesBaseProps {
  readonly profile: BuyerProfileDetails;
  readonly onCancel: () => void;
  readonly onSave: (profile: BuyerProfileDetails) => Promise<boolean>;
}

export interface P19AddressesScreenProps extends BuyerAfterSalesBaseProps {
  readonly addresses: readonly BuyerAddress[];
  readonly onSave: (draft: BuyerAddressDraft, addressId?: string) => Promise<BuyerResult<unknown>>;
  readonly onSetPrimary: (addressId: string) => Promise<BuyerResult<unknown>>;
  readonly onRemove: (addressId: string) => Promise<BuyerResult<unknown>>;
}

export interface P19AReturnScreenProps extends BuyerAfterSalesBaseProps {
  readonly order: BuyerReturnOrder;
  readonly now: Date;
  readonly onRequest: (itemIds: readonly string[]) => Promise<BuyerResult<unknown>>;
  readonly onRegisterGuide: (carrier: string, guide: string) => Promise<BuyerResult<unknown>>;
}
