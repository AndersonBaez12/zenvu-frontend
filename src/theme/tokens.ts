import type { ViewStyle } from 'react-native';
import type { AccessibilitySettings, VisualMode } from '../types/ui';

/** Capa 1 — Primitivos inmutables ZENVU v1.2 */
export const PRIMITIVE_COLORS = {
  stone: {
    0: '#FFFFFF',
    50: '#F4F2EF',
    75: '#F2F0EC',
    100: '#F0EDE9',
    150: '#EFECE9',
    300: '#E5E2DC',
    500: '#757370',
    600: '#575551',
    800: '#2B2A27',
    900: '#1B1B19',
  },
  charcoal: {
    50: '#F4F4F2',
    150: '#E2E3DE',
    200: '#D4D6CE',
    300: '#A6A7A2',
    450: '#7A7C76',
    500: '#666862',
    700: '#2E302C',
    775: '#242522',
    800: '#222320',
    850: '#1C1E1B',
    875: '#191917',
    900: '#141510',
    910: '#141513',
    925: '#111210',
    950: '#0B0B0A',
    1000: '#000000',
  },
  lime: {
    100: '#E4F0B8',
    150: '#E3EAC8',
    300: '#C9F73E',
    350: '#B9E82E',
    400: '#A8D030',
    450: '#9CC22A',
    500: '#9CC22A',
    600: '#82A322',
    650: '#658017',
    700: '#5C7B0E',
    725: '#4F660E',
    750: '#3B5400',
    800: '#344A00',
    850: '#333C1D',
    900: '#252E0D',
  },
  status: {
    successLightText: '#166534',
    successLightBg: '#DCFCE7',
    successLightHcText: '#0B4620',
    successDarkText: '#4ADE80',
    successDarkBg: '#052E16',
    successDarkHcText: '#86EFAC',
    warningLightText: '#854D0E',
    warningLightBg: '#FEF9C3',
    warningLightHcText: '#5C3400',
    warningLightHcBg: '#FEF3C7',
    warningDarkText: '#FACC15',
    warningDarkBg: '#422006',
    warningDarkHcText: '#FDE047',
    warningDarkHcBg: '#2E1603',
    dangerLightText: '#991B1B',
    dangerLightBg: '#FEE2E2',
    dangerLightHcText: '#7F1D1D',
    dangerDarkText: '#F87171',
    dangerDarkBg: '#450A0A',
    dangerDarkHcText: '#FCA5A5',
    dangerDarkHcBg: '#3B0707',
  },
} as const;

export const SPACING = {
  1: 4,
  2: 8,
  2.5: 10,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
} as const;

export const RADII = {
  sm: 10,
  md: 12,
  lg: 14,
  category: 16,
  card: 20,
  hero: 22,
  sheet: 24,
  pill: 9999,
} as const;

export const BLUR = {
  none: 0,
  surface: 14,
  dock: 24,
  nativeSurfaceIntensity: 26,
  nativeDockIntensity: 65,
} as const;

export const BORDER_WIDTH = {
  standard: 1,
  highContrast: 2,
  focus: 2,
} as const;

export const TOUCH_TARGETS = {
  min: 44,
  dockCenter: 48,
  searchBar: 48,
  ctaHeight: 52,
  inlineMin: 24,
} as const;

export const MOTION = {
  pressInMs: 120,
  pressOutMs: 160,
  hoverMs: 160,
  heroTransitionMs: 200,
  popoverInMs: 180,
  popoverOutMs: 140,
  sheetInMs: 220,
  sheetOutMs: 170,
  reducedMs: 0,
} as const;

/** Scrim sólido común de diálogos, menús, popovers, sheets y drawers */
const MODAL_SCRIM = 'rgba(0, 0, 0, 0.55)';

/** Definición completa de una paleta semántica con variantes translúcida y sólida */
export interface SemanticColorSchemeDefinition {
  readonly bgCanvas: string;
  readonly bgSurface: string;
  readonly bgSurfaceSolid: string;
  readonly bgDock: string;
  readonly bgDockSolid: string;
  readonly bgSubtle: string;
  readonly bgSubtleSolid: string;
  readonly bgAccentSoft: string;
  readonly bgAccentSoftSolid: string;
  readonly borderSubtle: string;
  readonly borderSubtleSolid: string;
  readonly divider: string;
  readonly borderInteractive: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly accentBg: string;
  readonly accentOnBg: string;
  readonly accentText: string;
  readonly linkOnCanvas: string;
  readonly priceTextOnSurface: string;
  readonly accentIcon: string;
  readonly focusRing: string;
  readonly backdropScrim: string;
  readonly statusSuccess: string;
  readonly statusSuccessBg: string;
  readonly statusSuccessBorder: string;
  readonly statusWarning: string;
  readonly statusWarningBg: string;
  readonly statusWarningBorder: string;
  readonly statusDanger: string;
  readonly statusDangerBg: string;
  readonly statusDangerBorder: string;
}

