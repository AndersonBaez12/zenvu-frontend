import { Platform } from 'react-native';
import type { BuyerAfterSalesScreenId, PreviewScreenId } from '../types/navigation';
import type { AdminPreviewScreenId } from '../types/admin';
import type { CompanyPreviewScreenId } from '../types/company';
import type { UiAsyncState } from '../types/ui';

export type PreviewScreenGroupId = 'phase3-public' | 'phase4-auth' | 'phase5-buyer' | 'phase6-checkout' | 'phase7-buyer-postsale' | 'phase8-company' | 'phase9-admin';

export interface PreviewScreenOption {
  readonly id: PreviewScreenId;
  readonly shortLabel: string;
  readonly label: string;
  readonly pageTitle: string;
  readonly group: PreviewScreenGroupId;
}

export const PHASE3_PREVIEW_SCREENS: readonly PreviewScreenOption[] = [
  {
    id: 'p01-home',
    shortLabel: 'P01',
    label: 'P01 · Inicio',
    pageTitle: 'ZENVU — Inicio',
    group: 'phase3-public',
  },
  {
    id: 'p02-catalog',
    shortLabel: 'P02',
    label: 'P02 · Catálogo público',
    pageTitle: 'ZENVU — Catálogo público',
    group: 'phase3-public',
  },
  {
    id: 'p02a-product-detail',
    shortLabel: 'P02A',
    label: 'P02A · Detalle de producto',
    pageTitle: 'ZENVU — Detalle de producto',
    group: 'phase3-public',
  },
] as const;

export const PHASE4_PREVIEW_SCREENS: readonly PreviewScreenOption[] = [
  {
    id: 'p03-auth-landing',
    shortLabel: 'P03',
    label: 'P03 · Autenticación',
    pageTitle: 'ZENVU — Acceso a tu cuenta',
    group: 'phase4-auth',
  },
  {
    id: 'p03a-login',
    shortLabel: 'P03A',
    label: 'P03A · Iniciar sesión',
    pageTitle: 'ZENVU — Iniciar sesión',
    group: 'phase4-auth',
  },
  {
    id: 'p03b-register',
    shortLabel: 'P03B',
    label: 'P03B · Crear cuenta',
    pageTitle: 'ZENVU — Crear cuenta',
    group: 'phase4-auth',
  },
  {
    id: 'p04-password-recovery',
    shortLabel: 'P04',
    label: 'P04 · Recuperar contraseña',
    pageTitle: 'ZENVU — Recuperar contraseña',
    group: 'phase4-auth',
  },
  {
    id: 'p04b-reset-password',
    shortLabel: 'P04B',
    label: 'P04B · Validar código',
    pageTitle: 'ZENVU — Nueva contraseña',
    group: 'phase4-auth',
  },
] as const;

export const PHASE5_PREVIEW_SCREENS: readonly PreviewScreenOption[] = [
  { id: 'p10-buyer-dashboard', shortLabel: 'P10', label: 'P10 · Panel del comprador', pageTitle: 'ZENVU — Panel del comprador', group: 'phase5-buyer' },
  { id: 'p11-buyer-catalog', shortLabel: 'P11', label: 'P11 · Catálogo comprador', pageTitle: 'ZENVU — Catálogo comprador', group: 'phase5-buyer' },
  { id: 'p11a-buyer-product-detail', shortLabel: 'P11A', label: 'P11A · Detalle de producto', pageTitle: 'ZENVU — Detalle de producto', group: 'phase5-buyer' },
  { id: 'p12-buyer-orders', shortLabel: 'P12', label: 'P12 · Pedidos y compras', pageTitle: 'ZENVU — Mis pedidos', group: 'phase5-buyer' },
] as const;

export const PHASE6_PREVIEW_SCREENS: readonly PreviewScreenOption[] = [
  { id: 'p12a-cart', shortLabel: 'P12A', label: 'P12A · Carrito', pageTitle: 'ZENVU — Tu carrito', group: 'phase6-checkout' },
  { id: 'p12b-checkout', shortLabel: 'P12B', label: 'P12B · Checkout', pageTitle: 'ZENVU — Confirmar compra', group: 'phase6-checkout' },
  { id: 'p12c-payments', shortLabel: 'P12C', label: 'P12C · Pago', pageTitle: 'ZENVU — Pago', group: 'phase6-checkout' },
] as const;

