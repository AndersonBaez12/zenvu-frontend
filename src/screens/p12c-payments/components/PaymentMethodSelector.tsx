import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerPaymentMethod } from '../../../types/buyer';

const PAYMENT_METHODS: readonly { readonly id: BuyerPaymentMethod; readonly label: string }[] = [
  { id: 'card', label: 'Tarjeta' },
  { id: 'pse', label: 'PSE' },
  { id: 'wompi', label: 'Wompi' },
  { id: 'mercado_pago', label: 'Mercado Pago' },
  { id: 'epayco', label: 'ePayco' },
];

export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
}: {
  readonly selectedMethod: BuyerPaymentMethod;
  readonly onSelectMethod: (method: BuyerPaymentMethod) => void;
}): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const [focusedMethod, setFocusedMethod] = useState<BuyerPaymentMethod | null>(null);
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const inactiveChipBg =
    isHighContrast || reduceTransparency || isDark
      ? colors.bgSubtle
      : 'rgba(255, 255, 255, 0.62)';

  return (
    <View style={styles.methodSection}>
      <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>Método de pago</Text>
      <View testID="p12c-methods" accessibilityRole="radiogroup" style={styles.methodOptions}>
        {PAYMENT_METHODS.map((method) => {
          const selected = selectedMethod === method.id;
          return (
            <Pressable
              key={method.id}
              testID={`p12c-method-${method.id}`}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onFocus={() => setFocusedMethod(method.id)}
              onBlur={() => setFocusedMethod(null)}
              onPress={() => onSelectMethod(method.id)}
              style={[
                styles.methodOption,
                {
                  borderColor: selected
                    ? isHighContrast
                      ? colors.borderInteractive
                      : colors.accentIcon
                    : subtleBorder,
                  backgroundColor: selected
                    ? isHighContrast
                      ? colors.accentBg
                      : colors.bgAccentSoft
                    : inactiveChipBg,
                  borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                },
                getWebFocusRingStyle(focusedMethod === method.id, colors.focusRing),
              ]}
            >
              <Text
                style={[
                  typography.micro,
                  {
                    color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary,
                    fontWeight: selected ? '700' : '500',
                  },
                ]}
              >
                {method.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function PaymentInfoRow({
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
      <Text style={[strong ? typography.bodyDense : typography.micro, { color: colors.textSecondary, flex: 1 }]}>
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
  methodSection: { gap: 10 },
  methodOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  methodOption: {
    minHeight: 44,
    minWidth: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
});
