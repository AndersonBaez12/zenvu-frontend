import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/ui/Button';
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
      <View style={styles.imageCopy}>
        <Text style={[typography.micro, { color: colors.textPrimary, fontWeight: '700' }]}>
          Imagen principal
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Añade una imagen de muestra en un toque.
        </Text>
      </View>
      {primaryImage ? (
        <SafeImage
          source={primaryImage.source}
          alt={primaryImage.alt}
          width={120}
          height={90}
          aspectRatio="4/3"
          fitMode="contain"
          borderRadius={RADII.md}
          style={styles.previewImage}
        />
      ) : (
        <View
          testID="p31a-image-empty"
          style={[
            styles.imagePlaceholder,
            {
              backgroundColor: colors.bgSubtle,
              borderColor: subtleBorder,
              borderWidth: components.borderWidth,
            },
          ]}
        >
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Sin imagen principal</Text>
        </View>
      )}
      <Button
        testID="p31a-add-image"
        variant="secondary"
        label="Añadir imagen de muestra"
        onPress={onAddSample}
        disabled={disabled}
      />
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
  imageSection: { gap: 10 },
  imageCopy: { gap: 2 },
  previewImage: { width: 128, height: 96, alignSelf: 'flex-start' },
  imagePlaceholder: {
    width: 128,
    height: 96,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
