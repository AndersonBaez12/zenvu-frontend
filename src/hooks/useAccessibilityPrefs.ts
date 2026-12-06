import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export interface SystemAccessibilityPrefs {
  readonly systemReducedMotion: boolean;
  readonly systemReducedTransparency: boolean;
  readonly systemHighContrast: boolean;
}

const INITIAL_PREFS: SystemAccessibilityPrefs = {
  systemReducedMotion: false,
  systemReducedTransparency: false,
  systemHighContrast: false,
};

function readWebMediaMatch(query: string): boolean {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

function readAllWebPrefs(): SystemAccessibilityPrefs {
  return {
    systemReducedMotion: readWebMediaMatch('(prefers-reduced-motion: reduce)'),
    systemReducedTransparency: readWebMediaMatch(
      '(prefers-reduced-transparency: reduce)',
    ),
    systemHighContrast:
      readWebMediaMatch('(prefers-contrast: more)') ||
      readWebMediaMatch('(forced-colors: active)'),
  };
}

/**
 * Sincroniza preferencias de accesibilidad del SO (iOS/Android AccessibilityInfo + Web media queries,
 * incluyendo `(forced-colors: active)` y protección contra race conditions de listeners).
 */
export function useAccessibilityPrefs(): SystemAccessibilityPrefs {
  const [prefs, setPrefs] = useState<SystemAccessibilityPrefs>(readAllWebPrefs);
  const motionUpdatedByListenerRef = useRef<boolean>(false);
  const transparencyUpdatedByListenerRef = useRef<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const transparencyMq = window.matchMedia(
        '(prefers-reduced-transparency: reduce)',
      );
      const contrastMq = window.matchMedia('(prefers-contrast: more)');
      const forcedColorsMq = window.matchMedia('(forced-colors: active)');

      const updateWebPrefs = (): void => {
        if (!isMounted) {
          return;
        }
        const next: SystemAccessibilityPrefs = {
          systemReducedMotion: motionMq.matches,
          systemReducedTransparency: transparencyMq.matches,
          systemHighContrast: contrastMq.matches || forcedColorsMq.matches,
        };
        setPrefs((prev) =>
          prev.systemReducedMotion === next.systemReducedMotion &&
          prev.systemReducedTransparency === next.systemReducedTransparency &&
          prev.systemHighContrast === next.systemHighContrast
            ? prev
            : next,
        );
      };

      motionMq.addEventListener?.('change', updateWebPrefs);
      transparencyMq.addEventListener?.('change', updateWebPrefs);
      contrastMq.addEventListener?.('change', updateWebPrefs);
      forcedColorsMq.addEventListener?.('change', updateWebPrefs);

      return () => {
        isMounted = false;
        motionMq.removeEventListener?.('change', updateWebPrefs);
        transparencyMq.removeEventListener?.('change', updateWebPrefs);
        contrastMq.removeEventListener?.('change', updateWebPrefs);
        forcedColorsMq.removeEventListener?.('change', updateWebPrefs);
      };
    }

    const motionSub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      (enabled: boolean) => {
        motionUpdatedByListenerRef.current = true;
        if (isMounted) {
          setPrefs((prev) =>
            prev.systemReducedMotion === enabled
              ? prev
              : { ...prev, systemReducedMotion: enabled },
          );
        }
      },
    );

    const transparencySub = AccessibilityInfo.addEventListener?.(
      'reduceTransparencyChanged',
      (enabled: boolean) => {
        transparencyUpdatedByListenerRef.current = true;
        if (isMounted) {
          setPrefs((prev) =>
            prev.systemReducedTransparency === enabled
              ? prev
              : { ...prev, systemReducedTransparency: enabled },
          );
        }
      },
    );

    const syncNative = async (): Promise<void> => {
      try {
        const [motion, transparency] = await Promise.all([
          AccessibilityInfo.isReduceMotionEnabled?.() ?? Promise.resolve(false),
          AccessibilityInfo.isReduceTransparencyEnabled?.() ??
            Promise.resolve(false),
        ]);
        if (!isMounted) {
          return;
        }
        const nextMotion = Boolean(motion);
        const nextTransparency = Boolean(transparency);
        const shouldApplyMotion =
          !motionUpdatedByListenerRef.current && nextMotion;
        const shouldApplyTransparency =
          !transparencyUpdatedByListenerRef.current && nextTransparency;

        if (shouldApplyMotion || shouldApplyTransparency) {
          setPrefs((prev) => ({
            ...prev,
            systemReducedMotion: shouldApplyMotion
              ? nextMotion
              : prev.systemReducedMotion,
            systemReducedTransparency: shouldApplyTransparency
              ? nextTransparency
              : prev.systemReducedTransparency,
          }));
        }
      } catch {
        // Fallback seguro si el entorno nativo/test no soporta alguna consulta
      }
    };

    void syncNative();

    return () => {
      isMounted = false;
      motionSub?.remove();
      transparencySub?.remove();
    };
  }, []);

  return prefs;
}

export { INITIAL_PREFS as DEFAULT_SYSTEM_ACCESSIBILITY_PREFS };
