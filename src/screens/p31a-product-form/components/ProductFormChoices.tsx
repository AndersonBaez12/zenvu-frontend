import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TextAction } from '../../../components/ui/ListParts';
import { SafeImage } from '../../../components/ui/SafeImage';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { CompanyImage, CompanyProduct } from '../../../types/company';

export function ProductChoice({
  product,
  selected,
  onPress,
}: {
  readonly product: CompanyProduct;
  readonly selected: boolean;
  readonly onPress: () => void;
}): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const [focused, setFocused] = useState(false);
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <Pressable
      testID={`p31a-select-${product.id}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.productChip,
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
      <Text
        numberOfLines={1}
        style={[typography.micro, { color: colors.textPrimary, fontWeight: selected ? '700' : '500' }]}
      >
        {product.name}
      </Text>
    </Pressable>
  );
}

export function CategoryChoice({
  label,
  selected,
  disabled,
  onPress,
}: {
  readonly label: string;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
}): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const [focused, setFocused] = useState(false);
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.categoryChip,
        {
          backgroundColor: selected ? colors.bgAccentSoft : colors.bgSurface,
          borderColor: selected
            ? isHighContrast
              ? colors.borderInteractive
              : colors.accentIcon
            : subtleBorder,
          borderWidth: selected ? (isHighContrast ? components.borderWidth : 1.5) : components.borderWidth,
          opacity: disabled ? 0.55 : pressed ? 0.86 : 1,
        },
        getWebFocusRingStyle(focused, colors.focusRing, { disabled }),
      ]}
    >
      <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ProductImageSection({
  primaryImage,
  disabled,
  onAddSample,
}: {
  readonly primaryImage: CompanyImage | undefined;
  readonly disabled: boolean;
  readonly onAddSample: () => void;
}): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <View style={styles.imageSection}>
      {primaryImage ? (
        <SafeImage
          source={primaryImage.source}
          alt={primaryImage.alt}
          width={64}
          height={48}
          aspectRatio="4/3"
          fitMode="contain"
          borderRadius={RADII.md}
          style={styles.previewImage}
        />
      ) : (
        <View
          testID="p31a-image-empty"
          style={[styles.imagePlaceholder, { backgroundColor: colors.bgSubtle, borderColor: subtleBorder, borderWidth: components.borderWidth }]}
        >
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Sin foto</Text>
        </View>
      )}
      <Text style={[typography.micro, styles.imageCopy, { color: colors.textPrimary, fontWeight: '700' }]}>Imagen principal</Text>
      <TextAction testID="p31a-add-image" label="Añadir muestra" accessibilityLabel="Añadir imagen de muestra" onPress={onAddSample} disabled={disabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  productChip: {
    maxWidth: '100%',
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  categoryChip: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  imageSection: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  imageCopy: { flex: 1, minWidth: 0 },
  previewImage: { width: 64, height: 48 },
  imagePlaceholder: { width: 64, height: 48, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
});
