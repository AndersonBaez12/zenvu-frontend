# Arquitectura Técnica — Fase 5: Comprador Núcleo (P10, P11, P11A y P12)

- **Versión del documento:** 1.0.0
- **Alineación normativa:** `Estandares zenvu/ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2.pdf` (Plan Escudo v1.2 §5, RF-86), [ARCHITECTURE.md](ARCHITECTURE.md), [ARCHITECTURE-FASE4-AUTH.md](ARCHITECTURE-FASE4-AUTH.md), WCAG 2.2 AA+, OWASP ASVS, Ley 1480 de 2011, Ley 2439 de 2024, Ley 1581 de 2012 (Habeas Data) y DSA Art. 25
- **Alcance de fase:** 4 pantallas aisladas de Comprador Núcleo (**P10**, **P11**, **P11A**, **P12**), primitivos compartidos en `src/components/buyer/`, contratos TypeScript estrictos (`strict: true`, `0 any`), capa de mock y servicio NestJS-ready en RAM (`src/data/buyerMock.ts`, `src/services/buyerService.ts`), matriz ESLint de 12 pantallas + guardias RBAC/storage, e integración limpia en `src/preview/BuyerPreviewRouter.tsx` y `App.tsx`
- **Stack confirmado:** React Native (`0.83`) + Expo (`~55`) + TypeScript (`~5.9`, `strict: true`, `noUncheckedIndexedAccess: true`) + `react-native-web`

---

## 1. Análisis de Impacto y Bloqueo Estricto de Fases 3 y 4

Antes de crear cualquier archivo de Fase 5 se fija un perímetro de cero regresión sobre todo el código cerrado y auditado en Fases 3 y 4.

### 1.1 Archivos estrictamente bloqueados (0 modificaciones en Fase 5)

| Ruta / Módulo bloqueado | Razón de bloqueo | Cómo se reutiliza o aísla en Fase 5 sin modificarlo |
|---|---|---|
| `src/screens/p01-home/**` | P01 pública cerrada y validada `<= 100dvh` | Intacta; `PreviewSwitcher` conserva el trigger oculto en `p01-home` |
| `src/screens/p02-catalog/**` | P02 catálogo público cerrado | Intacta; P11 implementa sus propios subcomponentes en `src/screens/p11-buyer-catalog/` |
| `src/screens/p02a-product-detail/**` | P02A detalle público cerrado | Intacta; P11A implementa galería, panel compra/reserva y bloque legal propios |
| `src/screens/p03-auth-landing/**` .. `p04b-reset-password/**` | 5 pantallas Auth de Fase 4 cerradas | Intactas; `AuthPreviewRouter.tsx` permanece desacoplado de `BuyerPreviewRouter.tsx` |
| `src/components/auth/**` | Primitivos Auth de Fase 4 cerrados | Intactos; Comprador construye sus propios primitivos en `src/components/buyer/` |
| `src/components/navigation/BottomDock.tsx` | Cápsula flotante móvil cerrada en Fase 3 | Reutilizada tal cual por P10, P11 y P12 en `< 768px` pasando `bagCount={cartSummary.totalItems}` |
| `src/components/ui/AccessibleModal.tsx` | Modal accesible con focus trap y motion cerrado | Reutilizado tal cual por transparencia de scoring (RF-86), reserva con abono (P11A), detalle de pedido (P12), carrito rápido y `PreviewSwitcher` |
| `src/components/ui/SurfaceCard.tsx` | Cristal esmerilado y degradación sólida cerrada | Reutilizado tal cual por tarjetas KPI, pedidos, `BuyerProductCard`, `BuyerHeader` y `BuyerSkeleton` |
| `src/theme/tokens.ts` | Paleta W3C de 4 modos auditada matemáticamente | Todos los módulos Comprador consumen `colors`, `components`, `RADII`, `SPACING` y `TOUCH_TARGETS` sin alterar tokens |
| `src/components/icons/Icons.tsx` | Set de iconos Fase 3 (450 LOC) | Reutilizado para iconos base (`star`, `heart`, `heart-filled`, `shield`, `lock`, `package`, `clock`, `check`, `alert`, `arrow-left`, `arrow-right`, `bag`, `search`, `sliders`, `sort`, `sun`, `moon`, `accessibility`, `wifi-off`, `refresh`, `close`); iconos nuevos viven en `src/components/buyer/BuyerIcons.tsx` |
| `src/utils/storage.ts` | Allowlist cerrada (`themeMode`, `accessibility`) | Intacto; carrito, reservas, pedidos y scoring viven únicamente en RAM |
| `src/components/catalog/ProductCard.tsx` | Tarjeta pública compartida P01/P02 | Intacta; `BuyerProductCard.tsx` compone `SurfaceCard`, `SafeImage`, `Badge`, `ProductFavoriteButton` y `Button` sin `nested-interactive` |
| `src/components/navigation/AppHeader.tsx` y `DesktopHeaderBar.tsx` | Cabecera pública P01/P02/P02A | Intactas; `BuyerHeader.tsx` en `src/components/buyer/` provee navegación de rol Comprador (`Inicio`, `Catálogo`, `Mis pedidos`, bolsa) |

### 1.2 Archivos existentes con extensión mínima y estrictamente aditiva

Solo **7 archivos existentes** (+1 ajuste quirúrgico opcional en `sentenceCase.ts`) se extienden sin romper APIs ni `testID` de Fases 3 y 4:

| Archivo existente | Cambio exacto (aditivo) | LOC estimadas tras cambio |
|---|---|---|
| `src/types/navigation.ts` | Extiende `PreviewScreenId` con 4 IDs de Fase 5 y añade `P10*`, `P11*`, `P11A*`, `P12*ScreenProps` | `~300 LOC` (`< 350`) |
| `src/types/index.ts` | Añade `export * from './buyer';` | `5 LOC` |
| `src/components/index.ts` | Añade `export * from './buyer';` | `17 LOC` |
| `eslint.config.mts` | Amplía `ISOLATED_SCREEN_DIRS` a **12 carpetas**, añade guardia storage en módulos Comprador y bloqueo RBAC contra módulos Empresa/Admin | `~325 LOC` (`< 350`) |
| `src/preview/previewConfig.ts` | Añade `phase5-buyer`, `PHASE5_PREVIEW_SCREENS`, `PREVIEW_SCREEN_GROUPS` e `isBuyerScreenId()` | `~190 LOC` (`< 350`) |
| `src/preview/PreviewSwitcher.tsx` | Renderiza dinámicamente los 3 grupos (`Público · Fase 3`, `Autenticación · Fase 4`, `Comprador · Fase 5`), conserva todos los `testID` y trigger oculto en `p01-home` | `~285 LOC` (`< 350`) |
| `App.tsx` | Agrega rama `isBuyerScreenId(activeScreen)` delegando a `<BuyerPreviewRouter />` (sin tocar `AuthPreviewRouter` ni P01–P02A) | `~308 LOC` (`< 350`) |
| `src/utils/sentenceCase.ts` *(opcional recomendado)* | Pre-limpieza exclusiva para códigos estructurados de pedido/reserva (`/\b(?:ORD\|RES)-\d{4,}\b/g`) sin alterar `OFFICIAL_UPPERCASE_EXCEPTIONS` (v1.2 §2.4) | `~102 LOC` (`< 350`) |

---

## 2. Estructura Exacta de Carpetas y Archivos Nuevos

**Regla dura de modularidad:** 100 % `.ts`/`.tsx`, **todos los archivos nuevos estrictamente `< 350` líneas**, **0 nuevos archivos de imagen** (reutilización íntegra de `.webp` locales de `src/data/catalogMock.ts`, manteniendo `assets/ <= 1.20 MB`).

