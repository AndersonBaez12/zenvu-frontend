import {
  MOCK_CATEGORIES,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from '../../src/data/catalogMock';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
  MockCatalogService,
} from '../../src/services/catalogService';
import { DEFAULT_ACCESSIBILITY_SETTINGS } from '../../src/types/ui';
import {
  clearAllowedPreferences,
  isAllowedStorageKey,
  loadAccessibilitySettings,
  loadStoredAccessibilitySettings,
  loadThemeMode,
  parseStoredAccessibility,
  readAllowedStorageItem,
  saveAccessibilitySettings,
  saveThemeMode,
  STORAGE_KEYS,
  writeAllowedStorageItem,
} from '../../src/utils/storage';

describe('Persistencia allowlist cerrada (OWASP ASVS / Ley 1581)', () => {
  beforeEach(async () => {
    await clearAllowedPreferences();
  });

  test('acepta únicamente zenvu.ui.themeMode y zenvu.ui.accessibility', async () => {
    expect(isAllowedStorageKey(STORAGE_KEYS.themeMode)).toBe(true);
    expect(isAllowedStorageKey(STORAGE_KEYS.accessibility)).toBe(true);
    expect(isAllowedStorageKey('auth.accessToken')).toBe(false);
    expect(isAllowedStorageKey('user.email')).toBe(false);
    expect(isAllowedStorageKey('payment.pan')).toBe(false);

    expect(await writeAllowedStorageItem('auth.accessToken', 'secret')).toBe(
      false,
    );
    expect(await readAllowedStorageItem('auth.accessToken')).toBeNull();
  });

  test('guarda y lee tema y accesibilidad válidos; devuelve null cuando no hay datos guardados', async () => {
    expect(await loadStoredAccessibilitySettings()).toBeNull();

    expect(await saveThemeMode('dark')).toBe(true);
    expect(await loadThemeMode()).toBe('dark');

    const customSettings = {
      highContrast: true,
      fontScaleMultiplier: 1.5 as const,
      reducedTransparency: true,
      reducedMotion: true,
      readingMode: true,
      boldText: true,
    };
    expect(await saveAccessibilitySettings(customSettings)).toBe(true);
    expect(await loadStoredAccessibilitySettings()).toEqual(customSettings);
    expect(await loadAccessibilitySettings()).toEqual(customSettings);

    expect(parseStoredAccessibility('{invalid-json')).toBeNull();
    // Preferencias guardadas antes de los modos nuevos se conservan
    expect(
      parseStoredAccessibility(
        JSON.stringify({ version: 1, highContrast: true, fontScaleMultiplier: 1.3, reducedTransparency: false, reducedMotion: false }),
      ),
    ).toMatchObject({ highContrast: true, fontScaleMultiplier: 1.3, readingMode: false, boldText: false });
    expect(parseStoredAccessibility(JSON.stringify({ version: 2 }))).toBeNull();
    expect(
      parseStoredAccessibility(
        JSON.stringify({
          version: 1,
          highContrast: true,
          fontScaleMultiplier: 99,
          reducedTransparency: false,
          reducedMotion: false,
        }),
      ),
    ).toBeNull();

    await clearAllowedPreferences();
    expect(await loadStoredAccessibilitySettings()).toBeNull();
    expect(await loadAccessibilitySettings()).toEqual(
      DEFAULT_ACCESSIBILITY_SETTINGS,
    );
  });
});

