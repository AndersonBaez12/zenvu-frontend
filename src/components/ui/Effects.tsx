import type { ReactNode } from 'react';
import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  IS_TEST_ENV,
  MOTION_EASING,
  MOTION_EFFECT,
  MOTION_SPRING,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { Icon } from '../icons/Icons';

/**
 * Efectos de acción reutilizables. Son decoración paralela: la acción ocurre al instante y el efecto
 * nunca la bloquea. Con `reduceMotion` o bajo Jest no renderizan partículas ni programan animaciones.
 */
function useEffectsEnabled(): boolean {
  const { reduceMotion } = useTheme();
  return !(reduceMotion || IS_TEST_ENV);
}

/** Corre una animación `0 -> 1` cada vez que `fire` cambia; `active` es `false` fuera de la animación. */
function useFire(
  fire: number,
  duration: number,
  enabled: boolean,
): { readonly progress: Animated.Value; readonly active: boolean } {
  const progress = useRef(new Animated.Value(0)).current;
  const prevRef = useRef<number>(fire);
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    if (prevRef.current === fire) {
      return undefined;
    }
    prevRef.current = fire;
    if (!enabled) {
      return undefined;
    }
    setActive(true);
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start(({ finished }) => {
      if (finished) {
        setActive(false);
      }
    });
    return () => {
      anim.stop();
    };
  }, [duration, enabled, fire, progress]);

  return { progress, active };
}

export interface BurstProps {
  /** Incrementa este número para lanzar la ráfaga. */
  readonly fire: number;
  /** `hearts`: mini corazones. `sparks`: rombos y rayitas. */
  readonly kind?: 'hearts' | 'sparks';
  readonly color?: string;
  readonly count?: number;
}

const PARTICLE_SIZE = 10;

