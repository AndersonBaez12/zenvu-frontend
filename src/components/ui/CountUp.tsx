import React, { useEffect, useRef, useState } from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { Animated, Text } from 'react-native';
import {
  IS_TEST_ENV,
  MOTION_DURATION,
  MOTION_EASING,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';

export interface CountUpProps {
  readonly value: number | string;
  readonly style?: StyleProp<TextStyle>;
  readonly testID?: string;
}

/**
 * Cuenta progresiva `0 -> value` (~600 ms) para KPI enteros. Muestra siempre el valor exacto al terminar;
 * con `reduceMotion`, en pruebas o con valores no enteros muestra el valor final desde el primer render.
 */
export function CountUp({ value: rawValue, style, testID }: CountUpProps): React.JSX.Element {
  const { reduceMotion } = useTheme();
  // Solo se anima si el valor es un entero positivo; textos como "$1,2 M" se muestran tal cual.
  const value =
    typeof rawValue === 'number'
      ? rawValue
      : /^\d+$/.test(rawValue)
        ? Number(rawValue)
        : Number.NaN;
  const skip = reduceMotion || IS_TEST_ENV || !Number.isInteger(value) || value <= 0;
  const [display, setDisplay] = useState<number>(skip ? value : 0);
  const progress = useRef(new Animated.Value(skip ? (Number.isFinite(value) ? value : 0) : 0)).current;

  useEffect(() => {
    if (skip) {
      if (Number.isFinite(value)) {
        progress.setValue(value);
        setDisplay(value);
      }
      return undefined;
    }
    const id = progress.addListener(({ value: current }) => {
      setDisplay(Math.round(current));
    });
    const anim = Animated.timing(progress, {
      toValue: value,
      duration: MOTION_DURATION.countUp,
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (finished) {
        setDisplay(value);
      }
    });
    return () => {
      anim.stop();
      progress.removeListener(id);
    };
  }, [progress, skip, value]);

  return (
    <Text testID={testID} style={style}>
      {skip ? rawValue : display}
    </Text>
  );
}