```text
Frontend Zenvu/
├── docs/
│   ├── ARCHITECTURE.md                                  # [INTACTO] Fase 3
│   ├── ARCHITECTURE-FASE4-AUTH.md                       # [INTACTO] Fase 4
│   └── ARCHITECTURE-FASE5-BUYER-CORE.md                 # [NUEVO] Este documento (P10, P11, P11A, P12)
├── src/
│   ├── types/
│   │   ├── buyer.ts                                     # [NUEVO · ~215 LOC] Contratos estrictos Comprador (RF-86, carrito, pedidos, reservas)
│   │   ├── navigation.ts                                # [EXTENDIDO · ~300 LOC] PreviewScreenId (12) + Props P10, P11, P11A, P12
│   │   └── index.ts                                     # [EXTENDIDO · 5 LOC] Añade export * from './buyer'
│   ├── data/
│   │   ├── catalogMock.ts                               # [INTACTO] Catálogo semilla + activos .webp existentes
│   │   └── buyerMock.ts                                 # [NUEVO · ~235 LOC] Perfil demo buyer (0 PII), scoring RF-86, pedidos ORD-0091+ y reservas
│   ├── services/
│   │   └── buyerService.ts                              # [NUEVO · ~310 LOC] Interfaz BuyerService + MockBuyerService en RAM NestJS-ready
│   ├── components/
│   │   ├── index.ts                                     # [EXTENDIDO · 17 LOC] Añade export * from './buyer'
│   │   └── buyer/                                       # [NUEVO] Primitivos exclusivos del rol Comprador
│   │       ├── BuyerIcons.tsx                           # [NUEVO · ~165 LOC] SVG livianos (cart-plus, truck, receipt, bookmark-check, award, minus, plus, bell, pin-key)
│   │       ├── BuyerHeader.tsx                          # [NUEVO · ~265 LOC] Header único 1 fila (>=768px: Inicio/Catálogo/Pedidos/Bolsa + buscador P11) / móvil 3 zonas (<768px)
│   │       ├── BuyerScoringBadge.tsx                    # [NUEVO · ~195 LOC] Badge 0.00..5.00 + modal transparencia algorítmica RF-86 sobre AccessibleModal
│   │       ├── BuyerProductCard.tsx                     # [NUEVO · ~275 LOC] Tarjeta Comprador con favorito + carrito en nodos hermanos (0 nested-interactive)
│   │       ├── QuantityStepper.tsx                      # [NUEVO · ~155 LOC] Stepper accesible (- / valor tabular / +) >= 44x44, min/max stock
│   │       ├── OrderStatusBadge.tsx                     # [NUEVO · ~120 LOC] Semáforo estado pedido/reserva con icono + texto (nunca solo color)
│   │       ├── BuyerSkeleton.tsx                        # [NUEVO · ~180 LOC] Esqueletos CLS=0 para P10, P11, P11A y P12 (estáticos si reduceMotion)
│   │       ├── BuyerCartModal.tsx                       # [NUEVO · ~215 LOC] Resumen rápido de bolsa en AccessibleModal (subtotal, IVA incluido, envío, total, PIN)
│   │       └── index.ts                                 # [NUEVO · ~35 LOC] Barrel de primitivos Comprador
│   ├── preview/
│   │   ├── previewConfig.ts                             # [EXTENDIDO · ~190 LOC] 3 grupos (Fase 3, Fase 4, Fase 5) + isBuyerScreenId()
│   │   ├── PreviewSwitcher.tsx                          # [EXTENDIDO · ~285 LOC] Render por grupos, trigger oculto en p01-home, testIDs intactos
│   │   ├── AuthPreviewRouter.tsx                        # [INTACTO] Orquestador RAM Fase 4
│   │   └── BuyerPreviewRouter.tsx                       # [NUEVO · ~290 LOC] Estado RAM compartido (carrito, reservas, pedidos, filtros) P10 <-> P11 <-> P11A <-> P12
│   └── screens/                                         # AISLAMIENTO ESTRICTO: 12 carpetas, 0 imports cruzados
│       ├── p01-home/ .. p04b-reset-password/            # [BLOQUEADAS - FASES 3 Y 4]
│       ├── p10-buyer-dashboard/                         # [NUEVO] P10 · Panel principal Comprador (<= 100dvh en desktop)
│       │   ├── P10BuyerDashboardScreen.tsx              # [NUEVO · ~265 LOC]
│       │   ├── components/
│       │   │   ├── BuyerKpiStrip.tsx                    # [NUEVO · ~145 LOC] 4 KPIs clicables (en tránsito, favoritos, reservas, alertas)
│       │   │   ├── BuyerRecentOrdersCard.tsx            # [NUEVO · ~190 LOC] Lista compacta (3 ítems desktop / hasta 5 móvil) con .webp + PIN
│       │   │   └── BuyerQuickActionsCard.tsx            # [NUEVO · ~145 LOC] Accesos directos a P11, P12, carrito activo y reglas RF-86
│       │   └── index.ts                                 # [NUEVO · ~5 LOC] Exporta solo P10BuyerDashboardScreen y su prop type
│       ├── p11-buyer-catalog/                           # [NUEVO] P11 · Catálogo autenticado Comprador
│       │   ├── P11BuyerCatalogScreen.tsx                # [NUEVO · ~285 LOC]
│       │   ├── components/
│       │   │   ├── BuyerCollectionTabs.tsx              # [NUEVO · ~135 LOC] Pestañas recommended | best_sellers | deals | all
│       │   │   ├── BuyerCategoryChips.tsx               # [NUEVO · ~130 LOC] Chips accesibles de categoría sincronizados con catalogMock
│       │   │   └── BuyerCatalogModals.tsx               # [NUEVO · ~225 LOC] Filtros avanzados y ordenamiento sobre AccessibleModal
│       │   └── index.ts                                 # [NUEVO · ~5 LOC]
│       ├── p11a-buyer-product-detail/                   # [NUEVO] P11A · Detalle de producto Comprador (Compra + Reserva)
│       │   ├── P11ABuyerProductDetailScreen.tsx         # [NUEVO · ~275 LOC]
│       │   ├── components/
│       │   │   ├── BuyerProductGallery.tsx              # [NUEVO · ~175 LOC] Galería SafeImage + miniaturas + ProductFavoriteButton
│       │   │   ├── BuyerPurchasePanel.tsx               # [NUEVO · ~250 LOC] Sticky >=768px: precio, stock, QuantityStepper, Agregar, Reservar, aviso PIN
│       │   │   ├── BuyerLegalCard.tsx                   # [NUEVO · ~165 LOC] Ley 1480/2011 y Ley 2439/2024 (vendedor, entrega <=30d, retracto/Art.47)
│       │   │   └── ReservationModal.tsx                 # [NUEVO · ~220 LOC] Modal reserva con abono (20%/80%, condiciones vendedor, 0 patrones oscuros)
│       │   └── index.ts                                 # [NUEVO · ~5 LOC]
│       └── p12-buyer-orders/                            # [NUEVO] P12 · Mis pedidos y reservas
│           ├── P12BuyerOrdersScreen.tsx                 # [NUEVO · ~275 LOC]
│           ├── components/
│           │   ├── BuyerOrderTabs.tsx                   # [NUEVO · ~130 LOC] Pestañas active | history | reservations con conteo tabular
│           │   ├── BuyerOrderCard.tsx                   # [NUEVO · ~215 LOC] Tarjeta pedido con .webp, ORD-0091, America/Bogota, OrderStatusBadge y PIN
│           │   ├── BuyerReservationCard.tsx             # [NUEVO · ~190 LOC] Tarjeta reserva con abono/saldo, vigencia y cancelación controlada
│           │   └── OrderDetailModal.tsx                 # [NUEVO · ~200 LOC] Detalle pedido en AccessibleModal (traza, PIN Plan Escudo, garantía/retracto)
│           └── index.ts                                 # [NUEVO · ~5 LOC]
├── __tests__/
│   ├── unit/
│   │   └── buyerService.test.ts                         # [NUEVO · ~230 LOC] Scoring RF-86, carrito, IVA, PIN >300k, idempotencia y 0 storage
│   ├── screens/
│   │   ├── P10BuyerDashboardScreen.test.tsx             # [NUEVO · ~180 LOC]
│   │   ├── P11BuyerCatalogScreen.test.tsx               # [NUEVO · ~200 LOC]
│   │   ├── P11ABuyerProductDetailScreen.test.tsx        # [NUEVO · ~210 LOC]
│   │   └── P12BuyerOrdersScreen.test.tsx                # [NUEVO · ~195 LOC]
│   └── e2e/
│       └── buyer-fase5.spec.ts                          # [NUEVO · QA] Playwright 5 viewports x 4 modos + axe-core + <=100dvh P10 + 0 nested-interactive
├── App.tsx                                              # [EXTENDIDO · ~308 LOC] Delega Fase 5 a BuyerPreviewRouter
└── eslint.config.mts                                    # [EXTENDIDO · ~325 LOC] 12 carpetas + guardia storage + bloqueo RBAC Empresa/Admin
```