/** Ráfaga en abanico hacia arriba (mini corazones o chispas) que se desvanece. Centrada en su contenedor. */
export function Burst({
  fire,
  kind = 'hearts',
  color,
  count = MOTION_EFFECT.burstCount,
}: BurstProps): React.JSX.Element | null {
  const { colors } = useTheme();
  const enabled = useEffectsEnabled();
  const { progress, active } = useFire(fire, MOTION_EFFECT.burst, enabled);
  if (!active) {
    return null;
  }
  const tint = color ?? colors.accentIcon;
  const opacity = progress.interpolate({
    inputRange: [0, 0.12, 0.6, 1],
    outputRange: [0, 1, 1, 0],
  });
  const scale = progress.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0.4, 1, 0.6],
  });

  return (
    <View pointerEvents="none" style={styles.layer}>
      {Array.from({ length: count }, (_, index) => {
        const degrees = -150 + (120 * index) / Math.max(1, count - 1);
        const radians = (degrees * Math.PI) / 180;
        const distance = MOTION_EFFECT.burstDistance * (0.75 + 0.25 * (index % 2));
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, Math.cos(radians) * distance],
        });
        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, Math.sin(radians) * distance],
        });
        return (
          <Animated.View
            key={index}
            style={[
              styles.particle,
              {
                opacity,
                transform: [
                  { translateX },
                  { translateY },
                  { scale },
                  { rotate: kind === 'sparks' && index % 2 === 0 ? `${degrees + 90}deg` : '0deg' },
                ],
              },
            ]}
          >
            {kind === 'hearts' ? (
              <Icon name="heart-filled" size={index % 2 === 0 ? 8 : 10} color={tint} />
            ) : index % 2 === 0 ? (
              <View style={[styles.sparkLine, { backgroundColor: tint }]} />
            ) : (
              <View style={[styles.sparkDiamond, { backgroundColor: tint }]} />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

/**
 * Fila que sale deslizando 24px y plegando su altura (220 ms) mientras `exiting` es `true`.
 * No decide cuándo desaparece: el padre confirma el borrado al terminar (ver `useExitList`).
 * Si `exiting` vuelve a `false` (no se borró), la fila recupera su estado normal.
 */
export function ExitRow({ exiting, children, style }: { readonly exiting: boolean; readonly children: ReactNode; readonly style?: StyleProp<ViewStyle> }): React.JSX.Element {
  const enabled = useEffectsEnabled();
  const heightRef = useRef<number>(0);
  const progress = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(0)).current;
  const [animating, setAnimating] = useState<boolean>(false);

  useEffect(() => {
    if (!exiting || !enabled || heightRef.current <= 0) {
      if (!exiting) {
        progress.setValue(0);
        slide.setValue(0);
        setAnimating(false);
      }
      return undefined;
    }
    setAnimating(true);
    const anim = Animated.parallel([
      // La altura es layout: se anima con el driver JS en un contenedor aparte del que anima transform/opacity.
      Animated.timing(progress, {
        toValue: 1,
        duration: MOTION_EFFECT.remove,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: false,
      }),
      Animated.timing(slide, {
        toValue: 1,
        duration: MOTION_EFFECT.remove,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();
    return () => {
      anim.stop();
    };
  }, [enabled, exiting, progress, slide]);

  const height = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [heightRef.current, 0],
  });
  const opacity = slide.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const translateX = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [0, MOTION_EFFECT.removeSlide],
  });

  return (
    <Animated.View
      onLayout={(event) => {
        if (!animating) {
          heightRef.current = event.nativeEvent.layout.height;
        }
      }}
      style={[style, animating ? { height, overflow: 'hidden' } : null]}
    >
      <Animated.View style={animating ? { opacity, transform: [{ translateX }] } : null}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

/** Pop con rebote cuando `active` pasa a `true`, tras `delay` ms (cascada de estrellas, 40 ms entre cada una). */
export function PopWhenActive({
  active,
  delay = 0,
  children,
}: {
  readonly active: boolean;
  readonly delay?: number;
  readonly children: ReactNode;
}): React.JSX.Element {
  const enabled = useEffectsEnabled();
  const scale = useRef(new Animated.Value(1)).current;
  const prevRef = useRef<boolean>(active);

  useEffect(() => {
    const was = prevRef.current;
    prevRef.current = active;
    if (!active || was || !enabled) {
      return undefined;
    }
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(scale, {
        toValue: MOTION_EFFECT.bump,
        duration: 70,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.spring(scale, {
        toValue: 1,
        ...MOTION_SPRING.bump,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();
    return () => {
      anim.stop();
      scale.setValue(1);
    };
  }, [active, delay, enabled, scale]);

  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/** Lanza una ráfaga una sola vez al montarse (confirmaciones que aparecen tras una acción). */
export function BurstOnMount({ kind = 'sparks', color }: { readonly kind?: 'hearts' | 'sparks'; readonly color?: string }): React.JSX.Element {
  const [fire, setFire] = useState<number>(0);
  useEffect(() => {
    setFire(1);
  }, []);
  return <Burst fire={fire} kind={kind} color={color} />;
}

/** Pulso suave y continuo (baja amplitud) para marcar el paso actual. Quieto con `reduceMotion` y en pruebas. */
export function Pulse({ children, style }: { readonly children: ReactNode; readonly style?: StyleProp<ViewStyle> }): React.JSX.Element {
  const enabled = useEffectsEnabled();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!enabled) {
      scale.setValue(1);
      return undefined;
    }
    const half = MOTION_EFFECT.pulse / 2;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: MOTION_EFFECT.pulseScale,
          duration: half,
          easing: MOTION_EASING.easeInOutSine,
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: half,
          easing: MOTION_EASING.easeInOutSine,
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      scale.setValue(1);
    };
  }, [enabled, scale]);

  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

export interface ShakeProps {
  /** Incrementa este número para sacudir el contenido (error de validación). */
  readonly fire: number;
  readonly children: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}

/** Temblor horizontal corto (3 oscilaciones, 320 ms). */
export function Shake({ fire, children, style }: ShakeProps): React.JSX.Element {
  const enabled = useEffectsEnabled();
  const translateX = useRef(new Animated.Value(0)).current;
  const prevRef = useRef<number>(fire);

  useEffect(() => {
    if (prevRef.current === fire) {
      return undefined;
    }
    prevRef.current = fire;
    if (!enabled) {
      return undefined;
    }
    const a = MOTION_EFFECT.shakeAmplitude;
    const step = MOTION_EFFECT.shake / 6;
    const move = (toValue: number): Animated.CompositeAnimation =>
      Animated.timing(translateX, {
        toValue,
        duration: step,
        easing: MOTION_EASING.easeInOutSine,
        useNativeDriver: NATIVE_DRIVER,
      });
    const anim = Animated.sequence([
      move(-a),
      move(a),
      move(-a * 0.66),
      move(a * 0.66),
      move(-a * 0.33),
      move(0),
    ]);
    anim.start();
    return () => {
      anim.stop();
      translateX.setValue(0);
    };
  }, [enabled, fire, translateX]);

  return (
    <Animated.View style={[style, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
}

export interface FlashHighlightProps {
  /** Incrementa este número para destellar. */
  readonly fire: number;
  readonly color?: string;
  readonly borderRadius?: number;
}

/** Destello suave de acento sobre el contenedor (se coloca como hijo; no captura toques). */
export function FlashHighlight({
  fire,
  color,
  borderRadius = 0,
}: FlashHighlightProps): React.JSX.Element | null {
  const { colors } = useTheme();
  const enabled = useEffectsEnabled();
  const { progress, active } = useFire(fire, MOTION_EFFECT.flash, enabled);
  if (!active) {
    return null;
  }
  const opacity = progress.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, MOTION_EFFECT.flashPeak, 0],
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius, backgroundColor: color ?? colors.accentIcon, opacity },
      ]}
    />
  );
}

/** Destella una sola vez cuando `active` pasa de `false` a `true` (p. ej. aviso leído, fila guardada). */
export function FlashWhen({
  active,
  color,
  borderRadius,
}: {
  readonly active: boolean;
  readonly color?: string;
  readonly borderRadius?: number;
}): React.JSX.Element {
  const [fire, setFire] = useState<number>(0);
  const prevRef = useRef<boolean>(active);

  useEffect(() => {
    if (active && !prevRef.current) {
      setFire((count) => count + 1);
    }
    prevRef.current = active;
  }, [active]);

  return <FlashHighlight fire={fire} color={color} borderRadius={borderRadius} />;
}

/** Destella la fila en verde suave cuando `value` cambia después del montaje (stock, estado guardado). */
export function FlashOnChange({
  value,
  borderRadius,
}: {
  readonly value: string | number | boolean;
  readonly borderRadius?: number;
}): React.JSX.Element {
  const { colors } = useTheme();
  const [fire, setFire] = useState<number>(0);
  const prevRef = useRef<string | number | boolean>(value);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setFire((count) => count + 1);
    }
  }, [value]);

  return <FlashHighlight fire={fire} color={colors.statusSuccess} borderRadius={borderRadius} />;
}

/** Línea de progreso que se dibuja de arriba abajo cuando `done` pasa a `true` (no al montar). */
export function DrawLine({
  done,
  doneColor,
  idleColor,
  style,
}: {
  readonly done: boolean;
  readonly doneColor: string;
  readonly idleColor: string;
  readonly style?: StyleProp<ViewStyle>;
}): React.JSX.Element {
  const enabled = useEffectsEnabled();
  const progress = useRef(new Animated.Value(done ? 1 : 0)).current;
  const prevRef = useRef<boolean>(done);
  const [drawing, setDrawing] = useState<boolean>(false);

  useEffect(() => {
    const was = prevRef.current;
    prevRef.current = done;
    if (done === was) {
      return undefined;
    }
    if (!done || !enabled) {
      progress.setValue(done ? 1 : 0);
      return undefined;
    }
    setDrawing(true);
    progress.setValue(0);
    // La altura de un trazo de 2px es barata de animar con el driver JS.
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: MOTION_EFFECT.lineDraw,
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (finished) {
        setDrawing(false);
      }
    });
    return () => {
      anim.stop();
    };
  }, [done, enabled, progress]);

  const height = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={[style, { backgroundColor: done && !drawing ? doneColor : idleColor }]}>
      {drawing ? (
        <Animated.View style={[styles.lineFill, { height, backgroundColor: doneColor }]} />
      ) : null}
    </View>
  );
}

