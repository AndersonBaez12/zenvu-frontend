import React, { useEffect, useRef, useState } from 'react';
import type { GestureResponderEvent, StyleProp, ViewStyle } from 'react-native';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useFavoritePop } from '../../hooks/useFavoritePop';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { Burst } from '../ui/Effects';

export interface ProductFavoriteButtonProps {
  readonly productName: string;
  readonly isFavorite: boolean;
  readonly onPress: (event?: GestureResponderEvent) => void;
  /** En fotos con fondo completo muestra disco sutil `bgSurface` para contraste AA */
  readonly showPillBackground?: boolean;
  readonly pillSize?: number;
  readonly iconSize?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/**
 * Botón favorito reutilizable (`ProductCard` y `ProductMediaStage`, `docs/MOTION.md` §3.1/§3.7):
 * - Hitbox `>= 44×44` con `aria-pressed` y foco visible AA.
 * - Compresión táctil `scale(0.92)` (`100ms`) y micro-pop `1 -> 1.18 -> 1` (`180ms`) al activar.
 */
export function ProductFavoriteButton({
  productName,
  isFavorite,
  onPress,
  showPillBackground = false,
  pillSize = 32,
  iconSize = 20,
  style,
  testID,
}: ProductFavoriteButtonProps): React.JSX.Element {
  const { colors, components, reduceMotion } = useTheme();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const popScale = useFavoritePop(isFavorite, reduceMotion);
  const [burstCount, setBurstCount] = useState<number>(0);
  const prevFavoriteRef = useRef<boolean>(isFavorite);

  // Ráfaga de mini corazones solo al activar; al quitar, solo el encogimiento suave del corazón.
  useEffect(() => {
    const wasFavorite = prevFavoriteRef.current;
    prevFavoriteRef.current = isFavorite;
    if (isFavorite && !wasFavorite) {
      setBurstCount((count) => count + 1);
    }
  }, [isFavorite]);

  const webAria = Platform.OS === 'web' ? { 'aria-pressed': isFavorite } : {};
  const pressTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.press,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const idleTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={
        isFavorite
          ? `Quitar ${productName} de favoritos`
          : `Guardar ${productName} en favoritos`
      }
      onPress={onPress}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      {...webAria}
      style={({ pressed }) => [
        styles.button,
        {
          opacity: pressed ? (reduceMotion ? 0.8 : 0.82) : 1,
          transform:
            pressed && !reduceMotion
              ? [{ scale: MOTION_SCALE.heartPress }]
              : [{ scale: 1 }],
        },
        pressed ? pressTransition : idleTransition,
        getWebFocusRingStyle(isFocused, colors.focusRing, { offset: 1 }),
        style,
      ]}
    >
      <Animated.View
        style={[
          { transform: [{ scale: popScale }] },
          showPillBackground
            ? [
                styles.pill,
                {
                  width: pillSize,
                  height: pillSize,
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
              ]
            : null,
        ]}
      >
        <View style={styles.iconCenter}>
          <Icon
            name={isFavorite ? 'heart-filled' : 'heart'}
            size={iconSize}
            color={isFavorite ? colors.accentIcon : colors.textPrimary}
          />
        </View>
      </Animated.View>
      <Burst fire={burstCount} kind="hearts" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  pill: {
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