### 2.1 Especificación de Primitivos en `src/components/buyer/`

| Componente | Dependencias reutilizadas (intactas) | Contrato funcional, visual y WCAG 2.2 AA+ |
|---|---|---|
| `BuyerIcons.tsx` | `react-native-svg` | Set liviano de 9 iconos SVG exclusivos de Comprador (`cart-plus`, `truck`, `receipt`, `bookmark-check`, `award`, `minus`, `plus`, `bell`, `pin-key`). Mantiene `Icons.tsx` intacto. |
| `BuyerHeader.tsx` | `SurfaceCard`, `ZenvuLogo`, `Button`, `Icon`, `SearchBar`, `AccessibilityPopover`, `useTheme`, `useResponsive`, `getWebFocusRingStyle` | Renderizado condicional estricto (0 encabezados duplicados): `>= 768px` cabecera única sticky `64px` (`role="banner"`) con navegación `Inicio` (`P10`), `Catálogo` (`P11`), `Mis pedidos` (`P12`), buscador integrado únicamente en `P11`, botón de bolsa con conteo tabular (`>= 44×44`), tema y accesibilidad. `< 768px`: header compacto 3 zonas (en `P10/P11/P12` muestra marca + tema + accesibilidad dejando la bolsa en `BottomDock`; en `P11A` muestra botón volver + título contextual + botón bolsa compacto para `0px` overflow en `320px`). |
| `BuyerScoringBadge.tsx` | `SurfaceCard`, `Button`, `AccessibleModal`, `Icon`, `BuyerIcon`, `TABULAR_NUMS_STYLE` | Muestra calificación `score.toFixed(2)` (`0.00..5.00`, `tabular-nums`), icono `award` y `tierLabel` en formato oración (nunca solo color). Botón independiente `"Cómo se calcula"` (`>= 44×44`) abre `AccessibleModal` con transparencia algorítmica RF-86 (`completedOrdersCount`, `onTimePaymentsRatio`, `disputesCount` y `rulesExplanation`). |
| `BuyerProductCard.tsx` | `SurfaceCard`, `SafeImage`, `Badge`, `Button`, `ProductFavoriteButton`, `Icon`, `BuyerIcon` | Estructura **estrictamente sin `nested-interactive`**: dentro de un único `SurfaceCard`, el `<Pressable>` de apertura de ficha envuelve solo imagen (`SafeImage`), título, rating y precio COP (`tabular-nums`). Como nodos **hermanos** se montan: (1) `Badge` de descuento/personalizado (`pointerEvents="none"`), (2) `ProductFavoriteButton` posicionado arriba a la derecha (`>= 44×44`), y (3) pie de acción `<View>` debajo del `<Pressable>` con `<Button>` `"Agregar"` / `"En bolsa (N)"` (`>= 44×44`, deshabilitado si `stockAvailable === 0` o `offline`). |
| `QuantityStepper.tsx` | `Button`, `BuyerIcon`, `useTheme`, `TABULAR_NUMS_STYLE`, `RADII`, `TOUCH_TARGETS` | Grupo accesible con botones `-` y `+` de `>= 44×44`, lectura central en `tabular-nums` con `aria-live="polite"`, límites `min = 1` y `max = Math.min(stockAvailable, 10)`, deshabilitado en `isSubmitting` u `offline`. |
| `OrderStatusBadge.tsx` | `Badge`, `Icon`, `BuyerIcon`, `useTheme` | Traduce `BuyerOrderStatus` y `BuyerReservationStatus` a pill semántico con **icono + etiqueta en formato oración**: `preparing` (En preparación · `clock`), `in_transit` (En tránsito · `truck`), `delivered` (Entregado · `check`), `cancelled` (Cancelado · `alert`), `pending_deposit` / `active` (Reserva activa · `bookmark-check`). |
| `BuyerSkeleton.tsx` | `SurfaceCard`, `Skeleton`, `RADII`, `SPACING` | 4 layouts estructurales (`dashboard`, `catalog`, `detail`, `orders`) calibrados para `CLS = 0`; estáticos cuando `reduceMotion === true`. |
| `BuyerCartModal.tsx` | `AccessibleModal`, `SafeImage`, `Button`, `QuantityStepper`, `Badge`, `formatCop` | Modal de bolsa activa (en RAM) abierto desde el header de escritorio o desde acciones de P10/P11/P11A. Muestra líneas, `QuantityStepper`, eliminar ítem, desglose transparente (`Subtotal`, `IVA incluido (19%)`, `Envío estimado`, `Total`), aviso de PIN Plan Escudo si `totalCop > 300_000`, y CTA `"Ver mis pedidos"` -> `P12`. |

---

## 3. Reglas ESLint de Aislamiento (12 Carpetas), Storage y RBAC (`eslint.config.mts`)

Para evitar que ESLint 9 flat config sobrescriba reglas cuando dos bloques coinciden en el mismo `files`, **toda regla `no-restricted-imports`, `no-restricted-globals` y `no-restricted-syntax` de una carpeta de pantalla se fusiona dentro del mismo objeto en `screenIsolationConfigs`**.

```ts
const ISOLATED_SCREEN_DIRS = [
  'p01-home',
  'p02-catalog',
  'p02a-product-detail',
  'p03-auth-landing',
  'p03a-login',
  'p03b-register',
  'p04-password-recovery',
  'p04b-reset-password',
  'p10-buyer-dashboard',
  'p11-buyer-catalog',
  'p11a-buyer-product-detail',
  'p12-buyer-orders',
] as const;

const AUTH_SCREEN_DIRS = new Set<string>([
  'p03-auth-landing',
  'p03a-login',
  'p03b-register',
  'p04-password-recovery',
  'p04b-reset-password',
]);

const BUYER_SCREEN_DIRS = new Set<string>([
  'p10-buyer-dashboard',
  'p11-buyer-catalog',
  'p11a-buyer-product-detail',
  'p12-buyer-orders',
]);

const SENSITIVE_STORAGE_MEMBER_RULE = {
  selector:
    'MemberExpression[property.name=/^(localStorage|sessionStorage|indexedDB|cookie)$/]',
  message:
    'Prohibido acceder a localStorage, sessionStorage, indexedDB o cookie en módulos Auth y Comprador (OWASP ASVS y Ley 1581).',
};

const SENSITIVE_STORAGE_RESTRICTED_PATHS = [
  {
    name: '@react-native-async-storage/async-storage',
    message:
      'Prohibido usar AsyncStorage en módulos Auth o Comprador. El estado de sesión, carrito, reservas y pedidos vive solo en RAM.',
  },
];

const SENSITIVE_STORAGE_RESTRICTED_PATTERNS = [
  {
    group: [
      '**/utils/storage*',
      '../utils/storage*',
      '../../utils/storage*',
      '../../../utils/storage*',
    ],
    message:
      'Prohibido escribir en utils/storage desde Auth o Comprador (allowlist cerrada solo a tema y accesibilidad).',
  },
];

const SENSITIVE_STORAGE_RESTRICTED_GLOBALS = [
  {
    name: 'localStorage',
    message: 'Prohibido usar localStorage en módulos Auth/Comprador (OWASP ASVS y Ley 1581).',
  },
  {
    name: 'sessionStorage',
    message: 'Prohibido usar sessionStorage en módulos Auth/Comprador; usa estado volátil en RAM.',
  },
  {
    name: 'indexedDB',
    message: 'Prohibido usar indexedDB en módulos Auth/Comprador; cero persistencia local sensible.',
  },
];

/** Bloqueo RBAC: ningún módulo de Comprador puede importar pantallas, componentes, servicios ni tipos de Empresa o Admin */
const BUYER_RBAC_FORBIDDEN_PATTERNS = [
  {
    group: [
      '**/screens/p2*',
      '**/screens/p3*',
      '**/screens/seller*',
      '**/screens/company*',
      '**/screens/admin*',
      '**/components/seller*',
      '**/components/company*',
      '**/components/admin*',
      '**/services/seller*',
      '**/services/company*',
      '**/services/admin*',
      '**/types/seller*',
      '**/types/company*',
      '**/types/admin*',
      '**/data/seller*',
      '**/data/company*',
      '**/data/admin*',
    ],
    message:
      'Aislamiento RBAC estricto: los módulos del rol Comprador no pueden importar artefactos de Empresa ni Administrador.',
  },
];
```

