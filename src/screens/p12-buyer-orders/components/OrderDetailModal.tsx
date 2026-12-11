import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerOrderSummary, BuyerOrderTab } from '../../../types/buyer';
import { formatBogotaDate, formatCop } from '../../../utils/formatters';
import { BuyerIcon } from '../../../components/buyer/BuyerIcons';
import { OrderStatusBadge } from '../../../components/buyer/OrderStatusBadge';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { SafeImage } from '../../../components/ui/SafeImage';

export interface OrderDetailModalProps {
  readonly visible: boolean;
  readonly order: BuyerOrderSummary | null;
  readonly activeTab: BuyerOrderTab;
  readonly onClose: () => void;
  readonly onSelectProduct: (productId: string) => void;
  /** Solo cuando el pedido entregado sigue dentro del plazo de retracto. */
  readonly onReturn?: () => void;
  readonly testID?: string;
}

export function OrderDetailModal({ visible, order, activeTab, onClose, onSelectProduct, onReturn, testID = 'p12-order-detail-modal' }: OrderDetailModalProps): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const responsive = useResponsive();
  const actionLabel = activeTab === 'history' || order?.status === 'delivered' || order?.status === 'cancelled' ? 'Comprar de nuevo' : 'Ver producto';
  return (
    <AccessibleModal visible={visible && Boolean(order)} onClose={onClose} title="Detalle del pedido" subtitle={order?.orderCode} placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={480} testID={testID}>
      {order ? (
        <View style={styles.content}>
          <View style={styles.orderHeading}><Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '700' }, TABULAR_NUMS_STYLE]}>{order.orderCode}</Text><OrderStatusBadge status={order.status} /></View>
          <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatBogotaDate(new Date(order.createdAtIso))} · {order.estimatedDeliveryText}</Text>
          <View style={styles.productRow}>
            <SafeImage source={order.thumbnail.source} alt={order.thumbnail.alt} width={70} height={70} aspectRatio="1/1" fitMode="contain" padding={5} borderRadius={RADII.md} style={[styles.image, { backgroundColor: colors.bgSubtle }]} />
            <View style={styles.productCopy}>
              <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{order.primaryProductName}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{order.itemsCount} {order.itemsCount === 1 ? 'producto' : 'productos'} · {order.sellerName}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{order.sellerCity} · {order.sellerVerified ? 'Vendedor verificado' : 'Verificación pendiente'}</Text>
            </View>
          </View>
          <View style={[styles.amounts, { borderColor: colors.borderSubtle, backgroundColor: colors.bgSubtle, borderWidth: components.borderWidth }]}>
            <AmountRow label="Subtotal" value={formatCop(order.totalCop)} />
            <AmountRow label="IVA incluido" value="Incluido en el precio" />
            <AmountRow label="Total" value={formatCop(order.totalCop)} strong />
          </View>
          <View style={styles.timeline}>
            {['Confirmado', 'En camino', 'Entregado'].map((step, index) => {
              const current = order.status === 'preparing' ? index === 0 : order.status === 'in_transit' ? index <= 1 : order.status === 'delivered' ? true : false;
              return <View key={step} style={styles.timelineStep}><View style={[styles.timelineDot, { backgroundColor: current ? colors.accentBg : colors.bgSubtle, borderColor: current ? colors.accentIcon : colors.borderSubtle }]}><Text style={[typography.micro, { color: current ? colors.accentOnBg : colors.textSecondary, fontWeight: '700' }]}>{index + 1}</Text></View><Text style={[typography.micro, { color: current ? colors.textPrimary : colors.textSecondary }]}>{step}</Text></View>;
            })}
          </View>
          {order.requiresDeliveryPin ? (
            <View style={[styles.pinNotice, { backgroundColor: colors.bgAccentSoft, borderColor: colors.borderSubtle, borderWidth: components.borderWidth }]}>
              <BuyerIcon name="pin-key" size={18} color={colors.accentIcon} />
              <View style={styles.pinCopy}><Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '600' }]}>Entrega protegida con código PIN</Text><Text style={[typography.micro, { color: colors.textSecondary }]}>Como tu pedido supera $ 300.000 COP, al momento de la entrega confirmarás tu identidad con el repartidor autorizado.</Text></View>
            </View>
          ) : null}
          {order.isPersonalizedOrder ? <Text style={[typography.micro, { color: colors.textSecondary }]}>{order.withdrawalPolicySummary}</Text> : null}
          {onReturn ? <Button testID="p12-return-order" variant="ghost" fullWidth label="Devolver un producto" onPress={() => { onClose(); onReturn(); }} textStyle={{ color: colors.accentText }} /> : null}
          <View style={styles.actions}>
            <Button variant="secondary" label="Cerrar" onPress={onClose} style={styles.actionButton} />
            <Button label={actionLabel} onPress={() => { onClose(); onSelectProduct(order.primaryProductId); }} style={styles.actionButton} />
          </View>
        </View>
      ) : null}
    </AccessibleModal>
  );
}

function AmountRow({ label, value, strong = false }: { readonly label: string; readonly value: string; readonly strong?: boolean }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return <View style={styles.amountRow}><Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.textPrimary : colors.textSecondary, fontWeight: strong ? '700' : '500' }]}>{label}</Text><Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.priceTextOnSurface : colors.textPrimary, fontWeight: strong ? '700' : '600' }, TABULAR_NUMS_STYLE]}>{value}</Text></View>;
}

const styles = StyleSheet.create({ content: { gap: 13 }, orderHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, productRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, image: { width: 70, height: 70, flexShrink: 0 }, productCopy: { flex: 1, minWidth: 0, gap: 4 }, amounts: { padding: 12, borderRadius: RADII.md, gap: 8 }, amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }, timeline: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }, timelineStep: { alignItems: 'center', gap: 5 }, timelineDot: { width: 28, height: 28, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 1 }, pinNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 11, borderRadius: RADII.md }, pinCopy: { flex: 1, minWidth: 0, gap: 3 }, actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, actionButton: { flex: 1, minWidth: 120 } });