describe('MockCatalogService y cumplimiento legal Ley 1480/2011 & Ley 2439/2024', () => {
  const service = new MockCatalogService();

  test('cumple cobertura mínima, conteos sincronizados, iconos coherentes e invariantes legales', () => {
    expect(MOCK_PRODUCTS.length).toBeGreaterThanOrEqual(8);
    expect(MOCK_HERO_SLIDES).toHaveLength(3);
    expect(MOCK_CATEGORIES.filter((c) => c.featuredInHome)).toHaveLength(5);

    // Slide 3 de audio apunta a un producto de audio real
    expect(MOCK_HERO_SLIDES[2]?.targetCategoryId).toBe('audio');
    expect(MOCK_HERO_SLIDES[2]?.targetProductId).toBe('prod-audifonos-pro-x');

    // Iconos de categorías coherentes
    expect(MOCK_CATEGORIES.find((c) => c.id === 'wearables')?.icon).toBe('watch');
    expect(MOCK_CATEGORIES.find((c) => c.id === 'accesorios')?.icon).toBe(
      'accessories',
    );

    // Conteos de categorías sincronizados con el filtrado real
    for (const category of MOCK_CATEGORIES) {
      const actualCount = filterAndSortProducts(MOCK_PRODUCTS, {
        ...DEFAULT_CATALOG_FILTERS,
        categoryId: category.id,
      }).length;
      expect(category.productCount).toBe(actualCount);
    }

    // Incluye 2 productos sin descuento (Tablet Studio y Cargador GaN) y 4 descuentos únicos en la top-4 de P01 (-14%, -12%, -18%, -10%)
    const withoutDiscount = MOCK_PRODUCTS.filter(
      (p) => (p.discountPercent ?? 0) === 0,
    );
    expect(withoutDiscount.length).toBeGreaterThanOrEqual(2);

    const firstFourDiscounts = MOCK_PRODUCTS.slice(0, 4).map(
      (p) => p.discountPercent ?? 0,
    );
    expect(firstFourDiscounts).toEqual([14, 12, 18, 10]);
    expect(new Set(firstFourDiscounts).size).toBe(4);

    // Todas las fotos de productos y hero usan activos .webp reales (no artwork vectorial)
    for (const slide of MOCK_HERO_SLIDES) {
      expect(typeof slide.media.source).not.toBe('undefined');
      const isArtwork =
        typeof slide.media.source === 'object' &&
        slide.media.source !== null &&
        'artwork' in slide.media.source;
      expect(isArtwork).toBe(false);
    }
    for (const product of MOCK_PRODUCTS) {
      for (const media of product.media) {
        const isArtwork =
          typeof media.source === 'object' &&
          media.source !== null &&
          'artwork' in media.source;
        expect(isArtwork).toBe(false);
      }
    }

    const personalizedProducts = MOCK_PRODUCTS.filter((p) => p.isPersonalized);
    expect(personalizedProducts.length).toBeGreaterThanOrEqual(1);

    for (const product of MOCK_PRODUCTS) {
      expect(product.seller.maxDeliveryCalendarDays).toBeLessThanOrEqual(30);
      expect(product.seller.commercialName.length).toBeGreaterThan(2);
      expect(product.seller.city.length).toBeGreaterThan(2);
      expect(product.seller.withdrawalPolicy.maxRefundCalendarDays).toBe(15);

      if (product.originalPriceCop !== undefined) {
        expect(product.originalPriceCop).toBeGreaterThan(product.priceCop);
      }

      if (product.isPersonalized) {
        expect(product.tiempoPreparacion).toBeTruthy();
        expect(product.seller.withdrawalPolicy.isPersonalizedException).toBe(
          true,
        );
        expect(product.seller.withdrawalPolicy.isEligible).toBe(false);
      } else {
        expect(product.seller.withdrawalPolicy.isEligible).toBe(true);
        expect(product.seller.withdrawalPolicy.businessDaysWindow).toBe(5);
      }
    }
  });

  test('filtra por búsqueda sin tildes, rango min/max COP, onlyDiscounted, onlyAvailable y ordenamiento', async () => {
    const searchRes = await service.listProducts({
      ...DEFAULT_CATALOG_FILTERS,
      searchQuery: 'audifonos',
    });
    expect(searchRes.ok).toBe(true);
    if (searchRes.ok) {
      expect(
        searchRes.data.items.some((p) => p.id === 'prod-audifonos-pro-x'),
      ).toBe(true);
    }

    const rangeRes = await service.listProducts({
      ...DEFAULT_CATALOG_FILTERS,
      minPriceCop: 500000,
      maxPriceCop: 2000000,
      onlyAvailable: true,
    });
    expect(rangeRes.ok).toBe(true);
    if (rangeRes.ok) {
      expect(rangeRes.data.items.length).toBeGreaterThan(0);
      for (const item of rangeRes.data.items) {
        expect(item.priceCop).toBeGreaterThanOrEqual(500000);
        expect(item.priceCop).toBeLessThanOrEqual(2000000);
        expect(item.stockAvailable).toBeGreaterThan(0);
      }
    }

    const discountedRes = await service.listProducts({
      ...DEFAULT_CATALOG_FILTERS,
      onlyDiscounted: true,
    });
    expect(discountedRes.ok).toBe(true);
    if (discountedRes.ok) {
      expect(discountedRes.data.items.length).toBeLessThan(MOCK_PRODUCTS.length);
      for (const item of discountedRes.data.items) {
        expect(item.discountPercent).toBeGreaterThan(0);
      }
    }

    const ascRes = await service.listProducts({
      ...DEFAULT_CATALOG_FILTERS,
      sortBy: 'price_asc',
    });
    expect(ascRes.ok).toBe(true);
    if (ascRes.ok) {
      const prices = ascRes.data.items.map((p) => p.priceCop);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }

    const detailRes = await service.getProductById('prod-sneakers-blancos');
    expect(detailRes.ok).toBe(true);
    if (detailRes.ok) {
      expect(detailRes.data.isPersonalized).toBe(true);
      expect(detailRes.data.tiempoPreparacion).toBe('5 a 7 días hábiles');
    }

    const missingRes = await service.getProductById('inexistente');
    expect(missingRes.ok).toBe(false);

    const abortController = new AbortController();
    abortController.abort();
    const abortedRes = await service.listProducts(
      DEFAULT_CATALOG_FILTERS,
      1,
      20,
      abortController.signal,
    );
    expect(abortedRes.ok).toBe(false);
    if (!abortedRes.ok) {
      expect(abortedRes.error.code).toBe('ABORTED');
    }
  });
});
