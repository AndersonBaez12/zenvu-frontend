import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {
  getDuration,
  getStaggerDelay,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_OFFSET,
  NATIVE_DRIVER,
} from '../theme/motion';

export interface CardEntranceMotion {
  readonly opacity: Animated.Value;
  readonly translateY: Animated.Value;
}

/**
 * Entrada escalonada sutil de `ProductCard` (`docs/MOTION.md` §3.1):
 * `opacity: 0 -> 1`, `translateY: 8 -> 0`, `220ms easeOutQuint`, stagger `35ms` máx. 4 ítems.
 * Instantáneo (`opacity: 1`, `translateY: 0`) cuando `reduceMotion === true` o sin `entranceIndex`.
 */
export function useCardEntrance(
  entranceIndex: number | undefined,
  reduceMotion: boolean,
): CardEntranceMotion {
  const shouldAnimate = entranceIndex !== undefined && !reduceMotion;
  const opacity = useRef(new Animated.Value(shouldAnimate ? 0 : 1)).current;
  const translateY = useRef(
    new Animated.Value(shouldAnimate ? MOTION_OFFSET.cardEnterY : 0),
  ).current;

  useEffect(() => {
    if (entranceIndex === undefined || reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return undefined;
    }

    const duration = getDuration(MOTION_DURATION.normal, reduceMotion);
    const delay = getStaggerDelay(entranceIndex, reduceMotion);
    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        delay,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [entranceIndex, opacity, reduceMotion, translateY]);

  return { opacity, translateY };
}
