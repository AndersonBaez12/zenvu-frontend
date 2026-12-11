import React, { useState } from 'react';
import type { ViewStyle } from 'react-native';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DockMotionValues } from '../../hooks/useDockMotion';
import { useHover } from '../../hooks/useHover';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  HOVER_HIGHLIGHT_COLOR,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { SlideOnChange } from '../ui/Effects';

export interface DockTabButtonProps<T extends string = string> {
  readonly tabId: T;
  readonly iconName: 'home' | 'grid' | 'bag-filled' | 'package' | 'profile' | 'shield';
  readonly label: string;
  readonly compactLabel?: string;
  readonly isActive: boolean;
  readonly isCompact: boolean;
  readonly collapseActiveLabel: boolean;
  readonly bagCount?: number;
  readonly testID: string;
  readonly dockMotion: DockMotionValues;
  readonly onSelect: (tab: T) => void;
}

/**
 * Pestaña estándar del `GlassBottomDock` con ícono relleno `20px`, píldora de vidrio teñido
 * (`rgba(156,194,42,0.22/0.26)`) y badge numérico posicionado sin pisar el asa de bolsa.
 */
export function DockTabButton<T extends string>({
  tabId,
  iconName,
  label,
  compactLabel,
  isActive,
  isCompact,
  collapseActiveLabel,
  bagCount = 0,
  testID,
  dockMotion,
  onSelect,
}: DockTabButtonProps<T>): React.JSX.Element {
  const { colors, components, isDark, isHighContrast, reduceMotion } =
    useTheme();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const hover = useHover();
  const webCursorStyle: ViewStyle | undefined =
    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : undefined;

  const showLabel = isActive && !collapseActiveLabel;
  const displayLabel = isCompact && compactLabel ? compactLabel : label;
  const webAriaCurrent =
    Platform.OS === 'web' && isActive
      ? { 'aria-current': 'page' as const }
      : {};

  const activePillTextColor = isHighContrast
    ? colors.accentOnBg
    : isDark
      ? colors.accentText
      : colors.textPrimary;
  const activePillBg = isHighContrast
    ? colors.accentBg
    : isDark
      ? 'rgba(156, 194, 42, 0.22)'
      : 'rgba(156, 194, 42, 0.26)';
  const activePillBorder = isHighContrast
    ? colors.borderInteractive
    : 'rgba(156, 194, 42, 0.24)';

  const tabTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'background-color', 'border-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <Pressable
      testID={`${testID}-tab-${tabId}`}
      accessibilityRole="button"
      accessibilityLabel={isActive ? `${label}, sección actual` : label}
      onPress={() => onSelect(tabId)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onHoverIn={hover.onHoverIn}
      onHoverOut={hover.onHoverOut}
      {...webAriaCurrent}
      style={({ pressed }) => [
        showLabel
          ? isCompact
            ? styles.activePillCompact
            : styles.activePill
          : styles.iconTab,
        isActive
          ? {
              backgroundColor: activePillBg,
              borderColor: activePillBorder,
              borderWidth: isHighContrast ? components.borderWidth : 1,
            }
          : hover.hovered && !reduceMotion
            ? { backgroundColor: HOVER_HIGHLIGHT_COLOR }
            : null,
        webCursorStyle,
        {
          opacity: pressed ? 0.86 : 1,
          transform:
            pressed && !reduceMotion
              ? [{ scale: MOTION_SCALE.tilePress }]
              : [{ scale: 1 }],
        },
        tabTransition,
        getWebFocusRingStyle(isFocused, colors.focusRing),
      ]}
    >
      <Animated.View
        style={[
          styles.tabInnerRow,
          isActive
            ? {
                opacity: dockMotion.pillOpacity,
                transform: [{ scale: dockMotion.pillScale }],
              }
            : null,
        ]}
      >
        <View style={styles.iconWrapper}>
          <Icon
            name={iconName}
            size={20}
            color={isActive ? activePillTextColor : colors.textPrimary}
          />
          {tabId === 'bag' && bagCount > 0 ? (
            <Animated.View
              testID={`${testID}-bag-badge`}
              style={[
                styles.bagBadge,
                {
                  backgroundColor: colors.accentBg,
                  transform: [{ scale: dockMotion.bagBadgeScale }],
                },
              ]}
            >
              <SlideOnChange value={bagCount}>
                <Text
                  allowFontScaling={false}
                  style={[styles.bagBadgeText, { color: colors.accentOnBg }]}
                >
                  {bagCount > 99 ? '99+' : String(bagCount)}
                </Text>
              </SlideOnChange>
            </Animated.View>
          ) : null}
        </View>
        {showLabel ? (
          <Animated.Text
            numberOfLines={1}
            allowFontScaling={false}
            testID={`${testID}-active-label-${tabId}`}
            style={[
              styles.activePillLabel,
              {
                color: activePillTextColor,
                fontSize: isCompact ? 12 : 13,
                transform: [{ translateX: dockMotion.labelTranslateX }],
              },
            ]}
          >
            {displayLabel}
          </Animated.Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  activePill: {
    height: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
  },
  activePillCompact: {
    height: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    maxWidth: 92,
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
  },
  activePillLabel: { fontWeight: '600', flexShrink: 1 },
  iconTab: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tabInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  iconWrapper: {
    position: 'relative',
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bagBadge: {
    position: 'absolute',
    top: -5,
    right: -7,
    minWidth: 18,
    height: 18,
    borderRadius: RADII.pill,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bagBadgeText: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
