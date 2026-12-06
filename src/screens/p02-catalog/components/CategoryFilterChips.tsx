import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_OFFSET,
  MOTION_SCALE,
} from '../../../theme/motion';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { Category, CategoryId } from '../../../types/domain';

export interface CategoryFilterChipsProps {
  readonly categories: readonly Category[];
  readonly selectedCategoryId: CategoryId;
  readonly onSelectCategory: (categoryId: CategoryId) => void;
  readonly testID?: string;
}

/**
 * Chips de categoría oficiales de P02 (`Todos`, `Laptops`, `Smartphones`, `Accesorios`, `Uso cotidiano`).
 * Si el usuario llega con otra categoría del dominio activa (ej. `audio` desde P01), se incluye
 * dinámicamente para evitar filtros ocultos.
 */
export function CategoryFilterChips({
  categories,
  selectedCategoryId,
  onSelectCategory,
  testID = 'p02-category-chips',
}: CategoryFilterChipsProps): React.JSX.Element {
  const { colors, components, typography, isHighContrast, reduceMotion } =
    useTheme();
  const responsive = useResponsive();
  const [focusedId, setFocusedId] = useState<CategoryId | null>(null);
  const [hoveredId, setHoveredId] = useState<CategoryId | null>(null);

  const chipTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'background-color', 'border-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const pressTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.press,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  const catalogChips = categories.filter((c) => c.featuredInCatalog);
  const selectedExtra =
    selectedCategoryId !== 'all' &&
    !catalogChips.some((c) => c.id === selectedCategoryId)
      ? categories.find((c) => c.id === selectedCategoryId)
      : undefined;

  const displayedChips = selectedExtra
    ? [...catalogChips, selectedExtra]
    : catalogChips;

  const renderChip = (category: Category): React.JSX.Element => {
    const isSelected = selectedCategoryId === category.id;
    const isHovered = hoveredId === category.id && !reduceMotion;
    const webPressedAria =
      Platform.OS === 'web' ? { 'aria-pressed': isSelected } : {};

    return (
      <Pressable
        key={category.id}
        testID={`${testID}-item-${category.id}`}
        accessibilityRole="button"
        accessibilityLabel={
          isSelected
            ? `Categoría ${category.label}, activa`
            : `Filtrar por categoría ${category.label}`
        }
        onPress={() => onSelectCategory(category.id)}
        onFocus={() => setFocusedId(category.id)}
        onBlur={() => setFocusedId(null)}
        onHoverIn={
          Platform.OS === 'web' ? () => setHoveredId(category.id) : undefined
        }
        onHoverOut={
          Platform.OS === 'web' ? () => setHoveredId(null) : undefined
        }
        {...webPressedAria}
        style={({ pressed }) => [
          styles.chip,
          {
            backgroundColor: isSelected
              ? isHighContrast
                ? colors.accentBg
                : colors.bgAccentSoft
              : colors.bgSurface,
            borderColor: isSelected
              ? isHighContrast
                ? colors.borderInteractive
                : colors.accentIcon
              : colors.borderSubtle,
            borderWidth:
              isSelected || isHighContrast
                ? Math.max(1.5, components.borderWidth)
                : components.borderWidth,
            opacity: pressed ? 0.88 : 1,
            transform:
              pressed && !reduceMotion
                ? [{ scale: MOTION_SCALE.buttonPress }]
                : isHovered
                  ? [{ translateY: MOTION_OFFSET.cardHoverY }]
                  : [{ scale: 1 }],
          },
          pressed ? pressTransition : chipTransition,
          getWebFocusRingStyle(focusedId === category.id, colors.focusRing),
        ]}
      >
        {isSelected ? (
          <Icon
            name="check"
            size={14}
            color={isHighContrast ? colors.accentOnBg : colors.accentIcon}
          />
        ) : null}
        <Text
          numberOfLines={1}
          style={[
            typography.bodyDense,
            {
              color:
                isSelected && isHighContrast
                  ? colors.accentOnBg
                  : colors.textPrimary,
              fontWeight: isSelected ? '600' : '500',
            },
          ]}
        >
          {category.label}
        </Text>
      </Pressable>
    );
  };

  if (responsive.isDesktopHeader) {
    return (
      <View testID={testID} style={styles.wrapRow}>
        {displayedChips.map(renderChip)}
      </View>
    );
  }

  return (
    <ScrollView
      testID={testID}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollRow}
    >
      {displayedChips.map(renderChip)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    paddingVertical: 2,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  chip: {
    minHeight: TOUCH_TARGETS.min,
    paddingHorizontal: SPACING[4],
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexShrink: 0,
  },
});
