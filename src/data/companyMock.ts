import type { BotSettings } from '../types/bot';
import type { AppNotification } from '../types/notification';
import type { CompanyBranch } from '../types/company';
import type { PersonalData } from '../types/account';
import type { CompanyActivity } from '../types/company';
import { MOCK_PRODUCTS } from './catalogMock';
import type { CompanyCategoryId, CompanyDashboardData, CompanyImage, CompanyOffer, CompanyOrderSummary, CompanyStoreProfile, CompanyProduct, CompanyReservationRule, CompanySession, StoreActivation, CompanyMember, CompanyReservation, CompanyReturn, CompanyVariant, CompanyDriver, CompanyHub } from '../types/company';

export const MOCK_COMPANY_SESSION: CompanySession = {
  userId: 'demo-company-user',
  tenantId: 'tenant-techstore-demo',
  role: 'company',
  commercialName: 'TechStore',
  verified: true,
};

export const MOCK_COMPANY_CATEGORIES: readonly { readonly id: CompanyCategoryId; readonly label: string }[] = [
  { id: 'laptops', label: 'Laptops' },
  { id: 'audio', label: 'Audio' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'wearables', label: 'Wearables' },
  { id: 'accessories', label: 'Accesorios' },
];

const CATEGORY_IDS: readonly CompanyCategoryId[] = ['laptops', 'audio', 'gaming', 'wearables', 'accessories'];
const CATEGORY_LABELS: Readonly<Record<CompanyCategoryId, string>> = {
  laptops: 'Laptops', audio: 'Audio', gaming: 'Gaming', wearables: 'Wearables', accessories: 'Accesorios',
};

function imageFor(index: number, isPrimary: boolean): CompanyImage {
  const sourceProduct = MOCK_PRODUCTS[index % MOCK_PRODUCTS.length];
  const media = (isPrimary ? undefined : sourceProduct?.media[1]) ?? sourceProduct?.media[0];
  return {
    id: `company-image-${index + 1}-${isPrimary ? 'main' : 'secondary'}`,
    source: media?.source ?? { artwork: 'laptop-z15' },
    alt: `${sourceProduct?.name ?? 'Producto TechStore'}, vista ${isPrimary ? 'principal' : 'secundaria'}`,
    width: media?.width ?? 1200,
    height: media?.height ?? 900,
    isPrimary,
  };
}

// Debe coincidir con las reglas activas de MOCK_COMPANY_RESERVATION_RULES
const RESERVABLE_PRODUCT_IDS: ReadonlySet<string> = new Set(['prod-smartphone-nova', 'prod-tablet-studio', 'prod-smartwatch-minimal']);

// Suman las 16 unidades del producto de muestra
const SNEAKER_VARIANTS: readonly CompanyVariant[] = [
  { id: 'variant-1', color: 'Blanco', size: '38', sku: 'SNK-BL-38', stock: 6, extraPriceCop: 0 },
  { id: 'variant-2', color: 'Blanco', size: '39', sku: 'SNK-BL-39', stock: 6, extraPriceCop: 20_000 },
  { id: 'variant-3', color: 'Negro', size: '40', sku: 'SNK-NG-40', stock: 4, extraPriceCop: 0 },
];

export const MOCK_COMPANY_PRODUCTS: readonly CompanyProduct[] = Array.from({ length: 24 }, (_, index) => {
  const sourceProduct = MOCK_PRODUCTS[index % MOCK_PRODUCTS.length];
  const categoryId = CATEGORY_IDS[index % CATEGORY_IDS.length] ?? 'accessories';
  const stock = index < 3 ? index + 2 : index === 3 ? 0 : 12 + index;
  const name = sourceProduct?.name ?? `Producto TechStore ${index + 1}`;
  const images = [imageFor(index, true), ...(index % 3 === 0 ? [imageFor(index + 12, false)] : [])];
  return {
    id: `company-product-${String(index + 1).padStart(2, '0')}`,
    tenantId: MOCK_COMPANY_SESSION.tenantId,
    name: index < MOCK_PRODUCTS.length ? name : `${name}, edición ${index + 1}`,
    priceCop: sourceProduct?.priceCop ?? 199_000,
    stock,
    categoryId,
    categoryLabel: CATEGORY_LABELS[categoryId],
    description: sourceProduct?.description ?? 'Producto seleccionado por TechStore para su catálogo.',
    reservationEnabled: index < MOCK_PRODUCTS.length && RESERVABLE_PRODUCT_IDS.has(sourceProduct?.id ?? ''),
    isCustom: index === 7,
    tiempoPreparacion: index === 7 ? '5 a 7 días hábiles' : '',
    images,
    updatedAtIso: '2026-12-05T09:00:00-05:00',
    ...(index === 3 ? { isActive: false } : {}),
    ...(index === 4 ? { variants: SNEAKER_VARIANTS } : {}),
  };
});

