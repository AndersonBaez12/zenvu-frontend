# Arquitectura Técnica — Frontend ZENVU (P01, P02 y P02A)

- **Versión del documento:** 1.0.0
- **Alineación normativa:** `Estandares zenvu/ZENVU — Estándar Maestro de Ingeniería de Interfaces v1.2.pdf` y prototipo oficial `Estandares zenvu/p01 zenvu y todas.jpg`
- **Alcance de fase:** Pantallas públicas aisladas **P01 (Inicio)**, **P02 (Catálogo público)** y **P02A (Detalle de producto · Vista pública)** + shell ligero de previsualización en `App.tsx`
- **Stack confirmado:** React Native + Expo + TypeScript (`strict: true`, `0 any`) + soporte responsive `react-native-web`

---

## 1. Estructura Exacta de Carpetas y Archivos

El proyecto Expo vive directamente en la raíz de `Frontend Zenvu/`, preservando `Estandares zenvu/` intacta en modo de solo lectura y sin subcarpetas envolventes redundantes. Todo código fuente, pruebas y scripts son 100 % TypeScript (`.ts` / `.tsx`); la configuración usa JSON o TypeScript (cero `.js` sueltos y cero `.html` / `.css` escritos a mano).

```text
Frontend Zenvu/
├── Estandares zenvu/                        # [INTACTA - SOLO LECTURA] Estándar v1.2 y prototipos oficiales
├── docs/
│   └── ARCHITECTURE.md                      # Documento maestro de arquitectura y contratos
├── assets/
│   └── products/                            # Activos locales WebP/PNG livianos (presupuesto total <= 1.20 MB)
├── src/
│   ├── types/
│   │   ├── domain.ts                        # Product, SellerInfo, WithdrawalPolicy, Category, HeroSlide, CatalogFilters
│   │   ├── ui.ts                            # ThemeMode, VisualMode, AccessibilitySettings, UiAsyncState, Breakpoint
│   │   └── navigation.ts                    # DockTabId, PreviewScreenId (desacoplado de router global)
│   ├── theme/
│   │   ├── tokens.ts                        # Tokens W3C en 3 capas en TS puro (4 modos visuales oficiales)
│   │   ├── typography.ts                    # Plus Jakarta Sans + Inter, escala dinámica 100%-200%, tabular-nums
│   │   ├── contrast.ts                      # Cálculo WCAG 2.2 (luminancia relativa y ratio de contraste)
│   │   └── ThemeContext.tsx                 # Contexto de tema + accesibilidad + preferencias SO + persistencia segura
│   ├── hooks/
│   │   ├── useResponsive.ts                 # Breakpoints 320/390/768/1024/1280/1440, grilla 2->3->4, layout flags
│   │   ├── useAccessibilityPrefs.ts         # Sincronización con AccessibilityInfo y media queries web
│   │   └── useDebouncedValue.ts             # Búsqueda diferida sin bloquear UI (escalabilidad v1.2)
│   ├── utils/
│   │   ├── formatters.ts                    # Formato moneda COP ($ 4.199.000 es-CO), ratings, descuentos, fechas America/Bogota
│   │   ├── sentenceCase.ts                  # Validador de formato oración y lista blanca (ZENVU, COP, IVA...)
│   │   └── storage.ts                       # Persistencia no sensible con allowlist estricta (AsyncStorage / localStorage)
│   ├── services/
│   │   ├── apiClient.ts                     # Cliente HTTP tipado desacoplado (preparado para NestJS, 0 secretos)
│   │   ├── catalogService.ts                # Interfaz CatalogService + MockCatalogService (inyección limpia)
│   │   └── mockData.ts                      # Catálogo semilla es-CO con cumplimiento Ley 1480/2011 y Ley 2439/2024
│   ├── components/
│   │   ├── ui/
│   │   │   ├── SafeImage.tsx                # Imagen obligatoria (fallback seguro, dimensiones explícitas, contain/cover)
│   │   │   ├── SurfaceCard.tsx              # Cristal esmerilado sutil con degradación automática a sólido
│   │   │   ├── ZenvuLogo.tsx                # Isotipo Z SVG + wordmark Z E N V U + tagline Crafted for few
│   │   │   ├── Button.tsx                   # Botón accesible >= 44x44px, estados focus/disabled/isSubmitting
│   │   │   ├── Badge.tsx                    # Badge descuento (-14%), disponibilidad (Disponible) y pill editorial
│   │   │   ├── SearchCapsule.tsx            # Buscador cápsula 48px con lupa, divisor 1px y botón filtros
│   │   │   ├── ProductCard.tsx              # Tarjeta compartida rounded-[20px] (usada por P01 y P02 sin acoplarlas)
│   │   │   ├── StateViews.tsx               # Skeleton (sin CLS), EmptyState, ErrorState (Reintentar), OfflineBanner
│   │   │   ├── AccessibilityPopover.tsx     # Popover/Dialog WCAG (4 controles + escala hasta 200%, retorno de foco)
│   │   │   └── Icons.tsx                    # Iconos SVG livianos propios (react-native-svg, sin fuentes pesadas)
│   │   └── layout/
│   │       ├── AppHeader.tsx                # Header móvil 3 zonas (<768px) O Cabecera única 1 fila h=64 (>=768px)
│   │       ├── BottomDock.tsx               # Cápsula flotante 5 posiciones exclusivamente en <768px
│   │       └── ScreenContainer.tsx          # Contenedor max-w, safe-area, landmarks web y skip-link
│   └── screens/                             # AISLAMIENTO ESTRICTO: cero imports entre carpetas pXX-*
│       ├── p01-home/
│       │   ├── P01HomeScreen.tsx            # Pantalla P01 desacoplada (props y callbacks puros)
│       │   ├── HeroCarousel.tsx             # 3 slides sin auto-rotación, controles manuales e indicadores
│       │   ├── CategoryStrip.tsx            # Cabecera + 5 categorías + Ver todas
│       │   ├── FeaturedOffersGrid.tsx       # Ofertas destacadas en grilla 2->3->4 con presupuesto desktop 100dvh
│       │   └── index.ts                     # Exporta únicamente P01HomeScreen y P01HomeScreenProps
│       ├── p02-catalog/
│       │   ├── P02CatalogScreen.tsx         # Pantalla P02 desacoplada (Catálogo público + 5 estados UI)
│       │   ├── CategoryChipsBar.tsx         # Chips accesibles (Todos, Laptops, Smartphones, Accesorios, Uso cotidiano)
│       │   ├── SortAndCountBar.tsx          # Conteo tabular de resultados + selector Ordenar accesible
│       │   ├── FilterSheet.tsx              # Modal/Sheet de filtros avanzados (descuento, verificado, tope COP)
│       │   └── index.ts                     # Exporta únicamente P02CatalogScreen y P02CatalogScreenProps
│       └── p02a-product-detail/
│           ├── P02AProductDetailScreen.tsx  # Pantalla P02A desacoplada (1 col móvil / 2 col asimétricas >=768px)
│           ├── ProductGallery.tsx           # Galería limpia con miniaturas accesibles sobre SafeImage
│           ├── LegalComplianceCard.tsx      # Bloque Ley 1480/2011 y Ley 2439/2024 (vendedor, entrega, retracto/excepción)
│           ├── GuestPurchaseCard.tsx        # Resumen precio COP, stock, aviso invitado y CTA Iniciar sesión para comprar
│           └── index.ts                     # Exporta únicamente P02AProductDetailScreen y P02AProductDetailScreenProps
├── __tests__/
│   ├── unit/
│   │   ├── tokensContrast.test.ts           # Auditoría matemática WCAG 2.2 AA (4.5:1 / 3:1) y Alto Contraste (>=7:1)
│   │   ├── formatters.test.ts               # Pruebas de moneda COP, descuentos, ratings y zona America/Bogota
│   │   └── sentenceCase.test.ts             # Auditoría automática de 0 mayúsculas sostenidas en copy y mockData
│   ├── screens/
│   │   ├── P01HomeScreen.test.tsx           # 5 estados, carrusel sin auto-rotación, header único >=768px, callbacks
│   │   ├── P02CatalogScreen.test.tsx        # Búsqueda, chips, ordenamiento, 5 estados y 0 botones muertos
│   │   └── P02AProductDetailScreen.test.tsx # Cumplimiento Ley 1480/2439, excepción personalizado, aviso invitado y CTA
│   └── e2e/
│       └── zenvu-qa.spec.ts                 # Playwright 5 viewports x modos visuales + @axe-core/playwright
├── scripts/
│   └── checkBudgets.ts                      # Validador de presupuestos (assets <= 1.20 MB y métricas de dist/)
├── App.tsx                                  # Shell ligero de previsualización aislada (selector P01 | P02 | P02A + estado UI)
├── index.ts                                 # Entrypoint Expo: registerRootComponent(App)
├── app.json                                 # Configuración Expo (iOS, Android, Web Metro, safe-area, orientación)
├── babel.config.json                        # Preset babel-preset-expo en JSON (sin babel.config.js)
├── tsconfig.json                            # TypeScript estricto (strict: true, noUncheckedIndexedAccess: true)
├── eslint.config.mts                        # ESLint 9 flat config en TS (estricto + a11y + fronteras entre pantallas)
├── jest.config.ts                           # Jest + jest-expo + testing-library
├── jest.setup.ts                            # Mocks de AsyncStorage, SafeAreaContext, AccessibilityInfo y BlurView
├── playwright.config.ts                     # Runner Playwright sobre export web estático (dist/)
├── package.json                             # Scripts de calidad y dependencias exactas
└── .gitignore                               # Exclusiones limpias (.expo, dist, node_modules, coverage, .env*)
```

