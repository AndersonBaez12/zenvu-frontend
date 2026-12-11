/** Capa 1 — Primitivos inmutables y escalas estructurales ZENVU v1.2 */
export const PRIMITIVE_COLORS = {
  stone: {
    0: '#FFFFFF',
    25: '#F6F5F1',
    40: '#F5F3EF',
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

/** Gradiente cenital calibrado para tarjetas cristalinas en modo oscuro web */
export const SURFACE_GLASS_DARK = {
  start: 'rgba(46, 47, 43, 0.80)',
  end: 'rgba(34, 35, 32, 0.76)',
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
  sheet: 18,
  dock: 24,
  nativeSurfaceIntensity: 26,
  nativeSheetIntensity: 42,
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
export const MODAL_SCRIM = 'rgba(0, 0, 0, 0.55)';