const CHECK_PATH = 'M5 12.5l4.5 4.5L19 7.5';
const CHECK_LENGTH = 20;
const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface DrawCheckProps {
  readonly size?: number;
  readonly color: string;
  readonly strokeWidth?: number;
  /** `false` lo muestra ya dibujado (p. ej. un estado inicial al cargar). */
  readonly animated?: boolean;
}

/** Check que se dibuja trazo a trazo al montarse (estático con `reduceMotion` y en pruebas). */
export function DrawCheck({ size = 20, color, strokeWidth = 2.4, animated = true }: DrawCheckProps): React.JSX.Element {
  const effectsEnabled = useEffectsEnabled();
  const enabled = effectsEnabled && animated;
  const offset = useRef(new Animated.Value(enabled ? CHECK_LENGTH : 0)).current;

  useEffect(() => {
    if (!enabled) {
      offset.setValue(0);
      return undefined;
    }
    offset.setValue(CHECK_LENGTH);
    // `strokeDashoffset` es una prop de SVG: no admite driver nativo.
    const anim = Animated.timing(offset, {
      toValue: 0,
      duration: MOTION_EFFECT.checkDraw,
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: false,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [enabled, offset]);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {enabled ? (
        <AnimatedPath
          d={CHECK_PATH}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={CHECK_LENGTH}
          strokeDashoffset={offset}
        />
      ) : (
        <Path
          d={CHECK_PATH}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}

export interface SlideOnChangeProps {
  /** Valor numérico observado: sube = entra desde abajo, baja = entra desde arriba. */
  readonly value: number;
  /** Añade un rebote de escala (1.3 -> 1) al cambiar, para insignias. */
  readonly bump?: boolean;
  readonly children: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}

/** Envuelve un número: al cambiar se desliza en vertical (y opcionalmente rebota). Sin efecto en el primer render. */
export function SlideOnChange({ value, bump = false, children, style }: SlideOnChangeProps): React.JSX.Element {
  const enabled = useEffectsEnabled();
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const prevRef = useRef<number>(value);

  useLayoutEffect(() => {
    const prev = prevRef.current;
    prevRef.current = value;
    if (prev === value || !enabled) {
      return undefined;
    }
    const up = value > prev;
    translateY.setValue(up ? MOTION_EFFECT.slideOffset : -MOTION_EFFECT.slideOffset);
    opacity.setValue(0.2);
    const timing = (target: Animated.Value, toValue: number): Animated.CompositeAnimation =>
      Animated.timing(target, {
        toValue,
        duration: MOTION_EFFECT.slide,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      });
    const parts: Animated.CompositeAnimation[] = [timing(translateY, 0), timing(opacity, 1)];
    if (bump) {
      scale.setValue(MOTION_EFFECT.bump);
      parts.push(
        Animated.spring(scale, {
          toValue: 1,
          ...MOTION_SPRING.bump,
          useNativeDriver: NATIVE_DRIVER,
        }),
      );
    }
    const anim = Animated.parallel(parts);
    anim.start();
    return () => {
      anim.stop();
      translateY.setValue(0);
      opacity.setValue(1);
      scale.setValue(1);
    };
  }, [bump, enabled, opacity, scale, translateY, value]);

  return (
    <Animated.View
      style={[style, { opacity, transform: [{ translateY }, { scale }] }]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
  particle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: PARTICLE_SIZE,
    height: PARTICLE_SIZE,
    marginLeft: -PARTICLE_SIZE / 2,
    marginTop: -PARTICLE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  sparkDiamond: {
    width: 5,
    height: 5,
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  sparkLine: {
    width: 2,
    height: 8,
    borderRadius: 1,
  },
});
