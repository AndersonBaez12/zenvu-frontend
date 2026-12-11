import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';
import { formatCop, formatRating, formatReviewCountLong } from '../../../utils/formatters';
import { QuantityStepper } from '../../../components/buyer/QuantityStepper';
import { BuyerIcon } from '../../../components/buyer/BuyerIcons';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/icons/Icons';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';
import { BuyerLegalCard } from './BuyerLegalCard';

export interface BuyerPurchasePanelProps {
  readonly product: Product;
  readonly quantity: number;
  readonly onQuantityChange: (quantity: number) => void;
  readonly onAddToCart: () => void;
  readonly onReserve: () => void;
  readonly isSubmittingCart?: boolean;
  readonly isSubmittingReservation?: boolean;
  readonly isOffline?: boolean;
  readonly successMessage?: string;
  readonly onOpenCart?: () => void;
  readonly testID?: string;
  /** Variantes y personalización, antes de la cantidad. */
  readonly options?: React.ReactNode;
  readonly missingText?: boolean;
}

export function BuyerPurchasePanel({
  product,
  quantity,
  onQuantityChange,
  onAddToCart,
  onReserve,
  isSubmittingCart = false,
  isSubmittingReservation = false,
  isOffline = false,
  successMessage,
  onOpenCart,
  testID = 'p11a-purchase-panel',
  options,
  missingText = false,
}: BuyerPurchasePanelProps): React.JSX.Element {
  const { colors, components, typography, accessibility, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const total = product.priceCop * quantity;
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const stackActions = responsive.isCompact || responsive.width < 360 || accessibility.fontScaleMultiplier >= 1.5;
  const addLabel = product.stockAvailable === 0 ? 'Agotado' : 'Añadir al carrito';
  const shippingText = product.shippingCostCop === 0
    ? 'Envío gratis'
    : product.shippingCostCop === null
      ? 'Envío calculado al pagar'
      : `Envío ${formatCop(product.shippingCostCop)}`;

  return (
    <SurfaceCard testID={testID} borderRadius={RADII.hero} elevation="card" contentStyle={styles.card}>
      <View style={styles.topRow}>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{product.categoryLabel}</Text>
        <Badge variant={product.stockAvailable > 0 ? 'success' : 'danger'} label={product.stockAvailable > 0 ? 'Disponible' : 'Agotado'} />
      </View>
      <Text testID={`${testID}-title`} role="heading" aria-level={1} accessibilityRole="header" style={[typography.sectionTitle, styles.title, { color: colors.textPrimary }]}>{product.detailTitle ?? product.name}</Text>
      <View style={styles.ratingRow}>
        {[0, 1, 2, 3, 4].map((star) => <Icon key={star} name="star" size={14} color={star < Math.round(product.rating) ? colors.accentIcon : colors.borderSubtle} />)}
        <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '600' }, TABULAR_NUMS_STYLE]}>{formatRating(product.rating)}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatReviewCountLong(product.reviewCount)}</Text>
      </View>
      <View style={styles.priceGroup}>
        <Text style={[typography.sectionTitle, styles.price, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{formatCop(product.priceCop)}</Text>
        {product.originalPriceCop && product.originalPriceCop > product.priceCop ? <Text style={[typography.micro, styles.oldPrice, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatCop(product.originalPriceCop)}</Text> : null}
        <Text style={[typography.micro, { color: colors.textSecondary }]}>IVA incluido · {shippingText}</Text>
      </View>
      <View style={[styles.stockBlock, { backgroundColor: colors.bgSubtle, borderColor: subtleBorder, borderWidth: components.borderWidth }]}>
        <BuyerIcon name="receipt" size={17} color={colors.accentIcon} />
        <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '600', flex: 1 }]}>Disponible</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{product.stockAvailable} unidades</Text>
      </View>
      <Text style={[typography.bodyDense, styles.description, { color: colors.textSecondary }]}>{product.shortDescription}</Text>
      <BuyerLegalCard product={product} />
      {options}
      <QuantityStepper value={quantity} max={Math.min(product.stockAvailable, 10)} onChange={onQuantityChange} disabled={isOffline || product.stockAvailable === 0 || isSubmittingCart || isSubmittingReservation} testID={`${testID}-quantity`} />
      {total > 300_000 ? (
        <View style={[styles.pinNote, { backgroundColor: colors.bgAccentSoft, borderColor: subtleBorder, borderWidth: components.borderWidth }]}>
          <BuyerIcon name="pin-key" size={16} color={colors.accentIcon} />
          <Text style={[typography.micro, { color: colors.textSecondary, flex: 1 }]}>Incluye código de entrega al recibir el pedido.</Text>
        </View>
      ) : null}
      {isOffline ? <Text style={[typography.micro, { color: colors.statusWarning }]}>Conéctate para confirmar una compra o una reserva.</Text> : null}
      <View style={[styles.actions, stackActions ? styles.actionsStack : null]}>
        <Button variant="secondary" fullWidth={stackActions} label="Reservar" disabled={product.stockAvailable === 0 || isOffline || isSubmittingCart} isSubmitting={isSubmittingReservation} onPress={onReserve} leadingIcon={<BuyerIcon name="bookmark-check" size={17} color={colors.textPrimary} />} style={styles.actionButton} />
        <Button fullWidth={stackActions} label={addLabel} disabled={product.stockAvailable === 0 || isOffline || isSubmittingReservation || missingText} isSubmitting={isSubmittingCart} onPress={onAddToCart} leadingIcon={<BuyerIcon name="cart-plus" size={17} color={colors.accentOnBg} />} style={styles.actionButton} />
      </View>
      {missingText ? <Text style={[typography.micro, { color: colors.textSecondary }]}>Escribe la personalización para añadirlo.</Text> : null}
      {successMessage ? (
        <View testID={`${testID}-success`} role={Platform.OS === 'web' ? 'status' : undefined} accessibilityLiveRegion="polite" style={[styles.success, { backgroundColor: colors.statusSuccessBg }]}>
          <Icon name="check" size={16} color={colors.statusSuccess} />
          <Text style={[typography.micro, { color: colors.textPrimary, flex: 1 }]}>{successMessage}</Text>
          {onOpenCart ? <Button variant="ghost" label="Ir al carrito" onPress={onOpenCart} style={styles.successLink} textStyle={{ color: colors.statusSuccess }} /> : null}
        </View>
      ) : null}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 7 },
  title: { fontSize: 23, lineHeight: 29, fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceGroup: { gap: 4 },
  price: { fontSize: 28, lineHeight: 34, fontWeight: '700', flexShrink: 0 },
  oldPrice: { textDecorationLine: 'line-through' },
  stockBlock: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: RADII.md, paddingHorizontal: 12, paddingVertical: 10, borderWidth: StyleSheet.hairlineWidth },
  description: { lineHeight: 22 },
  pinNote: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: RADII.md, padding: 10, borderWidth: StyleSheet.hairlineWidth },
  actions: { flexDirection: 'row', alignItems: 'stretch', gap: 9 },
  actionsStack: { flexDirection: 'column' },
  actionButton: { flex: 1, minHeight: 50, paddingHorizontal: 8 },
  success: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 8, borderRadius: RADII.md },
  successLink: { minHeight: 44, paddingHorizontal: 4 },
});
