import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppHeader,
  BottomDock,
  EmptyState,
  ErrorState,
  OfflineBanner,
  ProductCard,
  ScreenContainer,
  SearchBar,
} from '../../components';
import { LoadMore, catalogBatch, useLoadMore } from '../../components/ui/LoadMore';
import { useScrollMemory } from '../../hooks/useScrollMemory';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CategoryId } from '../../types/domain';
import type { DockTabId, P02CatalogScreenProps } from '../../types/navigation';
import { ActiveFiltersBar } from './components/ActiveFiltersBar';
import { CatalogFiltersModal } from './components/CatalogFiltersModal';
import {
  CatalogOverlays,
  type CatalogOverlayKind,
} from './components/CatalogOverlays';
import { CatalogSkeleton } from './components/CatalogSkeleton';
import { CatalogSortModal } from './components/CatalogSortModal';
import { CategoryFilterChips } from './components/CategoryFilterChips';

/**
 * P02 · Catálogo público (pantalla pública aislada, sin acoplamiento a router ni red).
 * - `< 768px`: header 3 zonas + `<h1>` Catálogo público + SearchBar cápsula + chips + resultados + grilla 2 cols + BottomDock.
 * - `>= 768px`: cabecera única 1 fila (64px) integrando el único buscador (0 segundo buscador, 0 BottomDock) + grilla 3->4 cols.
 * - Implementa los 5 estados UI obligatorios (`ideal`, `loading`, `empty`, `error`, `offline`).
 */
