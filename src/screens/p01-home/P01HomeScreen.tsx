import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppHeader,
  BottomDock,
  EmptyState,
  ErrorState,
  OfflineBanner,
  ScreenContainer,
  SearchBar,
} from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CategoryId } from '../../types/domain';
import type { DockTabId, P01HomeScreenProps } from '../../types/navigation';
import { normalizeSearchText } from '../../utils/formatters';
import { CategoryRow } from './components/CategoryRow';
import { FeaturedOffersSection } from './components/FeaturedOffersSection';
import { HeroCarousel } from './components/HeroCarousel';
import { HomeOverlays, type HomeOverlayKind } from './components/HomeOverlays';
import { HomeSkeleton } from './components/HomeSkeleton';

/**
 * P01 · Página de inicio (pantalla pública aislada, sin acoplamiento a router ni red).
 * - Fiel al diseño oficial Light & Dark (`p01 zenvu y todas.jpg` + `DESIGN.md`).
 * - `< 768px`: header 3 zonas + SearchBar cápsula + Hero (3 slides manuales) + 5 Categorías + Ofertas + BottomDock.
 * - `>= 768px`: cabecera única 1 fila (64px) con buscador integrado, 0 segundo buscador, 0 BottomDock.
 * - `1280x800` / `1440x900` (100%): presupuesto vertical `100dvh` sin scroll innecesario.
 */