Aplicación sobre los módulos de Comprador:
1. **`screenIsolationConfigs` (12 entradas):** Para cada carpeta en `BUYER_SCREEN_DIRS`, fusiona en un solo bloque: `crossScreenPattern` (las otras 11 carpetas) + `SENSITIVE_STORAGE_RESTRICTED_PATTERNS` + `BUYER_RBAC_FORBIDDEN_PATTERNS` + `SENSITIVE_STORAGE_RESTRICTED_PATHS` + `SENSITIVE_STORAGE_RESTRICTED_GLOBALS` + `UI_UPPERCASE_SYNTAX_RULES` + `SENSITIVE_STORAGE_MEMBER_RULE`.
2. **`buyerSharedGuardConfig`:** Cubre `src/components/buyer/**/*.{ts,tsx}`, `src/services/buyerService.ts` y `src/data/buyerMock.ts` bloqueando storage sensible, RBAC Empresa/Admin e importaciones desde `src/screens/p*`.
3. **`buyerRouterGuardConfig`:** Cubre `src/preview/BuyerPreviewRouter.tsx` bloqueando storage sensible y RBAC Empresa/Admin (permitiendo orquestar exclusivamente `p10-*`, `p11-*`, `p11a-*`, `p12-*`).

---

## 4. Contratos TypeScript Estrictos (`strict: true`, `0 any`)

### 4.1 Tipos del Dominio Comprador (`src/types/buyer.ts`)

```ts
import type { CatalogFilters, Product, ProductMedia } from './domain';

/** Umbral normativo Plan Escudo ZENVU v1.2 §5: entregas > $ 300.000 COP exigen PIN de entrega */
export const DELIVERY_PIN_THRESHOLD_COP = 300_000 as const;

/** Porcentaje estándar de abono para reservas controladas (20 % transparente) */
export const DEFAULT_RESERVATION_DEPOSIT_RATIO = 0.2 as const;

/** Tope de unidades por referencia en carrito para prevenir abusos en cliente */
export const MAX_CART_ITEM_QUANTITY = 10 as const;

/** Regla pura determinista Plan Escudo v1.2 §5 */
export function requiresDeliveryPinForTotal(totalCop: number): boolean {
  return Number.isFinite(totalCop) && totalCop > DELIVERY_PIN_THRESHOLD_COP;
}

/** Perfil autenticado reducido del rol Comprador (0 PII sensible: sin cédula, teléfono ni dirección exacta) */
export interface BuyerProfilePreview {
  readonly id: string;
  readonly role: 'buyer';
  readonly firstName: string;
  readonly displayName: string;
  readonly city: string;
  readonly verifiedEmail: boolean;
}

/**
 * Resumen de reputación del Comprador (RF-86 + transparencia algorítmica).
 * - `score`: rango cerrado 0.00..5.00 renderizado con 2 decimales y `tabular-nums`.
 * - `onTimePaymentsRatio`: proporción normalizada 0..1 (ej. 0.98 => 98%).
 * - `rulesExplanation`: factores explicables en formato oración es-CO sin criterios opacos.
 */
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

/** Estado agregado para P10 · Panel Comprador (recentOrders acotado a 3–5 ítems) */
export interface BuyerDashboardSummary {
  readonly greeting: string;
  readonly profile: BuyerProfilePreview;
  readonly scoring: BuyerScoringSummary;
  readonly kpis: BuyerDashboardKpis;
  readonly recentOrders: readonly BuyerOrderSummary[];
}

/** Colecciones curadas de P11 · Catálogo Comprador */
export type BuyerCatalogTab =
  | 'recommended'
  | 'best_sellers'
  | 'deals'
  | 'all';

/** Extensión aditiva de CatalogFilters para P11 sin modificar src/types/domain.ts */
export interface BuyerCatalogFilters extends CatalogFilters {
  readonly collectionTab: BuyerCatalogTab;
}

export interface CartItem {
  readonly productId: string;
  readonly product: Product;
  readonly quantity: number;
  readonly lineTotalCop: number;
  readonly addedAtIso: string;
}

/**
 * Resumen de bolsa en memoria (Ley 1480/2011 y DSA Art. 25):
 * - Los precios minoristas de Colombia tienen IVA incluido (`includesIva: true`);
 *   `estimatedVatCop` desglosa el 19 % incluido sin inflar `totalCop`.
 * - `requiresDeliveryPin` se deriva automáticamente de `totalCop > 300_000`.
 */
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

export type BuyerOrderStatus =
  | 'preparing'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export type BuyerOrderTab = 'active' | 'history' | 'reservations';

export interface BuyerOrderItemSummary {
  readonly productId: string;
  readonly productName: string;
  readonly quantity: number;
  readonly unitPriceCop: number;
  readonly thumbnail: ProductMedia;
}

/**
 * Resumen de pedido del Comprador para P10 y P12.
 * - `orderCode`: código estructurado tipo `ORD-0091`.
 * - `thumbnail`: activo `.webp` existente reutilizado de `catalogMock.ts`.
 * - `createdAtIso`: marca ISO 8601 en zona `America/Bogota` (`-05:00`).
 * - `requiresDeliveryPin`: invariante `totalCop > 300_000` (Plan Escudo v1.2 §5).
 */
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
}

/** Payload de solicitud de reserva con abono desde P11A */
export interface ReservationRequestPayload {
  readonly productId: string;
  readonly quantity: number;
  readonly depositCop: number;
  readonly remainingCop: number;
  readonly sellerConditions: string;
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
  readonly remainingCop: number;
  readonly sellerConditions: string;
  readonly createdAtIso: string;
  readonly expiresAtIso: string;
  readonly status: BuyerReservationStatus;
  readonly requiresDeliveryPin: boolean;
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
```

### 4.2 Extensión Aditiva de `src/types/navigation.ts`

Los contratos de Fases 3 y 4 permanecen 100 % intactos. Se amplía `PreviewScreenId` y se incorporan las 4 interfaces puras y desacopladas:

```ts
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
  | 'p12-buyer-orders';

export type BuyerNavDestination = 'dashboard' | 'catalog' | 'orders';

/** P10 · Panel principal de Comprador (src/screens/p10-buyer-dashboard/) */
export interface P10BuyerDashboardScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly summary: BuyerDashboardSummary | null;
  readonly cartSummary: CartSummary;
  readonly bannerNotice?: BuyerBannerNotice | null;
  readonly activeDockTab?: DockTabId;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onSelectOrder: (orderId: string) => void;
  readonly onOpenOrdersTab: (tab: BuyerOrderTab) => void;
  readonly onOpenCart: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

/** P11 · Catálogo autenticado de Comprador (src/screens/p11-buyer-catalog/) */
export interface P11BuyerCatalogScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly products: readonly Product[];
  readonly totalCount: number;
  readonly categories: readonly Category[];
  readonly filters: BuyerCatalogFilters;
  readonly favoriteProductIds: readonly string[];
  readonly cartSummary: CartSummary;
  readonly isSubmittingProductId?: string | null;
  readonly bannerNotice?: BuyerBannerNotice | null;
  readonly activeDockTab?: DockTabId;
  readonly onFiltersChange: (nextFilters: BuyerCatalogFilters) => void;
  readonly onResetFilters: () => void;
  readonly onSelectProduct: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onAddToCart: (productId: string) => Promise<void> | void;
  readonly onOpenCart: () => void;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}

/** P11A · Detalle de producto · Comprador (src/screens/p11a-buyer-product-detail/) */
export interface P11ABuyerProductDetailScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly product: Product | null;
  readonly isFavorite: boolean;
  readonly cartQuantityForProduct: number;
  readonly cartSummary: CartSummary;
  readonly isSubmittingCart?: boolean;
  readonly isSubmittingReservation?: boolean;
  readonly bannerNotice?: BuyerBannerNotice | null;
  readonly onBack: () => void;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onAddToCart: (
    productId: string,
    quantity: number,
  ) => Promise<boolean> | boolean;
  readonly onCreateReservation: (
    payload: ReservationRequestPayload,
  ) => Promise<boolean> | boolean;
  readonly onOpenCart: () => void;
  readonly onOpenReservations: () => void;
  readonly onRetry: () => void;
}

/** P12 · Mis pedidos y reservas (src/screens/p12-buyer-orders/) */
export interface P12BuyerOrdersScreenProps {
  readonly uiState: UiAsyncState;
  readonly errorInfo?: UiErrorInfo;
  readonly activeTab: BuyerOrderTab;
  readonly orders: readonly BuyerOrderSummary[];
  readonly reservations: readonly BuyerReservationSummary[];
  readonly cartSummary: CartSummary;
  readonly initialOrderId?: string | null;
  readonly isSubmittingActionId?: string | null;
  readonly bannerNotice?: BuyerBannerNotice | null;
  readonly activeDockTab?: DockTabId;
  readonly onTabChange: (tab: BuyerOrderTab) => void;
  readonly onSelectProduct: (productId: string) => void;
  readonly onCancelReservation: (
    reservationId: string,
  ) => Promise<boolean> | boolean;
  readonly onExploreCatalog: () => void;
  readonly onOpenCart: () => void;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onRetry: () => void;
}
```

---

## 5. Datos Mock (`src/data/buyerMock.ts`) y Servicio NestJS-Ready (`src/services/buyerService.ts`)

### 5.1 Datos Semilla de Comprador (`src/data/buyerMock.ts`)

Reutiliza `MOCK_PRODUCTS` de `src/data/catalogMock.ts` (cero duplicación de productos y **0 bytes de nuevas imágenes**) con **cero PII real** (sin cédulas, correos planos, teléfonos, direcciones domiciliarias, tarjetas ni PIN reales):

- **Perfil demo (`MOCK_BUYER_PROFILE`):** `{ id: 'buyer-demo-01', role: 'buyer', firstName: 'Camila', displayName: 'Camila Rojas', city: 'Bogotá D.C.', verifiedEmail: true }`.
- **Scoring RF-86 (`MOCK_BUYER_SCORING`):** `score: 4.85`, `tierLabel: 'Comprador confiable'`, `completedOrdersCount: 14`, `onTimePaymentsRatio: 0.98`, `disputesCount: 0`, `rulesExplanation`: 4 reglas transparentes en formato oración (puntualidad de pagos, entregas recibidas sin novedades, bajo índice de disputas injustificadas y derecho a revisión humana).
- **Pedidos semilla (`MOCK_BUYER_ORDERS` — 4 ítems cubriendo los 4 estados y ambos lados del umbral `$ 300.000`):**
  1. `ORD-0091` — `prod-laptop-z15` (`laptop-z15.webp`), `status: 'in_transit'`, `totalCop: 4_199_000`, `requiresDeliveryPin: true` (`> 300_000`), `2026-12-03T14:20:00-05:00`, `TecnoAndes S.A.S.` (`verified: true`).
  2. `ORD-0088` — `prod-sneakers-blancos` (`sneakers-blancos.webp`), `status: 'preparing'`, `totalCop: 429_000`, `requiresDeliveryPin: true`, `isPersonalizedOrder: true` (aviso Art. 47 num. 3 + preparación `5 a 7 días hábiles`), `2026-12-04T09:15:00-05:00`, `Taller Albor Calzado S.A.S.`.
  3. `ORD-0082` — `prod-cargador-gan` (`cargador-gan.webp`), `status: 'delivered'`, `totalCop: 189_900`, `requiresDeliveryPin: false` (`<= 300_000`), `2026-11-21T16:40:00-05:00`, `Energía Pura Accesorios S.A.S.`.
  4. `ORD-0076` — `prod-control-pro-gaming` (`control-gaming.webp`), `status: 'cancelled'`, `totalCop: 373_900`, `requiresDeliveryPin: true`, `2026-11-12T11:05:00-05:00`, `Arena Sur Periféricos S.A.S.`.
- **Reserva semilla (`MOCK_BUYER_RESERVATIONS`):**
  1. `RES-0014` — `prod-audifonos-pro-x` (`audifonos-pro-x.webp`), `quantity: 1`, `totalCop: 899_000`, `depositCop: 179_800` (20 %), `remainingCop: 719_200` (80 %), `status: 'active'`, `requiresDeliveryPin: true`, vigencia 7 días calendario en `America/Bogota`, condiciones claras del vendedor `Sonora Estudio Colombia S.A.S.`.

### 5.2 Contrato de Servicio NestJS-Ready (`src/services/buyerService.ts`)

```ts
export const BUYER_API_ENDPOINTS = {
  dashboard: '/api/v1/buyer/dashboard',
  catalog: '/api/v1/buyer/catalog',
  productDetail: '/api/v1/buyer/catalog/:id',
  cart: '/api/v1/buyer/cart',
  cartItems: '/api/v1/buyer/cart/items',
  orders: '/api/v1/buyer/orders',
  reservations: '/api/v1/buyer/reservations',
} as const;

export interface BuyerService {
  getDashboardSummary(
    favoriteIds: readonly string[],
    signal?: AbortSignal,
  ): Promise<BuyerResult<BuyerDashboardSummary>>;
  listCatalogProducts(
    filters: BuyerCatalogFilters,
    page?: number,
    pageSize?: number,
    signal?: AbortSignal,
  ): Promise<BuyerResult<PaginatedResult<Product>>>;
  getProductDetail(
    productId: string,
    signal?: AbortSignal,
  ): Promise<BuyerResult<Product>>;
  getCart(signal?: AbortSignal): Promise<BuyerResult<CartSummary>>;
  addToCart(
    productId: string,
    quantity: number,
    idempotencyKey?: string,
    signal?: AbortSignal,
  ): Promise<BuyerResult<CartSummary>>;
  updateCartItemQuantity(
    productId: string,
    quantity: number,
    signal?: AbortSignal,
  ): Promise<BuyerResult<CartSummary>>;
  removeCartItem(
    productId: string,
    signal?: AbortSignal,
  ): Promise<BuyerResult<CartSummary>>;
  listOrders(
    tab?: Exclude<BuyerOrderTab, 'reservations'>,
    signal?: AbortSignal,
  ): Promise<BuyerResult<readonly BuyerOrderSummary[]>>;
  listReservations(
    signal?: AbortSignal,
  ): Promise<BuyerResult<readonly BuyerReservationSummary[]>>;
  createReservation(
    payload: ReservationRequestPayload,
    idempotencyKey?: string,
    signal?: AbortSignal,
  ): Promise<BuyerResult<BuyerReservationSummary>>;
  cancelReservation(
    reservationId: string,
    signal?: AbortSignal,
  ): Promise<BuyerResult<BuyerReservationSummary>>;
}
```

**Invariantes de negocio, idempotencia y seguridad de `MockBuyerService`:**