export const PHASE7_PREVIEW_SCREENS: readonly PreviewScreenOption[] = [
  { id: 'p13-favorites', shortLabel: 'P13', label: 'P13 · Favoritos', pageTitle: 'ZENVU — Mis favoritos', group: 'phase7-buyer-postsale' },
  { id: 'p14-reservations', shortLabel: 'P14', label: 'P14 · Reservas', pageTitle: 'ZENVU — Mis reservas', group: 'phase7-buyer-postsale' },
  { id: 'p14a-reservation-payment', shortLabel: 'P14A', label: 'P14A · Abono de reserva', pageTitle: 'ZENVU — Realizar abono', group: 'phase7-buyer-postsale' },
  { id: 'p15-order-tracking', shortLabel: 'P15', label: 'P15 · Seguimiento', pageTitle: 'ZENVU — Seguimiento', group: 'phase7-buyer-postsale' },
  { id: 'p16-history', shortLabel: 'P16', label: 'P16 · Historial', pageTitle: 'ZENVU — Historial', group: 'phase7-buyer-postsale' },
  { id: 'p17-notifications', shortLabel: 'P17', label: 'P17 · Notificaciones', pageTitle: 'ZENVU — Notificaciones', group: 'phase7-buyer-postsale' },
  { id: 'p18-profile', shortLabel: 'P18', label: 'P18 · Mi perfil', pageTitle: 'ZENVU — Mi perfil', group: 'phase7-buyer-postsale' },
  { id: 'p18a-edit-profile', shortLabel: 'P18A', label: 'P18A · Editar perfil', pageTitle: 'ZENVU — Editar datos personales', group: 'phase7-buyer-postsale' },
  { id: 'p19-addresses', shortLabel: 'P19', label: 'P19 · Mis direcciones', pageTitle: 'ZENVU — Mis direcciones', group: 'phase7-buyer-postsale' },
  { id: 'p19a-return', shortLabel: 'P19A', label: 'P19A · Devolver un producto', pageTitle: 'ZENVU — Devolver un producto', group: 'phase7-buyer-postsale' },
] as const;

export const PHASE8_PREVIEW_SCREENS = [
  { id: 'p30-company-dashboard', shortLabel: 'P30', label: 'P30 · Inicio de tienda', pageTitle: 'ZENVU — Inicio de tienda', group: 'phase8-company' },
  { id: 'p31-company-inventory', shortLabel: 'P31', label: 'P31 · Catálogo e inventario', pageTitle: 'ZENVU — Catálogo e inventario', group: 'phase8-company' },
  { id: 'p31a-product-form', shortLabel: 'P31A', label: 'P31A · Registrar producto', pageTitle: 'ZENVU — Registrar producto', group: 'phase8-company' },
  { id: 'p31b-product-media', shortLabel: 'P31B', label: 'P31B · Gestionar multimedia', pageTitle: 'ZENVU — Gestionar multimedia', group: 'phase8-company' },
  { id: 'p31c-stock-control', shortLabel: 'P31C', label: 'P31C · Control de stock', pageTitle: 'ZENVU — Control de stock', group: 'phase8-company' },
  { id: 'p32-company-orders', shortLabel: 'P32', label: 'P32 · Pedidos', pageTitle: 'ZENVU — Pedidos de tu tienda', group: 'phase8-company' },
  { id: 'p32a-order-status', shortLabel: 'P32A', label: 'P32A · Estado del pedido', pageTitle: 'ZENVU — Estado del pedido', group: 'phase8-company' },
  { id: 'p33-company-reservations', shortLabel: 'P33', label: 'P33 · Reservas', pageTitle: 'ZENVU — Reservas de tu tienda', group: 'phase8-company' },
  { id: 'p33a-reservation-rules', shortLabel: 'P33A', label: 'P33A · Condiciones de reserva', pageTitle: 'ZENVU — Condiciones de reserva', group: 'phase8-company' },
  { id: 'p34-promotions-coupons', shortLabel: 'P34', label: 'P34 · Promociones', pageTitle: 'ZENVU — Promociones y cupones', group: 'phase8-company' },
  { id: 'p34a-new-promotion', shortLabel: 'P34A', label: 'P34A · Nueva promoción', pageTitle: 'ZENVU — Nueva promoción', group: 'phase8-company' },
  { id: 'p34b-new-coupon', shortLabel: 'P34B', label: 'P34B · Nuevo cupón', pageTitle: 'ZENVU — Nuevo cupón', group: 'phase8-company' },
  { id: 'p35-order-dispatch', shortLabel: 'P35', label: 'P35 · Despachar pedido', pageTitle: 'ZENVU — Despachar pedido', group: 'phase8-company' },
  { id: 'p35a-tracking-guides', shortLabel: 'P35A', label: 'P35A · Seguimiento y guías', pageTitle: 'ZENVU — Seguimiento y guías', group: 'phase8-company' },
  { id: 'p36-company-profile', shortLabel: 'P36', label: 'P36 · Perfil de la tienda', pageTitle: 'ZENVU — Perfil de la tienda', group: 'phase8-company' },
  { id: 'p36a-store-activation', shortLabel: 'P36A', label: 'P36A · Activar la tienda', pageTitle: 'ZENVU — Activar la tienda', group: 'phase8-company' },
  { id: 'p37-company-returns', shortLabel: 'P37', label: 'P37 · Devoluciones', pageTitle: 'ZENVU — Devoluciones', group: 'phase8-company' },
  { id: 'p38-company-team', shortLabel: 'P38', label: 'P38 · Equipo', pageTitle: 'ZENVU — Equipo', group: 'phase8-company' },
  { id: 'p39-company-account', shortLabel: 'P39', label: 'P39 · Mis datos', pageTitle: 'ZENVU — Mis datos', group: 'phase8-company' },
  { id: 'p39a-company-activity', shortLabel: 'P39A', label: 'P39A · Actividad', pageTitle: 'ZENVU — Actividad', group: 'phase8-company' },
  { id: 'p40-company-branches', shortLabel: 'P40', label: 'P40 · Sucursales', pageTitle: 'ZENVU — Sucursales', group: 'phase8-company' },
  { id: 'p41-company-notifications', shortLabel: 'P41', label: 'P41 · Notificaciones', pageTitle: 'ZENVU — Notificaciones', group: 'phase8-company' },
  { id: 'p42-company-bot', shortLabel: 'P42', label: 'P42 · Bot de ayuda', pageTitle: 'ZENVU — Bot de ayuda', group: 'phase8-company' },
] as const satisfies readonly PreviewScreenOption[];

