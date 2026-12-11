import React from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { RADII, SPACING } from '../../theme/tokens';
import { Skeleton } from '../ui/Skeleton';
import { SurfaceCard } from '../ui/SurfaceCard';

export type BuyerSkeletonVariant = 'dashboard' | 'catalog' | 'detail' | 'orders';

export interface BuyerSkeletonProps {
  readonly variant: BuyerSkeletonVariant;
  readonly testID?: string;
}

function SkeletonCard({ children, testID }: { readonly children: ReactNode; readonly testID: string }): React.JSX.Element {
  return <SurfaceCard testID={testID} borderRadius={RADII.hero} elevation="none" contentStyle={styles.card}>{children}</SurfaceCard>;
}

export function BuyerSkeleton({ variant, testID = `buyer-skeleton-${variant}` }: BuyerSkeletonProps): React.JSX.Element {
  const responsive = useResponsive();
  if (variant === 'catalog') {
    return (
      <View testID={testID} style={styles.root}>
        <View style={styles.chips}>{[0, 1, 2, 3].map((key) => <Skeleton key={key} width={88} height={40} borderRadius={RADII.pill} />)}</View>
        <Skeleton width="54%" height={26} />
        <View style={[styles.grid, { gap: responsive.gridGap }]}>{[0, 1, 2, 3, 4, 5].map((key) => <SurfaceCard key={key} borderRadius={RADII.card} contentStyle={styles.productCard}><Skeleton height={120} /><Skeleton width="78%" height={16} /><Skeleton width="48%" height={12} /><Skeleton width="64%" height={18} /><Skeleton height={44} borderRadius={RADII.pill} /></SurfaceCard>)}</View>
      </View>
    );
  }

  if (variant === 'detail') {
    return (
      <View testID={testID} style={[styles.detail, responsive.isDesktopHeader ? styles.detailDesktop : null]}>
        <SkeletonCard testID={`${testID}-gallery`}><Skeleton height={240} borderRadius={RADII.hero} /><Skeleton width="40%" height={14} /></SkeletonCard>
        <SkeletonCard testID={`${testID}-purchase`}><Skeleton width="80%" height={24} /><Skeleton width="44%" height={15} /><Skeleton width="60%" height={30} /><Skeleton height={118} /><Skeleton height={54} /><Skeleton height={50} borderRadius={RADII.pill} /><Skeleton height={50} borderRadius={RADII.pill} /></SkeletonCard>
      </View>
    );
  }

  if (variant === 'orders') {
    return (
      <View testID={testID} style={styles.root}>
        <View style={styles.chips}>{[0, 1, 2].map((key) => <Skeleton key={key} width={96} height={44} borderRadius={RADII.pill} />)}</View>
        <SkeletonCard testID={`${testID}-cart`}><Skeleton width="42%" height={20} /><Skeleton height={68} /><Skeleton height={44} borderRadius={RADII.pill} /></SkeletonCard>
        {[0, 1, 2].map((key) => <SkeletonCard key={key} testID={`${testID}-order-${key}`}><View style={styles.orderRow}><Skeleton width={64} height={64} borderRadius={RADII.md} /><View style={styles.orderCopy}><Skeleton width="50%" height={14} /><Skeleton width="86%" height={16} /><Skeleton width="60%" height={12} /></View></View></SkeletonCard>)}
      </View>
    );
  }

  return (
    <View testID={testID} style={[styles.dashboard, responsive.fitDesktopViewport ? styles.dashboardDesktop : null]}>
      <View style={styles.dashboardColumn}>
        <SkeletonCard testID={`${testID}-welcome`}><Skeleton width="52%" height={16} /><Skeleton width="66%" height={26} /><Skeleton height={14} /><Skeleton width="76%" height={13} /><Skeleton height={8} borderRadius={RADII.pill} /></SkeletonCard>
        <View style={[styles.grid, { gap: 10 }]}>{Array.from({ length: 4 }, (_, key) => <SurfaceCard key={key} borderRadius={RADII.card} contentStyle={styles.kpi}><Skeleton width={28} height={28} borderRadius={RADII.pill} /><Skeleton width="50%" height={22} /><Skeleton width="75%" height={12} /></SurfaceCard>)}</View>
      </View>
      <View style={styles.dashboardColumn}>
        <SkeletonCard testID={`${testID}-quick-actions`}><Skeleton width="46%" height={20} /><View style={[styles.grid, { gap: 8 }]}>{Array.from({ length: 4 }, (_, key) => <Skeleton key={key} height={84} />)}</View></SkeletonCard>
        <SkeletonCard testID={`${testID}-recent-orders`}><Skeleton width="64%" height={20} /><View style={styles.orderRow}><Skeleton width={64} height={64} borderRadius={RADII.md} /><View style={styles.orderCopy}><Skeleton width="42%" height={14} /><Skeleton width="82%" height={16} /><Skeleton width="60%" height={12} /></View></View></SkeletonCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: SPACING[4] },
  card: { padding: SPACING[4], gap: SPACING[3] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  productCard: { width: '48%', flexGrow: 1, gap: 9, padding: 10 },
  detail: { width: '100%', gap: 14 },
  detailDesktop: { flexDirection: 'row' },
  dashboard: { width: '100%', gap: 14 },
  dashboardDesktop: { flex: 1, flexDirection: 'row' },
  dashboardColumn: { flex: 1, minWidth: 0, gap: 14 },
  kpi: { flex: 1, minWidth: 120, minHeight: 104, gap: 8, padding: 14 },
  orderRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  orderCopy: { flex: 1, minWidth: 0, gap: 7 },
});