export const MOCK_COMPANY_MEDIA_LIBRARY: readonly CompanyImage[] = Array.from({ length: 5 }, (_, index) => imageFor(index + 5, index === 0));

function companyOrder(index: number, orderCode: string, status: CompanyOrderSummary['status'], totalCop: number, productId: string, day: string): CompanyOrderSummary {
  const productIndex = Math.max(0, MOCK_PRODUCTS.findIndex((product) => product.id === productId));
  return {
    id: `company-order-${index}`,
    tenantId: MOCK_COMPANY_SESSION.tenantId,
    orderCode,
    customerLabel: `Cliente ${String.fromCharCode(65 + index)}`,
    status,
    totalCop,
    createdAtIso: `2026-12-${day}T10:00:00-05:00`,
    productName: MOCK_PRODUCTS[productIndex]?.name ?? 'Producto TechStore',
    image: imageFor(productIndex, true),
  };
}

export const MOCK_COMPANY_ORDERS: readonly CompanyOrderSummary[] = [
  companyOrder(1, 'ORD-3108', 'Pendiente', 1_249_000, 'prod-smartphone-nova', '09'),
  companyOrder(2, 'ORD-3107', 'En preparación', 899_000, 'prod-audifonos-pro-x', '08'),
  companyOrder(3, 'ORD-3106', 'Pendiente', 429_000, 'prod-smartwatch-minimal', '07'),
  { ...companyOrder(4, 'ORD-3105', 'Enviado', 2_199_000, 'prod-tablet-studio', '05'), dispatch: { method: 'carrier', carrier: 'Servientrega', guide: '000091' } },
  companyOrder(5, 'ORD-3109', 'Pendiente', 189_000, 'prod-cargador-gan', '10'),
  companyOrder(6, 'ORD-3110', 'Pendiente', 4_199_000, 'prod-laptop-z15', '10'),
  companyOrder(7, 'ORD-3104', 'En preparación', 349_000, 'prod-control-gaming', '06'),
];

function reservationRule(productId: string, enabled: boolean, depositCop: number): CompanyReservationRule {
  const productIndex = Math.max(0, MOCK_PRODUCTS.findIndex((product) => product.id === productId));
  return {
    tenantId: MOCK_COMPANY_SESSION.tenantId,
    productId: `company-product-${String(productIndex + 1).padStart(2, '0')}`,
    enabled,
    depositCop,
    conditions: 'El abono aparta una unidad. El saldo se paga antes del envío.',
  };
}

export const MOCK_COMPANY_RESERVATION_RULES: readonly CompanyReservationRule[] = [
  reservationRule('prod-smartphone-nova', true, 200_000),
  reservationRule('prod-tablet-studio', true, 300_000),
  reservationRule('prod-smartwatch-minimal', true, 80_000),
  reservationRule('prod-audifonos-pro-x', false, 150_000),
];

function offer(id: string, kind: CompanyOffer['kind'], title: string, detail: string, endsOn: string, terms: Pick<CompanyOffer, 'discountType' | 'value'> & Partial<CompanyOffer>): CompanyOffer {
  return { id: `offer-${id}`, tenantId: MOCK_COMPANY_SESSION.tenantId, kind, title, detail, endsAtIso: `${endsOn}T23:59:00-05:00`, isActive: true, ...terms };
}