### Reglas de Frontera entre Módulos (Invariantes Arquitectónicos)

1. **Aislamiento total entre pantallas:** Ningún archivo dentro de `src/screens/p01-home/`, `src/screens/p02-catalog/` o `src/screens/p02a-product-detail/` puede importar directa o indirectamente desde otra carpeta `src/screens/p*`. Esta regla se hace cumplir automáticamente con `no-restricted-imports` en `eslint.config.mts`.
2. **Pantallas sin acoplamiento a navegación ni red:** Las pantallas reciben datos y callbacks por `props` puros. No invocan `fetch`, no dependen de `react-navigation` ni de `expo-router` y no mutan estado global oculto de negocio.
3. **Rol exclusivo de `App.tsx` en esta fase:** Montar `SafeAreaProvider` + `ThemeProvider`, instanciar `MockCatalogService` y ofrecer una barra discreta flotante/colapsable (sin empujar el layout ni violar el presupuesto de viewport `100dvh` en escritorio) para alternar de forma aislada entre `P01`, `P02`, `P02A` y simular cualquiera de los 5 estados (`ideal`, `loading`, `empty`, `error`, `offline`).
4. **Regla de tamaño modular:** Cada componente o módulo se mantiene legible y acotado (`< 350` líneas conforme al Estándar v1.2 §6.2).

---

## 2. Contratos TypeScript Exactos (`strict: true`, `0 any`)

### 2.1 Tipos de Dominio (`src/types/domain.ts`)