export const ADMIN_PREVIEW_SCREENS = [
  { id: 'p50-admin-dashboard', shortLabel: 'P50', label: 'P50 · Control global', pageTitle: 'ZENVU — Control global', group: 'phase9-admin' },
  { id: 'p51-admin-companies', shortLabel: 'P51', label: 'P51 · Empresas', pageTitle: 'ZENVU — Empresas', group: 'phase9-admin' },
  { id: 'p51a-company-register', shortLabel: 'P51A', label: 'P51A · Registrar empresa', pageTitle: 'ZENVU — Registrar empresa', group: 'phase9-admin' },
  { id: 'p52-admin-categories', shortLabel: 'P52', label: 'P52 · Categorías', pageTitle: 'ZENVU — Categorías', group: 'phase9-admin' },
  { id: 'p52a-category-organize', shortLabel: 'P52A', label: 'P52A · Organizar categorías', pageTitle: 'ZENVU — Organizar categorías', group: 'phase9-admin' },
  { id: 'p53-admin-access', shortLabel: 'P53', label: 'P53 · Usuarios y roles', pageTitle: 'ZENVU — Usuarios y roles', group: 'phase9-admin' },
  { id: 'p53a-admin-users', shortLabel: 'P53A', label: 'P53A · Usuarios', pageTitle: 'ZENVU — Usuarios', group: 'phase9-admin' },
  { id: 'p53b-admin-roles', shortLabel: 'P53B', label: 'P53B · Roles', pageTitle: 'ZENVU — Roles', group: 'phase9-admin' },
  { id: 'p53c-role-permissions', shortLabel: 'P53C', label: 'P53C · Permisos', pageTitle: 'ZENVU — Permisos', group: 'phase9-admin' },
  { id: 'p54-admin-audit', shortLabel: 'P54', label: 'P54 · Auditoría', pageTitle: 'ZENVU — Auditoría', group: 'phase9-admin' },
  { id: 'p54a-activity-log', shortLabel: 'P54A', label: 'P54A · Registro de actividad', pageTitle: 'ZENVU — Registro de actividad', group: 'phase9-admin' },
  { id: 'p54b-global-settings', shortLabel: 'P54B', label: 'P54B · Configuración global', pageTitle: 'ZENVU — Configuración global', group: 'phase9-admin' },
  { id: 'p55-admin-returns', shortLabel: 'P55', label: 'P55 · Devoluciones objetadas', pageTitle: 'ZENVU — Devoluciones objetadas', group: 'phase9-admin' },
  { id: 'p56-admin-coupons', shortLabel: 'P56', label: 'P56 · Cupones', pageTitle: 'ZENVU — Cupones', group: 'phase9-admin' },
  { id: 'p56a-admin-coupon-form', shortLabel: 'P56A', label: 'P56A · Nuevo cupón', pageTitle: 'ZENVU — Nuevo cupón', group: 'phase9-admin' },
  { id: 'p57-admin-account', shortLabel: 'P57', label: 'P57 · Mis datos', pageTitle: 'ZENVU — Mis datos', group: 'phase9-admin' },
  { id: 'p58-admin-notifications', shortLabel: 'P58', label: 'P58 · Notificaciones', pageTitle: 'ZENVU — Notificaciones', group: 'phase9-admin' },
  { id: 'p59-admin-bot', shortLabel: 'P59', label: 'P59 · Bot de ayuda', pageTitle: 'ZENVU — Bot de ayuda', group: 'phase9-admin' },
] as const satisfies readonly PreviewScreenOption[];