export const MOCK_COMPANY_OFFERS: readonly CompanyOffer[] = [
  offer('general', 'promotion', 'Promoción general 15%', 'En todo el catálogo', '2026-12-31', { discountType: 'percent', value: 15 }),
  offer('promo26', 'coupon', 'ZENVU-PROMO-26', 'Cupón de 10% en tu compra', '2027-01-15', { discountType: 'percent', value: 10, usedCount: 12, maxUses: 100, minAmountCop: 0 }),
  offer('audio', 'promotion', 'Semana del audio 20%', 'Audífonos seleccionados', '2026-12-20', { discountType: 'percent', value: 20, isActive: false }),
  offer('welcome', 'coupon', 'BIENVENIDA-ZENVU', 'Cupón de $ 30.000 en la primera compra', '2027-02-28', { discountType: 'fixed', value: 30_000, usedCount: 48, maxUses: 200, minAmountCop: 150_000 }),
];

export const MOCK_STORE_ACTIVATION: StoreActivation = {
  tenantId: MOCK_COMPANY_SESSION.tenantId,
  nit: '901.234.567-8',
  legalName: 'TechStore S.A.S.',
  identity: 'pending',
  rut: 'pending',
  rutFileName: null,
};

export const MOCK_COMPANY_STORE_PROFILE: CompanyStoreProfile = {
  tenantId: MOCK_COMPANY_SESSION.tenantId,
  name: MOCK_COMPANY_SESSION.commercialName,
  description: 'Tecnología con garantía y envíos a toda Colombia.',
  email: 'ventas@techstore.example',
};

