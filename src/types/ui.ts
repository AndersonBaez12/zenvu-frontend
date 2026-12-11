export type ThemeMode = 'light' | 'dark' | 'system';

export type ResolvedColorScheme = 'light' | 'dark';

/** Los 4 modos visuales WCAG 2.2 AA+ obligatorios en Estándar v1.2 */
export type VisualMode =
  | 'light'
  | 'dark'
  | 'light+high-contrast'
  | 'dark+high-contrast';

/** Escalado dinámico accesible hasta 200% (WCAG 1.4.4) */
export type FontScaleMultiplier = 1 | 1.15 | 1.3 | 1.5 | 2;

export const FONT_SCALE_OPTIONS: readonly FontScaleMultiplier[] = [
  1, 1.15, 1.3, 1.5, 2,
] as const;

export interface AccessibilitySettings {
  readonly highContrast: boolean;
  readonly fontScaleMultiplier: FontScaleMultiplier;
  readonly reducedTransparency: boolean;
  readonly reducedMotion: boolean;
  /** Más espacio entre líneas, letras y palabras. */
  readonly readingMode: boolean;
  readonly boldText: boolean;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  fontScaleMultiplier: 1,
  reducedTransparency: false,
  reducedMotion: false,
  readingMode: false,
  boldText: false,
} as const;

/** Los 5 estados obligatorios en toda vista de datos (Estándar v1.2 §5) */
export type UiAsyncState = 'loading' | 'empty' | 'error' | 'offline' | 'ideal';

export interface UiErrorInfo {
  readonly title: string;
  readonly message: string;
  readonly retryLabel?: string;
}

export type Breakpoint = 'compact' | 'mobile' | 'tablet' | 'desktop' | 'wide';

export type ProductGridColumns = 1 | 2 | 3 | 4;

export interface ResponsiveState {
  readonly width: number;
  readonly height: number;
  readonly breakpoint: Breakpoint;
  readonly isCompact: boolean;
  readonly isMobileLayout: boolean;
  readonly isDesktopHeader: boolean;
  readonly showBottomDock: boolean;
  readonly productGridColumns: ProductGridColumns;
  readonly gridGap: 12 | 16 | 20;
  readonly detailLayout: 'stacked' | 'asymmetric-two-column';
  readonly containerMaxWidth: number;
  readonly horizontalPadding: 12 | 16 | 24 | 32;
  readonly fitDesktopViewport: boolean;
}
