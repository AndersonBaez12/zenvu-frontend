import type { TextStyle } from 'react-native';
import type { FontScaleMultiplier } from '../types/ui';

export const FONT_FAMILIES = {
  headingSemiBold: 'PlusJakartaSans_600SemiBold',
  headingBold: 'PlusJakartaSans_700Bold',
  bodyRegular: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

export const TABULAR_NUMS_STYLE: TextStyle = {
  fontVariant: ['tabular-nums'],
};

/**
 * Calcula un tamaño tipográfico escalado hasta 200%, respetando el piso mínimo legible.
 * `maxMultiplier` opcional protege zonas de ancho acotado como el wordmark del header.
 */
export function scaleFont(
  baseSize: number,
  multiplier: FontScaleMultiplier,
  options?: { readonly minSize?: number; readonly maxMultiplier?: number },
): number {
  const effectiveMultiplier =
    options?.maxMultiplier !== undefined
      ? Math.min(multiplier, options.maxMultiplier)
      : multiplier;
  const scaled = Math.round(baseSize * effectiveMultiplier * 10) / 10;
  return options?.minSize !== undefined
    ? Math.max(options.minSize, scaled)
    : scaled;
}

export interface TypographyScale {
  readonly wordmark: TextStyle;
  readonly tagline: TextStyle;
  readonly heroTitle: TextStyle;
  readonly pageTitle: TextStyle;
  readonly sectionTitle: TextStyle;
  readonly cardTitle: TextStyle;
  readonly body: TextStyle;
  readonly bodyDense: TextStyle;
  readonly input: TextStyle;
  readonly priceHero: TextStyle;
  readonly priceCard: TextStyle;
  readonly priceStrike: TextStyle;
  readonly micro: TextStyle;
  readonly badge: TextStyle;
}

export function createTypographyScale(
  multiplier: FontScaleMultiplier,
  options?: { readonly isCompact?: boolean; readonly isDesktop?: boolean },
): TypographyScale {
  const isCompact = options?.isCompact ?? false;
  const isDesktop = options?.isDesktop ?? false;

  const wordmarkSize = scaleFont(isDesktop ? 18 : isCompact ? 14 : 16, multiplier, {
    minSize: 14,
    maxMultiplier: 1.25,
  });
  const taglineSize = scaleFont(12, multiplier, {
    minSize: 12,
    maxMultiplier: 1.25,
  });
  const heroTitleSize = scaleFont(isDesktop ? 28 : isCompact ? 20 : 22, multiplier, {
    minSize: 20,
  });
  const pageTitleSize = scaleFont(isDesktop ? 28 : 22, multiplier, {
    minSize: 22,
  });
  const sectionTitleSize = scaleFont(isDesktop ? 18 : 17, multiplier, {
    minSize: 17,
  });
  const cardTitleSize = scaleFont(14, multiplier, { minSize: 14 });
  const bodySize = scaleFont(16, multiplier, { minSize: 16 });
  const bodyDenseSize = scaleFont(14, multiplier, { minSize: 14 });
  const inputSize = scaleFont(16, multiplier, { minSize: 16 });
  const priceHeroSize = scaleFont(isDesktop ? 30 : 26, multiplier, {
    minSize: 24,
  });
  const priceCardSize = scaleFont(isCompact ? 15 : 16, multiplier, {
    minSize: 14,
  });
  const priceStrikeSize = scaleFont(12, multiplier, { minSize: 12 });
  const microSize = scaleFont(12, multiplier, { minSize: 12 });

  return {
    wordmark: {
      fontFamily: FONT_FAMILIES.headingBold,
      fontSize: wordmarkSize,
      lineHeight: Math.round(wordmarkSize * 1.15),
      letterSpacing: Math.round(wordmarkSize * (isCompact ? 0.14 : 0.2) * 10) / 10,
      fontWeight: '700',
    },
    tagline: {
      fontFamily: FONT_FAMILIES.bodyRegular,
      fontSize: taglineSize,
      lineHeight: Math.round(taglineSize * 1.2),
      letterSpacing: Math.round(taglineSize * 0.06 * 10) / 10,
      fontWeight: '400',
    },
    heroTitle: {
      fontFamily: FONT_FAMILIES.headingBold,
      fontSize: heroTitleSize,
      lineHeight: Math.round(heroTitleSize * 1.18),
      letterSpacing: Math.round(heroTitleSize * -0.025 * 100) / 100,
      fontWeight: '700',
    },
    pageTitle: {
      fontFamily: FONT_FAMILIES.headingBold,
      fontSize: pageTitleSize,
      lineHeight: Math.round(pageTitleSize * 1.18),
      letterSpacing: Math.round(pageTitleSize * -0.025 * 100) / 100,
      fontWeight: '700',
    },
    sectionTitle: {
      fontFamily: FONT_FAMILIES.headingBold,
      fontSize: sectionTitleSize,
      lineHeight: Math.round(sectionTitleSize * 1.22),
      letterSpacing: Math.round(sectionTitleSize * -0.025 * 100) / 100,
      fontWeight: '700',
    },
    cardTitle: {
      fontFamily: FONT_FAMILIES.bodySemiBold,
      fontSize: cardTitleSize,
      lineHeight: Math.round(cardTitleSize * 1.35),
      fontWeight: '600',
    },
    body: {
      fontFamily: FONT_FAMILIES.bodyRegular,
      fontSize: bodySize,
      lineHeight: Math.round(bodySize * 1.5),
      fontWeight: '400',
    },
    bodyDense: {
      fontFamily: FONT_FAMILIES.bodyMedium,
      fontSize: bodyDenseSize,
      lineHeight: Math.round(bodyDenseSize * 1.45),
      fontWeight: '500',
    },
    input: {
      fontFamily: FONT_FAMILIES.bodyRegular,
      fontSize: inputSize,
      lineHeight: Math.round(inputSize * 1.35),
      fontWeight: '400',
    },
    priceHero: {
      fontFamily: FONT_FAMILIES.headingBold,
      fontSize: priceHeroSize,
      lineHeight: Math.round(priceHeroSize * 1.15),
      letterSpacing: Math.round(priceHeroSize * -0.025 * 100) / 100,
      fontWeight: '700',
      ...TABULAR_NUMS_STYLE,
    },
    priceCard: {
      fontFamily: FONT_FAMILIES.headingBold,
      fontSize: priceCardSize,
      lineHeight: Math.round(priceCardSize * 1.2),
      letterSpacing: Math.round(priceCardSize * -0.015 * 100) / 100,
      fontWeight: '700',
      ...TABULAR_NUMS_STYLE,
    },
    priceStrike: {
      fontFamily: FONT_FAMILIES.bodyRegular,
      fontSize: priceStrikeSize,
      lineHeight: Math.round(priceStrikeSize * 1.3),
      textDecorationLine: 'line-through',
      fontWeight: '400',
      ...TABULAR_NUMS_STYLE,
    },
    micro: {
      fontFamily: FONT_FAMILIES.bodyMedium,
      fontSize: microSize,
      lineHeight: Math.round(microSize * 1.25),
      fontWeight: '500',
    },
    badge: {
      fontFamily: FONT_FAMILIES.bodyBold,
      fontSize: microSize,
      lineHeight: Math.round(microSize * 1.25),
      fontWeight: '700',
      ...TABULAR_NUMS_STYLE,
    },
  };
}
