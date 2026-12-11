import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerIcon } from '../../../components/buyer';
import { Icon } from '../../../components/icons/Icons';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerCheckoutSellerSummary, CartItem } from '../../../types/buyer';

export function CheckoutStepper(): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast } = useTheme();
  const steps = ['Carrito', 'Envío', 'Pago'] as const;
  const inactiveBorder = isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider;

  return (
    <View
      testID="p12b-stepper"
      accessibilityRole="progressbar"
      accessibilityLabel="Paso 2 de 3: Envío"
      accessibilityValue={{ min: 1, max: 3, now: 2 }}
      style={styles.stepper}
    >
      {steps.map((step, index) => {
        const active = index === 1;
        const done = index < 1;
        return (
          <View
            key={step}
            style={[
              styles.step,
              {
                borderColor: active
                  ? isHighContrast
                    ? colors.borderInteractive
                    : colors.accentIcon
                  : inactiveBorder,
                borderWidth: active ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                backgroundColor: active ? colors.bgAccentSoft : colors.bgSurface,
              },
            ]}
          >
            {done ? <Icon name="check" size={13} color={colors.accentIcon} strokeWidth={2.4} /> : null}
            <Text
              style={[
                typography.micro,
                {
                  color: active || done ? colors.textPrimary : colors.textSecondary,
                  fontWeight: active || done ? '700' : '500',
                },
              ]}
            >
              {step}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function CheckoutSellerCard({
  seller,
  sellerItems,
  onOpenConditions,
}: {
  readonly seller: BuyerCheckoutSellerSummary;
  readonly sellerItems: readonly CartItem[];
  readonly onOpenConditions: () => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [conditionsFocused, setConditionsFocused] = useState(false);
  const hasPersonalized = seller.personalizedItemsCount > 0;

  return (
    <SurfaceCard testID={`p12b-seller-${seller.sellerId}`} contentStyle={styles.sellerCard}>
      <View style={styles.sellerHeading}>
        <View style={styles.sellerTitleWrap}>
          <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
            {seller.sellerName}
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{seller.city}</Text>
        </View>
        <Text style={[typography.micro, { color: seller.verified ? colors.accentText : colors.textSecondary, fontWeight: '600' }]}>
          {seller.verified ? 'Vendedor verificado' : 'Vendedor'}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />
      <View style={styles.legalRow}>
        <BuyerIcon name="calendar" size={16} color={colors.accentIcon} />
        <View style={styles.legalCopy}>
          <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '600' }]}>Entrega estimada</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{seller.deliveryPromiseText}</Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />
      <Text style={[typography.micro, { color: colors.textSecondary }]}>
        {seller.withdrawalLegalNotice}
      </Text>
      {seller.personalizedItemsCount > 0 ? (
        <Text style={[typography.micro, { color: colors.statusWarning }]}>
          Este pedido incluye productos personalizados; revisa sus condiciones antes de pagar.
        </Text>
      ) : null}
      <View style={[styles.divider, { backgroundColor: colors.divider }]} />
      <Pressable
        testID={`p12b-conditions-${seller.sellerId}`}
        accessibilityRole="button"
        accessibilityLabel={hasPersonalized ? 'Consultar condiciones de producto a pedido' : 'Consultar garantía y devoluciones'}
        onPress={onOpenConditions}
        onFocus={() => setConditionsFocused(true)}
        onBlur={() => setConditionsFocused(false)}
        style={[styles.conditionsLink, getWebFocusRingStyle(conditionsFocused, colors.focusRing)]}
      >
        <Icon name={hasPersonalized ? 'package' : 'shield'} size={16} color={colors.accentIcon} />
        <Text style={[typography.micro, styles.conditionsLabel, { color: colors.accentText }]}>
          {hasPersonalized ? 'Condiciones de producto a pedido' : 'Garantía y devoluciones'}
        </Text>
        <Icon name="chevron-right" size={16} color={colors.textSecondary} />
      </Pressable>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>
        {sellerItems.map((item) => `${item.quantity} × ${item.product.name}`).join(' · ')}
      </Text>
    </SurfaceCard>
  );
}

export function CheckoutSummaryRow({
  label,
  value,
  strong = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly strong?: boolean;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.row}>
      <Text
        style={[
          strong ? typography.bodyDense : typography.micro,
          { color: strong ? colors.textPrimary : colors.textSecondary, fontWeight: strong ? '700' : '500', flex: 1 },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          strong ? typography.bodyDense : typography.micro,
          { color: strong ? colors.priceTextOnSurface : colors.textPrimary, fontWeight: strong ? '700' : '600' },
          TABULAR_NUMS_STYLE,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  step: {
    flex: 1,
    minWidth: 92,
    minHeight: 42,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
  },
  sellerCard: { gap: 10, padding: SPACING[4] },
  sellerHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  sellerTitleWrap: { flex: 1, minWidth: 0, gap: 2 },
  legalRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  legalCopy: { flex: 1, minWidth: 0, gap: 2 },
  conditionsLink: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: RADII.sm },
  conditionsLabel: { flex: 1, minWidth: 0, fontWeight: '600' },
  divider: { height: 1, width: '100%' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
});
