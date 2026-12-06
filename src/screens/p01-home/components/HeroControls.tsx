import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '../../../components';
import { getWebFocusRingStyle } from '../../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../../theme/motion';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { HeroSlide } from '../../../types/domain';

export interface HeroControlsProps {
  readonly slides: readonly HeroSlide[];
  readonly activeIndex: number;
  readonly stacked: boolean;
  /** En móvil (< 768px) oculta flechas superpuestas y deja solo los 3 puntos discretos */
  readonly showArrows?: boolean;
  readonly testID: string;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onSelectIndex: (index: number) => void;
}

/**
 * Controles manuales del carrusel Hero (3 puntos discretos en móvil; flechas + puntos en escritorio).
 * Sin auto-rotación (WCAG 2.2.2), con áreas táctiles accesibles y foco visible AA.
 */
export function HeroControls({
  slides,
  activeIndex,
  stacked,
  showArrows = true,
  testID,
  onPrev,
  onNext,
  onSelectIndex,
}: HeroControlsProps): React.JSX.Element | null {
  const { colors, components, isDark, isHighContrast, reduceMotion } =
    useTheme();
  const [focusedControl, setFocusedControl] = useState<string | null>(null);
  const [hoveredControl, setHoveredControl] = useState<'prev' | 'next' | null>(
    null,
  );

  const slideCount = slides.length;
  if (slideCount <= 1) {
    return null;
  }

  const arrowTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'border-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const dotTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'background-color'],
    MOTION_DURATION.pill,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <View
      style={[
        styles.controlsBar,
        stacked ? styles.controlsBarStacked : styles.controlsBarOverlay,
      ]}
    >
      {showArrows ? (
        <Pressable
          testID={`${testID}-prev`}
          accessibilityRole="button"
          accessibilityLabel="Diapositiva anterior"
          onPress={onPrev}
          onFocus={() => setFocusedControl('prev')}
          onBlur={() => setFocusedControl(null)}
          onHoverIn={
            Platform.OS === 'web' ? () => setHoveredControl('prev') : undefined
          }
          onHoverOut={
            Platform.OS === 'web' ? () => setHoveredControl(null) : undefined
          }
          style={({ pressed }) => [
            styles.stepHitbox,
            {
              opacity: pressed ? 0.86 : 1,
              transform:
                pressed && !reduceMotion
                  ? [{ scale: MOTION_SCALE.iconPress }]
                  : hoveredControl === 'prev' && !reduceMotion
                    ? [{ scale: 1.05 }]
                    : [{ scale: 1 }],
            },
            arrowTransition,
            getWebFocusRingStyle(focusedControl === 'prev', colors.focusRing),
          ]}
        >
          <View
            style={[
              styles.stepVisual,
              {
                backgroundColor: colors.bgDock,
                borderColor: colors.borderSubtle,
                borderWidth: components.borderWidth,
              },
            ]}
          >
            <View
              style={[
                arrowTransition,
                hoveredControl === 'prev' && !reduceMotion
                  ? { transform: [{ translateX: -1 }] }
                  : null,
              ]}
            >
              <Icon name="chevron-left" size={16} color={colors.textPrimary} />
            </View>
          </View>
        </Pressable>
      ) : null}

      <View style={styles.dotsGroup}>
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          const dotKey = `dot-${slide.id}`;
          const webCurrent =
            Platform.OS === 'web' && isActive
              ? { 'aria-current': 'true' as const }
              : {};

          return (
            <Pressable
              key={slide.id}
              testID={`${testID}-dot-${index}`}
              accessibilityRole="button"
              accessibilityLabel={`Diapositiva ${index + 1} de ${slideCount}: ${slide.title}`}
              onPress={() => onSelectIndex(index)}
              onFocus={() => setFocusedControl(dotKey)}
              onBlur={() => setFocusedControl(null)}
              {...webCurrent}
              style={[
                styles.dotHitbox,
                getWebFocusRingStyle(
                  focusedControl === dotKey,
                  colors.focusRing,
                ),
              ]}
            >
              <View style={styles.dotSlot}>
                <View
                  style={[
                    styles.dotVisual,
                    {
                      backgroundColor: isActive
                        ? isDark
                          ? colors.accentBg
                          : colors.accentIcon
                        : isHighContrast
                          ? 'transparent'
                          : colors.textSecondary,
                      borderWidth: !isActive && isHighContrast ? 1.5 : 0,
                      borderColor:
                        !isActive && isHighContrast
                          ? colors.textPrimary
                          : 'transparent',
                      opacity: isActive || isHighContrast ? 1 : 0.42,
                      transform: [
                        {
                          scale: isActive && isHighContrast ? 1.25 : 1,
                        },
                      ],
                    },
                    dotTransition,
                  ]}
                />
              </View>
            </Pressable>
          );
        })}
      </View>

      {showArrows ? (
        <Pressable
          testID={`${testID}-next`}
          accessibilityRole="button"
          accessibilityLabel="Diapositiva siguiente"
          onPress={onNext}
          onFocus={() => setFocusedControl('next')}
          onBlur={() => setFocusedControl(null)}
          onHoverIn={
            Platform.OS === 'web' ? () => setHoveredControl('next') : undefined
          }
          onHoverOut={
            Platform.OS === 'web' ? () => setHoveredControl(null) : undefined
          }
          style={({ pressed }) => [
            styles.stepHitbox,
            {
              opacity: pressed ? 0.86 : 1,
              transform:
                pressed && !reduceMotion
                  ? [{ scale: MOTION_SCALE.iconPress }]
                  : hoveredControl === 'next' && !reduceMotion
                    ? [{ scale: 1.05 }]
                    : [{ scale: 1 }],
            },
            arrowTransition,
            getWebFocusRingStyle(focusedControl === 'next', colors.focusRing),
          ]}
        >
          <View
            style={[
              styles.stepVisual,
              {
                backgroundColor: colors.bgDock,
                borderColor: colors.borderSubtle,
                borderWidth: components.borderWidth,
              },
            ]}
          >
            <View
              style={[
                arrowTransition,
                hoveredControl === 'next' && !reduceMotion
                  ? { transform: [{ translateX: 1 }] }
                  : null,
              ]}
            >
              <Icon name="chevron-right" size={16} color={colors.textPrimary} />
            </View>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    zIndex: 4,
  },
  controlsBarOverlay: {
    position: 'absolute',
    right: 12,
    bottom: 6,
  },
  controlsBarStacked: {
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING[4],
    paddingBottom: SPACING[3],
  },
  stepHitbox: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepVisual: {
    width: 32,
    height: 32,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotHitbox: {
    minWidth: TOUCH_TARGETS.inlineMin,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotSlot: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotVisual: {
    width: 7,
    height: 7,
    borderRadius: RADII.pill,
  },
});