```ts
/** Origen tipado de imagen compatible con activos locales require() y URIs HTTPS */
export type MediaAssetSource = number | { readonly uri: string };

/** Modo de encuadre según Estándar v1.2 §3.3 */
export type ImageFitMode = 'contain' | 'cover';

export interface ProductMedia {
  readonly id: string;
  readonly source: MediaAssetSource;
  /** Texto alternativo descriptivo obligatorio en formato oración (WCAG 1.1.1) */
  readonly alt: string;
  readonly aspectRatio: '4/3' | '16/10' | '1/1';
  /** 'contain' para producto aislado sobre tarjeta; 'cover' para escena editorial/lifestyle */
  readonly fitMode: ImageFitMode;
  /** Dimensiones intrínsecas explícitas exigidas por SafeImage para prevenir CLS */
  readonly width: number;
  readonly height: number;
}

/** Política de derecho de retracto y excepción por personalización (Ley 1480/2011 Art. 47 y Ley 2439/2024) */
export interface WithdrawalPolicy {
  /** true si aplica retracto estándar de 5 días hábiles; false si opera excepción legal */
  readonly isEligible: boolean;
  /** Ventana legal de retracto en días hábiles (5 cuando aplica, 0 en excepción personalizada) */
  readonly businessDaysWindow: 5 | 0;
  /** Plazo máximo legal de reembolso en días calendario (Ley 2439/2024: máximo 15 días) */
  readonly maxRefundCalendarDays: 15;
  /** Indica la condición obligatoria de devolución física previa del bien */
  readonly requiresPhysicalReturn: boolean;
  /** Excepción Art. 47 numeral 3 para bienes confeccionados a medida o personalizados */
  readonly isPersonalizedException: boolean;
  /** Obligatorio cuando isPersonalizedException === true (ej. "5 a 7 días hábiles") */
  readonly tiempoPreparacion?: string;
  /** Redacción clara en español (es-CO) y formato oración mostrada antes de comprar */
  readonly legalNotice: string;
}

/** Identificación legal del vendedor en ficha pública y comprobante (Ley 1480/2011 y Ley 2439/2024) */
export interface SellerInfo {
  readonly id: string;
  /** Nombre comercial visible (nunca datos privados ni NIT personal no autorizado) */
  readonly commercialName: string;
  /** Ciudad de origen comercial en Colombia (ej. "Bogotá D.C.", "Medellín") */
  readonly city: string;
  /** Estado de verificación bajo Plan Escudo ZENVU */
  readonly verified: boolean;
  /** Etiqueta en formato oración (ej. "Vendedor verificado") */
  readonly verificationLabel: string;
  /** Plazo máximo de entrega en días calendario (tope legal obligatorio <= 30 días) */
  readonly maxDeliveryCalendarDays: number;
  /** Promesa de entrega legible en formato oración */
  readonly deliveryPromiseText: string;
  /** Política de retracto o excepción de producto personalizado resuelta para la oferta */
  readonly withdrawalPolicy: WithdrawalPolicy;
}

export type CategoryId =
  | 'all'
  | 'laptops'
  | 'smartphones'
  | 'wearables'
  | 'gaming'
  | 'audio'
  | 'accesorios'
  | 'uso-cotidiano';

export type CategoryIconName =
  | 'grid'
  | 'laptop'
  | 'smartphone'
  | 'watch'
  | 'gamepad'
  | 'headphones'
  | 'accessories'
  | 'everyday';

export interface Category {
  readonly id: CategoryId;
  /** Etiqueta en formato oración (ej. "Uso cotidiano", "Accesorios") */
  readonly label: string;
  readonly icon: CategoryIconName;
  readonly productCount?: number;
  /** true para las 5 categorías curadas mostradas en P01 (Ley de Miller) */
  readonly featuredInHome: boolean;
}

export type ProductAvailabilityStatus = 'available' | 'low_stock' | 'out_of_stock';

export interface ProductSpec {
  readonly label: string;
  readonly value: string;
}

export interface Product {
  readonly id: string;
  readonly slug: string;
  /** Nombre del producto en formato oración respetando nombres propios */
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly categoryId: Exclude<CategoryId, 'all'>;
  readonly categoryLabel: string;
  /** Precio actual en pesos colombianos (COP, entero sin decimales flotantes) */
  readonly priceCop: number;
  /** Precio anterior tachado; invariante DSA Art. 25: si existe, debe ser estrictamente > priceCop */
  readonly originalPriceCop?: number;
  /** Porcentaje de descuento entero derivado de originalPriceCop y priceCop (1..90) */
  readonly discountPercent?: number;
  /** Ley 1480: transparencia de impuestos incluidos */
  readonly includesIva: boolean;
  /** Costo de envío en COP: 0 = envío gratis, >0 = tarifa informada, null = según destino antes de pagar */
  readonly shippingCostCop: number | null;
  /** Calificación promedio (0.0 a 5.0) con renderizado tabular-nums */
  readonly rating: number;
  /** Cantidad de reseñas verificadas con renderizado tabular-nums */
  readonly reviewCount: number;
  /** Unidades disponibles en inventario público */
  readonly stockAvailable: number;
  readonly availabilityStatus: ProductAvailabilityStatus;
  readonly isFeatured: boolean;
  /** Activa etiqueta de personalización + tiempoPreparacion + excepción Art. 47 num. 3 */
  readonly isPersonalized: boolean;
  readonly tiempoPreparacion?: string;
  /** Galería ordenada; media[0] es la portada principal */
  readonly media: readonly [ProductMedia, ...ProductMedia[]];
  readonly seller: SellerInfo;
  readonly specs?: readonly ProductSpec[];
}

export interface HeroSlide {
  readonly id: string;
  /** Pill editorial en formato oración (ej. "Selección ZENVU") */
  readonly eyebrow: string;
  /** Titular en máximo 2 líneas en formato oración */
  readonly title: string;
  /** Subtítulo breve sin métricas infladas ni texto de relleno */
  readonly subtitle: string;
  /** Texto del botón CTA en formato oración (ej. "Ver") */
  readonly ctaLabel: string;
  readonly targetProductId?: string;
  readonly targetCategoryId?: CategoryId;
  readonly media: ProductMedia;
}

export type CatalogSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'discount_desc';

export interface CatalogFilters {
  readonly categoryId: CategoryId;
  readonly searchQuery: string;
  readonly sortBy: CatalogSortOption;
  readonly onlyDiscounted: boolean;
  readonly onlyVerifiedSellers: boolean;
  readonly maxPriceCop?: number;
}
```

> **Alineación de categorías entre P01 y P02:** El prototipo oficial de P01 muestra 5 accesos compactos curados (`Wearables`, `Laptops`, `Gaming`, `Audio`, `Accesorios`), mientras P02 expone los chips de filtrado (`Todos`, `Laptops`, `Smartphones`, `Accesorios`, `Uso cotidiano`, más las categorías activas del repositorio). Al unificar `CategoryId` en el contrato de dominio, cualquier categoría seleccionada desde P01 o P02 filtra sin estados rotos ni slugs huérfanos.

### 2.2 Tipos de UI, Tema, Accesibilidad y Estados (`src/types/ui.ts`)

