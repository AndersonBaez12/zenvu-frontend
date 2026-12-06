import type {
  CatalogFilters,
  Category,
  CategoryId,
  HeroSlide,
  Product,
} from './domain';
import type { UiAsyncState, UiErrorInfo } from './ui';

export type DockTabId = 'home' | 'categories' | 'zenvu' | 'bag' | 'profile';

export type PreviewScreenId = 'p01-home' | 'p02-catalog' | 'p02a-product-detail';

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
}
