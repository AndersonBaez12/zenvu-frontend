import type { ViewStyle } from 'react-native';
import { Easing, Platform } from 'react-native';

/**
 * Fuente única de verdad del sistema de motion ZENVU (`emil-design-eng`, `docs/MOTION.md`).
 * - Solo propiedades GPU (`transform`, `opacity`) en `Animated`; `CLS = 0`.
 * - Cero warnings de `useNativeDriver` en `react-native-web` mediante `NATIVE_DRIVER`.
 * - Respeto absoluto a `reduceMotion`: toda duración resuelve a `0ms` y transiciones CSS se anulan.
 */
export const MOTION_DURATION = {
  press: 100,
  fast: 160,
  pill: 180,
  media: 200,
  normal: 220,
  modal: 220,
  modalExit: 160,
  authCover: 240,
  hero: 260,
  heroCopyDelay: 20,
  staggerStep: 35,
  staggerMaxItems: 4,
  progress: 240,
  countUp: 400,
  hover: 150,
  release: 150,
  banner: 180,
} as const;

/** `true` bajo Jest: las entradas no animan y el contenido es visible desde el primer render. */
export const IS_TEST_ENV: boolean =
  typeof process !== 'undefined' &&
  typeof process.env.JEST_WORKER_ID === 'string';

export const MOTION_EASING_CSS = {
  easeOutQuint: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeOutCubic: 'cubic-bezier(0.33, 1, 0.68, 1)',
  easeInQuad: 'cubic-bezier(0.4, 0, 1, 1)',
  easeInOutSine: 'cubic-bezier(0.37, 0, 0.63, 1)',
  /** Retorno suave con un leve sobrepaso (equivalente CSS del spring `tactileReturn`) */
  softSpring: 'cubic-bezier(0.34, 1.3, 0.64, 1)',
} as const;

export const MOTION_EASING = {
  easeOutQuint: Easing.bezier(0.22, 1, 0.36, 1),
  easeOutCubic: Easing.bezier(0.33, 1, 0.68, 1),
  easeInQuad: Easing.bezier(0.4, 0, 1, 1),
  easeInOutSine: Easing.inOut(Easing.sin),
} as const;

export const MOTION_SPRING = {
  tactileReturn: {
    stiffness: 380,
    damping: 28,
    mass: 0.75,
    overshootClamping: false,
  },
  microPop: {
    stiffness: 420,
    damping: 24,
    mass: 0.7,
    overshootClamping: false,
  },
  /** Rebote elástico visible pero corto (insignias, corazón, checks) */
  bump: {
    stiffness: 320,
    damping: 11,
    mass: 0.8,
    overshootClamping: false,
  },
  crispSettle: {
    stiffness: 340,
    damping: 30,
    mass: 0.8,
    overshootClamping: true,
  },
} as const;

/** Efectos de acción (decoración paralela: la acción ocurre al instante, el efecto nunca la bloquea). */
export const MOTION_EFFECT = {
  /** Ráfaga de mini corazones/chispas */
  burst: 650,
  burstCount: 7,
  burstDistance: 30,
  shake: 320,
  shakeAmplitude: 6,
  flash: 650,
  flashPeak: 0.22,
  /** Trazo del check dibujado */
  checkDraw: 320,
  /** Tiempo que el check de confirmación permanece sobre el botón */
  confirmHold: 900,
  /** Deslizamiento vertical de números al cambiar */
  slide: 180,
  slideOffset: 10,
  bump: 1.3,
  /** Pulso continuo del paso actual del seguimiento */
  pulse: 1400,
  pulseScale: 1.12,
  indicator: 220,
  /** Retraso entre estrellas encendidas en cascada */
  starCascade: 40,
  lineDraw: 360,
  /** Salida de una fila quitada: desliza 24px y pliega la altura */
  remove: 220,
  removeSlide: 24,
} as const;

export const MOTION_SCALE = {
  rowPress: 0.99,
  cardPress: 0.98,
  buttonPress: 0.97,
  selectPop: 1.05,
  /** Zoom sutil de la foto de producto al pasar el cursor (web) */
  mediaHover: 1.03,
  tilePress: 0.96,
  iconPress: 0.95,
  iconHover: 1.04,
  dockCenterPress: 0.93,
  dockCenterHover: 1.04,
  heartPress: 0.92,
  heartPop: 1.18,
  badgePop: 1.22,
  modalEnter: 0.96,
  modalExit: 0.97,
} as const;

export const MOTION_OFFSET = {
  cardEnterY: 8,
  /** Tarjeta de producto: sube 3px en hover */
  productHoverY: -3,
  bannerEnterY: -14,
  cardHoverY: -2,
  heroSlideX: 10,
  ctaArrowHoverX: 2,
  modalEnterY: 8,
  modalExitY: 6,
  topRightEnterY: -6,
  topRightExitY: -4,
  sheetEnterY: 24,
  sheetExitY: 20,
  authCoverEnterY: 10,
  authSheetEnterY: 18,
} as const;