export function P02CatalogScreen({
  uiState,
  errorInfo,
  products,
  totalCount,
  categories,
  filters,
  favoriteProductIds,
  activeDockTab = 'categories',
  onFiltersChange,
  onResetFilters,
  onSelectProduct,
  onToggleFavorite,
  onOpenMenu,
  onSelectDockTab,
  onRetry,
}: P02CatalogScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const scrollMemory = useScrollMemory('p02-catalog');
  const loadMore = useLoadMore('p02.lotes', products.length, catalogBatch(!responsive.isMobileLayout));

  const [sortOpen, setSortOpen] = useState<boolean>(false);
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const [activeOverlay, setActiveOverlay] =
    useState<CatalogOverlayKind>('none');

  const activeFilterCount =
    (filters.onlyDiscounted ? 1 : 0) +
    (filters.onlyAvailable ? 1 : 0) +
    (filters.onlyVerifiedSellers ? 1 : 0) +
    (filters.minPriceCop !== undefined || filters.maxPriceCop !== undefined
      ? 1
      : 0);

  const hasAnyFilter =
    activeFilterCount > 0 ||
    filters.categoryId !== 'all' ||
    filters.searchQuery.trim().length > 0;

  const selectedCategoryLabel = categories.find(
    (c) => c.id === filters.categoryId,
  )?.label;

  const handleOpenMenu = (): void => {
    setActiveOverlay('menu');
    onOpenMenu();
  };

  const handleSelectCategory = (categoryId: CategoryId): void => {
    onFiltersChange({ ...filters, categoryId });
  };

  const handleSearchChange = (searchQuery: string): void => {
    onFiltersChange({ ...filters, searchQuery });
  };

  const handleRemoveFilter = (
    key:
      | 'category'
      | 'search'
      | 'discounted'
      | 'available'
      | 'verified'
      | 'price',
  ): void => {
    switch (key) {
      case 'category':
        onFiltersChange({ ...filters, categoryId: 'all' });
        break;
      case 'search':
        onFiltersChange({ ...filters, searchQuery: '' });
        break;
      case 'discounted':
        onFiltersChange({ ...filters, onlyDiscounted: false });
        break;
      case 'available':
        onFiltersChange({ ...filters, onlyAvailable: false });
        break;
      case 'verified':
        onFiltersChange({ ...filters, onlyVerifiedSellers: false });
        break;
      case 'price':
        onFiltersChange({
          ...filters,
          minPriceCop: undefined,
          maxPriceCop: undefined,
        });
        break;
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
    value: filters.searchQuery,
    onChangeText: handleSearchChange,
    onSubmit: handleSearchChange,
    onOpenFilters: () => setFiltersOpen(true),
    activeFilterCount,
  };

  const containerWidth = Math.min(responsive.width, responsive.containerMaxWidth);
  const availableWidth = Math.max(
    240,
    containerWidth - responsive.horizontalPadding * 2,
  );
  const cols = responsive.productGridColumns;
  const cardWidth = Math.floor(
    (availableWidth - responsive.gridGap * (cols - 1)) / cols,
  );

  return (
    <ScreenContainer
      testID="p02-catalog-screen"
      hasBottomDock
      header={
        <AppHeader
          testID="p02-header"
          activeTab={activeDockTab}
          onOpenMenu={handleOpenMenu}
          onPressBrand={() => onSelectDockTab('home')}
          onSelectNavTab={(tab) => onSelectDockTab(tab)}
          desktopSearchProps={
            responsive.isDesktopHeader
              ? { ...searchProps, testID: 'p02-desktop-search' }
              : undefined
          }
        />
      }
      footer={
        <BottomDock
          testID="p02-bottom-dock"
          activeTab={activeDockTab}
          onSelectTab={handleSelectDockTab}
          bagCount={favoriteProductIds.length}
        />
      }
    >
      <ScrollView
        ref={scrollMemory.ref}
        onScroll={scrollMemory.onScroll}
        onContentSizeChange={scrollMemory.onContentSizeChange}
        scrollEventThrottle={scrollMemory.scrollEventThrottle}
        testID="p02-scroll-view"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          responsive.showBottomDock
            ? { paddingBottom: 112 + insets.bottom }
            : null,
        ]}
      >
        {uiState === 'offline' ? (
          <OfflineBanner testID="p02-offline-banner" onRetry={onRetry} />
        ) : null}

        <View style={styles.titleSection}>
          <Text
            testID="p02-page-title"
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? 1 : undefined}
            accessibilityRole="header"
            style={[typography.pageTitle, { color: colors.textPrimary }]}
          >
            Catálogo público
          </Text>
        </View>

        {!responsive.isDesktopHeader ? (
          <SearchBar {...searchProps} testID="p02-mobile-search" />
        ) : null}

        {uiState === 'loading' ? (
          <CatalogSkeleton />
        ) : uiState === 'error' ? (
          <ErrorState
            testID="p02-error-state"
            title={errorInfo?.title ?? 'No pudimos cargar el catálogo público'}
            message={
              errorInfo?.message ??
              'Verifica tu conexión e inténtalo nuevamente. Tus filtros seleccionados se conservarán.'
            }
            retryLabel={errorInfo?.retryLabel ?? 'Reintentar'}
            onRetry={onRetry}
          />
        ) : (
          <>
            {categories.length > 0 ? (
              <CategoryFilterChips
                categories={categories}
                selectedCategoryId={filters.categoryId}
                onSelectCategory={handleSelectCategory}
              />
            ) : null}

            <ActiveFiltersBar
              totalCount={uiState === 'empty' ? 0 : totalCount}
              filters={filters}
              activeFilterCount={activeFilterCount}
              categoryLabel={selectedCategoryLabel}
              onOpenSort={() => setSortOpen(true)}
              onOpenFilters={() => setFiltersOpen(true)}
              onRemoveFilter={handleRemoveFilter}
              onResetAll={onResetFilters}
            />

            {uiState === 'empty' || products.length === 0 ? (
              <EmptyState
                testID="p02-empty-state"
                title="No encontramos productos que coincidan"
                description={
                  hasAnyFilter
                    ? 'Ajusta el término de búsqueda o limpia los filtros aplicados para ver el catálogo completo.'
                    : 'En este momento no hay productos publicados en el catálogo público.'
                }
                actionLabel={hasAnyFilter ? 'Limpiar filtros' : 'Reintentar'}
                onAction={hasAnyFilter ? onResetFilters : onRetry}
              />
            ) : (
              <View
                testID="p02-products-grid"
                style={[styles.grid, { gap: responsive.gridGap }]}
              >
                {products.slice(0, loadMore.shown).map((product, idx) => (
                  <View key={product.id} style={{ width: cardWidth }}>
                    <ProductCard
                      product={product}
                      isFavorite={favoriteProductIds.includes(product.id)}
                      entranceIndex={idx}
                      onPress={onSelectProduct}
                      onToggleFavorite={onToggleFavorite}
                    />
                  </View>
                ))}
              </View>
            )}
            {products.length ? <LoadMore testID="p02-load-more" shown={loadMore.shown} total={products.length} itemLabel="productos" onLoadMore={loadMore.loadMore} /> : null}
          </>
        )}
      </ScrollView>

      <CatalogSortModal
        visible={sortOpen}
        currentSort={filters.sortBy}
        onSelectSort={(sortBy) => onFiltersChange({ ...filters, sortBy })}
        onClose={() => setSortOpen(false)}
      />

      <CatalogFiltersModal
        visible={filtersOpen}
        filters={filters}
        onApply={onFiltersChange}
        onReset={onResetFilters}
        onClose={() => setFiltersOpen(false)}
      />

      <CatalogOverlays
        activeOverlay={activeOverlay}
        favoriteCount={favoriteProductIds.length}
        onClose={() => setActiveOverlay('none')}
        onOpenFilters={() => setFiltersOpen(true)}
        onResetFilters={onResetFilters}
        onSelectDockTab={onSelectDockTab}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: SPACING[3],
    gap: SPACING[4],
  },
  titleSection: {
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    width: '100%',
  },
});
