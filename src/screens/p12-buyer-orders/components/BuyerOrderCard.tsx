import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerOrderSummary } from '../../../types/buyer';
import { formatBogotaDate, formatCop } from '../../../utils/formatters';
import { OrderStatusBadge } from '../../../components/buyer/OrderStatusBadge';
import { SafeImage } from '../../../components/ui/SafeImage';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';
import { BuyerIcon } from '../../../components/buyer/BuyerIcons';
import { Icon } from '../../../components/icons/Icons';

export interface BuyerOrderCardProps {
  readonly order: BuyerOrderSummary;
  readonly onPress: (orderId: string) => void;
  readonly testID?: string;
}

export function BuyerOrderCard({ order, onPress, testID }: BuyerOrderCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <SurfaceCard testID={testID ?? `p12-order-card-${order.id}`} borderRadius={RADII.card} contentStyle={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalle del pedido ${order.orderCode}, ${order.primaryProductName}, ${formatCop(order.totalCop)}`} onPress={() => onPress(order.id)} style={styles.pressable}>
        <SafeImage source={order.thumbnail.source} alt={order.thumbnail.alt} width={68} height={68} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} />
        <View style={styles.copy}>
          <View style={styles.topLine}>
            <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{order.orderCode}</Text>
            <OrderStatusBadge status={order.status} />
          </View>
          <Text numberOfLines={2} ellipsizeMode="tail" style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{order.primaryProductName}</Text>
          <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary }]}>{order.sellerName}</Text>
          <View style={styles.bottomLine}>
            <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatBogotaDate(new Date(order.createdAtIso))}</Text>
            <Text style={[typography.bodyDense, { color: colors.priceTextOnSurface, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{formatCop(order.totalCop)}</Text>
          </View>
          {order.requiresDeliveryPin ? <View style={styles.pinLine}><BuyerIcon name="pin-key" size={13} color={colors.accentIcon} /><Text style={[typography.micro, { color: colors.textSecondary }]}>Entrega protegida con PIN</Text></View> : null}
        </View>
        <View pointerEvents="none" style={styles.chevron}><Icon name="chevron-right" size={17} color={colors.textSecondary} /></View>
      </Pressable>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({ card: { padding: 0 }, pressable: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 12, minWidth: 0 }, image: { width: 66, height: 66, flexShrink: 0 }, copy: { flex: 1, minWidth: 0, gap: 4 }, topLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 5 }, bottomLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, pinLine: { flexDirection: 'row', alignItems: 'center', gap: 4 }, chevron: { flexShrink: 0, justifyContent: 'center' } });