export function P01HomeScreen({
  uiState,
  errorInfo,
  heroSlides,
  categories,
  featuredProducts,
  favoriteProductIds,
  searchQuery,
  activeDockTab = 'home',
  onSearchChange,
  onSearchSubmit,
  onOpenFilters,
  onOpenMenu,
  onHeroCtaPress,
  onSelectCategory,
  onViewAllCategories,
  onViewAllOffers,
  onSelectProduct,
  onToggleFavorite,
  onSelectDockTab,
  onRetry,
}: P01HomeScreenProps): React.JSX.Element {
  const { colors } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<CategoryId>('all');
  const [onlyDiscounted, setOnlyDiscounted] = useState<boolean>(false);
  const [activeOverlay, setActiveOverlay] = useState<HomeOverlayKind>('none');

  const activeFilterCount =
    (selectedCategoryId !== 'all' ? 1 : 0) + (onlyDiscounted ? 1 : 0);

  const filteredProducts = useMemo(() => {
    const query = normalizeSearchText(searchQuery);
    return featuredProducts.filter((product) => {
      if (selectedCategoryId !== 'all') {
        const matchesMain = product.categoryId === selectedCategoryId;
        const matchesSecondary =
          product.secondaryCategoryIds?.includes(selectedCategoryId) ?? false;
        if (!matchesMain && !matchesSecondary) {
          return false;
        }
      }
      if (onlyDiscounted && (product.discountPercent ?? 0) <= 0) {
        return false;
      }
      if (query.length > 0) {
        const haystack = normalizeSearchText(
          `${product.name} ${product.shortDescription} ${product.categoryLabel}`,
        );
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [featuredProducts, searchQuery, selectedCategoryId, onlyDiscounted]);

  const handleOpenMenu = (): void => {
    setActiveOverlay('menu');
    onOpenMenu();
  };

  const handleOpenFilters = (): void => {
    setActiveOverlay('filters');
    onOpenFilters();
  };

  const handleSelectCategory = (categoryId: CategoryId): void => {
    const nextCategoryId: CategoryId =
      categoryId === 'all' || selectedCategoryId === categoryId
        ? 'all'
        : categoryId;
    setSelectedCategoryId(nextCategoryId);
    onSelectCategory(nextCategoryId);
  };

  const handleApplyQuickFilters = (
    nextCategoryId: CategoryId,
    nextDiscounted: boolean,
  ): void => {
    setSelectedCategoryId(nextCategoryId);
    setOnlyDiscounted(nextDiscounted);
    onSelectCategory(nextCategoryId);
  };

  const handleClearLocalFilters = (): void => {
    setSelectedCategoryId('all');
    setOnlyDiscounted(false);
    onSelectCategory('all');
    if (searchQuery.length > 0) {
      onSearchChange('');
    }
  };

  const handleSelectDockTab = (tab: DockTabId): void => {
    onSelectDockTab(tab);
    if (tab === 'zenvu') {
      setActiveOverlay('assistant');
    } else if (tab === 'bag') {
      setActiveOverlay('bag');
    } else if (tab === 'profile') {
      setActiveOverlay('profile');
    }
  };

  const searchProps = {
    value: searchQuery,
    onChangeText: onSearchChange,
    onSubmit: onSearchSubmit,
    onOpenFilters: handleOpenFilters,
    activeFilterCount,
  };

  const showHero =
    (uiState === 'ideal' || uiState === 'offline') && heroSlides.length > 0;
  const isDesktopFit = responsive.fitDesktopViewport && uiState === 'ideal';
  const hasLocalFilters = activeFilterCount > 0 || searchQuery.trim().length > 0;

  return (
    <ScreenContainer
      testID="p01-home-screen"
      hasBottomDock
      contentStyle={isDesktopFit ? styles.desktopFitMain : undefined}
      header={
        <AppHeader
          testID="p01-header"
          activeTab={activeDockTab}
          onOpenMenu={handleOpenMenu}
          onPressBrand={() => {
            handleClearLocalFilters();
            onSelectDockTab('home');
          }}
          onSelectNavTab={(tab) => {
            onSelectDockTab(tab);
          }}
          desktopSearchProps={
            responsive.isDesktopHeader
              ? { ...searchProps, testID: 'p01-desktop-search' }
              : undefined
          }
        />
      }
      footer={
        <BottomDock
          testID="p01-bottom-dock"
          activeTab={activeDockTab}
          onSelectTab={handleSelectDockTab}
          bagCount={favoriteProductIds.length}
        />
      }
    >
      {!showHero ? (
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? 1 : undefined}
          accessibilityRole="header"
          style={[styles.srOnly, { color: colors.textPrimary }]}
        >
          Inicio ZENVU
        </Text>
      ) : null}

      <ScrollView
        testID="p01-scroll-view"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktopFit
            ? styles.scrollContentDesktopFit
            : responsive.showBottomDock
              ? { paddingBottom: 112 + insets.bottom }
              : null,
        ]}
      >
        {!responsive.isDesktopHeader ? (
          <SearchBar {...searchProps} testID="p01-mobile-search" />
        ) : null}

        {uiState === 'offline' ? (
          <OfflineBanner testID="p01-offline-banner" onRetry={onRetry} />
        ) : null}

        {uiState === 'loading' ? (
          <HomeSkeleton />
        ) : uiState === 'error' ? (
          <ErrorState
            testID="p01-error-state"
            title={errorInfo?.title ?? 'No pudimos cargar el inicio'}
            message={
              errorInfo?.message ??
              'Verifica tu conexión e inténtalo nuevamente.'
            }
            retryLabel={errorInfo?.retryLabel ?? 'Reintentar'}
            onRetry={onRetry}
          />
        ) : uiState === 'empty' ? (
          <EmptyState
            testID="p01-empty-state"
            title="No hay ofertas disponibles por ahora"
            description="Explora el catálogo público para ver todos los productos verificados en ZENVU."
            actionLabel="Explorar catálogo"
            onAction={onViewAllOffers}
          />
        ) : (
          <>
            {heroSlides.length > 0 ? (
              <HeroCarousel slides={heroSlides} onCtaPress={onHeroCtaPress} />
            ) : null}

            {categories.length > 0 ? (
              <CategoryRow
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={handleSelectCategory}
                onViewAll={onViewAllCategories}
              />
            ) : null}

            <FeaturedOffersSection
              products={filteredProducts}
              totalOffersCount={filteredProducts.length}
              favoriteProductIds={favoriteProductIds}
              hasActiveLocalFilters={hasLocalFilters}
              onSelectProduct={onSelectProduct}
              onToggleFavorite={onToggleFavorite}
              onViewAllOffers={onViewAllOffers}
              onClearLocalFilters={handleClearLocalFilters}
            />
          </>
        )}
      </ScrollView>

      <HomeOverlays
        activeOverlay={activeOverlay}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onlyDiscounted={onlyDiscounted}
        favoriteCount={favoriteProductIds.length}
        onClose={() => setActiveOverlay('none')}
        onOpenFiltersModal={handleOpenFilters}
        onSelectCategory={handleSelectCategory}
        onApplyQuickFilters={handleApplyQuickFilters}
        onClearFilters={handleClearLocalFilters}
        onViewAllCategories={onViewAllCategories}
        onViewAllOffers={onViewAllOffers}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  desktopFitMain: {
    paddingBottom: 12,
  },
  scrollContent: {
    paddingTop: SPACING[1],
    gap: SPACING[3],
  },
  scrollContentDesktopFit: {
    paddingTop: SPACING[3],
    gap: 14,
  },
  srOnly: {
    position: 'absolute',
    left: -9999,
    width: 1,
    height: 1,
    overflow: 'hidden',
  },
});