```ts
export type ThemeMode = 'light' | 'dark' | 'system';

export type ResolvedColorScheme = 'light' | 'dark';

/** Los 4 modos visuales WCAG 2.2 AA+ obligatorios en Estándar v1.2 */
export type VisualMode =
  | 'light'
  | 'dark'
  | 'light+high-contrast'
  | 'dark+high-contrast';

/** Escalado dinámico accesible hasta 200% (WCAG 1.4.4) */
export type FontScaleMultiplier = 1 | 1.15 | 1.3 | 1.5 | 2;

export interface AccessibilitySettings {
  readonly highContrast: boolean;
  readonly fontScaleMultiplier: FontScaleMultiplier;
  readonly reducedTransparency: boolean;
  readonly reducedMotion: boolean;
}

/** Los 5 estados obligatorios en toda vista de datos (Estándar v1.2 §5) */
export type UiAsyncState = 'loading' | 'empty' | 'error' | 'offline' | 'ideal';

export interface UiErrorInfo {
  readonly title: string;
  readonly message: string;
  readonly retryLabel?: string;
}

export type Breakpoint = 'compact' | 'mobile' | 'tablet' | 'desktop' | 'wide';

export interface ResponsiveState {
  readonly width: number;
  readonly height: number;
  readonly breakpoint: Breakpoint;
  readonly isMobileLayout: boolean;
  readonly isDesktopHeader: boolean;
  readonly showBottomDock: boolean;
  readonly productGridColumns: 2 | 3 | 4;
  readonly detailLayout: 'stacked' | 'asymmetric-two-column';
  readonly containerMaxWidth: number;
  readonly horizontalPadding: 12 | 16 | 24 | 32;
  readonly fitDesktopViewport: boolean;
}
```

### 2.3 Contratos Desacoplados de Props por Pantalla

```ts
import type {
  CatalogFilters,
  Category,
  CategoryId,
  HeroSlide,
  Product,
} from '../types/domain';
import type { UiAsyncState, UiErrorInfo } from '../types/ui';

export type DockTabId = 'home' | 'categories' | 'zenvu' | 'bag' | 'profile';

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
  readonly onToggleFavorite: (productId: string) => void;
  readonly onLoginToBuy: (productId: string) => void;
  readonly onOpenMenu: () => void;
  readonly onRetry: () => void;
}
```

---

## 3. Sistema de Diseño en TypeScript Puro (`src/theme/`)

### 3.1 Tokens Oficiales v1.2 en 3 Capas (`src/theme/tokens.ts`)

1. **Capa 1 — Primitivos (`PRIMITIVE_COLORS`, `RADII`, `SPACING`, `BLUR`):** Valores base inmutables calibrados sobre los prototipos oficiales Light & Dark (`#161615`, `#DDD9D6`, `#9CC722`, `#141510`, radios `20`, `22`, `16`, `9999`).
2. **Capa 2 — Semánticos (`SEMANTIC_TOKENS[VisualMode]`):** Mapeo exacto para los 4 modos (`light`, `dark`, `light+high-contrast`, `dark+high-contrast`) con variantes `translucent` y `solid` cuando `reducedTransparency === true` o `highContrast === true`.
3. **Capa 3 — Tokens de Componente (`getComponentTokens(theme, accessibility)`):** Resuelve bordes (`1px` estándar vs `2px` sólido en alto contraste), desenfoque (`12` en tarjetas/buscador, `16` en Bottom Dock, `0` cuando `reducedTransparency || highContrast`), áreas táctiles mínimas (`44×44`), y foco visible (`2px solid` con `offset: 2px`).

| Token semántico | Dark (`dark`) | Light (`light`) | Dark Alto Contraste (`dark+high-contrast`) | Light Alto Contraste (`light+high-contrast`) |
|---|---|---|---|---|
| `bgCanvas` | `#161615` | `#DDD9D6` | `#0D0E0C` | `#F5F4F0` |
| `bgSurface` | `rgba(36, 37, 34, 0.80)` (sólido `#242522`) | `rgba(247, 245, 243, 0.82)` (sólido `#EFECE9`) | `#181917` (sólido) | `#FFFFFF` (sólido) |
| `bgDock` | `rgba(34, 35, 32, 0.78)` (sólido `#222320`) | `rgba(246, 244, 241, 0.80)` (sólido `#F0EDE9`) | `#141513` (sólido) | `#FFFFFF` (sólido) |
| `bgSubtle` | `rgba(46, 48, 44, 0.82)` (sólido `#2E302C`) | `rgba(255, 255, 255, 0.72)` (sólido `#F4F2EF`) | `#222420` (sólido) | `#ECEAE4` (sólido) |
| `bgAccentSoft` | `rgba(156, 199, 34, 0.22)` (sólido `#333C1D`) | `rgba(156, 199, 34, 0.22)` (sólido `#E3EAC8`) | `#2D3812` (sólido) | `#E2ECC2` (sólido) |
| `borderSubtle` | `rgba(255, 255, 255, 0.12)` | `rgba(255, 255, 255, 0.75)` / divisor `rgba(27, 27, 25, 0.10)` | `#A6A7A2` (`2px`) | `#4A4945` (`2px`) |
| `borderInteractive` | `#666862` | `#757370` | `#F4F4F2` (`2px`) | `#1B1B19` (`2px`) |
| `textPrimary` | `#F4F4F2` | `#1B1B19` | `#FFFFFF` (`>= 17:1`) | `#0B0B0A` (`>= 19:1`) |
| `textSecondary` | `#A6A7A2` | `#575551` | `#D8DAD5` (`>= 12:1`) | `#363532` (`>= 12:1`) |
| `accentBg` / `onAccent` | `#9CC722` / `#141510` | `#9CC722` / `#141510` | `#9CC722` / `#0B0B0A` | `#9CC722` / `#0B0B0A` |
| `accentText` | `#B1DD2C` | `#5C7B0E` | `#CEFA4B` (`>= 13:1`) | `#3A5000` (`>= 9:1`) |
| `accentIcon` | `#A4CF27` | `#84AC16` | `#CEFA4B` | `#3A5000` |
| `statusSuccess` | `#4ADE80` (bg `#052E16`) | `#166534` (bg `#DCFCE7`) | `#86EFAC` (bg `#052E16`) | `#14532D` (bg `#DCFCE7`) |
| `statusWarning` | `#FACC15` (bg `#422006`) | `#854D0E` (bg `#FEF9C3`) | `#FDE047` (bg `#422006`) | `#713F12` (bg `#FEF9C3`) |
| `statusDanger` | `#F87171` (bg `#450A0A`) | `#991B1B` (bg `#FEE2E2`) | `#FCA5A5` (bg `#450A0A`) | `#7F1D1D` (bg `#FEE2E2`) |

