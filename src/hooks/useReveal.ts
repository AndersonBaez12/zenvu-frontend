import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import {
  IS_TEST_ENV,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_OFFSET,
  NATIVE_DRIVER,
} from '../theme/motion';
import { useTheme } from '../theme/ThemeContext';

export interface RevealMotion {
  readonly opacity: Animated.Value;
  readonly translateY: Animated.Value;
  /** `true` cuando no hay animación en curso: el consumidor puede omitir opacity/transform. */
  readonly settled: boolean;
}

/**
 * Aparición de avisos y banners: deslizan `14px` desde arriba con fade (`180ms easeOutQuint`).
 * Solo para elementos que aparecen por una acción o evento, nunca para contenido de carga.
 * - Visible de inmediato (sin animar) con `reduceMotion` y bajo Jest.
 * - `resetKey` repite la animación cuando cambia el aviso mostrado.
 */
export function useReveal(resetKey?: string): RevealMotion {
  const { reduceMotion } = useTheme();
  const skip = reduceMotion || IS_TEST_ENV;
  const opacity = useRef(new Animated.Value(skip ? 1 : 0)).current;
  const translateY = useRef(
    new Animated.Value(skip ? 0 : MOTION_OFFSET.bannerEnterY),
  ).current;
  const [settled, setSettled] = useState<boolean>(skip);

  useEffect(() => {
    if (skip) {
      opacity.setValue(1);
      translateY.setValue(0);
      setSettled(true);
      return undefined;
    }

    setSettled(false);
    opacity.setValue(0);
    translateY.setValue(MOTION_OFFSET.bannerEnterY);

    const timing = (value: Animated.Value, toValue: number): Animated.CompositeAnimation =>
      Animated.timing(value, {
        toValue,
        duration: MOTION_DURATION.banner,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      });
    const anim = Animated.parallel([timing(opacity, 1), timing(translateY, 0)]);
    anim.start(({ finished }) => {
      if (finished) {
        setSettled(true);
      }
    });

    return () => {
      anim.stop();
    };
  }, [opacity, resetKey, skip, translateY]);

  return { opacity, translateY, settled };
}
