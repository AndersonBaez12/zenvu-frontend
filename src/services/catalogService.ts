import {
  MOCK_CATEGORIES,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from '../data/catalogMock';
import type {
  CatalogFilters,
  Category,
  CategoryId,
  HeroSlide,
  Product,
} from '../types/domain';
import { normalizeSearchText } from '../utils/formatters';
import type { ApiResult } from './apiClient';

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
  getProductById(
    productId: string,
    signal?: AbortSignal,
  ): Promise<ApiResult<Product>>;
  listCategories(signal?: AbortSignal): Promise<ApiResult<readonly Category[]>>;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
  categoryId: 'all',
  searchQuery: '',
  sortBy: 'featured',
  onlyDiscounted: false,
  onlyVerifiedSellers: false,
} as const;

function matchesCategory(product: Product, categoryId: CategoryId): boolean {
  if (categoryId === 'all') {
    return true;
  }
  if (product.categoryId === categoryId) {
    return true;
  }
  return product.secondaryCategoryIds?.includes(categoryId) ?? false;
}

function matchesSearch(product: Product, searchQuery: string): boolean {
  const normalizedQuery = normalizeSearchText(searchQuery);
  if (normalizedQuery.length === 0) {
    return true;
  }
  const haystack = normalizeSearchText(
    `${product.name} ${product.detailTitle ?? ''} ${product.shortDescription} ${product.categoryLabel} ${product.seller.commercialName}`,
  );
  return haystack.includes(normalizedQuery);
}

function sortProducts(
  items: readonly Product[],
  sortBy: CatalogFilters['sortBy'],
): readonly Product[] {
  const sorted = [...items];
  switch (sortBy) {
    case 'price_asc':
      return sorted.sort((a, b) => a.priceCop - b.priceCop);
    case 'price_desc':
      return sorted.sort((a, b) => b.priceCop - a.priceCop);
    case 'rating_desc':
      return sorted.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
      );
    case 'discount_desc':
      return sorted.sort(
        (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0),
      );
    case 'featured':
    default:
      return sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }
}

export function filterAndSortProducts(
  products: readonly Product[],
  filters: CatalogFilters,
): readonly Product[] {
  const filtered = products.filter((product) => {
    if (!matchesCategory(product, filters.categoryId)) {
      return false;
    }
    if (!matchesSearch(product, filters.searchQuery)) {
      return false;
    }
    if (filters.onlyDiscounted && (product.discountPercent ?? 0) <= 0) {
      return false;
    }
    if (filters.onlyVerifiedSellers && !product.seller.verified) {
      return false;
    }
    if (
      filters.onlyAvailable &&
      (product.stockAvailable <= 0 ||
        product.availabilityStatus === 'out_of_stock')
    ) {
      return false;
    }
    if (
      filters.minPriceCop !== undefined &&
      product.priceCop < filters.minPriceCop
    ) {
      return false;
    }
    if (
      filters.maxPriceCop !== undefined &&
      product.priceCop > filters.maxPriceCop
    ) {
      return false;
    }
    return true;
  });

  return sortProducts(filtered, filters.sortBy);
}

/**
 * Implementación local desacoplada detrás de `CatalogService` para pruebas y previsualización.
 * Permite migrar a `HttpCatalogService` (NestJS) sin modificar pantallas.
 */
export class MockCatalogService implements CatalogService {
  private readonly products: readonly Product[];
  private readonly categories: readonly Category[];
  private readonly heroSlides: readonly HeroSlide[];

  constructor(options?: {
    readonly products?: readonly Product[];
    readonly categories?: readonly Category[];
    readonly heroSlides?: readonly HeroSlide[];
  }) {
    this.products = options?.products ?? MOCK_PRODUCTS;
    this.categories = options?.categories ?? MOCK_CATEGORIES;
    this.heroSlides = options?.heroSlides ?? MOCK_HERO_SLIDES;
  }

  async getHomeShowcase(
    signal?: AbortSignal,
  ): Promise<ApiResult<HomeShowcaseData>> {
    if (signal?.aborted) {
      return {
        ok: false,
        error: {
          code: 'ABORTED',
          message: 'La solicitud fue cancelada.',
        },
      };
    }

    return {
      ok: true,
      data: {
        heroSlides: this.heroSlides,
        categories: this.categories.filter((cat) => cat.featuredInHome),
        featuredProducts: this.products.filter((prod) => prod.isFeatured),
      },
    };
  }

  async listProducts(
    filters: CatalogFilters,
    page = 1,
    pageSize = 20,
    signal?: AbortSignal,
  ): Promise<ApiResult<PaginatedResult<Product>>> {
    if (signal?.aborted) {
      return {
        ok: false,
        error: {
          code: 'ABORTED',
          message: 'La solicitud fue cancelada.',
        },
      };
    }

    const safePage = Math.max(1, Math.floor(page));
    const safePageSize = Math.max(1, Math.min(50, Math.floor(pageSize)));
    const matching = filterAndSortProducts(this.products, filters);
    const start = (safePage - 1) * safePageSize;
    const items = matching.slice(start, start + safePageSize);

    return {
      ok: true,
      data: {
        items,
        totalCount: matching.length,
        page: safePage,
        pageSize: safePageSize,
        hasMore: start + items.length < matching.length,
      },
    };
  }

  async getProductById(
    productId: string,
    signal?: AbortSignal,
  ): Promise<ApiResult<Product>> {
    if (signal?.aborted) {
      return {
        ok: false,
        error: {
          code: 'ABORTED',
          message: 'La solicitud fue cancelada.',
        },
      };
    }

    const found = this.products.find(
      (item) => item.id === productId || item.slug === productId,
    );
    if (!found) {
      return {
        ok: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Este producto no está disponible en el catálogo actual.',
          statusCode: 404,
        },
      };
    }

    return { ok: true, data: found };
  }

  async listCategories(
    signal?: AbortSignal,
  ): Promise<ApiResult<readonly Category[]>> {
    if (signal?.aborted) {
      return {
        ok: false,
        error: {
          code: 'ABORTED',
          message: 'La solicitud fue cancelada.',
        },
      };
    }

    return {
      ok: true,
      data: this.categories,
    };
  }
}

export const defaultCatalogService: CatalogService = new MockCatalogService();
