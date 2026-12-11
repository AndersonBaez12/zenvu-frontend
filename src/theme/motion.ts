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
} as const;

export const MOTION_EASING_CSS = {
  easeOutQuint: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeOutCubic: 'cubic-bezier(0.33, 1, 0.68, 1)',
  easeInQuad: 'cubic-bezier(0.4, 0, 1, 1)',
  easeInOutSine: 'cubic-bezier(0.37, 0, 0.63, 1)',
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
  crispSettle: {
    stiffness: 340,
    damping: 30,
    mass: 0.8,
    overshootClamping: true,
  },
} as const;

export const MOTION_SCALE = {
  cardPress: 0.98,
  buttonPress: 0.97,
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