1. **Estado 100 % en RAM:** `cartMap`, `orders`, `reservations` e `idempotencyCache` viven como campos privados de instancia en memoria. Cero llamadas a `storage.ts`, `AsyncStorage`, `localStorage`, `sessionStorage`, `indexedDB` ni cookies.
2. **Idempotencia en mutaciones (`addToCart`, `createReservation`):** Si llega el mismo `idempotencyKey` (ej. reintento o doble pulsación), retorna la respuesta previa cacheada en RAM sin duplicar unidades ni crear dos reservas. En producción con NestJS se envía como cabecera `Idempotency-Key`.
3. **Cálculo determinista de `CartSummary` (Ley 1480/2011):**
   - `subtotalCop = sum(product.priceCop * quantity)` (enteros COP).
   - Para ítems con `includesIva === true`: `estimatedVatCop += Math.round((lineTotal * 19) / 119)` (desglose informativo del IVA incluido, sin recargos ocultos). Para un futuro ítem `includesIva === false`: `vat = Math.round(lineTotal * 0.19)` se suma a `totalCop`.
   - `estimatedShippingCop = sum(shippingCostCop ?? 0)`; si algún ítem tiene `shippingCostCop === null`, marca `hasPendingShippingQuote = true` (transparente antes de pagar).
   - `totalCop = subtotalCop + estimatedShippingCop` (cuando todo tiene IVA incluido) y `requiresDeliveryPin = requiresDeliveryPinForTotal(totalCop)` (`totalCop > 300_000`).
4. **Validación defensiva en reserva (`createReservation`):** Verifica stock disponible (`quantity >= 1 && quantity <= product.stockAvailable`), exactitud aritmética (`depositCop > 0`, `remainingCop >= 0`, `depositCop + remainingCop === product.priceCop * quantity`) y `sellerConditions.trim().length > 0`.
5. **Filtrado de colecciones P11 (`filterBuyerCatalogProducts`):** Compone `filterAndSortProducts` de `catalogService.ts` añadiendo el criterio de `collectionTab`:
   - `'recommended'`: `isFeatured` ordenados por `rating` descendente.
   - `'best_sellers'`: ordenados por `reviewCount` descendente.
   - `'deals'`: `(discountPercent ?? 0) > 0` ordenados por `discountPercent` descendente.
   - `'all'`: catálogo completo filtrado por `CatalogFilters`.

---

## 6. Integración Limpia en `src/preview/` y `App.tsx`

### 6.1 `src/preview/previewConfig.ts` y `src/preview/PreviewSwitcher.tsx`

Se añade el tercer grupo sin tocar los grupos ni `testID` existentes de Fases 3 y 4:

| Grupo en modal | Pantallas | `shortLabel` | `document.title` en Web |
|---|---|---|---|
| **Público · Fase 3** *(intacto)* | `p01-home`, `p02-catalog`, `p02a-product-detail` | `P01`, `P02`, `P02A` | Títulos existentes |
| **Autenticación · Fase 4** *(intacto)* | `p03-auth-landing` .. `p04b-reset-password` | `P03` .. `P04B` | Títulos existentes |
| **Comprador · Fase 5** *(nuevo)* | `p10-buyer-dashboard`, `p11-buyer-catalog`, `p11a-buyer-product-detail`, `p12-buyer-orders` | `P10`, `P11`, `P11A`, `P12` | `ZENVU — Panel del comprador`, `ZENVU — Catálogo comprador`, `ZENVU — Detalle de producto`, `ZENVU — Mis pedidos` |

**Invariantes obligatorios de `PreviewSwitcher.tsx`:**
- El trigger flotante (`testID="preview-switcher-trigger"`) permanece **oculto cuando `activeScreen === 'p01-home'`**.
- En móvil (`< 768px`): para `P10`, `P11` y `P12` (que montan `BottomDock`), el trigger se ubica arriba a la izquierda (`top: max(14, insets.top + 12), left: 58/64`) evitando colisión con el dock; para `P11A` (sin `BottomDock`), el trigger se ubica abajo a la derecha (`bottom: max(12, insets.bottom + 12), right: 12`) evitando solapar el título contextual en `320×568`.
- `PREVIEW_SCREEN_ALLOWLIST` deriva automáticamente de `PREVIEW_SCREEN_OPTIONS`, habilitando deep-linking seguro por `?screen=p10-buyer-dashboard`, `?screen=p11-buyer-catalog`, `?screen=p11a-buyer-product-detail` y `?screen=p12-buyer-orders` para pruebas E2E.
- Se conservan intactos los `testID` `preview-screen-*`, `preview-state-*` y `preview-product-*`.

### 6.2 `src/preview/BuyerPreviewRouter.tsx` y `App.tsx`

- **`App.tsx` (`~308 LOC < 350`):** Importa `BuyerPreviewRouter` e `isBuyerScreenId`. Cuando `isBuyerScreenId(activeScreen)` es `true`, renderiza `<BuyerPreviewRouter activeScreen={activeScreen} uiState={uiState} favoriteIds={favoriteIds} onToggleFavorite={handleToggleFavorite} onSelectScreen={setActiveScreen} onRetry={handleRetry} />`. `AuthPreviewRouter` y P01–P02A no se alteran.
- **`BuyerPreviewRouter.tsx` (`~290 LOC < 350`):**
  - Instancia `useMemo(() => new MockBuyerService(), [])` y sincroniza en RAM: `dashboardSummary`, `cartSummary`, `orders`, `reservations`, `buyerFilters` (`DEFAULT_BUYER_CATALOG_FILTERS`), `selectedBuyerProductId` (`'prod-laptop-z15'`), `ordersTab` (`'active'`), `selectedOrderId`, `cartModalOpen` y `bannerNotice`.
  - Navegación fluida sin acoplar pantallas:
    - `P10 -> P11` (botón explorar / tab catálogo), `P10 -> P12` (KPI en tránsito / KPI reservas / clic en pedido reciente / `"Ver todos"`).
    - `P11 -> P11A` (clic en tarjeta), `P11 -> Carrito` (botón `"Agregar"` actualiza `cartSummary` y `BottomDock bagCount` en vivo).
    - `P11A -> P11` (`onBack`), `P11A -> P12 (tab reservations)` al crear una reserva con abono.
    - `P12 -> P11A` (clic `"Ver producto"` o `"Volver a comprar"`), `P12 -> P11` (CTA estado vacío).
  - Mapeo coherente del `BottomDock` (`< 768px`, sin modificar `BottomDock.tsx`): `home -> p10-buyer-dashboard`, `categories | zenvu -> p11-buyer-catalog`, `bag -> p12-buyer-orders`, `profile -> p10-buyer-dashboard` (cero botones muertos).

---

## 7. Presupuesto `<= 100dvh` en P10 Escritorio, Pruebas y ADRs

### 7.1 Presupuesto `<= 100dvh` para P10 (`1280×800` y `1440×900`)

Cuando `responsive.fitDesktopViewport === true` (`width >= 1280 && height >= 760 && fontScaleMultiplier === 1`), P10 activa su disposición compacta en escritorio para garantizar `scrollHeight <= innerHeight + 4`:

| Bloque en P10 (`1280×800` / `1440×900`) | Altura calibrada | Notas técnicas |
|---|---|---|
| `BuyerHeader` (cabecera única 1 fila) | `64px` | Sticky, `0` segundo header, `0 BottomDock` |
| Padding vertical de `ScreenContainer` | `32px` | `16px` superior + `16px` inferior |
| Cabecera bienvenida + perfil `role: 'buyer'` + `BuyerScoringBadge` (`<h1>` único) | `104px` | Una sola fila horizontal en `SurfaceCard` |
| `BuyerKpiStrip` (4 columnas: En tránsito, Favoritos, Reservas, Alertas) | `96px` | Altura uniforme, `tabular-nums`, clicables |
| Grilla asimétrica 2 columnas (`62% / 38%`): `BuyerRecentOrdersCard` (3 filas compactas `76px` + cabecera) / `BuyerQuickActionsCard` + resumen bolsa | `316px` | Máximo 3 pedidos visibles en compacto (`"Ver todos"` lleva a P12) |
| Separaciones verticales (`2 × 16px`) | `32px` | Ritmo constante `SPACING[4]` |
| **Total estimado P10 escritorio** | **`~644px`** | **`156px` libres en `1280×800` y `256px` libres en `1440×900`** |