### 3.2 Tipografía, Formato Oración y Reglas Semánticas Web/Nativo

- **Familias:** `Plus Jakarta Sans` (`600`, `700`, `letterSpacing` proporcional `-0.025em`, `lineHeight` `1.15–1.20`) para títulos y `Inter` (`400`, `500`, `600`, `lineHeight` `1.45–1.55`) para cuerpo e interfaz.
- **Números tabulares obligatorios:** `fontVariant: ['tabular-nums']` en todo precio COP, precio anterior tachado, calificación, conteo de reseñas, stock y conteo de resultados.
- **Escala dinámica:** Base `16` (cuerpo), `14` (etiquetas de producto/UI densa), `>= 16` (inputs/selects para evitar auto-zoom en iOS), `>= 12` (microetiquetas, categorías y badges). Todas las métricas escalan multiplicando por `accessibility.fontScaleMultiplier` (`1` hasta `2.0`).
- **Formato oración obligatorio:** Prohibido `textTransform: 'uppercase'` y textos en mayúsculas sostenidas, salvo las únicas excepciones permitidas en v1.2 §2.4: marca `ZENVU` y siglas (`COP`, `IVA`, `NIT`, `RUT`, `RUES`, `SKU`, `INVIMA`, `PSE`, `OTP`, `PIN`, `PQRS`, `ARCO`, `KYC`, `3DS`, `PDF`, `JPG`, `PNG`, `WCAG`, `ID`).
- **Equivalencia semántica WCAG 2.2 AA+ en React Native Web:**
  - Un único `role="heading"` con `aria-level={1}` por pantalla (nunca múltiples `<h1>`).
  - Landmarks nativos mediante `role="banner"` (`AppHeader`), `role="navigation"` (`BottomDock` / navegación superior), `role="main"` con `id="main-content"` (`ScreenContainer`) y enlace `Saltar al contenido principal` enfocable al primer `Tab` en web.
  - Popovers/modales (`AccessibilityPopover`, `FilterSheet`): `role="dialog"`, `aria-modal`, `aria-labelledby`, cierre con `Escape` y clic externo, y retorno automático del foco al disparador.
  - Regiones dinámicas: `aria-live="polite"` para conteos de resultados y cambios de filtro; `role="alert"` para errores y `OfflineBanner`.

---

## 4. Contrato Responsive (`src/hooks/useResponsive.ts`)

`useResponsive()` deriva todos los parámetros de layout exclusivamente de `useWindowDimensions()` (sin `Dimensions.get('window')` estático) para reaccionar en tiempo real a rotaciones, cambio de tamaño de ventana y los 5 viewports oficiales de auditoría.

### 4.1 Tabla de Breakpoints y Comportamiento Oficial

| Breakpoint | Rango de ancho (`width`) | Viewports de auditoría | Header y Navegación | Grilla de productos | Layout P02A | Padding lateral | `containerMaxWidth` |
|---|---|---|---|---|---|---|---|
| `compact` | `< 390` | `320×568` | Header móvil 3 zonas + `SearchCapsule` debajo + `BottomDock` (5 acciones) | `2` columnas | `stacked` (1 col) | `12` | `100%` |
| `mobile` | `390..767` | `390×844` | Header móvil 3 zonas + `SearchCapsule` debajo + `BottomDock` (5 acciones) | `2` columnas | `stacked` (1 col) | `16` | `100%` |
| `tablet` | `768..1023` | `768×1024` | Cabecera única 1 fila (`64px`) con buscador integrado; **0 `BottomDock`** | `3` columnas | `asymmetric-two-column` (`58% / 42%`) | `24` | `960` |
| `desktop` | `1024..1279` | `1024+` | Cabecera única 1 fila (`64px`) con buscador integrado; **0 `BottomDock`** | `4` columnas | `asymmetric-two-column` (`58% / 42%`) | `24` | `1184` |
| `wide` | `>= 1280` | `1280×800`, `1440×900` | Cabecera única 1 fila (`64px`) con buscador integrado; **0 `BottomDock`** | `4` columnas | `asymmetric-two-column` (`58% / 42%`) | `32` | `1280` |

### 4.2 Políticas Estrictas de Layout

1. **Cero encabezados duplicados (`>= 768px`):** `AppHeader` realiza renderizado condicional real (`isDesktopHeader ? <DesktopSingleRowHeader /> : <MobileThreeZoneHeader />`). Jamás coexisten ambos encabezados en el árbol ni dos inputs de búsqueda visibles simultáneamente. `BottomDock` retorna `null` cuando `showBottomDock === false`.
2. **Presupuesto de viewport de P01 en escritorio (`1280×800` y `1440×900`):** Cuando `fitDesktopViewport === true` (`width >= 1280 && height >= 760 && fontScaleMultiplier === 1`), P01 aplica densidades calibradas para encajar en `100dvh` (`scrollHeight <= innerHeight + 4`):
   - Cabecera única: `64px`
   - Espaciados verticales del contenedor: `48px`
   - Banner Hero horizontal (3 slides manuales, sin auto-rotación): `224px`
   - Fila de 5 categorías: `112px`
   - Ofertas destacadas (cabecera + 1 fila de 4 tarjetas visibles + enlace `Ver todas`): `312px`
   - **Total estimado:** `~760px <= 800px`. Si el usuario amplía la tipografía (`fontScaleMultiplier > 1`) o accede en `< 1280px` / `320×568`, degrada automáticamente a scroll vertical fluido.
3. **Zero Overflow Horizontal (`0 px` en los 5 viewports):**
   - Todos los contenedores flex usan `minWidth: 0` y `flexShrink: 1` donde proceda.
   - En `compact` (`320px`), `CategoryStrip` utiliza un carrusel horizontal autocontenido dentro de su sección (`overflow: 'hidden'` externo) o wrap controlado para impedir que etiquetas de categoría (`Accesorios`, `Wearables`) se corten o provoquen scroll horizontal de página.
   - Los precios COP nunca se recortan; en tarjetas de `320px` la tipografía del precio se calibra sin descender por debajo de `13px`.
