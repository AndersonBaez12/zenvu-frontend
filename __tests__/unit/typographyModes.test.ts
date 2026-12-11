import { createTypographyScale, FONT_FAMILIES } from '../../src/theme/typography';

describe('modo lectura y texto grueso', () => {
  const normal = createTypographyScale(1);

  it('sin modos activos la tipografía no cambia', () => {
    expect(createTypographyScale(1, { readingMode: false, boldText: false })).toEqual(normal);
  });

  it('modo lectura abre líneas y letras sin tocar logotipo ni precios', () => {
    const reading = createTypographyScale(1, { readingMode: true });
    expect(reading.body.lineHeight).toBeGreaterThan(normal.body.lineHeight ?? 0);
    expect(reading.body.letterSpacing).toBeGreaterThan(0);
    expect(reading.wordmark).toEqual(normal.wordmark);
    expect(reading.priceHero).toEqual(normal.priceHero);
  });

  it('texto grueso usa una familia más marcada', () => {
    const bold = createTypographyScale(1, { boldText: true });
    expect(bold.body.fontFamily).toBe(FONT_FAMILIES.bodySemiBold);
    expect(bold.cardTitle.fontFamily).toBe(FONT_FAMILIES.bodyBold);
    expect(bold.wordmark).toEqual(normal.wordmark);
  });
});
