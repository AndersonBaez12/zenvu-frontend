import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ProductCardSkeleton, Skeleton } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { RADII, SPACING } from '../../../theme/tokens';

/** Skeleton de P01 con idéntica geometría (Hero + 5 categorías + 4 tarjetas) para CLS = 0 */
export function HomeSkeleton(): React.JSX.Element {
  const responsive = useResponsive();
  const isDesktopFit = responsive.fitDesktopViewport;
  const heroHeight = isDesktopFit ? 204 : 196;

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
    <View testID="p01-loading-skeleton" style={styles.root}>
      <Skeleton height={heroHeight} borderRadius={RADII.hero} />

      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Skeleton width={120} height={20} borderRadius={6} />
          <Skeleton width={72} height={16} borderRadius={6} />
        </View>
        <View style={styles.categoriesRow}>
          {[0, 1, 2, 3, 4].map((index) => (
            <View key={index} style={styles.catSlot}>
              <Skeleton
                height={isDesktopFit ? 68 : 78}
                borderRadius={RADII.category}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.headerRow}>
          <Skeleton width={180} height={20} borderRadius={6} />
          <Skeleton width={72} height={16} borderRadius={6} />
        </View>
        <View style={[styles.grid, { gap: responsive.gridGap }]}>
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={{ width: cardWidth }}>
              <ProductCardSkeleton
                aspectRatio={isDesktopFit ? '16/10' : '4/3'}
              />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: SPACING[4],
  },
  section: {
    width: '100%',
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  catSlot: {
    flex: 1,
    minWidth: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
