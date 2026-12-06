import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon, SurfaceCard } from '../../../components';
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
import { RADII, SPACING } from '../../../theme/tokens';
import type { Category, CategoryId } from '../../../types/domain';

export interface CategoryRowProps {
  readonly categories: readonly Category[];
  readonly selectedCategoryId: CategoryId;
  readonly onSelectCategory: (categoryId: CategoryId) => void;
  readonly onViewAll: () => void;
  readonly testID?: string;
}

/**
 * Fila de 5 categorías curadas de P01 (Estándar ZENVU v1.2 §5.4):
 * Wearables, Laptops, Gaming, Audio, Accesorios + enlace `Ver todas` en `--link-on-canvas`.
 * En `320px` o `fontScale >= 1.5` usa scroll horizontal contenido para 0px de overflow.
 */
export function CategoryRow({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onViewAll,
  testID = 'p01-category-row',
}: CategoryRowProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    accessibility,
    isHighContrast,
    reduceMotion,
  } = useTheme();
  const responsive = useResponsive();
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<CategoryId | null>(null);

  const tileTransition = getWebTransitionStyle(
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

  const visibleCategories = categories.slice(0, 5);
  const useHorizontalScroll =
    responsive.width < 360 || accessibility.fontScaleMultiplier >= 1.3;
  const isMobileFiveUp = responsive.isMobileLayout && !useHorizontalScroll;
  const isDesktopFit = responsive.fitDesktopViewport;
  const tileGap = isMobileFiveUp
    ? 6
    : responsive.isMobileLayout
      ? 8
      : responsive.isDesktopHeader
        ? 14
        : 12;

  const renderCategoryTile = (category: Category): React.JSX.Element => {
    const isSelected = selectedCategoryId === category.id;
    const isHovered = hoveredId === category.id && !reduceMotion;
    const keyId = `cat-${category.id}`;
    const webPressedAria =
      Platform.OS === 'web' ? { 'aria-pressed': isSelected } : {};

    return (
      <View
        key={category.id}
        style={[
          useHorizontalScroll ? styles.tileScrollSlot : styles.tileFlexSlot,
          useHorizontalScroll && accessibility.fontScaleMultiplier >= 1.5
            ? styles.tileScrollSlotScaled
            : null,
          tileTransition,
          isHovered
            ? { transform: [{ translateY: MOTION_OFFSET.cardHoverY }] }
            : null,
          getWebFocusRingStyle(focusedKey === keyId, colors.focusRing),
        ]}
      >
        <SurfaceCard
          variant={isSelected ? 'accentSoft' : 'surface'}
          borderRadius={RADII.category}
          elevation="card"
          bordered={false}
          style={[
            styles.tileSurface,
            tileTransition,
            {
              borderRadius: RADII.category,
              borderWidth:
                isSelected || isHighContrast
                  ? Math.max(1.5, components.borderWidth)
                  : components.borderWidth,
              borderColor: isSelected
                ? isHighContrast
                  ? colors.borderInteractive
                  : colors.accentIcon
                : colors.borderSubtle,
            },
          ]}
        >
          <Pressable
            testID={`${testID}-item-${category.id}`}
            accessibilityRole="button"
            accessibilityLabel={
              isSelected
                ? `Categoría ${category.label}, activa`
                : `Explorar categoría ${category.label}`
            }
            onPress={() => onSelectCategory(category.id)}
            onFocus={() => setFocusedKey(keyId)}
            onBlur={() => setFocusedKey(null)}
            onHoverIn={
              Platform.OS === 'web' ? () => setHoveredId(category.id) : undefined
            }
            onHoverOut={
              Platform.OS === 'web' ? () => setHoveredId(null) : undefined
            }
            {...webPressedAria}
            style={({ pressed }) => [
              styles.tileButton,
              isMobileFiveUp
                ? styles.tileButtonMobileFiveUp
                : isDesktopFit
                  ? styles.tileButtonDesktopFit
                  : null,
              {
                opacity: pressed ? (reduceMotion ? 0.88 : 0.9) : 1,
                transform:
                  pressed && !reduceMotion
                    ? [{ scale: MOTION_SCALE.tilePress }]
                    : [{ scale: 1 }],
              },
              pressed ? pressTransition : tileTransition,
            ]}
          >
            <View
              style={[
                tileTransition,
                isHovered ? { transform: [{ scale: 1.05 }] } : null,
              ]}
            >
              <Icon
                name={category.icon}
                size={isMobileFiveUp ? 21 : isDesktopFit ? 21 : 23}
                color={colors.accentIcon}
              />
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit={isMobileFiveUp}
              minimumFontScale={isMobileFiveUp ? 0.85 : undefined}
              style={[
                typography.micro,
                styles.tileLabel,
                isMobileFiveUp
                  ? {
                      fontSize: responsive.width < 420 ? 10.5 : 11,
                      lineHeight: 14,
                      letterSpacing: -0.25,
                    }
                  : null,
                {
                  color: colors.textPrimary,
                  fontWeight: isSelected ? '600' : '500',
                },
              ]}
            >
              {category.label}
            </Text>
          </Pressable>
        </SurfaceCard>
      </View>
    );
  };

  return (
    <View testID={testID} style={[styles.section, isDesktopFit ? styles.sectionCompact : null]}>
      <View style={styles.sectionHeader}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? 2 : undefined}
          accessibilityRole="header"
          style={[typography.sectionTitle, { color: colors.textPrimary }]}
        >
          Categorías
        </Text>

        <Pressable
          testID={`${testID}-view-all`}
          accessibilityRole="button"
          accessibilityLabel="Ver todas las categorías"
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          onPress={onViewAll}
          onFocus={() => setFocusedKey('view-all')}
          onBlur={() => setFocusedKey(null)}
          style={[
            styles.viewAllButton,
            isDesktopFit ? styles.viewAllButtonCompact : null,
            getWebFocusRingStyle(focusedKey === 'view-all', colors.focusRing),
          ]}
        >
          <Text
            style={[
              typography.bodyDense,
              styles.viewAllLabel,
              { color: colors.linkOnCanvas },
            ]}
          >
            Ver todas
          </Text>
        </Pressable>
      </View>

      {useHorizontalScroll ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.scrollRow, { gap: tileGap }]}
        >
          {visibleCategories.map(renderCategoryTile)}
        </ScrollView>
      ) : (
        <View style={[styles.equalRow, { gap: tileGap }]}>
          {visibleCategories.map(renderCategoryTile)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    gap: 8,
  },
  sectionCompact: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  viewAllButton: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: RADII.sm,
  },
  viewAllButtonCompact: {
    minHeight: 32,
  },
  viewAllLabel: {
    fontWeight: '600',
  },
  equalRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  scrollRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingVertical: 2,
  },
  tileFlexSlot: {
    flex: 1,
    minWidth: 0,
    borderRadius: RADII.category,
  },
  tileScrollSlot: {
    minWidth: 94,
    borderRadius: RADII.category,
  },
  tileScrollSlotScaled: {
    minWidth: 122,
  },
  tileSurface: {
    width: '100%',
  },
  tileButton: {
    minHeight: 74,
    paddingVertical: SPACING[2.5],
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tileButtonMobileFiveUp: {
    minHeight: 64,
    paddingVertical: 8,
    paddingHorizontal: 2,
    gap: 5,
  },
  tileButtonDesktopFit: {
    minHeight: 68,
    paddingVertical: SPACING[2],
    gap: 5,
  },
  tileLabel: {
    textAlign: 'center',
    maxWidth: '100%',
  },
});
