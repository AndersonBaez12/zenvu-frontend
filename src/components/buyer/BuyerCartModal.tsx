import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CartSummary } from '../../types/buyer';
import { formatCop } from '../../utils/formatters';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Button } from '../ui/Button';
import { Icon } from '../icons/Icons';
import { SafeImage } from '../ui/SafeImage';
import { QuantityStepper } from './QuantityStepper';

export interface BuyerCartModalProps {
  readonly visible: boolean;
  readonly summary: CartSummary;
  readonly onClose: () => void;
  readonly onUpdateQuantity: (productId: string, quantity: number) => void;
  readonly onRemoveItem: (productId: string) => void;
  readonly onGoToOrders: () => void;
  readonly testID?: string;
}

export function BuyerCartModal({
  visible,
  summary,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onGoToOrders,
  testID = 'buyer-cart-modal',
}: BuyerCartModalProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const hasIvaIncluded = summary.items.some((item) => item.product.includesIva);
  const hasIvaAdded = summary.items.some((item) => !item.product.includesIva);
  const ivaLabel = hasIvaIncluded && hasIvaAdded
    ? 'IVA incluido + añadido'
    : hasIvaIncluded
      ? 'IVA incluido (19%)'
      : hasIvaAdded
        ? 'IVA añadido (19%)'
        : 'IVA';
  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title="Tu bolsa"
      subtitle="Resumen de compra guardado solo durante esta previsualización."
      placement={responsive.isMobileLayout ? 'sheet' : 'center'}
      maxWidth={480}
      testID={testID}
    >
      <View style={styles.content}>
        {summary.items.length === 0 ? (
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Aún no tienes productos en tu bolsa.</Text>
        ) : summary.items.map((item) => (
          <View key={item.lineId ?? item.productId} style={[styles.item, { borderBottomColor: colors.divider }]}>
            <SafeImage
              source={item.product.media[0].source}
              alt={item.product.media[0].alt}
              width={52}
              height={52}
              aspectRatio="1/1"
              fitMode="contain"
              borderRadius={RADII.md}
              padding={2}
              style={styles.thumbnail}
            />
            <View style={styles.itemCopy}>
              <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{item.product.name}</Text>
              {item.variantLabel || item.personalization ? (
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{[item.variantLabel, item.personalization?.text].filter(Boolean).join(' · ')}</Text>
              ) : null}
              <Text style={[typography.micro, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{formatCop(item.lineTotalCop)}</Text>
              <QuantityStepper value={item.quantity} max={Math.min(item.product.stockAvailable, 10)} onChange={(value) => onUpdateQuantity(item.lineId ?? item.productId, value)} testID={`${testID}-quantity-${item.productId}`} />
            </View>
            <Button variant="icon" accessibilityLabel={`Quitar ${item.product.name} de la bolsa`} onPress={() => onRemoveItem(item.lineId ?? item.productId)} leadingIcon={<Icon name="close" size={17} color={colors.textSecondary} />} />
          </View>
        ))}
        <View style={styles.totals}>
          <TotalRow label="Subtotal" value={formatCop(summary.subtotalCop)} />
          <TotalRow label={ivaLabel} value={formatCop(summary.estimatedVatCop)} />
          <TotalRow label="Envío estimado" value={summary.hasPendingShippingQuote ? 'Por confirmar antes de pagar' : formatCop(summary.estimatedShippingCop)} />
          <View style={[styles.totalDivider, { backgroundColor: colors.divider }]} />
          <TotalRow label="Total" value={formatCop(summary.totalCop)} strong />
        </View>
        {summary.requiresDeliveryPin ? (
          <View
            style={[
              styles.pinNotice,
              {
                backgroundColor: colors.bgAccentSoft,
                borderColor: isHighContrast
                  ? colors.borderInteractive
                  : isDark
                    ? colors.borderSubtle
                    : colors.divider,
                borderWidth: components.borderWidth,
              },
            ]}
          >
            <Icon name="lock" size={16} color={colors.accentIcon} />
            <Text style={[typography.micro, { color: colors.textPrimary, flex: 1 }]}>Las compras mayores a $ 300.000 COP requieren un código PIN de entrega.</Text>
          </View>
        ) : null}
        <Button fullWidth label="Ver mis pedidos" onPress={onGoToOrders} trailingIcon={<Icon name="arrow-right" size={16} color={colors.accentOnBg} />} />
      </View>
    </AccessibleModal>
  );
}

function TotalRow({ label, value, strong = false }: { readonly label: string; readonly value: string; readonly strong?: boolean }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.totalRow}>
      <Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.textPrimary : colors.textSecondary, fontWeight: strong ? '700' : '500' }]}>{label}</Text>
      <Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.priceTextOnSurface : colors.textPrimary, fontWeight: strong ? '700' : '600' }, TABULAR_NUMS_STYLE]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  thumbnail: { width: 52, height: 52, flexShrink: 0 },
  itemCopy: { flex: 1, minWidth: 0, gap: 8 },
  totals: { gap: 8, paddingTop: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  totalDivider: { height: 1, marginVertical: 2 },
  pinNotice: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: RADII.md },
});
