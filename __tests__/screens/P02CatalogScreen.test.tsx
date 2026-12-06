import { act, fireEvent, render } from '@testing-library/react-native';
import React, { useState } from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '../../src/data/catalogMock';
import {
  P02CatalogScreen,
  type P02CatalogScreenProps,
} from '../../src/screens/p02-catalog';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
} from '../../src/services/catalogService';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { CatalogFilters } from '../../src/types/domain';

function setTestViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

function createProps(
  overrides?: Partial<P02CatalogScreenProps>,
): P02CatalogScreenProps {
  return {
    uiState: 'ideal',
    products: MOCK_PRODUCTS,
    totalCount: MOCK_PRODUCTS.length,
    categories: MOCK_CATEGORIES,
    filters: DEFAULT_CATALOG_FILTERS,
    favoriteProductIds: ['prod-laptop-z15'],
    activeDockTab: 'categories',
    onFiltersChange: jest.fn(),
    onResetFilters: jest.fn(),
    onSelectProduct: jest.fn(),
    onToggleFavorite: jest.fn(),
    onOpenMenu: jest.fn(),
    onSelectDockTab: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

function renderP02(overrides?: Partial<P02CatalogScreenProps>) {
  const props = createProps(overrides);
  const view = render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" disablePersistence>
        <P02CatalogScreen {...props} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return { view, props };
}

function ControlledCatalogHarness({
  onSelectProduct = jest.fn(),
  onToggleFavorite = jest.fn(),
  onOpenMenu = jest.fn(),
  onSelectDockTab = jest.fn(),
}: {
  readonly onSelectProduct?: (id: string) => void;
  readonly onToggleFavorite?: (id: string) => void;
  readonly onOpenMenu?: () => void;
  readonly onSelectDockTab?: (
    tab: 'home' | 'categories' | 'zenvu' | 'bag' | 'profile',
  ) => void;
}): React.JSX.Element {
  const [filters, setFilters] = useState<CatalogFilters>(
    DEFAULT_CATALOG_FILTERS,
  );
  const filtered = filterAndSortProducts(MOCK_PRODUCTS, filters);
  return (
    <P02CatalogScreen
      uiState="ideal"
      products={filtered}
      totalCount={filtered.length}
      categories={MOCK_CATEGORIES}
      filters={filters}
      favoriteProductIds={[]}
      onFiltersChange={setFilters}
      onResetFilters={() => setFilters(DEFAULT_CATALOG_FILTERS)}
      onSelectProduct={onSelectProduct}
      onToggleFavorite={onToggleFavorite}
      onOpenMenu={onOpenMenu}
      onSelectDockTab={onSelectDockTab}
      onRetry={jest.fn()}
    />
  );
}

describe('P02CatalogScreen — Catálogo público aislado', () => {
  beforeEach(() => {
    setTestViewport(390, 844);
  });

  test('renderiza en 320px y 390px con header móvil, 1 buscador, 5 chips y BottomDock; en 1280px con 1 solo buscador integrado y 0 BottomDock', () => {
    const mobile = renderP02();
    expect(mobile.view.getByTestId('p02-header-mobile')).toBeTruthy();
    expect(mobile.view.getByTestId('p02-mobile-search')).toBeTruthy();
    expect(mobile.view.queryByTestId('p02-desktop-search')).toBeNull();
    expect(mobile.view.getByTestId('p02-bottom-dock')).toBeTruthy();
    expect(mobile.view.getByText('Catálogo público')).toBeTruthy();
    expect(mobile.view.getByText('8 productos encontrados')).toBeTruthy();
    expect(mobile.view.getByText('Todos')).toBeTruthy();
    expect(mobile.view.getByText('Laptops')).toBeTruthy();
    expect(mobile.view.getByText('Smartphones')).toBeTruthy();
    expect(mobile.view.getByText('Accesorios')).toBeTruthy();
    expect(mobile.view.getByText('Uso cotidiano')).toBeTruthy();
    mobile.view.unmount();

    setTestViewport(320, 568);
    const compact = renderP02();
    expect(compact.view.getByTestId('p02-header-mobile')).toBeTruthy();
    expect(compact.view.getByTestId('p02-products-grid')).toBeTruthy();
    compact.view.unmount();

    setTestViewport(1280, 800);
    const desktop = renderP02();
    expect(desktop.view.getByTestId('p02-header-desktop')).toBeTruthy();
    expect(desktop.view.queryByTestId('p02-header-mobile')).toBeNull();
    expect(desktop.view.getAllByTestId('p02-desktop-search')).toHaveLength(1);
    expect(desktop.view.queryByTestId('p02-mobile-search')).toBeNull();
    expect(desktop.view.queryByTestId('p02-bottom-dock')).toBeNull();
    expect(desktop.view.getByTestId('p02-desktop-filters-button')).toBeTruthy();
    desktop.view.unmount();
  });

  test('filtra en vivo por chips de categoría, búsqueda por texto y restablece filtros', () => {
    const view = render(
      <SafeAreaProvider>
        <ThemeProvider initialThemeMode="light" disablePersistence>
          <ControlledCatalogHarness />
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    fireEvent.press(view.getByTestId('p02-category-chips-item-laptops'));
    expect(view.getByText('2 productos encontrados')).toBeTruthy();
    expect(view.getByText('Laptop Gaming Z15')).toBeTruthy();
    expect(view.queryByText('Audífonos Pro X')).toBeNull();

    fireEvent.press(view.getByTestId('p02-category-chips-item-smartphones'));
    expect(view.getByText('Smartphone Nova 5G 256 GB')).toBeTruthy();

    fireEvent.press(view.getByTestId('p02-category-chips-item-all'));
    expect(view.getByText('8 productos encontrados')).toBeTruthy();

    fireEvent.changeText(
      view.getByTestId('p02-mobile-search-input'),
      'cargador',
    );
    expect(view.getByText('1 producto encontrado')).toBeTruthy();
    expect(view.getByText('Cargador rápido GaN 100 W multipuerto')).toBeTruthy();

    fireEvent.press(view.getByTestId('p02-clear-all-tags'));
    expect(view.getByText('8 productos encontrados')).toBeTruthy();
    view.unmount();
  });

  test('ordena por Menor precio, Mayor precio y Mayor descuento mediante CatalogSortModal', () => {
    const view = render(
      <SafeAreaProvider>
        <ThemeProvider initialThemeMode="light" disablePersistence>
          <ControlledCatalogHarness />
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    fireEvent.press(view.getByTestId('p02-sort-button'));
    expect(view.getByTestId('p02-sort-modal')).toBeTruthy();
    fireEvent.press(view.getByTestId('p02-sort-option-price_asc'));

    const cardsAsc = view.getAllByTestId(/^product-card-prod-/);
    expect(cardsAsc[0]?.props.testID).toBe('product-card-prod-cargador-gan');

    fireEvent.press(view.getByTestId('p02-sort-button'));
    fireEvent.press(view.getByTestId('p02-sort-option-price_desc'));
    const cardsDesc = view.getAllByTestId(/^product-card-prod-/);
    expect(cardsDesc[0]?.props.testID).toBe('product-card-prod-laptop-z15');

    fireEvent.press(view.getByTestId('p02-sort-button'));
    fireEvent.press(view.getByTestId('p02-sort-option-discount_desc'));
    const cardsDiscount = view.getAllByTestId(/^product-card-prod-/);
    expect(cardsDiscount[0]?.props.testID).toBe(
      'product-card-prod-smartwatch-minimal',
    );
    view.unmount();
  });

  test('aplica filtros avanzados (onlyDiscounted, rango min/max COP, onlyAvailable) y limpia filtros', () => {
    const view = render(
      <SafeAreaProvider>
        <ThemeProvider initialThemeMode="light" disablePersistence>
          <ControlledCatalogHarness />
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    fireEvent.press(view.getByTestId('p02-mobile-search-filters'));
    expect(view.getByTestId('p02-filters-modal')).toBeTruthy();

    fireEvent.changeText(view.getByTestId('p02-filter-min-price'), '300000');
    fireEvent.changeText(view.getByTestId('p02-filter-max-price'), '1000000');
    fireEvent(view.getByTestId('p02-filter-discounted'), 'valueChange', true);
    fireEvent(view.getByTestId('p02-filter-available'), 'valueChange', true);
    fireEvent.press(view.getByTestId('p02-filters-apply'));

    // Deben quedar únicamente productos con descuento entre 300.000 y 1.000.000 (excluye Cargador GaN y Tablet Studio sin descuento)
    expect(view.getByText('Audífonos Pro X')).toBeTruthy();
    expect(view.getByText('Smartwatch Minimal')).toBeTruthy();
    expect(view.getByText('Control Pro Gaming')).toBeTruthy();
    expect(view.getByText('Sneakers Premium Blancos edición taller')).toBeTruthy();
    expect(view.queryByText('Tablet Studio 11 OLED')).toBeNull();
    expect(view.queryByText('Laptop Gaming Z15')).toBeNull();

    // Abrir modal y limpiar filtros
    fireEvent.press(view.getByTestId('p02-mobile-search-filters'));
    fireEvent.press(view.getByTestId('p02-filters-clear'));
    expect(view.getByText('8 productos encontrados')).toBeTruthy();

    // Swap automático cuando min > max + remoción individual de chip de categoría
    fireEvent.press(view.getByTestId('p02-category-chips-item-accesorios'));
    fireEvent.press(view.getByTestId('p02-mobile-search-filters'));
    fireEvent.changeText(view.getByTestId('p02-filter-min-price'), '1000000');
    fireEvent.changeText(view.getByTestId('p02-filter-max-price'), '300000');
    fireEvent.press(view.getByTestId('p02-filters-apply'));
    expect(view.getByText('Audífonos Pro X')).toBeTruthy();

    fireEvent.press(view.getByTestId('p02-remove-tag-category'));
    expect(view.getByText('Sneakers Premium Blancos edición taller')).toBeTruthy();
    view.unmount();
  });

  test('favorito está aislado de onSelectProduct y 0 botones están muertos', () => {
    const onSelectProduct = jest.fn();
    const onToggleFavorite = jest.fn();
    const onOpenMenu = jest.fn();
    const onSelectDockTab = jest.fn();

    const { view } = renderP02({
      onSelectProduct,
      onToggleFavorite,
      onOpenMenu,
      onSelectDockTab,
    });
    const first = MOCK_PRODUCTS[0];
    if (!first) {
      throw new Error('MOCK_PRODUCTS[0] requerido');
    }

    fireEvent.press(view.getByTestId(`product-card-favorite-${first.id}`));
    expect(onToggleFavorite).toHaveBeenCalledWith(first.id);
    expect(onSelectProduct).not.toHaveBeenCalled();

    fireEvent.press(view.getByTestId(`product-card-press-${first.id}`));
    expect(onSelectProduct).toHaveBeenCalledWith(first.id);

    fireEvent.press(view.getByTestId('p02-header-menu'));
    expect(onOpenMenu).toHaveBeenCalledTimes(1);
    expect(view.getByTestId('p02-menu-modal')).toBeTruthy();
    fireEvent.press(view.getByTestId('p02-menu-modal-close'));

    fireEvent.press(view.getByTestId('p02-bottom-dock-tab-zenvu'));
    expect(onSelectDockTab).toHaveBeenCalledWith('zenvu');
    expect(view.getByTestId('p02-assistant-modal')).toBeTruthy();
    view.unmount();
  });

  test('soporta los 5 estados UI: loading, empty (Limpiar filtros), error (Reintentar) y offline', () => {
    const loading = renderP02({ uiState: 'loading' });
    expect(loading.view.getByTestId('p02-loading-skeleton')).toBeTruthy();
    loading.view.unmount();

    const emptyFiltered = renderP02({
      uiState: 'empty',
      filters: { ...DEFAULT_CATALOG_FILTERS, searchQuery: 'sin-coincidencia' },
    });
    expect(emptyFiltered.view.getByTestId('p02-empty-state')).toBeTruthy();
    fireEvent.press(emptyFiltered.view.getByText('Limpiar filtros'));
    expect(emptyFiltered.props.onResetFilters).toHaveBeenCalledTimes(1);
    emptyFiltered.view.unmount();

    const error = renderP02({ uiState: 'error' });
    expect(error.view.getByTestId('p02-error-state')).toBeTruthy();
    fireEvent.press(error.view.getByTestId('p02-error-state-retry'));
    expect(error.props.onRetry).toHaveBeenCalledTimes(1);
    error.view.unmount();

    const offline = renderP02({ uiState: 'offline' });
    expect(offline.view.getByTestId('p02-offline-banner')).toBeTruthy();
    expect(offline.view.getByTestId('p02-products-grid')).toBeTruthy();
    fireEvent.press(offline.view.getByTestId('p02-offline-banner-retry'));
    expect(offline.props.onRetry).toHaveBeenCalledTimes(1);
    offline.view.unmount();
  });
});
