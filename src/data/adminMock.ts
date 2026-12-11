import type { BotSettings } from '../types/bot';
import type { AppNotification } from '../types/notification';
import type { PersonalData } from '../types/account';
import type { AdminCoupon } from '../types/admin';
import type { AdminCategory, AdminCompany, AdminEvent, AdminOverview, AdminRole, AdminSession, AdminSettings, AdminUser, AdminReturnCase } from '../types/admin';

// Datos de muestra: no representan empresas ni cifras reales.
export const MOCK_ADMIN_SESSION: AdminSession = { email: 'admin@zenvu.example', role: 'admin' };

export const MOCK_ADMIN_OVERVIEW: AdminOverview = { activeCompanies: 85, users: 1240, alerts: 6, criticalOperations: 18 };

export const MOCK_ADMIN_COMPANIES: readonly AdminCompany[] = [
  { id: 'co-techstore', name: 'TechStore', nit: '901.555.204-1', email: 'ventas@techstore.example', about: 'Computación y accesorios desde Medellín.', status: 'active' },
  { id: 'co-sneakerhead', name: 'SneakerHead Col', nit: '900.123.456-7', email: 'hola@sneakerhead.example', about: 'Tenis de edición limitada desde Bogotá.', status: 'pending' },
  { id: 'co-soaltech', name: 'Soaltech', nit: '900.884.310-5', email: 'admin@soaltech.example', about: 'Equipos de red y soporte desde Cali.', status: 'suspended' },
  { id: 'co-nordica', name: 'Casa Nórdica', nit: '901.207.662-9', email: 'tienda@casanordica.example', about: 'Objetos para el hogar desde Bucaramanga.', status: 'active' },
];

export const MOCK_ADMIN_CATEGORIES: readonly AdminCategory[] = [
  { id: 'cat-phones', name: 'Celulares', parentId: null, products: 0 },
  { id: 'cat-smartphones', name: 'Smartphones', parentId: 'cat-phones', products: 248 },
  { id: 'cat-phone-acc', name: 'Accesorios de celular', parentId: 'cat-phones', products: 64 },
  { id: 'cat-computing', name: 'Computación', parentId: null, products: 0 },
  { id: 'cat-laptops', name: 'Portátiles', parentId: 'cat-computing', products: 190 },
  { id: 'cat-gaming', name: 'Gaming', parentId: null, products: 0 },
  { id: 'cat-consoles', name: 'Consolas', parentId: 'cat-gaming', products: 29 },
  { id: 'cat-controls', name: 'Controles', parentId: 'cat-gaming', products: 58 },
  { id: 'cat-home', name: 'Hogar', parentId: null, products: 41 },
  { id: 'cat-pets', name: 'Mascotas', parentId: null, products: 0 },
];

// `userCount` es el total de la plataforma; la lista de usuarios es solo una muestra.
export const MOCK_ADMIN_ROLES: readonly AdminRole[] = [
  { id: 'role-buyer', name: 'Comprador', base: true, permissions: [], userCount: 1148 },
  { id: 'role-company', name: 'Empresa', base: true, permissions: ['catalog', 'orders'], userCount: 89 },
  { id: 'role-admin', name: 'Administrador', base: true, permissions: ['catalog', 'orders', 'users', 'audit'], userCount: 3 },
];

export const MOCK_ADMIN_USERS: readonly AdminUser[] = [
  { id: 'U-1001', email: 'j.doe@correo.example', roleId: 'role-buyer', blocked: false },
  { id: 'U-1002', email: 'admin@zenvu.example', roleId: 'role-admin', blocked: false },
  { id: 'U-1003', email: 'admin@soaltech.example', roleId: 'role-company', company: 'Soaltech', blocked: true },
  { id: 'U-1004', email: 'camila@correo.example', roleId: 'role-buyer', blocked: false },
];

