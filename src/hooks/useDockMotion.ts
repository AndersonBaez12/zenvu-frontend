import { useCallback, useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SCALE,
  MOTION_SPRING,
  NATIVE_DRIVER,
} from '../theme/motion';
import type { DockTabId } from '../types/navigation';

export interface DockMotionValues {
  readonly pillOpacity: Animated.Value;
  readonly pillScale: Animated.Value;
  readonly labelTranslateX: Animated.Value;
  readonly centerScale: Animated.Value;
  readonly bagBadgeScale: Animated.Value;
  readonly onCenterPressIn: () => void;
  readonly onCenterPressOut: () => void;
}

/**
 * Coreografía de motion del `BottomDock` (`docs/MOTION.md` §3.4):
 * - Entrada fluida de la píldora activa (`opacity 0.72->1`, `scale 0.94->1`, `label translateX -4->0`, `180ms`).
 * - Botón central `Z` con compresión `scale(0.93)` (`100ms`) y retorno spring sobrio (`tactileReturn`).
 * - Micro-pop `1 -> 1.22 -> 1` (`180ms`) en `bagBadge` cuando cambia `bagCount`.
 */
export function useDockMotion(
  activeTab: DockTabId,
  bagCount: number,
  reduceMotion: boolean,
): DockMotionValues {
  const pillOpacity = useRef(new Animated.Value(1)).current;
  const pillScale = useRef(new Animated.Value(1)).current;
  const labelTranslateX = useRef(new Animated.Value(0)).current;
  const centerScale = useRef(new Animated.Value(1)).current;
  const bagBadgeScale = useRef(new Animated.Value(1)).current;

  const prevTabRef = useRef<DockTabId>(activeTab);
  const prevBagCountRef = useRef<number>(bagCount);
  const centerAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    const prev = prevTabRef.current;
    prevTabRef.current = activeTab;
    if (prev === activeTab) {
      return undefined;
    }

    if (reduceMotion) {
      pillOpacity.setValue(1);
      pillScale.setValue(1);
      labelTranslateX.setValue(0);
      return undefined;
    }

    pillOpacity.setValue(0.72);
    pillScale.setValue(0.94);
    labelTranslateX.setValue(-4);

    const dur = getDuration(MOTION_DURATION.pill, reduceMotion);
    const anim = Animated.parallel([
      Animated.timing(pillOpacity, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(pillScale, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(labelTranslateX, {
        toValue: 0,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [activeTab, labelTranslateX, pillOpacity, pillScale, reduceMotion]);

  useEffect(() => {
    const prev = prevBagCountRef.current;
    prevBagCountRef.current = bagCount;
    if (prev === bagCount || bagCount <= 0) {
      return undefined;
    }

    if (reduceMotion) {
      bagBadgeScale.setValue(1);
      return undefined;
    }

    bagBadgeScale.stopAnimation();
    bagBadgeScale.setValue(1);

    const anim = Animated.sequence([
      Animated.timing(bagBadgeScale, {
        toValue: MOTION_SCALE.badgePop,
        duration: getDuration(80, reduceMotion),
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.spring(bagBadgeScale, {
        toValue: 1,
        ...MOTION_SPRING.microPop,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [bagBadgeScale, bagCount, reduceMotion]);

  useEffect(() => {
    return () => {
      centerAnimRef.current?.stop();
    };
  }, []);

  const onCenterPressIn = useCallback((): void => {
    centerAnimRef.current?.stop();
    if (reduceMotion) {
      centerScale.setValue(1);
      return;
    }
    const anim = Animated.timing(centerScale, {
      toValue: MOTION_SCALE.dockCenterPress,
      duration: getDuration(MOTION_DURATION.press, reduceMotion),
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: NATIVE_DRIVER,
    });
    centerAnimRef.current = anim;
    anim.start();
  }, [centerScale, reduceMotion]);

  const onCenterPressOut = useCallback((): void => {
    centerAnimRef.current?.stop();
    if (reduceMotion) {
      centerScale.setValue(1);
      return;
    }
    const anim = Animated.spring(centerScale, {
      toValue: 1,
      ...MOTION_SPRING.tactileReturn,
      useNativeDriver: NATIVE_DRIVER,
    });
    centerAnimRef.current = anim;
    anim.start();
  }, [centerScale, reduceMotion]);

  return {
    pillOpacity,
    pillScale,
    labelTranslateX,
    centerScale,
    bagBadgeScale,
    onCenterPressIn,
    onCenterPressOut,
  };
}
