import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_OFFSET,
  NATIVE_DRIVER,
} from '../theme/motion';

export interface HeroSlideMotionValues {
  readonly mediaOpacity: Animated.Value;
  readonly mediaTranslateX: Animated.Value;
  readonly copyOpacity: Animated.Value;
  readonly copyTranslateX: Animated.Value;
}

/**
 * Crossfade direccional del `HeroCarousel` (`docs/MOTION.md` §3.2):
 * - No anima el primer montaje (`isFirstRenderRef`) para proteger LCP (`fetchpriority="high"`).
 * - Al cambiar de diapositiva: imagen `260ms`, copy con desfase `20ms` (`<= 280ms`), `±10px -> 0`.
 * - Instantáneo con `reduceMotion === true`, detiene animaciones previas en cleanup.
 */
export function useHeroSlideMotion(
  slideIndex: number,
  direction: 1 | -1,
  reduceMotion: boolean,
): HeroSlideMotionValues {
  const mediaOpacity = useRef(new Animated.Value(1)).current;
  const mediaTranslateX = useRef(new Animated.Value(0)).current;
  const copyOpacity = useRef(new Animated.Value(1)).current;
  const copyTranslateX = useRef(new Animated.Value(0)).current;
  const prevIndexRef = useRef<number>(slideIndex);

  useEffect(() => {
    const prev = prevIndexRef.current;
    prevIndexRef.current = slideIndex;
    if (prev === slideIndex) {
      return undefined;
    }

    if (reduceMotion) {
      mediaOpacity.setValue(1);
      mediaTranslateX.setValue(0);
      copyOpacity.setValue(1);
      copyTranslateX.setValue(0);
      return undefined;
    }

    const offsetX = direction * MOTION_OFFSET.heroSlideX;
    mediaOpacity.setValue(0.2);
    mediaTranslateX.setValue(offsetX);
    copyOpacity.setValue(0);
    copyTranslateX.setValue(offsetX);

    const dur = getDuration(MOTION_DURATION.hero, reduceMotion);
    const copyDelay = getDuration(MOTION_DURATION.heroCopyDelay, reduceMotion);
    const anim = Animated.parallel([
      Animated.timing(mediaOpacity, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(mediaTranslateX, {
        toValue: 0,
        duration: dur,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(copyOpacity, {
        toValue: 1,
        duration: dur,
        delay: copyDelay,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(copyTranslateX, {
        toValue: 0,
        duration: dur,
        delay: copyDelay,
        easing: MOTION_EASING.easeOutQuint,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [
    copyOpacity,
    copyTranslateX,
    direction,
    mediaOpacity,
    mediaTranslateX,
    reduceMotion,
    slideIndex,
  ]);

  return { mediaOpacity, mediaTranslateX, copyOpacity, copyTranslateX };
}
