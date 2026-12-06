export type ProductArtworkId =
  | 'laptop-z15'
  | 'audifonos-pro-x'
  | 'smartwatch-minimal'
  | 'control-gaming'
  | 'sneakers-blancos'
  | 'smartphone-nova'
  | 'tablet-studio'
  | 'cargador-gan'
  | 'hero-tech'
  | 'hero-workspace'
  | 'hero-audio';

/** Origen tipado de imagen compatible con ilustraciones vectoriales locales, require() y URIs HTTPS */
export type MediaAssetSource =
  | number
  | { readonly uri: string }
  | { readonly artwork: ProductArtworkId };

/** Modo de encuadre según Estándar v1.2 §3.3 */
export type ImageFitMode = 'contain' | 'cover';

export type MediaAspectRatio = '4/3' | '16/10' | '1/1';

export interface ProductMedia {
  readonly id: string;
  readonly source: MediaAssetSource;
  /** Variante fotográfica de estudio oscuro para banners/escenas en Modo Oscuro */
  readonly darkSource?: MediaAssetSource;
  /** Texto alternativo descriptivo obligatorio en formato oración (WCAG 1.1.1) */
  readonly alt: string;
  readonly aspectRatio: MediaAspectRatio;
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
  /** true para los chips principales de filtrado mostrados en P02 */
  readonly featuredInCatalog: boolean;
}

export type ProductAvailabilityStatus = 'available' | 'low_stock' | 'out_of_stock';

export interface ProductSpec {
  readonly label: string;
  readonly value: string;
}

export interface Product {
  readonly id: string;
  readonly slug: string;
  /** Nombre compacto para tarjeta en formato oración (ideal 1 línea en P01) */
  readonly name: string;
  /** Título extendido opcional mostrado como `<h1>` en el detalle de producto (P02A) */
  readonly detailTitle?: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly categoryId: Exclude<CategoryId, 'all'>;
  readonly categoryLabel: string;
  /** Categorías relacionadas para reconciliar filtros P01 y P02 sin resultados huérfanos */
  readonly secondaryCategoryIds?: readonly Exclude<CategoryId, 'all'>[];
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
  readonly onlyAvailable?: boolean;
  readonly minPriceCop?: number;
  readonly maxPriceCop?: number;
}
