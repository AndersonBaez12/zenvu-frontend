import React, { useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Icon, SurfaceCard } from '../../../components';
import { useCardEntrance } from '../../../hooks/useCardEntrance';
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

interface CategoryTileProps {
  readonly category: Category;
  readonly index: number;
  readonly selectedCategoryId: CategoryId;
  readonly onSelectCategory: (categoryId: CategoryId) => void;
  readonly testID: string;
  readonly useHorizontalScroll: boolean;
  readonly isMobileFiveUp: boolean;
  readonly isDesktopFit: boolean;
  readonly isScaledScroll: boolean;
  readonly focusedKey: string | null;
  readonly onFocusKeyChange: (key: string | null) => void;
}

function CategoryTile({
  category,
  index,
  selectedCategoryId,
  onSelectCategory,
  testID,
  useHorizontalScroll,
  isMobileFiveUp,
  isDesktopFit,
  isScaledScroll,
  focusedKey,
  onFocusKeyChange,
}: CategoryTileProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    isHighContrast,
    reduceMotion,
  } = useTheme();
  const [hovered, setHovered] = useState<boolean>(false);
  const entrance = useCardEntrance(index, reduceMotion);
  const isSelected = selectedCategoryId === category.id;
  const isHovered = hovered && !reduceMotion;
  const keyId = `cat-${category.id}`;
  const webPressedAria =
    Platform.OS === 'web' ? { 'aria-pressed': isSelected } : {};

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

  return (
    <Animated.View
      style={[
        useHorizontalScroll ? styles.tileScrollSlot : styles.tileFlexSlot,
        isScaledScroll ? styles.tileScrollSlotScaled : null,
        {
          opacity: entrance.opacity,
          transform: [{ translateY: entrance.translateY }],
        },
        getWebFocusRingStyle(focusedKey === keyId, colors.focusRing),
      ]}
    >
      <View
        style={[
          styles.tileMotionWrap,
          tileTransition,
          isHovered
            ? { transform: [{ translateY: MOTION_OFFSET.cardHoverY }] }
            : null,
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
            onFocus={() => onFocusKeyChange(keyId)}
            onBlur={() => onFocusKeyChange(null)}
            onHoverIn={
              Platform.OS === 'web' ? () => setHovered(true) : undefined
            }
            onHoverOut={
              Platform.OS === 'web' ? () => setHovered(false) : undefined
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
                name={
                  category.id === 'accesorios' ? 'package' : category.icon
                }
                size={isMobileFiveUp || isDesktopFit ? 22 : 24}
                strokeWidth={2}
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
                      fontSize: 12,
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
    </Animated.View>
  );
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
  const { colors, typography, accessibility } = useTheme();
  const responsive = useResponsive();
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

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

  const renderCategoryTile = (
    category: Category,
    index: number,
  ): React.JSX.Element => (
    <CategoryTile
      key={category.id}
      category={category}
      index={index}
      selectedCategoryId={selectedCategoryId}
      onSelectCategory={onSelectCategory}
      testID={testID}
      useHorizontalScroll={useHorizontalScroll}
      isMobileFiveUp={isMobileFiveUp}
      isDesktopFit={isDesktopFit}
      isScaledScroll={
        useHorizontalScroll && accessibility.fontScaleMultiplier >= 1.5
      }
      focusedKey={focusedKey}
      onFocusKeyChange={setFocusedKey}
    />
  );

  return (
    <View
      testID={testID}
      style={[styles.section, isDesktopFit ? styles.sectionCompact : null]}
    >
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
  tileMotionWrap: {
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