export type WebTransitionProperty =
  | 'transform'
  | 'opacity'
  | 'background-color'
  | 'border-color'
  | 'box-shadow';

export type WebTransformOrigin =
  | 'top right'
  | 'center center'
  | 'bottom center';

interface WebTransitionCssStyle extends ViewStyle {
  readonly transitionProperty?: string;
  readonly transitionDuration?: string;
  readonly transitionTimingFunction?: string;
  readonly transformOrigin?: string;
}

/** `true` en iOS/Android, `false` en Web para 0 warnings de `useNativeDriver` en `react-native-web` */
export const NATIVE_DRIVER: boolean = Platform.OS !== 'web';

/** Retorna `0` cuando `reduceMotion === true`, o la duración solicitada en ms */
export function getDuration(durationMs: number, reduceMotion: boolean): number {
  if (reduceMotion || durationMs <= 0) {
    return 0;
  }
  return durationMs;
}

/** Alias semántico alineado con `docs/MOTION.md` */
export const resolveDuration = getDuration;

/** Retraso escalonado para listas cortas (máx. 4 ítems: 0, 35, 70, 105ms; 0ms con reduceMotion) */
export function getStaggerDelay(index: number, reduceMotion: boolean): number {
  if (reduceMotion || index <= 0) {
    return 0;
  }
  const cappedIndex = Math.min(index, MOTION_DURATION.staggerMaxItems - 1);
  return cappedIndex * MOTION_DURATION.staggerStep;
}

/** Alias semántico alineado con `docs/MOTION.md` */
export const resolveStaggerDelay = getStaggerDelay;

/**
 * Genera transiciones CSS GPU limpias únicamente en `Platform.OS === 'web'`.
 * Retorna objeto vacío `{}` cuando `reduceMotion === true` o en plataformas nativas.
 */
export function getWebTransitionStyle(
  properties: readonly WebTransitionProperty[],
  durationMs: number,
  easingCss: string = MOTION_EASING_CSS.easeOutCubic,
  reduceMotion = false,
): ViewStyle {
  if (
    Platform.OS !== 'web' ||
    reduceMotion ||
    durationMs <= 0 ||
    properties.length === 0
  ) {
    return {};
  }

  const style: WebTransitionCssStyle = {
    transitionProperty: properties.join(', '),
    transitionDuration: `${durationMs}ms`,
    transitionTimingFunction: easingCss,
  };
  return style;
}

/**
 * Feedback de pulsación para `Pressable` (escala leve + opacidad, `100ms easeOutCubic` en web).
 * Con `reduceMotion` solo cambia la opacidad, sin transición ni escala.
 */
export function getPressFeedbackStyle(
  pressed: boolean,
  reduceMotion: boolean,
  scale: number = MOTION_SCALE.buttonPress,
  hovered = false,
  hoverKind: 'lift' | 'highlight' = 'lift',
): ViewStyle {
  const web: WebTransitionCssStyle & { readonly cursor?: string } =
    Platform.OS === 'web' ? { cursor: 'pointer' } : {};
  if (reduceMotion) {
    return pressed ? { ...web, opacity: 0.85 } : web;
  }
  // Pulsar: rápido y marcado; soltar: retorno suave con leve sobrepaso (estilo spring).
  const transition = getWebTransitionStyle(
    ['transform', 'opacity', 'box-shadow', 'background-color', 'border-color'],
    pressed ? MOTION_DURATION.press : hovered ? MOTION_DURATION.hover : MOTION_DURATION.release,
    pressed ? MOTION_EASING_CSS.easeOutCubic : MOTION_EASING_CSS.softSpring,
    reduceMotion,
  );
  if (pressed) {
    return { ...web, ...transition, opacity: 0.92, transform: [{ scale }] };
  }
  if (hovered) {
    // Filas: resalte de fondo suave sin movimiento. Chips, tarjetas y botones: elevación de 2px.
    return hoverKind === 'highlight'
      ? { ...web, ...transition, backgroundColor: HOVER_HIGHLIGHT_COLOR }
      : { ...web, ...getHoverLiftStyle(), ...transition, transform: [{ translateY: MOTION_OFFSET.cardHoverY }] };
  }
  return { ...web, ...transition };
}

/** Gris neutro translúcido: se lee igual sobre superficies claras y oscuras. */
export const HOVER_HIGHLIGHT_COLOR = 'rgba(127, 127, 127, 0.10)';

/** Sombra algo más fuerte al elevar 2px en hover (solo web). */
export function getHoverLiftStyle(): ViewStyle {
  if (Platform.OS !== 'web') {
    return {};
  }
  const style: ViewStyle = { boxShadow: '0 6px 16px rgba(27, 27, 25, 0.12)' };
  return style;
}

/**
 * `transformOrigin` coherente con el disparador en web (`top right`, `center center`, `bottom center`).
 */
export function getWebTransformOriginStyle(
  origin: WebTransformOrigin,
): ViewStyle {
  if (Platform.OS !== 'web') {
    return {};
  }
  const style: WebTransitionCssStyle = {
    transformOrigin: origin,
  };
  return style;
}