/** Capa 2 — Tokens semánticos oficiales en los 4 modos visuales ZENVU v1.2 */
export const SEMANTIC_TOKENS: Readonly<
  Record<VisualMode, SemanticColorSchemeDefinition>
> = {
  light: {
    bgCanvas: PRIMITIVE_COLORS.stone[300],
    bgSurface: 'rgba(255, 255, 255, 0.56)',
    bgSurfaceSolid: PRIMITIVE_COLORS.stone[150],
    bgDock: 'rgba(246, 245, 241, 0.48)',
    bgDockSolid: PRIMITIVE_COLORS.stone[100],
    bgSubtle: 'rgba(255, 255, 255, 0.56)',
    bgSubtleSolid: PRIMITIVE_COLORS.stone[50],
    bgAccentSoft: 'rgba(156, 194, 42, 0.26)',
    bgAccentSoftSolid: PRIMITIVE_COLORS.lime[150],
    borderSubtle: 'rgba(255, 255, 255, 0.82)',
    borderSubtleSolid: 'rgba(27, 27, 25, 0.14)',
    divider: 'rgba(27, 27, 25, 0.14)',
    borderInteractive: PRIMITIVE_COLORS.stone[500],
    textPrimary: PRIMITIVE_COLORS.stone[900],
    textSecondary: PRIMITIVE_COLORS.stone[600],
    accentBg: PRIMITIVE_COLORS.lime[500],
    accentOnBg: PRIMITIVE_COLORS.charcoal[900],
    accentText: PRIMITIVE_COLORS.lime[725],
    linkOnCanvas: PRIMITIVE_COLORS.lime[725],
    priceTextOnSurface: PRIMITIVE_COLORS.lime[725],
    accentIcon: PRIMITIVE_COLORS.lime[650],
    focusRing: PRIMITIVE_COLORS.lime[725],
    backdropScrim: 'rgba(27, 27, 25, 0.36)',
    statusSuccess: PRIMITIVE_COLORS.status.successLightText,
    statusSuccessBg: PRIMITIVE_COLORS.status.successLightBg,
    statusSuccessBorder: PRIMITIVE_COLORS.status.successLightText,
    statusWarning: PRIMITIVE_COLORS.status.warningLightText,
    statusWarningBg: PRIMITIVE_COLORS.status.warningLightBg,
    statusWarningBorder: PRIMITIVE_COLORS.status.warningLightText,
    statusDanger: PRIMITIVE_COLORS.status.dangerLightText,
    statusDangerBg: PRIMITIVE_COLORS.status.dangerLightBg,
    statusDangerBorder: PRIMITIVE_COLORS.status.dangerLightText,
  },
  dark: {
    bgCanvas: PRIMITIVE_COLORS.charcoal[875],
    bgSurface: 'rgba(44, 44, 41, 0.67)',
    bgSurfaceSolid: PRIMITIVE_COLORS.charcoal[775],
    bgDock: 'rgba(34, 34, 32, 0.46)',
    bgDockSolid: PRIMITIVE_COLORS.charcoal[800],
    bgSubtle: 'rgba(48, 48, 45, 0.68)',
    bgSubtleSolid: PRIMITIVE_COLORS.charcoal[700],
    bgAccentSoft: 'rgba(156, 194, 42, 0.22)',
    bgAccentSoftSolid: PRIMITIVE_COLORS.lime[850],
    borderSubtle: 'rgba(255, 255, 255, 0.13)',
    borderSubtleSolid: 'rgba(255, 255, 255, 0.16)',
    divider: 'rgba(255, 255, 255, 0.16)',
    borderInteractive: PRIMITIVE_COLORS.charcoal[450],
    textPrimary: PRIMITIVE_COLORS.charcoal[50],
    textSecondary: PRIMITIVE_COLORS.charcoal[300],
    accentBg: PRIMITIVE_COLORS.lime[500],
    accentOnBg: PRIMITIVE_COLORS.charcoal[900],
    accentText: PRIMITIVE_COLORS.lime[400],
    linkOnCanvas: PRIMITIVE_COLORS.lime[400],
    priceTextOnSurface: PRIMITIVE_COLORS.lime[400],
    accentIcon: PRIMITIVE_COLORS.lime[450],
    focusRing: PRIMITIVE_COLORS.lime[400],
    backdropScrim: 'rgba(0, 0, 0, 0.62)',
    statusSuccess: PRIMITIVE_COLORS.status.successDarkText,
    statusSuccessBg: PRIMITIVE_COLORS.status.successDarkBg,
    statusSuccessBorder: PRIMITIVE_COLORS.status.successDarkText,
    statusWarning: PRIMITIVE_COLORS.status.warningDarkText,
    statusWarningBg: PRIMITIVE_COLORS.status.warningDarkBg,
    statusWarningBorder: PRIMITIVE_COLORS.status.warningDarkText,
    statusDanger: PRIMITIVE_COLORS.status.dangerDarkText,
    statusDangerBg: PRIMITIVE_COLORS.status.dangerDarkBg,
    statusDangerBorder: PRIMITIVE_COLORS.status.dangerDarkText,
  },
  'light+high-contrast': {
    bgCanvas: PRIMITIVE_COLORS.stone[75],
    bgSurface: PRIMITIVE_COLORS.stone[0],
    bgSurfaceSolid: PRIMITIVE_COLORS.stone[0],
    bgDock: PRIMITIVE_COLORS.stone[0],
    bgDockSolid: PRIMITIVE_COLORS.stone[0],
    bgSubtle: PRIMITIVE_COLORS.stone[0],
    bgSubtleSolid: PRIMITIVE_COLORS.stone[0],
    bgAccentSoft: PRIMITIVE_COLORS.lime[100],
    bgAccentSoftSolid: PRIMITIVE_COLORS.lime[100],
    borderSubtle: PRIMITIVE_COLORS.stone[900],
    borderSubtleSolid: PRIMITIVE_COLORS.stone[900],
    divider: PRIMITIVE_COLORS.stone[900],
    borderInteractive: PRIMITIVE_COLORS.charcoal[1000],
    textPrimary: PRIMITIVE_COLORS.charcoal[1000],
    textSecondary: PRIMITIVE_COLORS.stone[800],
    accentBg: PRIMITIVE_COLORS.lime[500],
    accentOnBg: PRIMITIVE_COLORS.charcoal[1000],
    accentText: PRIMITIVE_COLORS.lime[800],
    linkOnCanvas: PRIMITIVE_COLORS.lime[800],
    priceTextOnSurface: PRIMITIVE_COLORS.lime[800],
    accentIcon: PRIMITIVE_COLORS.lime[750],
    focusRing: PRIMITIVE_COLORS.charcoal[1000],
    backdropScrim: 'rgba(0, 0, 0, 0.56)',
    statusSuccess: PRIMITIVE_COLORS.status.successLightHcText,
    statusSuccessBg: PRIMITIVE_COLORS.status.successLightBg,
    statusSuccessBorder: PRIMITIVE_COLORS.status.successLightHcText,
    statusWarning: PRIMITIVE_COLORS.status.warningLightHcText,
    statusWarningBg: PRIMITIVE_COLORS.status.warningLightHcBg,
    statusWarningBorder: PRIMITIVE_COLORS.status.warningLightHcText,
    statusDanger: PRIMITIVE_COLORS.status.dangerLightHcText,
    statusDangerBg: PRIMITIVE_COLORS.status.dangerLightBg,
    statusDangerBorder: PRIMITIVE_COLORS.status.dangerLightHcText,
  },
  'dark+high-contrast': {
    bgCanvas: PRIMITIVE_COLORS.charcoal[950],
    bgSurface: PRIMITIVE_COLORS.charcoal[910],
    bgSurfaceSolid: PRIMITIVE_COLORS.charcoal[910],
    bgDock: PRIMITIVE_COLORS.charcoal[925],
    bgDockSolid: PRIMITIVE_COLORS.charcoal[925],
    bgSubtle: PRIMITIVE_COLORS.charcoal[850],
    bgSubtleSolid: PRIMITIVE_COLORS.charcoal[850],
    bgAccentSoft: PRIMITIVE_COLORS.lime[900],
    bgAccentSoftSolid: PRIMITIVE_COLORS.lime[900],
    borderSubtle: PRIMITIVE_COLORS.charcoal[200],
    borderSubtleSolid: PRIMITIVE_COLORS.charcoal[200],
    divider: PRIMITIVE_COLORS.charcoal[200],
    borderInteractive: PRIMITIVE_COLORS.stone[0],
    textPrimary: PRIMITIVE_COLORS.stone[0],
    textSecondary: PRIMITIVE_COLORS.charcoal[150],
    accentBg: PRIMITIVE_COLORS.lime[350],
    accentOnBg: PRIMITIVE_COLORS.charcoal[1000],
    accentText: PRIMITIVE_COLORS.lime[300],
    linkOnCanvas: PRIMITIVE_COLORS.lime[300],
    priceTextOnSurface: PRIMITIVE_COLORS.lime[300],
    accentIcon: PRIMITIVE_COLORS.lime[300],
    focusRing: PRIMITIVE_COLORS.stone[0],
    backdropScrim: 'rgba(0, 0, 0, 0.78)',
    statusSuccess: PRIMITIVE_COLORS.status.successDarkHcText,
    statusSuccessBg: PRIMITIVE_COLORS.status.successDarkBg,
    statusSuccessBorder: PRIMITIVE_COLORS.status.successDarkHcText,
    statusWarning: PRIMITIVE_COLORS.status.warningDarkHcText,
    statusWarningBg: PRIMITIVE_COLORS.status.warningDarkHcBg,
    statusWarningBorder: PRIMITIVE_COLORS.status.warningDarkHcText,
    statusDanger: PRIMITIVE_COLORS.status.dangerDarkHcText,
    statusDangerBg: PRIMITIVE_COLORS.status.dangerDarkHcBg,
    statusDangerBorder: PRIMITIVE_COLORS.status.dangerDarkHcText,
  },
} as const;

