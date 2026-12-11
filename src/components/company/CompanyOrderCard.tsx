import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyOrderSummary } from '../../types/company';
import { formatBogotaDate, formatCop } from '../../utils/formatters';
import { Icon } from '../icons/Icons';
import { SafeImage } from '../ui/SafeImage';
import { SurfaceCard } from '../ui/SurfaceCard';

function orderBadgeLabel(status: CompanyOrderSummary['status']): string {
  return status === 'Pendiente' ? 'Por preparar' : status;
}

export function CompanyOrderStatusBadge({ status }: { readonly status: CompanyOrderSummary['status'] }): React.JSX.Element {
  const { colors, components } = useTheme();
  const warning = status === 'Pendiente' || status === 'En preparación';
  const tone = warning ? colors.statusWarning : colors.accentText;
  return (
    <View style={[styles.badge, { backgroundColor: warning ? colors.statusWarningBg : colors.bgAccentSoft, borderColor: colors.borderSubtle, borderWidth: components.borderWidth }]}>
      <Icon name={warning ? 'clock' : status === 'Entregado' ? 'check' : 'package'} size={14} color={tone} />
      <Text style={[styles.badgeLabel, { color: tone }]}>{orderBadgeLabel(status)}</Text>
    </View>
  );
}

export interface CompanyOrderCardProps {
  readonly order: CompanyOrderSummary;
  /** Sin `onPress` la tarjeta es solo informativa. */
  readonly onPress?: (orderId: string) => void;
  readonly testID: string;
}

export function CompanyOrderCard({ order, onPress, testID }: CompanyOrderCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const badge = orderBadgeLabel(order.status);

  const body = (
    <>
      <SafeImage source={order.image.source} alt={order.image.alt} width={68} height={68} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} />
      <View style={styles.copy}>
        <View style={styles.line}>
          <Text style={[typography.micro, styles.bold, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{order.orderCode}</Text>
          <CompanyOrderStatusBadge status={order.status} />
        </View>
        <Text numberOfLines={2} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{order.productName}</Text>
        <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary }]}>{order.customerLabel}</Text>
        <View style={styles.line}>
          <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatBogotaDate(new Date(order.createdAtIso))}</Text>
          <Text style={[typography.bodyDense, styles.bold, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{formatCop(order.totalCop)}</Text>
        </View>
      </View>
    </>
  );

  return (
    <SurfaceCard borderRadius={RADII.card}>
      {onPress ? (
        <Pressable
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={`Ver pedido ${order.orderCode}, ${order.productName}, ${formatCop(order.totalCop)}, ${badge}`}
          onPress={() => onPress(order.id)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.card, getWebFocusRingStyle(focused, colors.focusRing)]}
        >
          {body}
          <Icon name="chevron-right" size={17} color={colors.textSecondary} />
        </Pressable>
      ) : (
        <View testID={testID} style={styles.card}>{body}</View>
      )}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 12, minWidth: 0, borderRadius: RADII.card },
  image: { width: 66, height: 66, flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: RADII.pill, paddingHorizontal: 9, minHeight: 28, maxWidth: '100%' },
  badgeLabel: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
});
