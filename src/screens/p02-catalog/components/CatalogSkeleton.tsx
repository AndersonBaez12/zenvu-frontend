import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ProductCardSkeleton, Skeleton } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { RADII, SPACING } from '../../../theme/tokens';

/** Skeleton estructural de P02 (chips + barra resultados + grilla de tarjetas) con CLS = 0 */
export function CatalogSkeleton(): React.JSX.Element {
  const responsive = useResponsive();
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
    <View testID="p02-loading-skeleton" style={styles.root}>
      <View style={styles.chipsRow}>
        {[82, 94, 114, 102, 118].map((w, idx) => (
          <Skeleton key={idx} width={w} height={44} borderRadius={RADII.pill} />
        ))}
      </View>

      <View style={styles.barRow}>
        <Skeleton width={160} height={18} borderRadius={6} />
        <Skeleton width={110} height={44} borderRadius={RADII.md} />
      </View>

      <View style={[styles.grid, { gap: responsive.gridGap }]}>
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <View key={index} style={{ width: cardWidth }}>
            <ProductCardSkeleton />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: SPACING[4],
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[3],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
