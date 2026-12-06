import { computeResponsiveState } from '../../src/hooks/useResponsive';

describe('useResponsive — 5 viewports oficiales y degradación accesible', () => {
  test('compact (320x568): layout móvil, 2 columnas en 100%-115%, 1 columna desde fontScale >= 1.3', () => {
    const standard = computeResponsiveState(320, 568, 1);
    expect(standard.breakpoint).toBe('compact');
    expect(standard.isCompact).toBe(true);
    expect(standard.isMobileLayout).toBe(true);
    expect(standard.isDesktopHeader).toBe(false);
    expect(standard.showBottomDock).toBe(true);
    expect(standard.productGridColumns).toBe(2);
    expect(standard.horizontalPadding).toBe(12);
    expect(standard.detailLayout).toBe('stacked');
    expect(standard.fitDesktopViewport).toBe(false);

    expect(computeResponsiveState(320, 568, 1.15).productGridColumns).toBe(2);
    expect(computeResponsiveState(320, 568, 1.3).productGridColumns).toBe(1);
    expect(computeResponsiveState(320, 568, 1.5).productGridColumns).toBe(1);
    expect(computeResponsiveState(320, 568, 2).productGridColumns).toBe(1);
  });

  test('mobile (390x844): layout móvil, BottomDock visible, 2 columnas', () => {
    const state = computeResponsiveState(390, 844, 1);
    expect(state.breakpoint).toBe('mobile');
    expect(state.isMobileLayout).toBe(true);
    expect(state.isDesktopHeader).toBe(false);
    expect(state.showBottomDock).toBe(true);
    expect(state.productGridColumns).toBe(2);
    expect(state.horizontalPadding).toBe(16);
    expect(state.detailLayout).toBe('stacked');
  });

  test('tablet (768x1024): header único desktop, sin BottomDock, 3 columnas, detalle 2 cols', () => {
    const state = computeResponsiveState(768, 1024, 1);
    expect(state.breakpoint).toBe('tablet');
    expect(state.isMobileLayout).toBe(false);
    expect(state.isDesktopHeader).toBe(true);
    expect(state.showBottomDock).toBe(false);
    expect(state.productGridColumns).toBe(3);
    expect(state.horizontalPadding).toBe(24);
    expect(state.detailLayout).toBe('asymmetric-two-column');
    expect(state.fitDesktopViewport).toBe(false);
  });

  test('desktop (1024x768): 4 columnas, header único, sin BottomDock', () => {
    const state = computeResponsiveState(1024, 768, 1);
    expect(state.breakpoint).toBe('desktop');
    expect(state.isDesktopHeader).toBe(true);
    expect(state.showBottomDock).toBe(false);
    expect(state.productGridColumns).toBe(4);
    expect(state.containerMaxWidth).toBe(1184);
  });

  test('wide (1280x800 y 1440x900): 4 columnas, fitDesktopViewport=true solo a 100%', () => {
    const state1280 = computeResponsiveState(1280, 800, 1);
    expect(state1280.breakpoint).toBe('wide');
    expect(state1280.productGridColumns).toBe(4);
    expect(state1280.horizontalPadding).toBe(32);
    expect(state1280.containerMaxWidth).toBe(1280);
    expect(state1280.fitDesktopViewport).toBe(true);

    const state1440 = computeResponsiveState(1440, 900, 1);
    expect(state1440.breakpoint).toBe('wide');
    expect(state1440.containerMaxWidth).toBe(1320);
    expect(state1440.fitDesktopViewport).toBe(true);

    const state1280Zoom = computeResponsiveState(1280, 800, 1.5);
    expect(state1280Zoom.fitDesktopViewport).toBe(false);
  });
});
