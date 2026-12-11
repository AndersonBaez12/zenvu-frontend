import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerOrderSummary, BuyerOrderTab } from '../../../types/buyer';
import { formatBogotaDate, formatCop } from '../../../utils/formatters';
import { BuyerIcon } from '../../../components/buyer/BuyerIcons';
import { OrderStatusBadge } from '../../../components/buyer/OrderStatusBadge';
import { Button } from '../../../components/ui/Button';
import { SafeImage } from '../../../components/ui/SafeImage';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';

export interface BuyerRecentOrdersCardProps {
  readonly orders: readonly BuyerOrderSummary[];
  readonly onSelectOrder: (orderId: string) => void;
  readonly onOpenOrdersTab: (tab: BuyerOrderTab) => void;
  readonly onExploreCatalog: () => void;
  readonly testID?: string;
}

export function BuyerRecentOrdersCard({ orders, onSelectOrder, onOpenOrdersTab, onExploreCatalog, testID = 'p10-recent-orders' }: BuyerRecentOrdersCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const recent = orders.find((order) => order.status === 'in_transit' || order.status === 'preparing');
  return (
    <SurfaceCard testID={testID} borderRadius={RADII.hero} contentStyle={styles.card}>
      <View style={styles.headingRow}>
        <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary, flex: 1 }]}>Pedido en camino</Text>
        <Button variant="ghost" label="Ver todos" onPress={() => onOpenOrdersTab('active')} style={styles.linkButton} textStyle={{ color: colors.accentText, fontWeight: '600' }} />
      </View>
      {recent ? (
        <Pressable testID={`${testID}-order-${recent.id}`} accessibilityRole="button" accessibilityLabel={`Ver detalle del pedido ${recent.orderCode}, ${recent.primaryProductName}`} onPress={() => onSelectOrder(recent.id)} style={styles.orderRow}>
          <SafeImage source={recent.thumbnail.source} alt={recent.thumbnail.alt} width={64} height={64} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} />
          <View style={styles.orderCopy}>
            <View style={styles.orderMeta}><Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{recent.orderCode}</Text><OrderStatusBadge status={recent.status} /></View>
            <Text numberOfLines={1} style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{recent.primaryProductName}</Text>
            <Text style={[typography.micro, { color: colors.priceTextOnSurface, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{formatCop(recent.totalCop)}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatBogotaDate(new Date(recent.createdAtIso))}</Text>
            {recent.requiresDeliveryPin ? <View style={styles.pinLine}><BuyerIcon name="pin-key" size={13} color={colors.accentIcon} /><Text style={[typography.micro, { color: colors.textSecondary }]}>Entrega con código</Text></View> : null}
          </View>
        </Pressable>
      ) : (
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>No tienes envíos en curso por ahora.</Text>
      )}
      <Button variant="secondary" fullWidth label={recent ? 'Ver seguimiento' : 'Explorar catálogo'} onPress={recent ? () => onOpenOrdersTab('active') : onExploreCatalog} />
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({ card: { padding: 18, gap: 12 }, headingRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, linkButton: { minHeight: 44 }, orderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, image: { width: 64, height: 64, flexShrink: 0 }, orderCopy: { flex: 1, minWidth: 0, gap: 4 }, orderMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, pinLine: { flexDirection: 'row', alignItems: 'center', gap: 4 } });
