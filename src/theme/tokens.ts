import type { VisualMode } from '../types/ui';
import { isHighContrastMode } from './componentTokens';
import { PRIMITIVE_COLORS } from './primitives';

export {
  getComponentTokens,
  isDarkVisualMode,
  isHighContrastMode,
} from './componentTokens';
export type {
  ComponentElevationTokens,
  ComponentTokens,
} from './componentTokens';
export {
  BLUR,
  BORDER_WIDTH,
  MODAL_SCRIM,
  MOTION,
  PRIMITIVE_COLORS,
  RADII,
  SPACING,
  SURFACE_GLASS_DARK,
  TOUCH_TARGETS,
} from './primitives';

/** Definición completa de una paleta semántica con variantes translúcida y sólida */
export interface SemanticColorSchemeDefinition {
  readonly bgCanvas: string;
  readonly bgSurface: string;
  readonly bgSurfaceSolid: string;
  readonly bgSheet: string;
  readonly bgSheetSolid: string;
  readonly bgInput: string;
  readonly bgInputSolid: string;
  readonly bgInputFocused: string;
  readonly bgInputFocusedSolid: string;
  readonly bgDock: string;
  readonly bgDockSolid: string;
  readonly bgSubtle: string;
  readonly bgSubtleSolid: string;
  readonly bgModal: string;
  readonly bgModalRow: string;
  readonly bgChipInactive: string;
  readonly bgChipInactiveSolid: string;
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
    bgSurface: 'rgba(255, 255, 255, 0.70)',
    bgSurfaceSolid: PRIMITIVE_COLORS.stone[150],
    bgSheet: 'rgba(251, 250, 247, 0.88)',
    bgSheetSolid: PRIMITIVE_COLORS.stone[40],
    bgInput: 'rgba(255, 255, 255, 0.86)',
    bgInputSolid: PRIMITIVE_COLORS.stone[50],
    bgInputFocused: PRIMITIVE_COLORS.stone[0],
    bgInputFocusedSolid: PRIMITIVE_COLORS.stone[0],
    bgDock: 'rgba(246, 245, 241, 0.74)',
    bgDockSolid: PRIMITIVE_COLORS.stone[100],
    bgSubtle: 'rgba(255, 255, 255, 0.62)',
    bgSubtleSolid: PRIMITIVE_COLORS.stone[50],
    bgModal: PRIMITIVE_COLORS.stone[25],
    bgModalRow: PRIMITIVE_COLORS.stone[0],
    bgChipInactive: 'rgba(255, 255, 255, 0.62)',
    bgChipInactiveSolid: PRIMITIVE_COLORS.stone[50],
    bgAccentSoft: 'rgba(156, 194, 42, 0.24)',
    bgAccentSoftSolid: PRIMITIVE_COLORS.lime[150],
    borderSubtle: 'rgba(255, 255, 255, 0.88)',
    borderSubtleSolid: 'rgba(27, 27, 25, 0.14)',
    divider: 'rgba(27, 27, 25, 0.12)',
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
    bgSurface: 'rgba(40, 41, 38, 0.78)',
    bgSurfaceSolid: PRIMITIVE_COLORS.charcoal[775],
    bgSheet: 'rgba(36, 37, 34, 0.92)',
    bgSheetSolid: PRIMITIVE_COLORS.charcoal[800],
    bgInput: 'rgba(25, 25, 23, 0.56)',
    bgInputSolid: PRIMITIVE_COLORS.charcoal[700],
    bgInputFocused: 'rgba(52, 53, 49, 0.94)',
    bgInputFocusedSolid: PRIMITIVE_COLORS.charcoal[700],
    bgDock: 'rgba(34, 35, 32, 0.76)',
    bgDockSolid: PRIMITIVE_COLORS.charcoal[800],
    bgSubtle: 'rgba(48, 49, 45, 0.74)',
    bgSubtleSolid: PRIMITIVE_COLORS.charcoal[700],
    bgModal: PRIMITIVE_COLORS.charcoal[800],
    bgModalRow: PRIMITIVE_COLORS.charcoal[700],
    bgChipInactive: 'rgba(48, 49, 45, 0.74)',
    bgChipInactiveSolid: PRIMITIVE_COLORS.charcoal[700],
    bgAccentSoft: 'rgba(156, 194, 42, 0.22)',
    bgAccentSoftSolid: PRIMITIVE_COLORS.lime[850],
    borderSubtle: 'rgba(255, 255, 255, 0.13)',
    borderSubtleSolid: 'rgba(255, 255, 255, 0.16)',
    divider: 'rgba(255, 255, 255, 0.14)',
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
    bgSheet: PRIMITIVE_COLORS.stone[0],
    bgSheetSolid: PRIMITIVE_COLORS.stone[0],
    bgInput: PRIMITIVE_COLORS.stone[0],
    bgInputSolid: PRIMITIVE_COLORS.stone[0],
    bgInputFocused: PRIMITIVE_COLORS.stone[0],
    bgInputFocusedSolid: PRIMITIVE_COLORS.stone[0],
    bgDock: PRIMITIVE_COLORS.stone[0],
    bgDockSolid: PRIMITIVE_COLORS.stone[0],
    bgSubtle: PRIMITIVE_COLORS.stone[0],
    bgSubtleSolid: PRIMITIVE_COLORS.stone[0],
    bgModal: PRIMITIVE_COLORS.stone[0],
    bgModalRow: PRIMITIVE_COLORS.stone[0],
    bgChipInactive: PRIMITIVE_COLORS.stone[0],
    bgChipInactiveSolid: PRIMITIVE_COLORS.stone[0],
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
    bgSheet: PRIMITIVE_COLORS.charcoal[910],
    bgSheetSolid: PRIMITIVE_COLORS.charcoal[910],
    bgInput: PRIMITIVE_COLORS.charcoal[850],
    bgInputSolid: PRIMITIVE_COLORS.charcoal[850],
    bgInputFocused: PRIMITIVE_COLORS.charcoal[850],
    bgInputFocusedSolid: PRIMITIVE_COLORS.charcoal[850],
    bgDock: PRIMITIVE_COLORS.charcoal[925],
    bgDockSolid: PRIMITIVE_COLORS.charcoal[925],
    bgSubtle: PRIMITIVE_COLORS.charcoal[850],
    bgSubtleSolid: PRIMITIVE_COLORS.charcoal[850],
    bgModal: PRIMITIVE_COLORS.charcoal[910],
    bgModalRow: PRIMITIVE_COLORS.charcoal[850],
    bgChipInactive: PRIMITIVE_COLORS.charcoal[850],
    bgChipInactiveSolid: PRIMITIVE_COLORS.charcoal[850],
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
  readonly bgSheet: string;
  readonly bgSheetSolid: string;
  readonly bgInput: string;
  readonly bgInputFocused: string;
  readonly bgDock: string;
  readonly bgSubtle: string;
  readonly bgModal: string;
  readonly bgModalRow: string;
  readonly bgChipInactive: string;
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
    bgSheet: useSolid ? palette.bgSheetSolid : palette.bgSheet,
    bgSheetSolid: palette.bgSheetSolid,
    bgInput: useSolid ? palette.bgInputSolid : palette.bgInput,
    bgInputFocused: useSolid
      ? palette.bgInputFocusedSolid
      : palette.bgInputFocused,
    bgDock: useSolid ? palette.bgDockSolid : palette.bgDock,
    bgSubtle: useSolid ? palette.bgSubtleSolid : palette.bgSubtle,
    bgModal: palette.bgModal,
    bgModalRow: palette.bgModalRow,
    bgChipInactive: useSolid
      ? palette.bgChipInactiveSolid
      : palette.bgChipInactive,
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