4. **Layout asimétrico de P02A (`>= 768px`):**
   - Columna izquierda (`~58%`): retorno, `ProductGallery`, descripción del producto, especificaciones y `LegalComplianceCard` (Ley 1480/2011 y Ley 2439/2024).
   - Columna derecha (`~42%`, `sticky` en web a `top: 84px`): `GuestPurchaseCard` con categoría + `Vista pública`, título (`<h1>`), badge `Disponible`, precio COP (`tabular-nums`) con desglose de IVA/envío, stock, aviso de invitado (`"Para comprar o reservar este producto debes iniciar sesión."`) y CTA en formato oración (`Iniciar sesión para comprar`).

---

## 5. Activos Multimedia, Persistencia Segura y Capa `src/services/`

### 5.1 Arquitectura Multimedia (`SafeImage` y Activos `<= 1.20 MB`)

- **Uso obligatorio:** Toda imagen del sistema se renderiza exclusivamente mediante `src/components/ui/SafeImage.tsx`.
- **Contrato de `SafeImage`:**
  ```ts
  export interface SafeImageProps {
    readonly source: MediaAssetSource;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
    readonly aspectRatio: '4/3' | '16/10' | '1/1';
    readonly fitMode: ImageFitMode;
    readonly priority?: 'high' | 'normal';
    readonly borderRadius?: number;
    readonly testID?: string;
  }
  ```
- **Reglas técnicas:**
  - Activos de productos locales optimizados en `assets/products/` (WebP preferido con fallback seguro; suma total del directorio `assets/` estrictamente `<= 1.20 MB`, auditado en CI local).
  - En `react-native-web`: `priority === 'high'` (imagen LCP del hero) configura carga prioritaria; tarjetas fuera del fold usan carga diferida (`loading="lazy"`).
  - Ante error de carga (`onError`), muestra un estado fallback limpio sobre `--bg-subtle` con icono SVG minimalista y etiqueta accesible, preservando exactamente `aspectRatio` (`CLS = 0`).
  - Encuadre limpio v1.2 §3.3: productos tecnológicos aislados usan `resizeMode="contain"` con respiro uniforme sobre `--bg-surface` (cero cajas grises disonantes); banners editoriales usan `resizeMode="cover"` dentro de `overflow: 'hidden'`.

### 5.2 Persistencia Local No Sensible (`src/utils/storage.ts`)

Cumpliendo OWASP ASVS y Ley 1581 de 2012 (Habeas Data), el almacenamiento local del cliente se gobierna por una **lista blanca cerrada**:

| Clave permitida | Esquema validado en runtime | Propósito |
|---|---|---|
| `zenvu.ui.themeMode` | `'light' \| 'dark' \| 'system'` | Preferencia de tema |
| `zenvu.ui.accessibility` | `{ version: 1, highContrast, fontScaleMultiplier, reducedTransparency, reducedMotion }` | Panel rápido de accesibilidad |

- **Adaptador multiplataforma:** Usa `@react-native-async-storage/async-storage` en iOS/Android y `window.localStorage` envuelto en `try/catch` (resiliente a modo privado y SSR) en web.
- **Validación defensiva:** Toda lectura pasa por type guards puros antes de hidratar `ThemeContext`; valores corruptos restauran defaults sin lanzar excepciones.
- **Prohibiciones absolutas:** Cero secretos o API keys (Didit, PlacApi, pasarelas), cero PII (cédulas, correos, direcciones, biometría), cero PAN/CVV (PCI-DSS delegado a pasarela certificada 3DS) y cero tokens de sesión en `localStorage` plano (cuando se conecte autenticación: cookies `HttpOnly` en web / `expo-secure-store` en nativo).

### 5.3 Capa `src/services/` Preparada para Backend NestJS

```ts
export type ApiErrorCode =
  | 'NETWORK_OFFLINE'
  | 'TIMEOUT'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'INVALID_RESPONSE';

export interface ApiError {
  readonly code: ApiErrorCode;
  readonly message: string;
  readonly statusCode?: number;
}

export type ApiResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ApiError };

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly totalCount: number;
  readonly page: number;
  readonly pageSize: number;
  readonly hasMore: boolean;
}

export interface HomeShowcaseData {
  readonly heroSlides: readonly HeroSlide[];
  readonly categories: readonly Category[];
  readonly featuredProducts: readonly Product[];
}

export interface CatalogService {
  getHomeShowcase(signal?: AbortSignal): Promise<ApiResult<HomeShowcaseData>>;
  listProducts(
    filters: CatalogFilters,
    page?: number,
    pageSize?: number,
    signal?: AbortSignal,
  ): Promise<ApiResult<PaginatedResult<Product>>>;
  getProductById(productId: string, signal?: AbortSignal): Promise<ApiResult<Product>>;
  listCategories(signal?: AbortSignal): Promise<ApiResult<readonly Category[]>>;
}
```

- **Implementación actual:** `MockCatalogService` consume `src/services/mockData.ts` (catálogo curado `es-CO`, precios COP, vendedores verificados con ciudad, plazo `<= 30` días, retracto 5 días hábiles / 15 días reembolso y al menos un producto personalizado con `tiempoPreparacion` para validar la excepción Art. 47 numeral 3).
- **Migración futura a NestJS (cero cambios en pantallas):** Se agrega `HttpCatalogService` sobre `apiClient.ts` apuntando a `EXPO_PUBLIC_API_BASE_URL` (`/api/v1/public/home`, `/api/v1/public/products`, `/api/v1/public/products/:id`, `/api/v1/public/categories`) con mapeadores DTO estrictos y soporte posterior para contextos RBAC aislados (`Comprador`, `Empresa`, `Administrador`).

---

## 6. Estrategia de Puertas de Calidad Locales y ADRs

### 6.1 Pipeline de Gates Locales (Exit Code `0` Obligatorio)

