import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PurchaseConditionsModal } from '../../../components/catalog/PurchaseConditionsModal';
import { resolvePurchaseConditions } from '../../../utils/resolvePurchaseConditions';
import { Icon } from '../../../components/icons/Icons';
import { Badge } from '../../../components/ui/Badge';
import { useTheme } from '../../../theme/ThemeContext';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';
import { getWebFocusRingStyle } from '../../../theme/focus';

export interface BuyerLegalCardProps {
  readonly product: Product;
  readonly testID?: string;
}

/**
 * Resumen editorial de vendedor y condiciones en P11A (2 filas con divisor 1px).
 * El detalle completo de garantía, devoluciones y excepción bajo pedido abre en `PurchaseConditionsModal`.
 */
export function BuyerLegalCard({
  product,
  testID = 'p11a-legal-card',
}: BuyerLegalCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [conditionsOpen, setConditionsOpen] = useState(false);
  const [triggerFocused, setTriggerFocused] = useState(false);

  const { isPersonalized, preparationTime, withdrawalNotice } =
    resolvePurchaseConditions(product);
  const madeToOrderLead = preparationTime
    ? `Hecho bajo pedido (${preparationTime}).`
    : 'Hecho bajo pedido; tiempo de preparación por confirmar.';
  const triggerLabel = isPersonalized
    ? 'Condiciones de producto a pedido'
    : 'Garantía y devoluciones';

  return (
    <View
      testID={testID}
      style={[
        styles.section,
        {
          borderTopColor: colors.divider,
          borderBottomColor: colors.divider,
        },
      ]}
    >
      <View style={styles.sellerBlock}>
        <View style={styles.sellerHeader}>
          <Text
            style={[
              typography.bodyDense,
              styles.sellerTitle,
              { color: colors.textPrimary },
            ]}
          >
            {`Vendido por ${product.seller.commercialName} · ${product.seller.city}`}
          </Text>
          <Badge
            variant={product.seller.verified ? 'success' : 'warning'}
            label={product.seller.verified ? 'Verificado' : 'En revisión'}
          />
        </View>
        <Text
          style={[
            typography.micro,
            TABULAR_NUMS_STYLE,
            { color: colors.textSecondary },
          ]}
        >
          {isPersonalized
            ? `${madeToOrderLead} Sin devolución por cambio de opinión; mantiene su garantía.`
            : `${product.seller.deliveryPromiseText} · Retracto: 5 días hábiles. Devolución: 15 días.`}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Garantía y derechos del consumidor según la Ley 1480 de 2011 y la Ley 2439 de 2024.
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <Pressable
        testID="product-conditions-trigger"
        accessibilityRole="button"
        accessibilityLabel={`Consultar ${triggerLabel.toLowerCase()}`}
        onPress={() => setConditionsOpen(true)}
        onFocus={() => setTriggerFocused(true)}
        onBlur={() => setTriggerFocused(false)}
        style={({ pressed }) => [
          styles.triggerRow,
          { opacity: pressed ? 0.8 : 1 },
          getWebFocusRingStyle(triggerFocused, colors.focusRing),
        ]}
      >
        <View style={styles.triggerLeft}>
          <Icon
            name={isPersonalized ? 'alert' : 'shield'}
            size={17}
            color={isPersonalized ? colors.statusWarning : colors.accentIcon}
          />
          <Text
            style={[
              typography.bodyDense,
              styles.triggerLabel,
              { color: colors.textPrimary },
            ]}
          >
            {triggerLabel}
          </Text>
        </View>
        <Icon name="chevron-right" size={18} color={colors.textSecondary} />
      </Pressable>

      <PurchaseConditionsModal
        visible={conditionsOpen}
        onClose={() => setConditionsOpen(false)}
        testID="p11a-conditions-modal"
        entries={[
          {
            id: product.seller.id,
            sellerName: product.seller.commercialName,
            city: product.seller.city,
            verified: product.seller.verified,
            deliveryPromiseText: product.seller.deliveryPromiseText,
            maxDeliveryCalendarDays: product.seller.maxDeliveryCalendarDays,
            isPersonalized,
            preparationTime,
            preparationTimePending: isPersonalized && !preparationTime,
            withdrawalNotice,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1 },
  sellerBlock: { paddingVertical: 8, gap: 6 },
  sellerHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  sellerTitle: { fontWeight: '600', flexShrink: 1 },
  divider: { height: 1, width: '100%' },
  triggerRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 6,
  },
  triggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  triggerLabel: { fontWeight: '600', flexShrink: 1 },
});