> **Degradación fluida:** Si `fontScaleMultiplier > 1` (hasta `200%`), `height < 760` o `width < 1280` (`320×568`, `390×844`, `768×1024`), P10 desactiva el modo compacto y fluye con `ScrollView`, grilla KPI `2×2` y `0px` de overflow horizontal.

### 7.2 Plan de Pruebas Unitarias, Componentes, Seguridad y QA Playwright

1. **Pruebas unitarias (`__tests__/unit/buyerService.test.ts`):**
   - `requiresDeliveryPinForTotal`: `300_000 -> false`, `300_001 -> true`, `4_199_000 -> true`, `189_900 -> false`.
   - `CartSummary`: cálculo exacto de `subtotalCop`, `estimatedVatCop` (19 % incluido sin inflar total), `estimatedShippingCop`, `totalCop` y `requiresDeliveryPin`.
   - Idempotencia de `addToCart` y `createReservation` con el mismo `idempotencyKey`.
   - Validaciones de stock, cancelación de reserva y actualización inmediata de `pendingReservationsCount` en `getDashboardSummary`.
   - Scoring RF-86 en rango `0.00..5.00`, `rulesExplanation.length >= 3` y formato oración (`isValidSentenceCase`) en todos los textos y mensajes de error de `buyerMock.ts` y `buyerService.ts`.
   - Aserción de seguridad: `0` llamadas a `AsyncStorage.setItem` / `localStorage.setItem` / `sessionStorage.setItem`.
2. **Pruebas de pantallas (`__tests__/screens/P10*` .. `P12*`):**
   - **P10:** 5 estados `UiAsyncState`, `<h1>` único, apertura/cierre con retorno de foco del modal RF-86 (`BuyerScoringBadge`), clic en los 4 KPIs y pedidos recientes, ausencia de `BottomDock` en `>= 768px`.
   - **P11:** cambio de `BuyerCatalogTab`, chips de categoría, búsqueda única en desktop (`>= 768px`), botón `"Agregar"` en `BuyerProductCard` sin disparar `onSelectProduct`, favorito aislado y 5 estados UI.
   - **P11A:** ausencia total de `BottomDock`, cumplimiento Ley 1480/2439 (retracto 5 días / 15 días reembolso y excepción Art. 47 num. 3 en `prod-sneakers-blancos`), `QuantityStepper` acotado al stock, anti-doble-envío al agregar y flujo completo de `ReservationModal` (abono 20 %, saldo 80 %, condiciones).
   - **P12:** 3 pestañas (`Activos`, `Historial`, `Reservas`), orden `ORD-0091` con badge PIN Plan Escudo vs `ORD-0082` sin PIN, apertura de `OrderDetailModal`, cancelación controlada de reserva `RES-0014` y estado vacío con CTA hacia P11.
3. **Puertas locales obligatorias (exit code `0`):**
   - `npm run typecheck` (`0` errores, `0 any`)
   - `npm run lint` (`0` errores, `0` warnings; valida 12 carpetas aisladas + storage + RBAC)
   - `npm run test` (100 % verde Fases 3 + 4 + 5)
   - `npm run build:web && npm run check:budgets` (`dist/` limpio y `assets/ <= 1.20 MB`)
4. **Auditoría de seguridad (`elena-seguridad`):**
   - Verificar `0` PII real, `0` PINs en texto plano, `0` secretos en `src/` y `dist/`, `0` escrituras en `localStorage`/`sessionStorage`/`indexedDB`/`cookie`/`AsyncStorage`, bloqueo RBAC activo en ESLint y archivos bloqueados de Fases 3 y 4 intactos (`git diff`).
5. **Verificación QA real (`tomas-qa` en Playwright + `@axe-core/playwright`):**
   - Recorrer `P10`, `P11`, `P11A` y `P12` en los **5 viewports** (`320×568`, `390×844`, `768×1024`, `1280×800`, `1440×900`) y **4 modos visuales** (`light`, `dark`, `light+high-contrast`, `dark+high-contrast`).
   - Validar: `scrollHeight <= innerHeight + 4` en P10 (`1280×800` y `1440×900` al `100%`), `0px` overflow horizontal en los 5 viewports, `0` violaciones `wcag2a`/`aa`/`21aa`/`22aa` (en particular `0 nested-interactive` en `BuyerProductCard`), 1 único header y 1 único buscador en `P11 >= 768px`, `0` errores de consola, `0` botones muertos y regresión completa de Fases 3 y 4 (incluyendo trigger oculto en `p01-home`).

### 7.3 Decisiones de Arquitectura de Fase 5 (ADRs)

- **ADR-009: Primitivos de Comprador aislados en `src/components/buyer/` (`BuyerHeader`, `BuyerIcons`, `BuyerProductCard`):**
  Para garantizar `0` modificaciones sobre `AppHeader.tsx`, `DesktopHeaderBar.tsx`, `ProductCard.tsx`, `Icons.tsx`, `BottomDock.tsx`, `SurfaceCard.tsx` y `AccessibleModal.tsx`, los bloques específicos del rol Comprador se construyen por composición dentro de `src/components/buyer/`. `BuyerProductCard` ubica favorito y botón carrito como nodos hermanos fuera del `<Pressable>` principal, eliminando el riesgo de `nested-interactive`.
- **ADR-010: Orquestador RAM independiente (`BuyerPreviewRouter.tsx`) y `MockBuyerService` idempotente:**
  Extrae todo el estado volátil de carrito, reservas y pedidos fuera de `App.tsx` (manteniéndolo `< 350` LOC) y fuera de `AuthPreviewRouter.tsx` (cero regresión en Fase 4). La interfaz `BuyerService` con `idempotencyKey` y `AbortSignal` habilita sustitución transparente por `HttpBuyerService` contra NestJS sin tocar las 4 pantallas.
- **ADR-011: Transparencia legal y normativa determinista (Plan Escudo §5, RF-86, Ley 1480/2011):**
  `requiresDeliveryPin` nunca es un flag arbitrario de UI: se deriva con `requiresDeliveryPinForTotal(totalCop)` (`totalCop > 300_000`). El IVA del 19 % se desglosa sin duplicar cobros sobre precios minoristas colombianos, y el scoring RF-86 (`0.00..5.00`) expone sus reglas auditables en `AccessibleModal`.
- **ADR-012: Matriz ESLint de 12 pantallas + guardias RBAC y manejo seguro de códigos `ORD-####` / `RES-####`:**
  ESLint impide en tiempo de desarrollo tanto los imports cruzados entre cualquiera de las 12 carpetas como cualquier import de módulos Empresa/Admin o APIs de almacenamiento sensible. Asimismo, los códigos estructurados `ORD-####`/`RES-####` se documentan como identificadores técnicos separados del texto en prosa para no debilitar `OFFICIAL_UPPERCASE_EXCEPTIONS` ni generar falsos positivos en `sentenceCase.ts`.

---

## 8. Diagramas Técnicos (Sincronizados con Contratos Reales)

### 8.1 Fronteras de Aislamiento (12 Pantallas), RBAC y Capas Fase 5

