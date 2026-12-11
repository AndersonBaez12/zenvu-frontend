import {
  getContrastRatio,
  meetsWcagAA,
  meetsWcagAAA,
} from '../../src/theme/contrast';
import {
  getComponentTokens,
  resolveThemeColors,
  SEMANTIC_TOKENS,
} from '../../src/theme/tokens';
import type { VisualMode } from '../../src/types/ui';

describe('Tokens W3C v1.2 — Auditoría matemática WCAG 2.2 AA/AAA y 1.4.11', () => {
  const allModes: readonly VisualMode[] = [
    'light',
    'dark',
    'light+high-contrast',
    'dark+high-contrast',
  ];

  test.each(allModes)(
    'modo %s cumple WCAG AA (>= 4.5:1) sobre superficies sólidas y compuestas, y WCAG 1.4.11 (>= 3:1)',
    (mode) => {
      const solid = resolveThemeColors(mode, true);
      const standard = resolveThemeColors(mode, false);

      // Textos principales y secundarios sobre todas las superficies sólidas
      for (const surface of [
        solid.bgCanvas,
        solid.bgSurface,
        solid.bgSheet,
        solid.bgSheetSolid,
        solid.bgInput,
        solid.bgInputFocused,
        solid.bgDock,
        solid.bgSubtle,
        solid.bgModal,
        solid.bgModalRow,
        solid.bgChipInactive,
      ]) {
        expect(meetsWcagAA(getContrastRatio(solid.textPrimary, surface))).toBe(
          true,
        );
        expect(
          meetsWcagAA(getContrastRatio(solid.textSecondary, surface)),
        ).toBe(true);
        expect(meetsWcagAA(getContrastRatio(solid.accentText, surface))).toBe(
          true,
        );
        expect(
          meetsWcagAA(getContrastRatio(solid.priceTextOnSurface, surface)),
        ).toBe(true);

        // WCAG 1.4.11 (componentes UI y gráficos >= 3:1)
        expect(
          getContrastRatio(solid.borderInteractive, surface),
        ).toBeGreaterThanOrEqual(3);
        expect(
          getContrastRatio(solid.focusRing, surface),
        ).toBeGreaterThanOrEqual(3);
        expect(
          getContrastRatio(solid.accentIcon, surface),
        ).toBeGreaterThanOrEqual(3);
      }

      // Textos y acentos sobre superficies translúcidas compuestas sobre bgCanvas
      for (const translucentSurface of [
        standard.bgSurface,
        standard.bgSheet,
        standard.bgInput,
        standard.bgInputFocused,
        standard.bgDock,
        standard.bgSubtle,
        standard.bgChipInactive,
      ]) {
        expect(
          meetsWcagAA(
            getContrastRatio(
              standard.textPrimary,
              translucentSurface,
              standard.bgCanvas,
            ),
          ),
        ).toBe(true);
        expect(
          meetsWcagAA(
            getContrastRatio(
              standard.textSecondary,
              translucentSurface,
              standard.bgCanvas,
            ),
          ),
        ).toBe(true);
        expect(
          meetsWcagAA(
            getContrastRatio(
              standard.accentText,
              translucentSurface,
              standard.bgCanvas,
            ),
          ),
        ).toBe(true);
        expect(
          getContrastRatio(
            standard.accentIcon,
            translucentSurface,
            standard.bgCanvas,
          ),
        ).toBeGreaterThanOrEqual(3);
      }

      // Modales 100% sólidos incluso sin reducedTransparency
      expect(standard.bgModal.startsWith('#')).toBe(true);
      expect(standard.bgModalRow.startsWith('#')).toBe(true);
      expect(
        meetsWcagAA(getContrastRatio(standard.textPrimary, standard.bgModal)),
      ).toBe(true);
      expect(
        meetsWcagAA(getContrastRatio(standard.textSecondary, standard.bgModal)),
      ).toBe(true);
      expect(
        meetsWcagAA(getContrastRatio(standard.textPrimary, standard.bgModalRow)),
      ).toBe(true);
      expect(
        meetsWcagAA(
          getContrastRatio(standard.textSecondary, standard.bgModalRow),
        ),
      ).toBe(true);
      // Inputs compuestos sobre hoja arquitectónica sólida (bgSheetSolid)
      expect(
        meetsWcagAA(
          getContrastRatio(
            standard.textPrimary,
            standard.bgInput,
            standard.bgSheetSolid,
          ),
        ),
      ).toBe(true);
      expect(
        meetsWcagAA(
          getContrastRatio(
            standard.textSecondary,
            standard.bgInputFocused,
            standard.bgSheetSolid,
          ),
        ),
      ).toBe(true);

      // bgAccentSoft (pill editorial, chip activo, dock pill) sobre canvas y sobre superficie
      expect(
        meetsWcagAA(
          getContrastRatio(
            standard.textPrimary,
            standard.bgAccentSoft,
            standard.bgCanvas,
          ),
        ),
      ).toBe(true);
      expect(
        meetsWcagAA(
          getContrastRatio(
            standard.accentText,
            standard.bgAccentSoft,
            solid.bgSurface,
          ),
        ),
      ).toBe(true);
      expect(
        getContrastRatio(
          standard.accentIcon,
          standard.bgAccentSoft,
          standard.bgCanvas,
        ),
      ).toBeGreaterThanOrEqual(3);

      // Acento sólido y enlaces sobre canvas
      expect(meetsWcagAA(getContrastRatio(solid.accentOnBg, solid.accentBg))).toBe(
        true,
      );
      expect(meetsWcagAA(getContrastRatio(solid.linkOnCanvas, solid.bgCanvas))).toBe(
        true,
      );
      expect(
        meetsWcagAA(getContrastRatio(solid.textPrimary, solid.bgAccentSoft)),
      ).toBe(true);

      // Estados semáforo
      expect(
        meetsWcagAA(getContrastRatio(solid.statusSuccess, solid.statusSuccessBg)),
      ).toBe(true);
      expect(
        meetsWcagAA(getContrastRatio(solid.statusWarning, solid.statusWarningBg)),
      ).toBe(true);
      expect(
        meetsWcagAA(getContrastRatio(solid.statusDanger, solid.statusDangerBg)),
      ).toBe(true);
    },
  );

  test('light y dark definen bgCanvas exactos (#E5E2DC / #191917), accentBg #9CC22A y contraste real >= 4.5:1', () => {
    expect(SEMANTIC_TOKENS.light.bgCanvas).toBe('#E5E2DC');
    expect(SEMANTIC_TOKENS.dark.bgCanvas).toBe('#191917');
    expect(SEMANTIC_TOKENS.light.accentBg).toBe('#9CC22A');
    expect(SEMANTIC_TOKENS.dark.accentBg).toBe('#9CC22A');
    expect(SEMANTIC_TOKENS.light.linkOnCanvas).toBe('#4F660E');
    expect(SEMANTIC_TOKENS.light.accentText).toBe('#4F660E');

    expect(
      getContrastRatio(
        SEMANTIC_TOKENS.light.linkOnCanvas,
        SEMANTIC_TOKENS.light.bgCanvas,
      ),
    ).toBeGreaterThanOrEqual(4.5);

    expect(
      getContrastRatio(
        SEMANTIC_TOKENS.light.accentText,
        SEMANTIC_TOKENS.light.bgSurfaceSolid,
      ),
    ).toBeGreaterThanOrEqual(4.5);
  });

  test.each<VisualMode>(['light+high-contrast', 'dark+high-contrast'])(
    'modo alto contraste %s cumple WCAG AAA (>= 7:1), bordes 2px y cero transparencias/blur',
    (mode) => {
      const resolved = resolveThemeColors(mode, false);
      const components = getComponentTokens(mode, {
        highContrast: true,
        reducedTransparency: false,
      });

      expect(resolved.isSolidMode).toBe(true);
      expect(resolved.bgSurface.startsWith('#')).toBe(true);
      expect(resolved.bgSheet.startsWith('#')).toBe(true);
      expect(resolved.bgInput.startsWith('#')).toBe(true);
      expect(resolved.bgModal.startsWith('#')).toBe(true);
      expect(resolved.bgDock.startsWith('#')).toBe(true);
      expect(components.borderWidth).toBe(2);
      expect(components.useBlur).toBe(false);
      expect(components.blurSurfacePx).toBe(0);
      expect(components.blurDockPx).toBe(0);

      for (const surface of [
        resolved.bgCanvas,
        resolved.bgSurface,
        resolved.bgSheet,
        resolved.bgInput,
        resolved.bgInputFocused,
        resolved.bgDock,
        resolved.bgSubtle,
        resolved.bgModal,
        resolved.bgModalRow,
        resolved.bgChipInactive,
      ]) {
        expect(meetsWcagAAA(getContrastRatio(resolved.textPrimary, surface))).toBe(
          true,
        );
        expect(
          meetsWcagAAA(getContrastRatio(resolved.textSecondary, surface)),
        ).toBe(true);
        expect(meetsWcagAAA(getContrastRatio(resolved.accentText, surface))).toBe(
          true,
        );
      }

      expect(
        meetsWcagAAA(getContrastRatio(resolved.accentOnBg, resolved.accentBg)),
      ).toBe(true);
      expect(
        meetsWcagAAA(
          getContrastRatio(resolved.statusSuccess, resolved.statusSuccessBg),
        ),
      ).toBe(true);
      expect(
        meetsWcagAAA(
          getContrastRatio(resolved.statusWarning, resolved.statusWarningBg),
        ),
      ).toBe(true);
      expect(
        meetsWcagAAA(
          getContrastRatio(resolved.statusDanger, resolved.statusDangerBg),
        ),
      ).toBe(true);
    },
  );

  test('reducedTransparency degrada superficies translúcidas a tokens sólidos exactos y blur 0', () => {
    const lightSolid = resolveThemeColors('light', true);
    expect(lightSolid.bgSurface).toBe('#EFECE9');
    expect(lightSolid.bgSheet).toBe('#F5F3EF');
    expect(lightSolid.bgInput).toBe('#F4F2EF');
    expect(lightSolid.bgDock).toBe('#F0EDE9');
    expect(lightSolid.bgSubtle).toBe('#F4F2EF');
    expect(lightSolid.bgModal).toBe('#F6F5F1');
    expect(lightSolid.bgModalRow).toBe('#FFFFFF');
    expect(lightSolid.bgAccentSoft).toBe('#E3EAC8');

    const darkSolid = resolveThemeColors('dark', true);
    expect(darkSolid.bgSurface).toBe('#242522');
    expect(darkSolid.bgSheet).toBe('#222320');
    expect(darkSolid.bgInput).toBe('#2E302C');
    expect(darkSolid.bgDock).toBe('#222320');
    expect(darkSolid.bgSubtle).toBe('#2E302C');
    expect(darkSolid.bgModal).toBe('#222320');
    expect(darkSolid.bgModalRow).toBe('#2E302C');
    expect(darkSolid.bgAccentSoft).toBe('#333C1D');

    const comp = getComponentTokens('dark', {
      highContrast: false,
      reducedTransparency: true,
    });
    expect(comp.useBlur).toBe(false);
    expect(comp.blurSurfacePx).toBe(0);
    expect(comp.blurDockPx).toBe(0);
  });
});