export const PREVIEW_SCREEN_OPTIONS: readonly PreviewScreenOption[] = [
  ...PHASE3_PREVIEW_SCREENS,
  ...PHASE4_PREVIEW_SCREENS,
  ...PHASE5_PREVIEW_SCREENS,
  ...PHASE6_PREVIEW_SCREENS,
  ...PHASE7_PREVIEW_SCREENS,
  ...PHASE8_PREVIEW_SCREENS,
  ...ADMIN_PREVIEW_SCREENS,
] as const;

export const STATE_OPTIONS: readonly {
  readonly id: UiAsyncState;
  readonly label: string;
}[] = [
  { id: 'ideal', label: 'Ideal' },
  { id: 'loading', label: 'Carga' },
  { id: 'empty', label: 'Vacío' },
  { id: 'error', label: 'Error' },
  { id: 'offline', label: 'Sin conexión' },
] as const;

export const DEMO_PRODUCTS = [
  { id: 'prod-laptop-z15', label: 'Laptop Gaming Z15 (Estándar)' },
  {
    id: 'prod-sneakers-blancos',
    label: 'Sneakers taller (Personalizado)',
  },
] as const;

const PREVIEW_SCREEN_ALLOWLIST: ReadonlySet<string> = new Set<string>(
  PREVIEW_SCREEN_OPTIONS.map((item) => item.id),
);

const AUTH_SCREEN_SET: ReadonlySet<PreviewScreenId> = new Set<PreviewScreenId>(
  PHASE4_PREVIEW_SCREENS.map((item) => item.id),
);

const BUYER_SCREEN_SET: ReadonlySet<PreviewScreenId> = new Set<PreviewScreenId>(
  [...PHASE5_PREVIEW_SCREENS, ...PHASE6_PREVIEW_SCREENS, ...PHASE7_PREVIEW_SCREENS].map((item) => item.id),
);

const BUYER_AFTER_SALES_SCREEN_SET: ReadonlySet<BuyerAfterSalesScreenId> = new Set<BuyerAfterSalesScreenId>(PHASE7_PREVIEW_SCREENS.map((item) => item.id as BuyerAfterSalesScreenId));
const COMPANY_SCREEN_SET: ReadonlySet<CompanyPreviewScreenId> = new Set<CompanyPreviewScreenId>(PHASE8_PREVIEW_SCREENS.map((item) => item.id));

/** Determina si una pantalla pertenece al dominio aislado de Fase 4 (Autenticación) */
export function isAuthScreenId(screen: PreviewScreenId): boolean {
  return AUTH_SCREEN_SET.has(screen);
}

/** Determina si la vista activa pertenece al dominio aislado comprador de Fases 5 y 6. */
export function isBuyerScreenId(screen: PreviewScreenId): boolean {
  return BUYER_SCREEN_SET.has(screen);
}

export function isBuyerAfterSalesScreenId(screen: PreviewScreenId): screen is BuyerAfterSalesScreenId {
  return BUYER_AFTER_SALES_SCREEN_SET.has(screen as BuyerAfterSalesScreenId);
}

export function isCompanyScreenId(screen: PreviewScreenId): screen is CompanyPreviewScreenId {
  return COMPANY_SCREEN_SET.has(screen as CompanyPreviewScreenId);
}

const ADMIN_SCREEN_SET: ReadonlySet<AdminPreviewScreenId> = new Set<AdminPreviewScreenId>(ADMIN_PREVIEW_SCREENS.map((item) => item.id));

export function isAdminScreenId(screen: PreviewScreenId): screen is AdminPreviewScreenId {
  return ADMIN_SCREEN_SET.has(screen as AdminPreviewScreenId);
}

/**
 * Resuelve la pantalla inicial en Web validando `?screen=<PreviewScreenId>` contra allowlist exacta.
 * Fallback seguro: siempre `'p01-home'`. Fuera de desarrollo el parámetro se ignora.
 */
export function resolveInitialPreviewScreen(): PreviewScreenId {
  if (!__DEV__ || Platform.OS !== 'web' || typeof window === 'undefined') {
    return 'p01-home';
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('screen');
    if (requested && PREVIEW_SCREEN_ALLOWLIST.has(requested)) {
      return requested as PreviewScreenId;
    }
  } catch {
    // Fallback silencioso a pantalla pública inicial
  }
  return 'p01-home';
}