export const MOCK_ADMIN_EVENTS: readonly AdminEvent[] = [
  { id: 'ev-1', category: 'security', level: 'ok', title: 'Inicio de sesión', detail: 'admin@zenvu.example · IP 190.1.x.x', atIso: '2026-12-10T10:42:00-05:00' },
  { id: 'ev-2', category: 'security', level: 'bad', title: '3 intentos fallidos', detail: 'soporte@soaltech.example · IP 181.4.x.x', atIso: '2026-12-10T09:15:00-05:00' },
  { id: 'ev-3', category: 'system', level: 'ok', title: 'Copia de seguridad', detail: 'Sistema · completada', atIso: '2026-12-10T03:00:00-05:00' },
  { id: 'ev-4', category: 'system', level: 'ok', title: 'Empresa registrada', detail: 'Casa Nórdica · por admin@zenvu.example', atIso: '2026-12-09T16:20:00-05:00' },
  { id: 'ev-5', category: 'system', level: 'warn', title: 'Empresa suspendida', detail: 'Soaltech · por admin@zenvu.example', atIso: '2026-12-09T11:05:00-05:00' },
];

export const MOCK_ADMIN_SETTINGS: AdminSettings = { maintenance: false, platformName: 'ZENVU', sessionMinutes: 30 };

export const MOCK_ADMIN_RETURNS: readonly AdminReturnCase[] = [
  { id: 'case-0079', orderCode: 'ORD-0079', productName: 'Cargador GaN 65 W', storeName: 'TechStore', buyerName: 'Andrés M.', amountCop: 129_000, cause: 'NoRecibido', evidenceName: 'rastreo.pdf', carrier: 'Servientrega', guide: '774120', guideAtIso: '2026-12-04T10:00:00-05:00', deliveredAtIso: '2026-11-27T15:00:00-05:00', status: 'Objetada', resolutionNote: null },
  { id: 'case-0087', orderCode: 'ORD-0087', productName: 'Audífonos Pro X', storeName: 'TechStore', buyerName: 'Laura G.', amountCop: 899_000, cause: 'Usado', evidenceName: 'foto.jpg', carrier: 'Inter Rapidísimo', guide: '000091', guideAtIso: '2026-12-08T10:00:00-05:00', deliveredAtIso: '2026-12-02T15:00:00-05:00', status: 'Objetada', resolutionNote: null },
];

export const MOCK_ADMIN_ACCOUNT: PersonalData = {
  firstName: 'Camila',
  middleName: '',
  lastName: 'Rojas',
  secondLastName: '',
  email: MOCK_ADMIN_SESSION.email,
  phone: '310 555 0199',
};

export const MOCK_ADMIN_COUPONS: readonly AdminCoupon[] = [
  { id: 'coupon-1', code: 'BIENVENIDA-ZENVU', discountType: 'fixed', value: 30_000, minAmountCop: 150_000, usedCount: 240, maxUses: 1000, startsAtIso: '2026-11-01T00:00:00-05:00', endsAtIso: '2027-02-28T23:59:00-05:00', isActive: true },
  { id: 'coupon-2', code: 'NAVIDAD-26', discountType: 'percent', value: 5, minAmountCop: 0, usedCount: 500, maxUses: 500, startsAtIso: '2026-12-01T00:00:00-05:00', endsAtIso: '2026-12-31T23:59:00-05:00', isActive: true },
];

export const MOCK_ADMIN_NOTIFICATIONS: readonly AppNotification[] = [
  { id: 'admin-notice-1', title: 'Empresa por revisar', message: 'SneakerHead Col envió su registro.', createdAtIso: '2026-12-10T09:05:00-05:00', isRead: false },
  { id: 'admin-notice-2', title: 'Devolución objetada', message: 'Hay una tienda y un comprador sin acuerdo.', createdAtIso: '2026-12-09T14:30:00-05:00', isRead: false },
  { id: 'admin-notice-3', title: 'Cupón agotado', message: 'NAVIDAD-26 llegó a sus 500 usos.', createdAtIso: '2026-12-08T19:00:00-05:00', isRead: true },
];

export const MOCK_ADMIN_BOT: BotSettings = {
  enabled: true,
  instructions: '',
  channels: [
    { type: 'Soporte', enabled: true, rules: 'Cuenta, pagos y uso de la plataforma.' },
    { type: 'Ventas', enabled: true, rules: 'Cómo buscar, comprar y reservar.' },
  ],
};