export interface ResolvedSemanticColors {
  readonly bgCanvas: string;
  readonly bgSurface: string;
  readonly bgDock: string;
  readonly bgSubtle: string;
  readonly bgAccentSoft: string;
  readonly borderSubtle: string;
  readonly divider: string;
  readonly borderInteractive: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly accentBg: string;
  readonly accentOnBg: string;
  readonly accentText: string;
  readonly linkOnCanvas: string;
  readonly priceTextOnSurface: string;
  readonly accentIcon: string;
  readonly focusRing: string;
  readonly backdropScrim: string;
  readonly statusSuccess: string;
  readonly statusSuccessBg: string;
  readonly statusSuccessBorder: string;
  readonly statusWarning: string;
  readonly statusWarningBg: string;
  readonly statusWarningBorder: string;
  readonly statusDanger: string;
  readonly statusDangerBg: string;
  readonly statusDangerBorder: string;
  readonly isSolidMode: boolean;
}

export function isHighContrastMode(mode: VisualMode): boolean {
  return mode === 'light+high-contrast' || mode === 'dark+high-contrast';
}

export function isDarkVisualMode(mode: VisualMode): boolean {
  return mode === 'dark' || mode === 'dark+high-contrast';
}

/**
 * Resuelve los tokens semánticos aplicando degradación automática a sólido cuando
 * `reducedTransparency === true` o `highContrast === true`.
 */
