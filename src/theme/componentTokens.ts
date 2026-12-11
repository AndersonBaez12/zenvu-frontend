import type { ViewStyle } from 'react-native';
import type { AccessibilitySettings, VisualMode } from '../types/ui';
import { BLUR, BORDER_WIDTH } from './primitives';

export function isHighContrastMode(mode: VisualMode): boolean {
  return mode === 'light+high-contrast' || mode === 'dark+high-contrast';
}

export function isDarkVisualMode(mode: VisualMode): boolean {
  return mode === 'dark' || mode === 'dark+high-contrast';
}

export interface ComponentElevationTokens {
  readonly headerButton: ViewStyle;
  readonly searchBar: ViewStyle;
  readonly card: ViewStyle;
  readonly hero: ViewStyle;
  readonly dock: ViewStyle;
}

export interface ComponentTokens {
  readonly borderWidth: 1 | 2;
  readonly statusBorderWidth: 0 | 2;
  readonly useBlur: boolean;
  readonly blurSurfacePx: number;
  readonly blurSheetPx: number;
  readonly blurDockPx: number;
  readonly blurSurfaceIntensity: number;
  readonly blurSheetIntensity: number;
  readonly blurDockIntensity: number;
  readonly elevation: ComponentElevationTokens;
}

const NO_SHADOW: ViewStyle = {
  shadowColor: 'transparent',
  shadowOpacity: 0,
  shadowRadius: 0,
  shadowOffset: { width: 0, height: 0 },
  elevation: 0,
};

/** Capa 3 — Tokens de componente derivados del modo visual y accesibilidad */
export function getComponentTokens(
  mode: VisualMode,
  accessibility: Pick<
    AccessibilitySettings,
    'highContrast' | 'reducedTransparency'
  >,
): ComponentTokens {
  const highContrast = accessibility.highContrast || isHighContrastMode(mode);
  const dark = isDarkVisualMode(mode);
  const useBlur = !highContrast && !accessibility.reducedTransparency;

  const elevation: ComponentElevationTokens = highContrast
    ? {
        headerButton: NO_SHADOW,
        searchBar: NO_SHADOW,
        card: NO_SHADOW,
        hero: NO_SHADOW,
        dock: NO_SHADOW,
      }
    : dark
      ? {
          headerButton: NO_SHADOW,
          searchBar: NO_SHADOW,
          card: NO_SHADOW,
          hero: NO_SHADOW,
          dock: {
            shadowColor: '#000000',
            shadowOpacity: 0.45,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 10 },
            elevation: 8,
          },
        }
      : {
          headerButton: {
            shadowColor: '#1B1B19',
            shadowOpacity: 0.06,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          },
          searchBar: {
            shadowColor: '#1B1B19',
            shadowOpacity: 0.05,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 2,
          },
          card: {
            shadowColor: '#1B1B19',
            shadowOpacity: 0.06,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
            elevation: 2,
          },
          hero: {
            shadowColor: '#1B1B19',
            shadowOpacity: 0.07,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: 8 },
            elevation: 3,
          },
          dock: {
            shadowColor: '#1B1B19',
            shadowOpacity: 0.12,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 10 },
            elevation: 6,
          },
        };

  return {
    borderWidth: highContrast ? BORDER_WIDTH.highContrast : BORDER_WIDTH.standard,
    statusBorderWidth: highContrast ? BORDER_WIDTH.highContrast : 0,
    useBlur,
    blurSurfacePx: useBlur ? BLUR.surface : BLUR.none,
    blurSheetPx: useBlur ? BLUR.sheet : BLUR.none,
    blurDockPx: useBlur ? BLUR.dock : BLUR.none,
    blurSurfaceIntensity: useBlur ? BLUR.nativeSurfaceIntensity : 0,
    blurSheetIntensity: useBlur ? BLUR.nativeSheetIntensity : 0,
    blurDockIntensity: useBlur ? BLUR.nativeDockIntensity : 0,
    elevation,
  };
}
