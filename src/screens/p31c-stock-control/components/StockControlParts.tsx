import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CompanyStatusBadge } from '../../../components/company/CompanyStatusBadge';
import { FlashOnChange } from '../../../components/ui/Effects';
import { SafeImage } from '../../../components/ui/SafeImage';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { CompanyProduct, CompanyProductStatus } from '../../../types/company';
import { formatCop } from '../../../utils/formatters';

function resolveStatus(stock: number): CompanyProductStatus {
  return stock === 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'available';
}

export function StockProductRow({
  product,
  selected,
  onPress,
}: {
  readonly product: CompanyProduct;
  readonly selected: boolean;
  readonly onPress: () => void;
}): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast } = useTheme();
  const [focused, setFocused] = useState(false);
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <Pressable
      testID={`p31c-product-${product.id}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${product.name}, stock ${product.stock}`}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.productRow,
        {
          backgroundColor: selected ? colors.bgAccentSoft : colors.bgSurface,
          borderColor: selected
            ? isHighContrast
              ? colors.borderInteractive
              : colors.accentIcon
            : subtleBorder,
          borderWidth: selected ? (isHighContrast ? components.borderWidth : 1.5) : components.borderWidth,
          opacity: pressed ? 0.86 : 1,
        },
        getWebFocusRingStyle(focused, colors.focusRing),
      ]}
    >
      <SafeImage
        source={product.images[0]?.source ?? { artwork: 'laptop-z15' }}
        alt={product.images[0]?.alt ?? product.name}
        width={72}
        height={54}
        aspectRatio="4/3"
        fitMode="contain"
        borderRadius={RADII.sm}
        style={styles.productImage}
      />
      <View style={styles.productCopy}>
        <Text numberOfLines={2} style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '700' }]}>
          {product.name}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>
          {formatCop(product.priceCop)} · {product.stock} unidades
        </Text>
        <CompanyStatusBadge status={resolveStatus(product.stock)} />
      </View>
      <FlashOnChange value={product.stock} borderRadius={RADII.md} />
    </Pressable>
  );
}

export function StockFilter({
  id,
  label,
  selected,
  onPress,
}: {
  readonly id: CompanyProductStatus | 'all';
  readonly label: string;
  readonly selected: boolean;
  readonly onPress: () => void;
}): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast } = useTheme();
  const [focused, setFocused] = useState(false);
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <Pressable
      testID={`p31c-filter-${id}`}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.filterChip,
        {
          backgroundColor: selected ? colors.bgAccentSoft : colors.bgSurface,
          borderColor: selected
            ? isHighContrast
              ? colors.borderInteractive
              : colors.accentIcon
            : subtleBorder,
          borderWidth: selected ? (isHighContrast ? components.borderWidth : 1.5) : components.borderWidth,
          opacity: pressed ? 0.86 : 1,
        },
        getWebFocusRingStyle(focused, colors.focusRing),
      ]}
    >
      <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filterChip: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  productRow: {
    width: '100%',
    minHeight: 92,
    borderRadius: RADII.card,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  productImage: { width: 64, height: 50, flexShrink: 0 },
  productCopy: { flex: 1, minWidth: 0, gap: 4 },
});
