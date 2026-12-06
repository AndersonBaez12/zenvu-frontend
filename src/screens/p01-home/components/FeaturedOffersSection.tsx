import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { EmptyState, ProductCard } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';
import { formatIntegerCo } from '../../../utils/formatters';

export interface FeaturedOffersSectionProps {
  readonly products: readonly Product[];
  readonly totalOffersCount: number;
  readonly favoriteProductIds: readonly string[];
  readonly hasActiveLocalFilters: boolean;
  readonly onSelectProduct: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onViewAllOffers: () => void;
  readonly onClearLocalFilters: () => void;
  readonly testID?: string;
}

/**
 * Sección `Ofertas destacadas (N)` de P01:
 * - Grilla exacta `2 -> 3 -> 4` (degrada a `1` en 320px con `fontScale >= 1.3`).
 * - En `fitDesktopViewport` (`1280x800` / `1440x900` al 100%) muestra la fila curada
 *   de 4 productos con `aspectRatio="16/10"` para respetar `100dvh` sin scroll innecesario.
 */
export function FeaturedOffersSection({
  products,
  totalOffersCount,
  favoriteProductIds,
  hasActiveLocalFilters,
  onSelectProduct,
  onToggleFavorite,
  onViewAllOffers,
  onClearLocalFilters,
  testID = 'p01-featured-offers',
}: FeaturedOffersSectionProps): React.JSX.Element {
  const { colors, typography, accessibility } = useTheme();
  const responsive = useResponsive();
  const [viewAllFocused, setViewAllFocused] = useState<boolean>(false);

  const isDesktopFit = responsive.fitDesktopViewport;
  const isCompactMobileCards =
    responsive.isMobileLayout && accessibility.fontScaleMultiplier === 1;
  const displayedProducts = isDesktopFit ? products.slice(0, 4) : products;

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
    <View
      testID={testID}
      style={[styles.section, isDesktopFit ? styles.sectionCompact : null]}
    >
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <Text
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? 2 : undefined}
            accessibilityRole="header"
            style={[typography.sectionTitle, { color: colors.textPrimary }]}
          >
            Ofertas destacadas
          </Text>
          <Text
            style={[
              typography.bodyDense,
              TABULAR_NUMS_STYLE,
              { color: colors.textSecondary },
            ]}
          >
            {`(${formatIntegerCo(totalOffersCount)})`}
          </Text>
        </View>

        <Pressable
          testID={`${testID}-view-all`}
          accessibilityRole="button"
          accessibilityLabel="Ver todas las ofertas destacadas"
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          onPress={onViewAllOffers}
          onFocus={() => setViewAllFocused(true)}
          onBlur={() => setViewAllFocused(false)}
          style={[
            styles.viewAllButton,
            isDesktopFit ? styles.viewAllButtonCompact : null,
            getWebFocusRingStyle(viewAllFocused, colors.focusRing),
          ]}
        >
          <Text
            style={[
              typography.bodyDense,
              styles.viewAllLabel,
              { color: colors.linkOnCanvas },
            ]}
          >
            Ver todas
          </Text>
        </Pressable>
      </View>

      {displayedProducts.length === 0 ? (
        <EmptyState
          testID={`${testID}-empty`}
          title={
            hasActiveLocalFilters
              ? 'No encontramos ofertas con ese criterio'
              : 'No hay ofertas disponibles por ahora'
          }
          description={
            hasActiveLocalFilters
              ? 'Limpia tu búsqueda o filtro rápido para ver todas las ofertas destacadas.'
              : 'Explora el catálogo público para descubrir otros productos disponibles.'
          }
          actionLabel={
            hasActiveLocalFilters ? 'Limpiar filtros' : 'Explorar catálogo'
          }
          onAction={
            hasActiveLocalFilters ? onClearLocalFilters : onViewAllOffers
          }
        />
      ) : (
        <View
          testID={`${testID}-grid`}
          style={[styles.grid, { gap: responsive.gridGap }]}
        >
          {displayedProducts.map((product, idx) => (
            <View key={product.id} style={{ width: cardWidth }}>
              <ProductCard
                product={product}
                isFavorite={favoriteProductIds.includes(product.id)}
                aspectRatio={isDesktopFit ? '16/10' : '4/3'}
                singleLineTitle={isCompactMobileCards}
                entranceIndex={idx}
                onPress={onSelectProduct}
                onToggleFavorite={onToggleFavorite}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    gap: 8,
  },
  sectionCompact: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    flexShrink: 1,
    minWidth: 0,
  },
  viewAllButton: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: RADII.sm,
    flexShrink: 0,
  },
  viewAllButtonCompact: {
    minHeight: 32,
  },
  viewAllLabel: {
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    width: '100%',
  },
});
