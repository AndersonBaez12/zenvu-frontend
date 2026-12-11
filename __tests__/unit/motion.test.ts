import { Platform } from 'react-native';
import {
  getDuration,
  getStaggerDelay,
  getWebTransformOriginStyle,
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_EASING_CSS,
  MOTION_OFFSET,
  MOTION_SCALE,
  MOTION_SPRING,
  NATIVE_DRIVER,
  resolveDuration,
  resolveStaggerDelay,
} from '../../src/theme/motion';

describe('Sistema de motion ZENVU (docs/MOTION.md)', () => {
  test('expone duraciones exactas, escalas táctiles, curvas y springs sobrios', () => {
    expect(MOTION_DURATION.press).toBe(100);
    expect(MOTION_DURATION.fast).toBe(160);
    expect(MOTION_DURATION.pill).toBe(180);
    expect(MOTION_DURATION.media).toBe(200);
    expect(MOTION_DURATION.normal).toBe(220);
    expect(MOTION_DURATION.modal).toBe(220);
    expect(MOTION_DURATION.modalExit).toBe(160);
    expect(MOTION_DURATION.hero).toBe(260);
    expect(MOTION_DURATION.staggerStep).toBe(35);
    expect(MOTION_DURATION.staggerMaxItems).toBe(4);

    expect(MOTION_SCALE.cardPress).toBe(0.98);
    expect(MOTION_SCALE.buttonPress).toBe(0.97);
    expect(MOTION_SCALE.rowPress).toBe(0.99);
    expect(MOTION_SCALE.selectPop).toBe(1.05);
    expect(MOTION_DURATION.hover).toBe(150);
    expect(MOTION_DURATION.release).toBe(150);
    expect(MOTION_DURATION.banner).toBe(180);
    expect(MOTION_DURATION.countUp).toBe(400);
    expect(MOTION_DURATION.progress).toBe(240);
    expect(MOTION_SCALE.heartPop).toBe(1.18);
    expect(MOTION_SCALE.badgePop).toBe(1.22);
    expect(MOTION_OFFSET.cardEnterY).toBe(8);
    expect(MOTION_OFFSET.cardHoverY).toBe(-2);
    expect(MOTION_OFFSET.heroSlideX).toBe(10);
    expect(MOTION_OFFSET.ctaArrowHoverX).toBe(2);

    expect(typeof MOTION_EASING.easeOutQuint).toBe('function');
    expect(typeof MOTION_EASING.easeOutCubic).toBe('function');
    expect(typeof MOTION_EASING.easeInQuad).toBe('function');
    expect(MOTION_SPRING.tactileReturn.damping).toBeGreaterThanOrEqual(24);
    expect(MOTION_SPRING.microPop.stiffness).toBeGreaterThanOrEqual(380);
    expect(MOTION_SPRING.crispSettle.overshootClamping).toBe(true);
  });

  test('getDuration / resolveDuration respeta reduceMotion (0ms) y retorna valor exacto en modo normal', () => {
    expect(getDuration(220, false)).toBe(220);
    expect(getDuration(260, false)).toBe(260);
    expect(getDuration(220, true)).toBe(0);
    expect(getDuration(100, true)).toBe(0);
    expect(getDuration(-10, false)).toBe(0);
    expect(resolveDuration(180, true)).toBe(0);
    expect(resolveDuration(180, false)).toBe(180);
  });

  test('getStaggerDelay aplica tope de 4 ítems (0, 35, 70, 105ms) y retorna 0 con reduceMotion', () => {
    expect(getStaggerDelay(0, false)).toBe(0);
    expect(getStaggerDelay(1, false)).toBe(35);
    expect(getStaggerDelay(2, false)).toBe(70);
    expect(getStaggerDelay(3, false)).toBe(105);
    expect(getStaggerDelay(4, false)).toBe(105);
    expect(getStaggerDelay(12, false)).toBe(105);
    expect(getStaggerDelay(-2, false)).toBe(0);

    expect(getStaggerDelay(2, true)).toBe(0);
    expect(resolveStaggerDelay(3, true)).toBe(0);
    expect(resolveStaggerDelay(3, false)).toBe(105);
  });

  test('NATIVE_DRIVER coincide con Platform.OS !== web para 0 warnings en react-native-web', () => {
    expect(NATIVE_DRIVER).toBe(Platform.OS !== 'web');
  });

  test('getWebTransitionStyle retorna objeto vacío en reduceMotion=true o nativo, y CSS GPU válido en web', () => {
    // En entorno Jest nativo (ios por jest-expo) retorna {}
    expect(
      getWebTransitionStyle(
        ['transform', 'opacity'],
        MOTION_DURATION.fast,
        MOTION_EASING_CSS.easeOutCubic,
        true,
      ),
    ).toEqual({});

    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    try {
      expect(
        getWebTransitionStyle(
          ['transform', 'opacity'],
          MOTION_DURATION.fast,
          MOTION_EASING_CSS.easeOutCubic,
          true,
        ),
      ).toEqual({});

      expect(
        getWebTransitionStyle(
          ['transform', 'opacity'],
          MOTION_DURATION.fast,
          MOTION_EASING_CSS.easeOutCubic,
          false,
        ),
      ).toEqual({
        transitionProperty: 'transform, opacity',
        transitionDuration: '160ms',
        transitionTimingFunction: MOTION_EASING_CSS.easeOutCubic,
      });

      expect(getWebTransformOriginStyle('top right')).toEqual({
        transformOrigin: 'top right',
      });
    } finally {
      Object.defineProperty(Platform, 'OS', {
        value: originalOS,
        configurable: true,
      });
    }
  });
});
