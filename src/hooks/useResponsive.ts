import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import type {
  Breakpoint,
  FontScaleMultiplier,
  ProductGridColumns,
  ResponsiveState,
} from '../types/ui';

export const BREAKPOINT_THRESHOLDS = {
  mobile: 390,
  tablet: 768,
  desktop: 1024,
  wide: 1280,
} as const;

export function getBreakpointForWidth(width: number): Breakpoint {
  if (width < BREAKPOINT_THRESHOLDS.mobile) {
    return 'compact';
  }
  if (width < BREAKPOINT_THRESHOLDS.tablet) {
    return 'mobile';
  }
  if (width < BREAKPOINT_THRESHOLDS.desktop) {
    return 'tablet';
  }
  if (width < BREAKPOINT_THRESHOLDS.wide) {
    return 'desktop';
  }
  return 'wide';
}

/**
 * Calcula los parámetros responsive oficiales de ZENVU para los 5 viewports de auditoría:
 * compact (<390), mobile (390..767), tablet (768..1023), desktop (1024..1279), wide (>=1280).
 */
export function computeResponsiveState(
  width: number,
  height: number,
  fontScaleMultiplier: FontScaleMultiplier = 1,
): ResponsiveState {
  const safeWidth = Math.max(320, Math.round(width));
  const safeHeight = Math.max(480, Math.round(height));
  const breakpoint = getBreakpointForWidth(safeWidth);
  const isCompact = breakpoint === 'compact';
  const isMobileLayout = safeWidth < BREAKPOINT_THRESHOLDS.tablet;
  const isDesktopHeader = !isMobileLayout;
  const showBottomDock = isMobileLayout;

  let productGridColumns: ProductGridColumns;
  if (isCompact) {
    productGridColumns = fontScaleMultiplier >= 1.3 ? 1 : 2;
  } else if (breakpoint === 'mobile') {
    productGridColumns = 2;
  } else if (breakpoint === 'tablet') {
    productGridColumns = 3;
  } else {
    productGridColumns = 4;
  }

  const gridGap: 12 | 16 | 20 = isMobileLayout
    ? 12
    : safeWidth >= 1440
      ? 20
      : 16;

  const horizontalPadding: 12 | 16 | 24 | 32 =
    breakpoint === 'compact'
      ? 12
      : breakpoint === 'mobile'
        ? 16
        : breakpoint === 'wide'
          ? 32
          : 24;

  const containerMaxWidth =
    breakpoint === 'compact' || breakpoint === 'mobile'
      ? safeWidth
      : breakpoint === 'tablet'
        ? 960
        : breakpoint === 'desktop'
          ? 1184
          : safeWidth >= 1440
            ? 1320
            : 1280;

  const fitDesktopViewport =
    safeWidth >= BREAKPOINT_THRESHOLDS.wide &&
    safeHeight >= 760 &&
    fontScaleMultiplier === 1;

  return {
    width: safeWidth,
    height: safeHeight,
    breakpoint,
    isCompact,
    isMobileLayout,
    isDesktopHeader,
    showBottomDock,
    productGridColumns,
    gridGap,
    detailLayout: isDesktopHeader ? 'asymmetric-two-column' : 'stacked',
    containerMaxWidth,
    horizontalPadding,
    fitDesktopViewport,
  };
}

export function useResponsive(): ResponsiveState {
  const { width, height } = useWindowDimensions();
  const { accessibility } = useTheme();

  return useMemo(
    () =>
      computeResponsiveState(width, height, accessibility.fontScaleMultiplier),
    [width, height, accessibility.fontScaleMultiplier],
  );
}