| Orden | Comando | Herramienta | Criterio de aprobación |
|---|---|---|---|
| 1 | `npx tsc --noEmit` | TypeScript (`strict: true`) | `0` errores, `0 any`, `noUncheckedIndexedAccess: true` |
| 2 | `npm run lint` | ESLint 9 TS + `@typescript-eslint` + a11y + `no-restricted-imports` | `0` errores, `0` warnings, 0 imports cruzados entre `src/screens/p*` |
| 3 | `npm run test` | Jest (`jest-expo`) + `@testing-library/react-native` | 100 % verde: contraste WCAG 2.2 AA/AAA (`tokensContrast.test.ts`), formato oración (`sentenceCase.test.ts`), formateadores COP, y los 5 estados + flujos legales de P01, P02 y P02A |
| 4 | `npm run build:web && npm run check:budgets` | `expo export --platform web` + `scripts/checkBudgets.ts` | Build limpio en `dist/`, `assets/ <= 1.20 MB` y auditoría de tamaño de chunks web |
| 5 | `npm run test:e2e` | Playwright (Chromium real) + `@axe-core/playwright` | 5 viewports (`320`, `390`, `768`, `1280`, `1440`) en Light, Dark y Alto Contraste: 1 header y 1 buscador `>= 768px`, `0` scroll vertical en P01 `1280×800`/`1440×900`, `0` overflow horizontal, `0` `uppercase` inesperado, `0` errores de consola, `0` botones muertos y `0` violaciones `wcag2a`/`aa`/`21aa`/`22aa` |

### 6.2 Decisiones de Arquitectura (ADRs Breves)

#### ADR-001: Expo React Native + TypeScript + `react-native-web`
- **Contexto:** El Estándar v1.2 describe un stack web de referencia (Vite + Tailwind), pero el usuario confirmó la Opción C orientada a **React Native + TypeScript** con adaptación responsive a tablet, escritorio y web.
- **Decisión:** Utilizar Expo SDK + React Native + TypeScript estricto + `react-native-web` con `useWindowDimensions`.
- **Consecuencias:** Código único tipado para iOS, Android y Web; habilita verificación QA real en Chromium con Playwright y `@axe-core/playwright` en los 5 viewports oficiales. Requiere disciplina en tamaño de bundle web y atributos semánticos accesibles (`role`, `aria-level`, `aria-live`).

#### ADR-002: Aislamiento Estricto por Carpeta de Pantalla + Shell Ligero en `App.tsx`
- **Contexto:** P01, P02 y P02A deben construirse, revisarse y probarse por separado antes de integrarse a un router definitivo y al backend NestJS.
- **Decisión:** Ubicar cada pantalla en su carpeta (`src/screens/p01-home/`, `p02-catalog/`, `p02a-product-detail/`) recibiendo props y callbacks puros; extraer `ProductCard` y layout común a `src/components/`; limitar `App.tsx` a un shell de previsualización aislada; bloquear imports entre pantallas vía ESLint.
- **Consecuencias:** Pruebas unitarias deterministas sin mocks pesados de router; incorporación futura de Expo Router o React Navigation mediante wrappers delgados sin reescribir la UI.

#### ADR-003: Design Tokens W3C de 3 Capas en TypeScript Puro (`src/theme/tokens.ts`)
- **Contexto:** El proyecto prohíbe CSS/HTML planos y JS suelto, y exige fidelidad exacta a los 4 modos visuales de v1.2 (incluyendo cristal sutil degradable y Alto Contraste `>= 7:1`).
- **Decisión:** Definir Primitivos, Semánticos y Tokens de Componente como objetos `as const` en `src/theme/tokens.ts`, consumidos por `ThemeContext` y auditados matemáticamente por `tokensContrast.test.ts`.
- **Consecuencias:** Autocompletado y validación en compilación; paridad cromática exacta entre móvil nativo y web; verificación automatizada de ratios WCAG en cada cambio de paleta.

#### ADR-004: Iconografía SVG Liviana Propia y Activos Locales Optimizados vía `SafeImage`
- **Contexto:** `assets/` no puede superar `1.20 MB` y los paquetes masivos de fuentes de iconos incrementan el bundle web y degradan LCP/INP.
- **Decisión:** Centralizar los iconos oficiales necesarios en `src/components/ui/Icons.tsx` usando `react-native-svg` y servir las imágenes de producto optimizadas desde `assets/products/` exclusivamente a través de `SafeImage`.
- **Consecuencias:** Control total sobre stroke, contraste (`--accent-icon`, `#141510`) y peso final; cero fuentes de iconos no usadas en el export web.

---

## 7. Diagramas de Arquitectura

### 7.1 Arquitectura de Capas y Fronteras de Aislamiento

```mermaid
flowchart TD
    Shell["App.tsx (Shell ligero de previsualización aislada)"]

    subgraph Screens["Pantallas Aisladas (0 imports cruzados entre carpetas)"]
        P01["src/screens/p01-home (P01HomeScreen)"]
        P02["src/screens/p02-catalog (P02CatalogScreen)"]
        P02A["src/screens/p02a-product-detail (P02AProductDetailScreen)"]
    end

    subgraph Components["Componentes Compartidos"]
        Layout["src/components/layout (AppHeader, BottomDock, ScreenContainer)"]
        UI["src/components/ui (SafeImage, ProductCard, SearchCapsule, StateViews, AccessibilityPopover)"]
    end

    subgraph Core["Núcleo Transversal (TS puro)"]
        Theme["src/theme (tokens 3 capas, typography, ThemeContext)"]
        Hooks["src/hooks (useResponsive, useAccessibilityPrefs, useDebouncedValue)"]
        Utils["src/utils (formatters COP, sentenceCase, storage allowlist)"]
        Types["src/types (domain, ui, navigation)"]
    end

    subgraph Data["Capa de Servicios y Persistencia"]
        CatalogIface["src/services/catalogService (CatalogService)"]
        MockSvc["MockCatalogService + mockData es-CO"]
        ApiClient["src/services/apiClient (HttpCatalogService futuro)"]
        NestJS["Backend NestJS (Futura integración)"]
        LocalStore["AsyncStorage / localStorage (Solo tema y accesibilidad)"]
    end

    Shell -->|"Props puros + callbacks"| P01
    Shell -->|"Props puros + callbacks"| P02
    Shell -->|"Props puros + callbacks"| P02A
    Shell --> CatalogIface

    P01 --> Layout
    P01 --> UI
    P02 --> Layout
    P02 --> UI
    P02A --> Layout
    P02A --> UI

    Layout --> Theme
    Layout --> Hooks
    UI --> Theme
    UI --> Utils
    P01 --> Hooks
    P02 --> Hooks
    P02A --> Hooks

    Theme --> Utils
    Theme --> Types
    Hooks --> Types
    CatalogIface --> Types
    Utils --> LocalStore

    CatalogIface --> MockSvc
    CatalogIface -.->|"Cambio por inyección"| ApiClient
    ApiClient -.->|"REST HTTPS (0 secretos cliente)"| NestJS
```