export function resolveThemeColors(
  mode: VisualMode,
  reducedTransparency: boolean,
): ResolvedSemanticColors {
  const palette = SEMANTIC_TOKENS[mode];
  const useSolid = reducedTransparency || isHighContrastMode(mode);

  return {
    bgCanvas: palette.bgCanvas,
    bgSurface: useSolid ? palette.bgSurfaceSolid : palette.bgSurface,
    bgDock: useSolid ? palette.bgDockSolid : palette.bgDock,
    bgSubtle: useSolid ? palette.bgSubtleSolid : palette.bgSubtle,
    bgAccentSoft: useSolid ? palette.bgAccentSoftSolid : palette.bgAccentSoft,
    borderSubtle: useSolid ? palette.borderSubtleSolid : palette.borderSubtle,
    divider: palette.divider,
    borderInteractive: palette.borderInteractive,
    textPrimary: palette.textPrimary,
    textSecondary: palette.textSecondary,
    accentBg: palette.accentBg,
    accentOnBg: palette.accentOnBg,
    accentText: palette.accentText,
    linkOnCanvas: palette.linkOnCanvas,
    priceTextOnSurface: palette.priceTextOnSurface,
    accentIcon: palette.accentIcon,
    focusRing: palette.focusRing,
    backdropScrim: palette.backdropScrim,
    statusSuccess: palette.statusSuccess,
    statusSuccessBg: palette.statusSuccessBg,
    statusSuccessBorder: palette.statusSuccessBorder,
    statusWarning: palette.statusWarning,
    statusWarningBg: palette.statusWarningBg,
    statusWarningBorder: palette.statusWarningBorder,
    statusDanger: palette.statusDanger,
    statusDangerBg: palette.statusDangerBg,
    statusDangerBorder: palette.statusDangerBorder,
    isSolidMode: useSolid,
  };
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
  readonly blurDockPx: number;
  readonly blurSurfaceIntensity: number;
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
    blurDockPx: useBlur ? BLUR.dock : BLUR.none,
    blurSurfaceIntensity: useBlur ? BLUR.nativeSurfaceIntensity : 0,
    blurDockIntensity: useBlur ? BLUR.nativeDockIntensity : 0,
    elevation,
  };
}
