import {
  MOCK_CATEGORIES,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from '../../src/data/catalogMock';
import {
  computeDiscountPercent,
  formatBogotaDate,
  formatCop,
  formatDiscount,
  formatRating,
  formatResultCount,
  formatReviewCount,
  formatStockCount,
  normalizeSearchText,
} from '../../src/utils/formatters';
import {
  findForbiddenUppercaseTokens,
  isValidSentenceCase,
} from '../../src/utils/sentenceCase';

describe('Formateadores es-CO y auditoría de formato oración', () => {
  test('formatea moneda COP sin decimales y con espacio duro', () => {
    expect(formatCop(4199000)).toBe('$\u00A04.199.000');
    expect(formatCop(899000)).toBe('$\u00A0899.000');
    expect(formatCop(189900)).toBe('$\u00A0189.900');
    expect(formatCop(0)).toBe('$\u00A00');
  });

  test('formatea descuentos, ratings, reseñas, resultados, stock y fecha en America/Bogota', () => {
    expect(formatDiscount(14)).toBe('-14%');
    expect(computeDiscountPercent(4199000, 4899000)).toBe(14);
    expect(computeDiscountPercent(500000, 500000)).toBeUndefined();
    expect(formatRating(4.9)).toBe('4.9');
    expect(formatReviewCount(1024)).toBe('(1.024)');
    expect(formatResultCount(1)).toBe('1 producto encontrado');
    expect(formatResultCount(8)).toBe('8 productos encontrados');
    expect(formatStockCount(12)).toBe('12 unidades');
    expect(formatStockCount(1)).toBe('1 unidad');
    expect(formatStockCount(0)).toBe('Sin unidades disponibles');
    expect(normalizeSearchText('Audífonos Pro X')).toBe('audifonos pro x');

    // 02:30 UTC del 16 de junio corresponde al 15 de junio 21:30 en America/Bogota (UTC-5)
    const bogotaDate = formatBogotaDate(new Date('2026-06-16T02:30:00Z'));
    expect(bogotaDate).toContain('15');
    expect(bogotaDate).not.toContain('16');
  });

  test('detecta mayúsculas sostenidas prohibidas y respeta excepciones normativas v1.2 y técnicas', () => {
    expect(isValidSentenceCase('Catálogo público')).toBe(true);
    expect(isValidSentenceCase('Iniciar sesión para comprar')).toBe(true);
    expect(isValidSentenceCase('Selección ZENVU con IVA en COP y 3DS')).toBe(true);
    expect(isValidSentenceCase('Laptop Gaming Z15 RTX 4060 OLED IP68')).toBe(true);

    // En modo estricto solo v1.2 §2.4 (sin siglas técnicas de producto)
    expect(
      isValidSentenceCase('Pago seguro 3DS en ZENVU con IVA', {
        includeTechnicalSpecs: false,
      }),
    ).toBe(true);
    expect(
      findForbiddenUppercaseTokens('Gráficos RTX', {
        includeTechnicalSpecs: false,
      }),
    ).toEqual(['RTX']);

    expect(isValidSentenceCase('CATÁLOGO PÚBLICO')).toBe(false);
    expect(findForbiddenUppercaseTokens('INICIAR SESIÓN PARA COMPRAR')).toEqual([
      'INICIAR',
      'SESIÓN',
      'PARA',
      'COMPRAR',
    ]);
  });

  test('el 100% de catalogMock cumple formato oración sin mayúsculas sostenidas prohibidas', () => {
    for (const category of MOCK_CATEGORIES) {
      expect(findForbiddenUppercaseTokens(category.label)).toEqual([]);
    }

    for (const slide of MOCK_HERO_SLIDES) {
      expect(findForbiddenUppercaseTokens(slide.eyebrow)).toEqual([]);
      expect(findForbiddenUppercaseTokens(slide.title)).toEqual([]);
      expect(findForbiddenUppercaseTokens(slide.subtitle)).toEqual([]);
      expect(findForbiddenUppercaseTokens(slide.ctaLabel)).toEqual([]);
      expect(findForbiddenUppercaseTokens(slide.media.alt)).toEqual([]);
    }

    for (const product of MOCK_PRODUCTS) {
      expect(findForbiddenUppercaseTokens(product.name)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.shortDescription)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.description)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.categoryLabel)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.seller.commercialName)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.seller.city)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.seller.verificationLabel)).toEqual([]);
      expect(findForbiddenUppercaseTokens(product.seller.deliveryPromiseText)).toEqual([]);
      expect(
        findForbiddenUppercaseTokens(product.seller.withdrawalPolicy.legalNotice),
      ).toEqual([]);
      for (const media of product.media) {
        expect(findForbiddenUppercaseTokens(media.alt)).toEqual([]);
      }
      for (const spec of product.specs ?? []) {
        expect(findForbiddenUppercaseTokens(spec.label)).toEqual([]);
        expect(findForbiddenUppercaseTokens(spec.value)).toEqual([]);
      }
    }
  });
});