### 7.2 Flujo de Datos Desacoplado, Tema y Responsive

```mermaid
sequenceDiagram
    participant User as Usuario (320..1440px)
    participant Shell as App.tsx (Preview Shell)
    participant Svc as CatalogService
    participant Ctx as ThemeContext y useResponsive
    participant Screen as Pantalla Aislada (P01 / P02 / P02A)
    participant Store as storage.ts (Allowlist)

    Shell->>Svc: Solicita datos (getHomeShowcase / listProducts / getProductById)
    Svc-->>Shell: ApiResult (ideal / empty / error / offline)
    Ctx-->>Screen: VisualMode (4 modos) + ResponsiveState (columnas, header unico, dock)
    Shell->>Screen: Inyecta uiState, datos inmutables y callbacks puros

    User->>Screen: Interactúa (filtra, selecciona producto, cambia slide, pulsa CTA)
    Screen->>Shell: Emite callback puro (onFiltersChange / onSelectProduct / onLoginToBuy)
    Shell->>Shell: Actualiza estado controlado o simula transición sin acoplar pantalla

    User->>Ctx: Ajusta Alto Contraste, Tema o Escala en AccessibilityPopover
    Ctx->>Store: Persiste solo zenvu.ui.themeMode / zenvu.ui.accessibility
    Ctx-->>Screen: Recalcula tokens solidos/cristal, bordes 2px y escala tipografica
```

---

## 8. Riesgos Técnicos Detectados y Mitigaciones

1. **Entorno local con Node `v26.13.1` y ruta con espacios (`Frontend Zenvu`):** Versiones bleeding-edge de Node pueden presentar advertencias o incompatibilidades puntuales con `metro`, `jest-expo` o `esbuild`/`ts-node`, y los espacios en rutas de Windows pueden romper scripts de shell mal entrecomillados.
   - *Mitigación:* Entrecomillar siempre rutas en scripts TS (`scripts/checkBudgets.ts`), preferir configuración declarativa JSON (`babel.config.json`, `app.json`) cuando evite cargadores TS extras, y fijar versiones compatibles probadas de Expo SDK, `jest-expo` y `react-native-web` en `package.json`.
2. **Presupuesto de JS inicial web (`<= 450 KiB`) en `react-native-web` vs Vite puro:** El runtime de Expo + `react-native-web` suele generar un bundle inicial más pesado que una app Vite pura.
   - *Mitigación:* Cero librerías de iconos monolíticas (usar `Icons.tsx` minimalista con `react-native-svg`), cero librerías pesadas de estado/navegación en esta fase, `expo export --platform web` con minificación de producción y monitoreo explícito en `scripts/checkBudgets.ts` distinguiendo presupuesto de `assets/ <= 1.20 MB` (estricto) y desglose de JS/CSS exportado.
3. **Presupuesto `0` scroll vertical en P01 escritorio (`1280×800` y `1440×900`):** Renderizar 8 tarjetas en 2 filas en P01 de escritorio rompería la aserción Playwright `scrollHeight <= innerHeight + 4`.
   - *Mitigación:* En `fitDesktopViewport === true`, `FeaturedOffersGrid` muestra la fila curada de 4 ofertas destacadas con acceso directo `Ver todas` (manteniendo la grilla completa desplazable en móvil `< 768px` y en P02 Catálogo), y el selector de previsualización de `App.tsx` se ofrece como trigger compacto flotante (estándar v1.2 §3.1) sin empujar el flujo vertical.
4. **Semántica HTML y foco visible en `react-native-web` para `@axe-core/playwright`:** Componentes genéricos `<View>`/`<Text>` sin atributos semánticos fallan auditorías de landmarks, jerarquía de encabezados (`<h1>`) y foco visible.
   - *Mitigación:* Usar `role="banner"`, `role="navigation"`, `role="main"`, `role="heading"` + `aria-level`, `role="dialog"` + `aria-modal`, `aria-live`, y estilos de foco dedicados en web (`outlineWidth: 2`, `outlineStyle: 'solid'`, `outlineOffset: 2`) validados directamente en `zenvu-qa.spec.ts`.
5. **Efecto cristal (`backdropFilter` / `expo-blur`) en Android/Web y modo `reducedTransparency`:** `BlurView` puede degradar rendimiento en Android o fallar contraste en navegadores sin soporte.
   - *Mitigación:* Encapsular toda superficie traslúcida en `SurfaceCard.tsx` con degradación determinista a colores sólidos oficiales (`#242522` / `#EFECE9` / `#222320` / `#F0EDE9`) cuando `reducedTransparency || highContrast` o en dispositivos sin soporte.

---

## 9. Módulos posteriores a P02A (estado al 2026-12-10)

Las secciones 1 a 8 describen P01, P02 y P02A. Lo añadido después:

- **Enrutado de vista previa** (`src/preview/`): `AuthPreviewRouter`, `BuyerPreviewRouter` y `CompanyPreviewRouter`. `?screen=<id>`, `PreviewSwitcher` y las cuentas de prueba solo existen con `__DEV__`.
- **Empresa** (`src/screens/p30*` a `p34*`): las pantallas no se importan entre sí; el router las compone (P32A se inserta como `detail` de P32). Compartido en `src/components/company/`.
- **Aislamiento:** `eslint.config.mts` impide que el código de empresa importe el de comprador o acceso.
- **Datos:** `MockCompanyService` guarda productos, pedidos y reglas en memoria, filtra por `tenantId` y calcula las cifras del panel. Las ventas del mes de la tienda principal son un dato de muestra.

### Pendiente para el backend
Contraseña y código de verificación, límite de reintentos por cuenta e IP, rol, tenant derivado del token con RLS, transiciones de pedido y stock, importes, confirmación 3DS/KYC de la pasarela e idempotencia de pagos. Hoy el inicio de sesión de demostración acepta cualquier contraseña de 8 o más caracteres.