```mermaid
flowchart TD
    AppShell["App.tsx (Preview Shell <= 310 LOC)"]
    Switcher["PreviewSwitcher.tsx + previewConfig.ts (3 Grupos)"]
    AuthRouter["AuthPreviewRouter.tsx (Fase 4 INTACTO)"]
    BuyerRouter["BuyerPreviewRouter.tsx (Estado RAM Comprador)"]

    subgraph Locked["Fases 3 y 4 · 8 Pantallas BLOQUEADAS"]
        Public["p01-home / p02-catalog / p02a-product-detail"]
        Auth["p03..p04b (Auth y Recuperación)"]
    end

    subgraph Phase5["Fase 5 · Comprador Núcleo (4 Carpetas Aisladas)"]
        P10["p10-buyer-dashboard (Panel <=100dvh)"]
        P11["p11-buyer-catalog (Catálogo Comprador)"]
        P11A["p11a-buyer-product-detail (Compra y Reserva)"]
        P12["p12-buyer-orders (Pedidos y Reservas)"]
    end

    subgraph Components["Componentes Compartidos"]
        BuyerUI["src/components/buyer (BuyerHeader, BuyerIcons, BuyerScoringBadge, BuyerProductCard, QuantityStepper, OrderStatusBadge, BuyerSkeleton, BuyerCartModal)"]
        BaseUI["Fase 3 Bloqueados (SurfaceCard, AccessibleModal, BottomDock, SafeImage, Button, Badge, Icons, States)"]
    end

    subgraph Services["Dominio, Mock y Servicios NestJS-Ready"]
        BuyerTypes["src/types/buyer.ts + navigation.ts"]
        BuyerMock["src/data/buyerMock.ts (Reusa .webp de catalogMock)"]
        BuyerSvc["src/services/buyerService.ts (BuyerService / MockBuyerService)"]
        NestJS["Backend NestJS Futuro (/api/v1/buyer/*)"]
        Storage["src/utils/storage.ts (ALLOWLIST CERRADA)"]
        OtherRoles["Módulos Futuros Empresa / Admin (RBAC)"]
    end

    AppShell --> Switcher
    AppShell --> Public
    AppShell --> AuthRouter
    AppShell --> BuyerRouter
    AuthRouter --> Auth

    BuyerRouter -->|"Props puros + callbacks"| P10
    BuyerRouter -->|"Props puros + callbacks"| P11
    BuyerRouter -->|"Props puros + callbacks"| P11A
    BuyerRouter -->|"Props puros + callbacks"| P12
    BuyerRouter --> BuyerSvc

    P10 --> BuyerUI
    P11 --> BuyerUI
    P11A --> BuyerUI
    P12 --> BuyerUI
    BuyerUI --> BaseUI

    BuyerSvc --> BuyerMock
    BuyerSvc --> BuyerTypes
    BuyerSvc -.->|"Inyección futura HttpBuyerService"| NestJS

    BuyerSvc -.->|"Bloqueado por ESLint (0 storage)"| Storage
    Phase5 -.->|"Bloqueado por ESLint (RBAC estricto)"| OtherRoles
```

### 8.2 Flujo Desacoplado en RAM (`P10 <-> P11 <-> P11A <-> P12`)

```mermaid
sequenceDiagram
    participant User as Comprador (320..1440px)
    participant Router as BuyerPreviewRouter (RAM)
    participant P10 as P10 Dashboard
    participant P11 as P11 Catálogo
    participant P11A as P11A Detalle
    participant P12 as P12 Pedidos
    participant Svc as MockBuyerService (NestJS-ready)

    User->>P10: Revisa KPIs, pedidos recientes y pulsa "Cómo se calcula" (RF-86)
    P10-->>User: Abre AccessibleModal con reglas transparentes (score 0.00..5.00)
    User->>P10: Pulsa "Explorar catálogo"
    P10->>Router: onNavigateBuyer("catalog")
    Router->>Svc: listCatalogProducts(filters + collectionTab)
    Svc-->>Router: PaginatedResult de Product
    Router->>P11: Renderiza catálogo con BuyerProductCard (0 nested-interactive)

    User->>P11: Pulsa "Agregar" en BuyerProductCard
    P11->>Router: onAddToCart(productId)
    Router->>Svc: addToCart(productId, 1, idempotencyKey)
    Svc-->>Router: CartSummary actualizado (IVA incluido + requiresDeliveryPin)
    Router-->>P11: Actualiza contador bolsa y BottomDock bagCount

    User->>P11: Selecciona producto -> navega a P11A
    P11->>Router: onSelectProduct(productId)
    Router->>P11A: Renderiza detalle con Ley 1480/2439 y QuantityStepper
    User->>P11A: Abre ReservationModal y confirma reserva (20% abono / 80% saldo)
    P11A->>Router: onCreateReservation(ReservationRequestPayload)
    Router->>Svc: createReservation(payload, idempotencyKey)
    Svc-->>Router: BuyerReservationSummary (RES-xxxx en RAM)
    Router->>P12: Navega a P12 en pestaña "Reservas" y refresca KPI en P10

    User->>P12: Consulta pestaña "Activos" y abre ORD-0091 (> $ 300.000)
    P12-->>User: Muestra OrderDetailModal con aviso PIN Plan Escudo v1.2 §5
```

---

## 9. Riesgos Técnicos Detectados y Mitigaciones

1. **Colisión de códigos `ORD-0091` / `RES-0014` con `src/utils/sentenceCase.ts`:** `UPPERCASE_TOKEN_PATTERN` detecta `ORD` y `RES` como mayúsculas sostenidas no listadas en `OFFICIAL_UPPERCASE_EXCEPTIONS`. *Mitigación:* tratar los códigos estructurados `/\b(?:ORD|RES)-\d{4,}\b/` como identificadores técnicos antes de validar prosa en `sentenceCase.ts` y en auditoría E2E, manteniendo intacta la prohibición total de mayúsculas sostenidas en etiquetas y copy.
2. **Falsos positivos/violaciones `nested-interactive` en `BuyerProductCard`:** Anidar botones de favorito o carrito dentro del `<Pressable>` de la tarjeta rompe `@axe-core/playwright` y el orden de tabulación. *Mitigación:* montar `<Pressable>` de navegación, `ProductFavoriteButton` y el pie de acción `<Button>` como nodos hermanos bajo un único `SurfaceCard`.
3. **Precedencia de reglas en ESLint 9 flat config:** Reglas posteriores con el mismo glob `files` sobrescriben `no-restricted-imports`, `no-restricted-globals` y `no-restricted-syntax`. *Mitigación:* fusionar aislamiento entre las 12 carpetas, prohibición de storage y bloqueo RBAC dentro del mismo objeto de `screenIsolationConfigs`, y mantener `BuyerPreviewRouter.tsx` en un bloque separado que sí permita importar `p10..p12`.
4. **Límite modular `< 350` líneas en archivos extendidos (`App.tsx`, `PreviewSwitcher.tsx`, `eslint.config.mts`, `navigation.ts`):** `PreviewSwitcher.tsx` (303 LOC) y `App.tsx` (287 LOC) están cerca del techo. *Mitigación:* iterar `PREVIEW_SCREEN_GROUPS` desde `previewConfig.ts` en `PreviewSwitcher.tsx` (bajando a `~285 LOC`), delegar toda la lógica Comprador a `BuyerPreviewRouter.tsx` (`App.tsx ~308 LOC`) y compartir constantes de storage entre Auth y Comprador en `eslint.config.mts` (`~325 LOC`).
5. **Solapamiento del trigger `PreviewSwitcher` y saturación de header móvil en `320×568`:** Agregar botón de bolsa al header móvil de `P10/P11/P12` apretaría la marca en `320px`. *Mitigación:* en `< 768px`, `P10/P11/P12` muestran `bagCount` en `BottomDock` (ya implementado) y mantienen solo tema + accesibilidad arriba; en `P11A` (sin `BottomDock`), el trigger de `PreviewSwitcher` pasa a `bottom: 12, right: 12`.
6. **Presupuesto `<= 100dvh` en P10 (`1280×800`):** Mostrar 5 pedidos recientes + KPIs altos excedería `800px`. *Mitigación:* bajo `fitDesktopViewport === true`, limitar `BuyerRecentOrdersCard` a `3` filas compactas (`~76px`) en layout 2 columnas (`62% / 38%`), obteniendo `~644px <= 800px` con degradación automática a scroll cuando `fontScaleMultiplier > 1`.