export const MOCK_COMPANY_DRIVERS: readonly CompanyDriver[] = [
  { id: 'driver-1', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Julián Pérez', phone: '301 222 3344', vehicle: 'Moto', plate: 'ABC12D', active: true },
];

export const MOCK_COMPANY_HUBS: readonly CompanyHub[] = [
  { id: 'hub-1', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Bodega Centro' },
  { id: 'hub-2', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Punto Norte' },
];

export const MOCK_COMPANY_CARRIERS: readonly string[] = ['Servientrega', 'Coordinadora', 'Interrapidísimo', 'Envía'];

export const MOCK_COMPANY_DASHBOARD: CompanyDashboardData = {
  kpis: {
    monthlyRevenueCop: 12_500_000,
    pendingOrders: 15,
    lowStockProducts: 3,
    shipments: 8,
    promotions: 4,
    reservations: 23,
  },
  recentOrders: MOCK_COMPANY_ORDERS,
};

export const MOCK_COMPANY_RECEIVED_RESERVATIONS: readonly CompanyReservation[] = [
  { id: 'received-1042', tenantId: MOCK_COMPANY_SESSION.tenantId, code: 'RV-1042', productName: 'Laptop Gaming Z15', buyerName: 'Laura G.', paidCop: 1_260_000, totalCop: 4_214_000, dueAtIso: '2026-12-24T23:59:00-05:00', status: 'Vigente' },
  { id: 'received-1038', tenantId: MOCK_COMPANY_SESSION.tenantId, code: 'RV-1038', productName: 'Smartwatch Minimal', buyerName: 'Andrés M.', paidCop: 650_000, totalCop: 650_000, dueAtIso: '2026-12-01T23:59:00-05:00', status: 'Completada' },
  { id: 'received-1029', tenantId: MOCK_COMPANY_SESSION.tenantId, code: 'RV-1029', productName: 'Tablet Studio', buyerName: 'Paula R.', paidCop: 300_000, totalCop: 1_890_000, dueAtIso: '2026-11-28T23:59:00-05:00', status: 'Cancelada' },
];

export const MOCK_COMPANY_RETURNS: readonly CompanyReturn[] = [
  { id: 'return-2481', tenantId: MOCK_COMPANY_SESSION.tenantId, orderCode: 'ORD-0087', productName: 'Audífonos Pro X', amountCop: 899_000, status: 'Enviada', carrier: 'Inter Rapidísimo', guide: '000091', guideAtIso: '2026-12-08T10:00:00-05:00', cause: null },
  { id: 'return-2466', tenantId: MOCK_COMPANY_SESSION.tenantId, orderCode: 'ORD-0079', productName: 'Cargador GaN 65 W', amountCop: 129_000, status: 'Solicitada', carrier: null, guide: null, guideAtIso: null, cause: null },
  { id: 'return-2440', tenantId: MOCK_COMPANY_SESSION.tenantId, orderCode: 'ORD-0071', productName: 'Control Pro Gaming', amountCop: 349_000, status: 'Rechazada', carrier: 'Servientrega', guide: '000077', guideAtIso: '2026-11-18T09:00:00-05:00', cause: 'Usado', resolutionNote: 'Las fotos muestran golpes que no son de fábrica.' },
];

export const MOCK_COMPANY_TEAM: readonly CompanyMember[] = [
  { id: 'member-1', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Daniela Ríos', email: 'daniela@techstore.example', roles: ['Administrador'], isSelf: true },
  { id: 'member-2', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Camila Torres', email: 'camila@techstore.example', roles: ['Vendedor', 'Soporte'], isSelf: false },
  { id: 'member-3', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Julián Pérez', email: 'julian@techstore.example', roles: ['Logística'], isSelf: false },
];

export const MOCK_COMPANY_ACCOUNT: PersonalData = {
  firstName: 'Daniela',
  middleName: '',
  lastName: 'Ríos',
  secondLastName: '',
  email: 'daniela@techstore.example',
  phone: '300 555 0142',
};

function activity(id: number, kind: CompanyActivity['kind'], title: string, actor: string, at: string): CompanyActivity {
  return { id: `activity-${id}`, tenantId: MOCK_COMPANY_SESSION.tenantId, kind, title, actor, atIso: `${at}:00-05:00` };
}

/** De la más reciente a la más antigua. */
export const MOCK_COMPANY_ACTIVITY: readonly CompanyActivity[] = [
  activity(1, 'orders', 'Enviaste ORD-3105', 'Julián', '2026-12-10T10:42'),
  activity(2, 'products', 'Ocultaste Control Pro Gaming', 'Camila', '2026-12-10T09:15'),
  activity(3, 'orders', 'Entró el pedido ORD-3108', 'Tienda', '2026-12-09T18:03'),
  activity(4, 'offers', 'Creaste el cupón ZENVU-PROMO-26', 'Daniela', '2026-12-09T11:20'),
  activity(5, 'team', 'Cambiaste los roles de Camila Torres', 'Daniela', '2026-12-07T16:30'),
  activity(6, 'products', 'Actualizaste las existencias de Audífonos Pro X', 'Camila', '2026-12-05T14:05'),
  activity(7, 'offers', 'Pausaste Semana del audio 20%', 'Daniela', '2026-12-04T08:50'),
  activity(8, 'orders', 'Pusiste ORD-3104 en preparación', 'Julián', '2026-12-03T17:12'),
];

export const MOCK_COMPANY_BRANCHES: readonly CompanyBranch[] = [
  { id: 'branch-1', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Sede Principal', city: 'Bogotá', address: 'Cra 15 # 93-20', phone: '601 555 0142', isOpen: true },
  { id: 'branch-2', tenantId: MOCK_COMPANY_SESSION.tenantId, name: 'Punto Chapinero', city: 'Bogotá', address: 'Cll 63 # 11-45', phone: '601 555 0188', isOpen: false },
];

export const MOCK_COMPANY_NOTIFICATIONS: readonly AppNotification[] = [
  { id: 'company-notice-1', title: 'Entró el pedido ORD-3110', message: 'Laptop Gaming Z15. Prepáralo cuando el pago esté aprobado.', createdAtIso: '2026-12-10T08:20:00-05:00', isRead: false },
  { id: 'company-notice-2', title: 'Devolución en camino', message: 'ORD-0087: tienes 8 días para aprobarla u objetarla.', createdAtIso: '2026-12-08T10:05:00-05:00', isRead: false },
  { id: 'company-notice-3', title: 'ZENVU resolvió una objeción', message: 'ORD-0071 quedó rechazada.', createdAtIso: '2026-11-20T15:40:00-05:00', isRead: true },
];

export const MOCK_COMPANY_BOT: BotSettings = {
  enabled: true,
  instructions: 'Responde con amabilidad y no prometas plazos que la ficha no diga.',
  channels: [
    { type: 'Soporte', enabled: true, rules: 'Estado del pedido, devoluciones y garantías.' },
    { type: 'Ventas', enabled: false, rules: '' },
  ],
};
