import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_OFFSET,
  MOTION_SCALE,
  NATIVE_DRIVER,
  type WebTransformOrigin,
} from '../theme/motion';

export type ModalPlacement = 'center' | 'sheet' | 'topRight';

export interface ModalMotionState {
  readonly isMounted: boolean;
  readonly backdropOpacity: Animated.Value;
  readonly dialogOpacity: Animated.Value;
  readonly dialogScale: Animated.Value;
  readonly dialogTranslateY: Animated.Value;
  readonly origin: WebTransformOrigin;
}

function getPlacementSpec(placement: ModalPlacement): {
  readonly enterY: number;
  readonly exitY: number;
  readonly enterScale: number;
  readonly exitScale: number;
  readonly enterOpacity: number;
  readonly origin: WebTransformOrigin;
} {
  if (placement === 'sheet') {
    return {
      enterY: MOTION_OFFSET.sheetEnterY,
      exitY: MOTION_OFFSET.sheetExitY,
      enterScale: 1,
      exitScale: 1,
      enterOpacity: 0.4,
      origin: 'bottom center',
    };
  }
  if (placement === 'topRight') {
    return {
      enterY: MOTION_OFFSET.topRightEnterY,
      exitY: MOTION_OFFSET.topRightExitY,
      enterScale: MOTION_SCALE.modalEnter,
      exitScale: MOTION_SCALE.modalExit,
      enterOpacity: 0,
      origin: 'top right',
    };
  }
  return {
    enterY: MOTION_OFFSET.modalEnterY,
    exitY: MOTION_OFFSET.modalExitY,
    enterScale: MOTION_SCALE.modalEnter,
    exitScale: MOTION_SCALE.modalExit,
    enterOpacity: 0,
    origin: 'center center',
  };
}

/**
 * Coreografía de entrada (`220ms easeOutQuint`) y salida (`160ms easeInQuad`) para `AccessibleModal`:
 * - Dispara entrada únicamente en la transición `false -> true` (sin doble ejecución ni parpadeo
 *   al alternar `reduceMotion` dentro de `AccessibilityPopover`).
 * - Retorna `isMounted: visible || isMounted` para montar `<Modal>` en el mismo render de apertura.
 */
export function useModalMotion(
  visible: boolean,
  placement: ModalPlacement,
  reduceMotion: boolean,
): ModalMotionState {
  const [isMounted, setIsMounted] = useState<boolean>(visible);
  const prevVisibleRef = useRef<boolean>(visible);
  const isMountedRef = useRef<boolean>(visible);
  const reduceMotionRef = useRef<boolean>(reduceMotion);
  reduceMotionRef.current = reduceMotion;

  const spec = getPlacementSpec(placement);
  const backdropOpacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const dialogOpacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const dialogScale = useRef(new Animated.Value(1)).current;
  const dialogTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const wasVisible = prevVisibleRef.current;
    prevVisibleRef.current = visible;

    if (visible) {
      isMountedRef.current = true;
      setIsMounted(true);

      // Si ya estaba visible (p. ej. cambio interno de props), no reiniciar la animación
      if (wasVisible) {
        return undefined;
      }

      const reduced = reduceMotionRef.current;
      if (reduced) {
        backdropOpacity.setValue(1);
        dialogOpacity.setValue(1);
        dialogScale.setValue(1);
        dialogTranslateY.setValue(0);
        return undefined;
      }

      backdropOpacity.setValue(0);
      dialogOpacity.setValue(spec.enterOpacity);
      dialogScale.setValue(spec.enterScale);
      dialogTranslateY.setValue(spec.enterY);

      const enterDur = getDuration(MOTION_DURATION.modal, reduced);
      const anim = Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: getDuration(MOTION_DURATION.pill, reduced),
          easing: MOTION_EASING.easeOutCubic,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(dialogOpacity, {
          toValue: 1,
          duration: enterDur,
          easing: MOTION_EASING.easeOutQuint,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(dialogScale, {
          toValue: 1,
          duration: enterDur,
          easing: MOTION_EASING.easeOutQuint,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(dialogTranslateY, {
          toValue: 0,
          duration: enterDur,
          easing: MOTION_EASING.easeOutQuint,
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]);
      anim.start();
      return () => {
        anim.stop();
      };
    }

    if (!wasVisible || !isMountedRef.current) {
      return undefined;
    }

    const reduced = reduceMotionRef.current;
    if (reduced) {
      backdropOpacity.setValue(0);
      dialogOpacity.setValue(0);
      isMountedRef.current = false;
      setIsMounted(false);
      return undefined;
    }

    const exitDur = getDuration(MOTION_DURATION.modalExit, reduced);
    const exitAnim = Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: getDuration(140, reduced),
        easing: MOTION_EASING.easeInQuad,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(dialogOpacity, {
        toValue: 0,
        duration: exitDur,
        easing: MOTION_EASING.easeInQuad,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(dialogScale, {
        toValue: spec.exitScale,
        duration: exitDur,
        easing: MOTION_EASING.easeInQuad,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(dialogTranslateY, {
        toValue: spec.exitY,
        duration: exitDur,
        easing: MOTION_EASING.easeInQuad,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);

    exitAnim.start(({ finished }) => {
      if (finished) {
        isMountedRef.current = false;
        setIsMounted(false);
      }
    });

    return () => {
      exitAnim.stop();
    };
  }, [
    backdropOpacity,
    dialogOpacity,
    dialogScale,
    dialogTranslateY,
    spec.enterOpacity,
    spec.enterScale,
    spec.enterY,
    spec.exitScale,
    spec.exitY,
    visible,
  ]);

  return {
    isMounted: visible || isMounted,
    backdropOpacity,
    dialogOpacity,
    dialogScale,
    dialogTranslateY,
    origin: spec.origin,
  };
}
