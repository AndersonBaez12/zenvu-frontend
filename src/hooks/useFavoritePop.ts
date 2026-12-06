import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SCALE,
  MOTION_SPRING,
  NATIVE_DRIVER,
} from '../theme/motion';

/**
 * Coreografía compartida del botón de favorito (`ProductCard` y `ProductMediaStage`):
 * - Toggle ON (`false -> true`): micro-pop táctil `1 -> 1.18 -> 1` (`180ms` total).
 * - Toggle OFF (`true -> false`): micro-descarga contenida `1 -> 0.92 -> 1` (`140ms`).
 * - Instantáneo (`scale: 1`) cuando `reduceMotion === true`; limpia animación al desmontar.
 */
export function useFavoritePop(
  isFavorite: boolean,
  reduceMotion: boolean,
): Animated.Value {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevFavoriteRef = useRef<boolean>(isFavorite);

  useEffect(() => {
    const prev = prevFavoriteRef.current;
    prevFavoriteRef.current = isFavorite;

    if (prev === isFavorite) {
      return undefined;
    }

    if (reduceMotion) {
      scaleAnim.stopAnimation();
      scaleAnim.setValue(1);
      return undefined;
    }

    scaleAnim.stopAnimation();

    const animation = isFavorite
      ? Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: MOTION_SCALE.heartPop,
            duration: getDuration(MOTION_DURATION.pill / 2, reduceMotion),
            easing: MOTION_EASING.easeOutCubic,
            useNativeDriver: NATIVE_DRIVER,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            ...MOTION_SPRING.microPop,
            useNativeDriver: NATIVE_DRIVER,
          }),
        ])
      : Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: MOTION_SCALE.heartPress,
            duration: getDuration(70, reduceMotion),
            easing: MOTION_EASING.easeOutCubic,
            useNativeDriver: NATIVE_DRIVER,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: getDuration(70, reduceMotion),
            easing: MOTION_EASING.easeOutCubic,
            useNativeDriver: NATIVE_DRIVER,
          }),
        ]);

    animation.start();

    return () => {
      animation.stop();
    };
  }, [isFavorite, reduceMotion, scaleAnim]);

  return scaleAnim;
}
