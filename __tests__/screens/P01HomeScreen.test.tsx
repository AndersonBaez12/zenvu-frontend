import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  MOCK_CATEGORIES,
  MOCK_HERO_SLIDES,
  MOCK_PRODUCTS,
} from '../../src/data/catalogMock';
import { P01HomeScreen, type P01HomeScreenProps } from '../../src/screens/p01-home';
import { ThemeProvider } from '../../src/theme/ThemeContext';

import type { AccessibilitySettings } from '../../src/types/ui';

const HOME_CATEGORIES = MOCK_CATEGORIES.filter((c) => c.featuredInHome);

function setTestViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

function createProps(
  overrides?: Partial<P01HomeScreenProps>,
): P01HomeScreenProps {
  return {
    uiState: 'ideal',
    heroSlides: MOCK_HERO_SLIDES,
    categories: HOME_CATEGORIES,
    featuredProducts: MOCK_PRODUCTS,
    favoriteProductIds: ['prod-laptop-z15'],
    searchQuery: '',
    activeDockTab: 'home',
    onSearchChange: jest.fn(),
    onSearchSubmit: jest.fn(),
    onOpenFilters: jest.fn(),
    onOpenMenu: jest.fn(),
    onHeroCtaPress: jest.fn(),
    onSelectCategory: jest.fn(),
    onViewAllCategories: jest.fn(),
    onViewAllOffers: jest.fn(),
    onSelectProduct: jest.fn(),
    onToggleFavorite: jest.fn(),
    onSelectDockTab: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

function renderP01(
  overrides?: Partial<P01HomeScreenProps>,
  initialAccessibility?: Partial<AccessibilitySettings>,
) {
  const props = createProps(overrides);
  const view = render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode="light"
        initialAccessibility={initialAccessibility}
        disablePersistence
      >
        <P01HomeScreen {...props} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return { view, props };
}

describe('P01HomeScreen — Pantalla de inicio aislada', () => {
  beforeEach(() => {
    setTestViewport(390, 844);
  });

  test('renderiza estado ideal en móvil (390px) y compacto (320px) con header móvil, buscador, hero, 5 categorías, ofertas y BottomDock', () => {
    const { view } = renderP01();

    expect(view.getByTestId('p01-header-mobile')).toBeTruthy();
    expect(view.queryByTestId('p01-header-desktop')).toBeNull();
    expect(view.getByTestId('p01-mobile-search')).toBeTruthy();
    expect(view.queryByTestId('p01-desktop-search')).toBeNull();
    expect(view.getByTestId('p01-bottom-dock')).toBeTruthy();

    expect(view.getByText('Selección ZENVU')).toBeTruthy();
    expect(view.getByText('Tecnología que va contigo')).toBeTruthy();
    expect(view.getByText('Wearables')).toBeTruthy();
    expect(view.getByText('Laptops')).toBeTruthy();
    expect(view.getByText('Gaming')).toBeTruthy();
    expect(view.getByText('Audio')).toBeTruthy();
    expect(view.getByText('Accesorios')).toBeTruthy();
    expect(view.getByText('Ofertas destacadas')).toBeTruthy();
    expect(view.getByText('(8)')).toBeTruthy();
    view.unmount();

    setTestViewport(320, 568);
    const compact = renderP01();
    expect(compact.view.getByTestId('p01-header-mobile')).toBeTruthy();
    expect(compact.view.getByTestId('p01-bottom-dock')).toBeTruthy();
    expect(compact.view.getByTestId('p01-featured-offers-grid')).toBeTruthy();
    compact.view.unmount();
  });

  test('en escritorio (1280x800) muestra cabecera única con 1 solo buscador, 0 BottomDock y fila curada de 4 ofertas (100dvh)', () => {
    setTestViewport(1280, 800);
    const { view } = renderP01();

    expect(view.getByTestId('p01-header-desktop')).toBeTruthy();
    expect(view.queryByTestId('p01-header-mobile')).toBeNull();
    expect(view.getAllByTestId('p01-desktop-search')).toHaveLength(1);
    expect(view.queryByTestId('p01-mobile-search')).toBeNull();
    expect(view.queryByTestId('p01-bottom-dock')).toBeNull();

    // Presupuesto 100dvh: muestra la fila curada de 4 ofertas destacadas visibles
    const renderedCards = view.getAllByTestId(/^product-card-prod-/);
    expect(renderedCards).toHaveLength(4);
    view.unmount();
  });

  test('carrusel Hero navega manualmente por los 3 slides SIN auto-rotación, oculta flechas en móvil y muestra flechas en escritorio', () => {
    jest.useFakeTimers();
    const { view, props } = renderP01();

    expect(view.getByTestId('p01-hero-carousel-title').props.children).toBe(
      MOCK_HERO_SLIDES[0]?.title,
    );
    // En móvil (< 768px) solo muestra los 3 puntos discretos (sin flechas superpuestas)
    expect(view.queryByTestId('p01-hero-carousel-prev')).toBeNull();
    expect(view.queryByTestId('p01-hero-carousel-next')).toBeNull();

    // Avanzar 60 segundos NO cambia de diapositiva (cero auto-rotación)
    act(() => {
      jest.advanceTimersByTime(60000);
    });
    expect(view.getByTestId('p01-hero-carousel-title').props.children).toBe(
      MOCK_HERO_SLIDES[0]?.title,
    );

    // Navegación manual por los 3 puntos en móvil
    fireEvent.press(view.getByTestId('p01-hero-carousel-dot-1'));
    expect(view.getByTestId('p01-hero-carousel-title').props.children).toBe(
      MOCK_HERO_SLIDES[1]?.title,
    );

    fireEvent.press(view.getByTestId('p01-hero-carousel-dot-2'));
    expect(view.getByTestId('p01-hero-carousel-title').props.children).toBe(
      MOCK_HERO_SLIDES[2]?.title,
    );

    fireEvent.press(view.getByTestId('p01-hero-carousel-cta'));
    expect(props.onHeroCtaPress).toHaveBeenCalledWith(MOCK_HERO_SLIDES[2]);
    view.unmount();

    // En escritorio (>= 768px) mantiene controles Anterior/Siguiente + puntos
    setTestViewport(1280, 800);
    const desktop = renderP01();
    fireEvent.press(desktop.view.getByTestId('p01-hero-carousel-next'));
    expect(
      desktop.view.getByTestId('p01-hero-carousel-title').props.children,
    ).toBe(MOCK_HERO_SLIDES[1]?.title);
    fireEvent.press(desktop.view.getByTestId('p01-hero-carousel-prev'));
    expect(
      desktop.view.getByTestId('p01-hero-carousel-title').props.children,
    ).toBe(MOCK_HERO_SLIDES[0]?.title);

    jest.useRealTimers();
    desktop.view.unmount();
  });

  test('filtra en vivo por categoría y búsqueda, y muestra EmptyState recuperable si no hay coincidencias', () => {
    const { view, props } = renderP01();

    fireEvent.press(view.getByTestId('p01-category-row-item-audio'));
    expect(props.onSelectCategory).toHaveBeenCalledWith('audio');
    expect(view.getByText('Audífonos Pro X')).toBeTruthy();
    expect(view.queryByText('Laptop Gaming Z15')).toBeNull();

    // Segundo toque en misma categoría limpia filtro y notifica onSelectCategory('all')
    fireEvent.press(view.getByTestId('p01-category-row-item-audio'));
    expect(props.onSelectCategory).toHaveBeenLastCalledWith('all');
    expect(view.getByText('Laptop Gaming Z15')).toBeTruthy();

    // Búsqueda sin resultados
    const noMatch = renderP01({ searchQuery: 'termino-inexistente-xyz' });
    expect(noMatch.view.getByTestId('p01-featured-offers-empty')).toBeTruthy();
    fireEvent.press(noMatch.view.getByText('Limpiar filtros'));
    expect(noMatch.props.onSearchChange).toHaveBeenCalledWith('');
    expect(noMatch.props.onSelectCategory).toHaveBeenCalledWith('all');
    noMatch.view.unmount();
    view.unmount();
  });

  test('evita doble callback al pulsar Categorías en BottomDock y degrada limpio en 320px al 200%', () => {
    const { view, props } = renderP01();
    fireEvent.press(view.getByTestId('p01-bottom-dock-tab-categories'));
    expect(props.onSelectDockTab).toHaveBeenCalledWith('categories');
    expect(props.onViewAllCategories).not.toHaveBeenCalled();
    view.unmount();

    setTestViewport(320, 568);
    const scaled = renderP01(undefined, { fontScaleMultiplier: 2 });
    expect(scaled.view.getByTestId('p01-hero-carousel')).toBeTruthy();
    expect(scaled.view.getByTestId('p01-featured-offers-grid')).toBeTruthy();
    scaled.view.unmount();
  });

  test('toggle de favorito en ProductCard está aislado de onSelectProduct y 0 botones están muertos', () => {
    const { view, props } = renderP01();
    const firstProduct = MOCK_PRODUCTS[0];
    if (!firstProduct) {
      throw new Error('MOCK_PRODUCTS[0] requerido');
    }

    fireEvent.press(view.getByTestId(`product-card-favorite-${firstProduct.id}`));
    expect(props.onToggleFavorite).toHaveBeenCalledWith(firstProduct.id);
    expect(props.onSelectProduct).not.toHaveBeenCalled();

    fireEvent.press(view.getByTestId(`product-card-press-${firstProduct.id}`));
    expect(props.onSelectProduct).toHaveBeenCalledWith(firstProduct.id);

    // Menú hamburguesa
    fireEvent.press(view.getByTestId('p01-header-menu'));
    expect(props.onOpenMenu).toHaveBeenCalledTimes(1);
    expect(view.getByTestId('p01-menu-modal')).toBeTruthy();
    fireEvent.press(view.getByTestId('p01-menu-modal-close'));

    // Botón filtros del buscador
    fireEvent.press(view.getByTestId('p01-mobile-search-filters'));
    expect(props.onOpenFilters).toHaveBeenCalledTimes(1);
    expect(view.getByTestId('p01-filters-modal')).toBeTruthy();
    fireEvent.press(view.getByTestId('p01-filters-apply'));

    // Botón central Z del BottomDock abre Asistente ZENVU
    fireEvent.press(view.getByTestId('p01-bottom-dock-tab-zenvu'));
    expect(props.onSelectDockTab).toHaveBeenCalledWith('zenvu');
    expect(view.getByTestId('p01-assistant-modal')).toBeTruthy();
    fireEvent.press(view.getByTestId('p01-assistant-modal-close'));

    // Botón Ver todas de categorías y ofertas
    fireEvent.press(view.getByTestId('p01-category-row-view-all'));
    expect(props.onViewAllCategories).toHaveBeenCalledTimes(1);
    fireEvent.press(view.getByTestId('p01-featured-offers-view-all'));
    expect(props.onViewAllOffers).toHaveBeenCalledTimes(1);

    // Botón de accesibilidad del header abre AccessibilityPopover
    fireEvent.press(view.getByTestId('p01-header-a11y-trigger'));
    expect(view.getByTestId('accessibility-popover')).toBeTruthy();
    view.unmount();
  });

  test('renderiza correctamente los estados loading, empty, error (con Reintentar) y offline', () => {
    const loading = renderP01({ uiState: 'loading' });
    expect(loading.view.getByTestId('p01-loading-skeleton')).toBeTruthy();
    loading.view.unmount();

    const empty = renderP01({ uiState: 'empty' });
    expect(empty.view.getByTestId('p01-empty-state')).toBeTruthy();
    fireEvent.press(empty.view.getByText('Explorar catálogo'));
    expect(empty.props.onViewAllOffers).toHaveBeenCalledTimes(1);
    empty.view.unmount();

    const error = renderP01({ uiState: 'error' });
    expect(error.view.getByTestId('p01-error-state')).toBeTruthy();
    fireEvent.press(error.view.getByTestId('p01-error-state-retry'));
    expect(error.props.onRetry).toHaveBeenCalledTimes(1);
    error.view.unmount();

    const offline = renderP01({ uiState: 'offline' });
    expect(offline.view.getByTestId('p01-offline-banner')).toBeTruthy();
    expect(offline.view.getByTestId('p01-hero-carousel')).toBeTruthy();
    fireEvent.press(offline.view.getByTestId('p01-offline-banner-retry'));
    expect(offline.props.onRetry).toHaveBeenCalledTimes(1);
    offline.view.unmount();
  });
});
