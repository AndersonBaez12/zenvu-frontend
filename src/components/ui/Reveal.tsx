import type { ReactNode } from 'react';
import React, { useEffect, useRef } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated } from 'react-native';
import { useReveal } from '../../hooks/useReveal';
import { useSelectPop } from '../../hooks/useSelectPop';
import {
  IS_TEST_ENV,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SPRING,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { BurstOnMount } from './Effects';

/** Envuelve la etiqueta de un chip/pestaña: pop `1.05 -> 1` al quedar seleccionado. */
export function SelectPop({
  selected,
  children,
}: {
  readonly selected: boolean;
  readonly children: ReactNode;
}): React.JSX.Element {
  const scale = useSelectPop(selected);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/** Pop pequeño (0.6 -> 1 con leve sobrepaso) para iconos de confirmación como el check. */
export function PopIn({ children, burst = false }: { readonly children: ReactNode; /** Añade una ráfaga corta de chispas junto al icono. */ readonly burst?: boolean }): React.JSX.Element {
  const { reduceMotion } = useTheme();
  const skip = reduceMotion || IS_TEST_ENV;
  const scale = useRef(new Animated.Value(skip ? 1 : 0.6)).current;

  useEffect(() => {
    if (skip) {
      scale.setValue(1);
      return undefined;
    }
    scale.setValue(0.6);
    const anim = Animated.spring(scale, {
      toValue: 1,
      ...MOTION_SPRING.microPop,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [scale, skip]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      {children}
      {burst ? <BurstOnMount kind="sparks" /> : null}
    </Animated.View>
  );
}

export interface RevealProps {
  readonly children: ReactNode;
  /** Repite la animación cuando cambia el aviso mostrado. */
  readonly resetKey?: string;
}

/** Aviso/banner que aparece deslizando desde arriba con fade (180 ms). Sin movimiento con `reduceMotion` ni en pruebas. */
export function Reveal({ children, resetKey }: RevealProps): React.JSX.Element {
  const { opacity, translateY, settled } = useReveal(resetKey);
  return (
    <Animated.View
      style={settled ? null : { opacity, transform: [{ translateY }] }}
    >
      {children}
    </Animated.View>
  );
}

export interface ProgressFillProps {
  /** 0 a 100 */
  readonly percent: number;
  readonly style?: StyleProp<ViewStyle>;
}

/** Relleno de barra de progreso con ancho animado (`240ms easeOutQuint`); instantáneo con `reduceMotion` y en pruebas. */
export function ProgressFill({ percent, style }: ProgressFillProps): React.JSX.Element {
  const { reduceMotion } = useTheme();
  const skip = reduceMotion || IS_TEST_ENV;
  const target = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  const value = useRef(new Animated.Value(skip ? target : 0)).current;

  useEffect(() => {
    if (skip) {
      value.setValue(target);
      return undefined;
    }
    // El ancho no es animable con el driver nativo: se usa JS solo en esta barra.
    const anim = Animated.timing(value, {
      toValue: target,
      duration: MOTION_DURATION.progress,
      easing: MOTION_EASING.easeOutQuint,
      useNativeDriver: false,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [skip, target, value]);

  const width = value.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });
  return <Animated.View style={[style, { width }]} />;
}
