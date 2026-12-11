import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import {
  IS_TEST_ENV,
  MOTION_SCALE,
  MOTION_SPRING,
  NATIVE_DRIVER,
} from '../theme/motion';
import { useTheme } from '../theme/ThemeContext';

/**
 * Pop pequeño (`1.05 -> 1`) al pasar de no seleccionado a seleccionado (chips, pestañas, segmentados).
 * No anima en el primer render, con `reduceMotion` ni en pruebas.
 */
export function useSelectPop(selected: boolean): Animated.Value {
  const { reduceMotion } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const prevRef = useRef<boolean>(selected);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = selected;
    if (prev === selected || !selected || reduceMotion || IS_TEST_ENV) {
      scale.setValue(1);
      return undefined;
    }
    scale.setValue(MOTION_SCALE.selectPop);
    const anim = Animated.spring(scale, {
      toValue: 1,
      ...MOTION_SPRING.crispSettle,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [reduceMotion, scale, selected]);

  return scale;
}
