import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/ui/Button';
import { SafeImage } from '../../../components/ui/SafeImage';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { CompanyImage, CompanyProduct } from '../../../types/company';

export function MediaProductChip({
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
      testID={`p31b-select-${product.id}`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.productChoice,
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

export function MediaGalleryRow({
  image,
  index,
  total,
  isSubmitting,
  onMoveUp,
  onMoveDown,
  onRequestRemove,
}: {
  readonly image: CompanyImage;
  readonly index: number;
  readonly total: number;
  readonly isSubmitting: boolean;
  readonly onMoveUp: () => void;
  readonly onMoveDown: () => void;
  readonly onRequestRemove: () => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();

  return (
    <View
      testID={`p31b-image-${image.id}`}
      style={[
        styles.imageRow,
        index < total - 1
          ? { borderBottomColor: colors.divider, borderBottomWidth: StyleSheet.hairlineWidth }
          : null,
      ]}
    >
      <SafeImage
        source={image.source}
        alt={image.alt}
        width={96}
        height={72}
        aspectRatio="4/3"
        fitMode="contain"
        borderRadius={RADII.sm}
        style={styles.imagePreview}
      />
      <View style={styles.imageCopy}>
        <View style={styles.roleRow}>
          <View
            style={[
              styles.rolePill,
              { backgroundColor: index === 0 ? colors.bgAccentSoft : colors.bgSubtle },
            ]}
          >
            <Text
              style={[
                typography.micro,
                {
                  color: index === 0 ? colors.accentText : colors.textSecondary,
                  fontWeight: '700',
                },
              ]}
            >
              {index === 0 ? 'Principal' : 'Secundaria'}
            </Text>
          </View>
        </View>
        <Text numberOfLines={2} style={[typography.micro, { color: colors.textSecondary }]}>
          {image.alt}
        </Text>
        <View style={styles.imageActions}>
          <Button
            testID={`p31b-move-up-${image.id}`}
            variant="secondary"
            label="Subir"
            accessibilityLabel={`Mover imagen ${index + 1} antes`}
            disabled={index === 0 || isSubmitting}
            onPress={onMoveUp}
            style={styles.smallAction}
          />
          <Button
            testID={`p31b-move-down-${image.id}`}
            variant="secondary"
            label="Bajar"
            accessibilityLabel={`Mover imagen ${index + 1} después`}
            disabled={index === total - 1 || isSubmitting}
            onPress={onMoveDown}
            style={styles.smallAction}
          />
          <Button
            testID={`p31b-remove-${image.id}`}
            variant="ghost"
            label="Eliminar"
            disabled={total <= 1 || isSubmitting}
            accessibilityLabel={`Eliminar ${image.alt}`}
            onPress={onRequestRemove}
            style={styles.smallAction}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  productChoice: {
    maxWidth: 220,
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  imageRow: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  imagePreview: { width: 76, height: 58, flexShrink: 0 },
  imageCopy: { flex: 1, minWidth: 0, gap: 5 },
  roleRow: { flexDirection: 'row', alignItems: 'center' },
  rolePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADII.pill },
  imageActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  smallAction: { minHeight: TOUCH_TARGETS.min, minWidth: 0, paddingHorizontal: 10 },
});
