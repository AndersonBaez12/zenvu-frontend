import React, { useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { BuyerNoticeBanner, BuyerPageLayout, BuyerProductCard, BuyerSkeleton } from '../../components/buyer';
import { SearchBar } from '../../components/navigation/SearchBar';
import { Button } from '../../components/ui/Button';
import { ErrorState, EmptyState, OfflineBanner } from '../../components/ui/States';
import { LoadMore, catalogBatch, useLoadMore } from '../../components/ui/LoadMore';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { P11BuyerCatalogScreenProps } from '../../types/navigation';
import { countBuyerActiveFilters } from '../../services/buyerService';
import { formatResultCount } from '../../utils/formatters';
import { BuyerCatalogModals } from './components/BuyerCatalogModals';
import { BuyerCategoryChips } from './components/BuyerCategoryChips';
import { BuyerCollectionTabs } from './components/BuyerCollectionTabs';

export function P11BuyerCatalogScreen({
  uiState,
  errorInfo,
  products,
  totalCount,
  categories,
  filters,
  favoriteProductIds,
  cartSummary,
  isSubmittingProductId,
  bannerNotice,
  activeDockTab = 'categories',
  onFiltersChange,
  onResetFilters,
  onSelectProduct,
  onToggleFavorite,
  onAddToCart,
  onOpenCart,
  onNavigateBuyer,
  onSelectDockTab,
  onRetry,
}: P11BuyerCatalogScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [sortOpen, setSortOpen] = useState(false);
  const loadMore = useLoadMore('p11.lotes', products.length, catalogBatch(!responsive.isMobileLayout));
  const [filterOpen, setFilterOpen] = useState(false);
  const activeFilterCount = useMemo(() => countBuyerActiveFilters(filters), [filters]);
  const availableWidth = Math.min(responsive.width, responsive.containerMaxWidth) - responsive.horizontalPadding * 2;
  const cardWidth = Math.max(0, Math.floor((availableWidth - responsive.gridGap * (responsive.productGridColumns - 1)) / responsive.productGridColumns));
  const searchProps = {
    value: filters.searchQuery,
    onChangeText: (searchQuery: string) => onFiltersChange({ ...filters, searchQuery }),
    onSubmit: (searchQuery: string) => onFiltersChange({ ...filters, searchQuery }),
    placeholder: 'Buscar en el catálogo...',
  };

  let body: React.ReactNode;
  if (uiState === 'loading') {
    body = <BuyerSkeleton variant="catalog" testID="p11-skeleton" />;
  } else if (uiState === 'error') {
    body = <ErrorState testID="p11-error-state" title={errorInfo?.title ?? 'No pudimos cargar el catálogo'} message={errorInfo?.message ?? 'Tus filtros se conservarán al reintentar.'} onRetry={onRetry} />;
  } else if (uiState === 'empty' || products.length === 0) {
    body = <EmptyState testID="p11-empty-state" title="No encontramos productos que coincidan" description="Prueba otro término o limpia los filtros para ver más opciones." actionLabel="Limpiar filtros" onAction={onResetFilters} icon="search" />;
  } else {
    body = (
      <>
        {uiState === 'offline' ? <OfflineBanner testID="p11-offline-banner" message="Sin conexión a internet. Puedes explorar los productos guardados; agregar al carrito requiere conexión." onRetry={onRetry} /> : null}
        <BuyerNoticeBanner notice={bannerNotice} testID="p11-banner-notice" />
        {!responsive.isDesktopHeader ? <SearchBar {...searchProps} testID="p11-mobile-search" /> : null}
        <View style={styles.titleBlock}>
          <Text testID="p11-heading" role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>Catálogo del comprador</Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Tecnología seleccionada con información clara y vendedores verificados.</Text>
        </View>
        <BuyerCollectionTabs value={filters.collectionTab} onChange={(collectionTab) => onFiltersChange({ ...filters, collectionTab })} />
        <BuyerCategoryChips categories={categories} selectedId={filters.categoryId} onSelect={(categoryId) => onFiltersChange({ ...filters, categoryId })} />
        <View style={styles.resultsBar}>
          <View style={styles.resultCopy}>
            <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>Para ti</Text>
            <Text accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.textSecondary }]}>{formatResultCount(totalCount)}</Text>
          </View>
          <View style={styles.toolbar}>
            <Button variant="secondary" testID="p11-sort-trigger" label="Ordenar" onPress={() => setSortOpen(true)} style={styles.toolbarButton} />
            <Button variant="secondary" testID="p11-filter-trigger" label={activeFilterCount > 0 ? `Filtrar (${activeFilterCount})` : 'Filtrar'} onPress={() => setFilterOpen(true)} style={styles.toolbarButton} />
          </View>
        </View>
        {activeFilterCount > 0 ? (
          <View style={styles.activeFilters}>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>Filtros activos</Text>
            <Button variant="ghost" label="Limpiar todo" onPress={onResetFilters} style={styles.clearButton} textStyle={{ color: colors.accentText }} />
          </View>
        ) : null}
        <View testID="p11-product-grid" style={[styles.productGrid, { gap: responsive.gridGap }]}>
          {products.slice(0, loadMore.shown).map((product) => (
            <View key={product.id} style={{ width: cardWidth, minWidth: responsive.productGridColumns === 1 ? '100%' : undefined }}>
              <BuyerProductCard
                product={product}
                isFavorite={favoriteProductIds.includes(product.id)}
                cartQuantity={cartSummary.items.find((item) => item.productId === product.id)?.quantity ?? 0}
                isOffline={uiState === 'offline'}
                isSubmitting={isSubmittingProductId === product.id}
                compact={responsive.isCompact}
                onSelect={onSelectProduct}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
              />
            </View>
          ))}
        </View>
        <LoadMore testID="p11-load-more" shown={loadMore.shown} total={products.length} itemLabel="productos" onLoadMore={loadMore.loadMore} />
        <View accessibilityLiveRegion="polite" style={styles.srOnly}><Text>{totalCount} productos disponibles</Text></View>
      </>
    );
  }

  return (
    <>
      <BuyerPageLayout
        testID="p11"
        scrollMemoryKey="p11-catalog"
        activeDestination="catalog"
        activeDockTab={activeDockTab}
        bagCount={cartSummary.totalItems}
        desktopSearchProps={responsive.isDesktopHeader ? { ...searchProps, testID: 'p11-desktop-search' } : undefined}
        onNavigate={onNavigateBuyer}
        onOpenCart={onOpenCart}
        onSelectDockTab={onSelectDockTab}
      >
        {body}
      </BuyerPageLayout>
      <BuyerCatalogModals filters={filters} sortOpen={sortOpen} filterOpen={filterOpen} onChange={onFiltersChange} onReset={onResetFilters} onCloseSort={() => setSortOpen(false)} onCloseFilter={() => setFilterOpen(false)} testID="p11" />
    </>
  );
}

const styles = StyleSheet.create({
  titleBlock: { gap: 5 },
  resultsBar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  resultCopy: { minWidth: 140, flexShrink: 1, gap: 3 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toolbarButton: { minHeight: 44, borderRadius: RADII.pill },
  activeFilters: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  clearButton: { minHeight: 44, paddingHorizontal: 8 },
  productGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch' },
  srOnly: { position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' },
});
