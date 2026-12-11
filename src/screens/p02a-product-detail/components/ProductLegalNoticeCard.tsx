import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, Icon } from '../../../components';
import { PurchaseConditionsModal } from '../../../components/catalog/PurchaseConditionsModal';
import { resolvePurchaseConditions } from '../../../utils/resolvePurchaseConditions';
import { useTheme } from '../../../theme/ThemeContext';
import { SPACING } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';
import { getWebFocusRingStyle } from '../../../theme/focus';

export interface ProductLegalNoticeCardProps {
  readonly product: Product;
  readonly testID?: string;
}

/**
 * Resumen editorial de vendedor, entrega y acceso a condiciones completas (P02A).
 * Reemplaza bloques legales extensos por 2 filas limpias con divisor `1px`; el detalle
 * completo de devoluciones, excepción bajo pedido y garantía vive en `PurchaseConditionsModal`.
 */
export function ProductLegalNoticeCard({
  product,
  testID = 'p02a-legal-card',
}: ProductLegalNoticeCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [conditionsOpen, setConditionsOpen] = useState(false);
  const [triggerFocused, setTriggerFocused] = useState(false);

  const { seller } = product;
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
      <View style={styles.sellerBlock} testID={`${testID}-seller`}>
        <View style={styles.sellerHeader}>
          <Text
            style={[
              typography.bodyDense,
              styles.sellerTitle,
              { color: colors.textPrimary },
            ]}
          >
            {`Vendido por ${seller.commercialName} · ${seller.city}`}
          </Text>
          {seller.verified ? (
            <Badge
              variant="success"
              label="Verificado"
              testID={`${testID}-verified-badge`}
            />
          ) : null}
        </View>
        <Text
          testID={`${testID}-delivery`}
          style={[
            typography.micro,
            TABULAR_NUMS_STYLE,
            { color: colors.textSecondary },
          ]}
        >
          {isPersonalized
            ? `${madeToOrderLead} Sin devolución por cambio de opinión; mantiene su garantía.`
            : `${seller.deliveryPromiseText} · Retracto: 5 días hábiles. Devolución: 15 días.`}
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
        testID="p02a-conditions-modal"
        entries={[
          {
            id: seller.id,
            sellerName: seller.commercialName,
            city: seller.city,
            verified: seller.verified,
            deliveryPromiseText: seller.deliveryPromiseText,
            maxDeliveryCalendarDays: seller.maxDeliveryCalendarDays,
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
  section: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: SPACING[2],
  },
  sellerBlock: {
    paddingVertical: SPACING[2],
    gap: 6,
  },
  sellerHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING[2],
  },
  sellerTitle: {
    fontWeight: '600',
    flexShrink: 1,
  },
  divider: {
    height: 1,
    width: '100%',
  },
  triggerRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[2],
    paddingVertical: 6,
  },
  triggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    flex: 1,
    minWidth: 0,
  },
  triggerLabel: {
    fontWeight: '600',
    flexShrink: 1,
  },
});
