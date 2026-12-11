import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyOrderSummary } from '../../types/company';
import { formatBogotaDate, formatCop } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { SafeImage } from '../ui/SafeImage';
import { SurfaceCard } from '../ui/SurfaceCard';
import { CompanyOrderStatusBadge } from './CompanyOrderCard';

const PAGE_SIZE = 10;

export interface CompanyOrderTableProps {
  readonly orders: readonly CompanyOrderSummary[];
  readonly selectedOrderId?: string;
  readonly onOpenOrder: (orderId: string) => void;
}

export function CompanyOrderTable({ orders, selectedOrderId, onOpenOrder }: CompanyOrderTableProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [page, setPage] = useState(0);
  const [focused, setFocused] = useState<string | null>(null);
  const lastPage = Math.max(0, Math.ceil(orders.length / PAGE_SIZE) - 1);
  const current = Math.min(page, lastPage);
  const start = current * PAGE_SIZE;
  const rows = orders.slice(start, start + PAGE_SIZE);
  const label = [typography.micro, { color: colors.textSecondary }];
  const cell = [typography.micro, { color: colors.textPrimary }, TABULAR_NUMS_STYLE];

  return (
    <SurfaceCard borderRadius={RADII.card} contentStyle={styles.table}>
      <View testID="company-order-table">
        <View style={[styles.row, styles.head, { borderBottomColor: colors.divider }]}>
          <Text style={[label, styles.code]}>Pedido</Text>
          <Text style={[label, styles.product]}>Producto</Text>
          <Text style={[label, styles.customer]}>Cliente</Text>
          <Text style={[label, styles.date]}>Fecha</Text>
          <Text style={[label, styles.status]}>Estado</Text>
          <Text style={[label, styles.total]}>Total</Text>
        </View>
        {rows.map((order) => {
          const selected = order.id === selectedOrderId;
          return (
            <Pressable
              key={order.id}
              testID={`p32-order-${order.orderCode}`}
              accessibilityRole="button"
              accessibilityLabel={`Ver pedido ${order.orderCode}, ${order.productName}, ${order.customerLabel}, ${formatCop(order.totalCop)}, ${order.status}`}
              accessibilityState={{ selected }}
              onPress={() => onOpenOrder(order.id)}
              onFocus={() => setFocused(order.id)}
              onBlur={() => setFocused(null)}
              style={[
                styles.row,
                { borderBottomColor: colors.divider },
                selected ? [styles.selected, { backgroundColor: colors.bgAccentSoft }] : null,
                getWebFocusRingStyle(focused === order.id, colors.focusRing),
              ]}
            >
              <Text style={[cell, styles.code, styles.bold]}>{order.orderCode}</Text>
              <View style={[styles.product, styles.productCell]}>
                <SafeImage source={order.image.source} alt={order.image.alt} width={40} height={40} aspectRatio="1/1" fitMode="contain" borderRadius={RADII.md} padding={2} style={styles.image} />
                <Text numberOfLines={2} style={[typography.bodyDense, styles.productName, { color: colors.textPrimary }]}>{order.productName}</Text>
              </View>
              <Text numberOfLines={2} style={[cell, styles.customer]}>{order.customerLabel}</Text>
              <Text style={[cell, styles.date]}>{formatBogotaDate(new Date(order.createdAtIso)).replace(/ de \d{4}$/, '')}</Text>
              <View style={styles.status}><CompanyOrderStatusBadge status={order.status} /></View>
              <Text style={[cell, styles.total, styles.bold, { color: colors.priceTextOnSurface }]}>{formatCop(order.totalCop)}</Text>
            </Pressable>
          );
        })}
        <View style={styles.pager}>
          <Text style={label}>{orders.length === 0 ? 'Sin pedidos' : `${start + 1}–${start + rows.length} de ${orders.length}`}</Text>
          <View style={styles.pagerButtons}>
            <Button testID="company-order-table-prev" variant="secondary" label="Anterior" disabled={current === 0} onPress={() => setPage(current - 1)} />
            <Button testID="company-order-table-next" variant="secondary" label="Siguiente" disabled={current >= lastPage} onPress={() => setPage(current + 1)} />
          </View>
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  table: { paddingHorizontal: SPACING[2], paddingVertical: 4 },
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: SPACING[1], paddingHorizontal: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  head: { minHeight: 40 },
  selected: { borderRadius: RADII.md },
  code: { width: 70 },
  product: { flex: 1, minWidth: 0 },
  productCell: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  image: { width: 40, height: 40, flexShrink: 0 },
  productName: { flex: 1, minWidth: 0, fontWeight: '600' },
  customer: { width: 64 },
  date: { width: 64 },
  status: { width: 118, alignItems: 'flex-start' },
  total: { width: 94, textAlign: 'right' },
  bold: { fontWeight: '700' },
  pager: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: SPACING[2], paddingHorizontal: 6, paddingVertical: SPACING[2] },
  pagerButtons: { flexDirection: 'row', gap: SPACING[1] },
});
