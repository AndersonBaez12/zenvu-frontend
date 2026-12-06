import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton, SurfaceCard } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { RADII, SPACING } from '../../../theme/tokens';

/** Skeleton estructural de P02A respetando 1 columna (< 768px) y 2 columnas (>= 768px) */
export function ProductDetailSkeleton(): React.JSX.Element {
  const responsive = useResponsive();
  const isTwoColumn = responsive.detailLayout === 'asymmetric-two-column';

  const mediaBlock = (
    <View style={styles.leftColumn}>
      <Skeleton height={isTwoColumn ? 340 : 250} borderRadius={RADII.hero} />
      <SurfaceCard
        borderRadius={RADII.category}
        elevation="none"
        contentStyle={styles.cardPad}
      >
        <Skeleton width="45%" height={18} borderRadius={6} />
        <Skeleton width="95%" height={14} borderRadius={6} />
        <Skeleton width="88%" height={14} borderRadius={6} />
        <Skeleton width="72%" height={14} borderRadius={6} />
      </SurfaceCard>
    </View>
  );

  const infoBlock = (
    <View style={styles.rightColumn}>
      <SurfaceCard
        borderRadius={RADII.hero}
        elevation="none"
        contentStyle={styles.cardPad}
      >
        <View style={styles.metaRow}>
          <Skeleton width={120} height={16} borderRadius={6} />
          <Skeleton width={90} height={26} borderRadius={RADII.pill} />
        </View>
        <Skeleton width="86%" height={28} borderRadius={8} />
        <Skeleton width={140} height={16} borderRadius={6} />
        <Skeleton width="58%" height={32} borderRadius={8} />
        <Skeleton height={48} borderRadius={RADII.lg} />
        <Skeleton height={54} borderRadius={RADII.lg} />
        <Skeleton height={52} borderRadius={RADII.pill} />
      </SurfaceCard>
    </View>
  );

  return (
    <View
      testID="p02a-loading-skeleton"
      style={isTwoColumn ? styles.twoCol : styles.stacked}
    >
      {mediaBlock}
      {infoBlock}
    </View>
  );
}

const styles = StyleSheet.create({
  stacked: {
    width: '100%',
    gap: SPACING[4],
  },
  twoCol: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
  },
  leftColumn: {
    flex: 56,
    minWidth: 0,
    gap: SPACING[4],
  },
  rightColumn: {
    flex: 44,
    minWidth: 0,
  },
  cardPad: {
    padding: SPACING[5],
    gap: SPACING[3],
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
