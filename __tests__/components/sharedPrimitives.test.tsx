import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions, Image, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  AccessibilityPopover,
  AccessibleModal,
  AppHeader,
  BottomDock,
  Button,
  EmptyState,
  ErrorState,
  OfflineBanner,
  ProductCard,
  ProductCardSkeleton,
  SafeImage,
  SearchBar,
  Skeleton,
  SurfaceCard,
  SwitchSettingRow,
} from '../../src/components';
import { MOCK_PRODUCTS } from '../../src/data/catalogMock';
import { ThemeProvider, useTheme } from '../../src/theme/ThemeContext';
import type { AccessibilitySettings, ThemeMode } from '../../src/types/ui';
import { STORAGE_KEYS } from '../../src/utils/storage';

function renderWithProviders(
  ui: ReactElement,
  options?: {
    readonly initialThemeMode?: ThemeMode;
    readonly initialAccessibility?: Partial<AccessibilitySettings>;
    readonly disablePersistence?: boolean;
  },
) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode={options?.initialThemeMode ?? 'light'}
        initialAccessibility={options?.initialAccessibility}
        disablePersistence={options?.disablePersistence ?? true}
      >
        {ui}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

function setTestViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

describe('Primitivos UI compartidos ZENVU', () => {
  beforeEach(() => {
    setTestViewport(390, 844);
  });

  test('AppHeader renderiza versión móvil (< 768px) y versión única desktop (>= 768px) sin botones muertos', () => {
    setTestViewport(390, 844);
    const mobileView = renderWithProviders(
      <AppHeader
        onOpenMenu={jest.fn()}
        desktopSearchProps={{ value: '', onChangeText: jest.fn() }}
      />,
    );
    expect(mobileView.getByTestId('zenvu-app-header-mobile')).toBeTruthy();
    expect(mobileView.queryByTestId('zenvu-app-header-desktop')).toBeNull();
    expect(mobileView.queryByTestId('desktop-header-search')).toBeNull();
    mobileView.unmount();

    // Sin onOpenMenu no renderiza botón menú muerto
    const noMenuView = renderWithProviders(<AppHeader />);
    expect(noMenuView.queryByTestId('zenvu-app-header-menu')).toBeNull();
    noMenuView.unmount();

    setTestViewport(1280, 800);
    const desktopView = renderWithProviders(
      <AppHeader
        onSelectNavTab={jest.fn()}
        desktopSearchProps={{
          value: '',
          onChangeText: jest.fn(),
          onOpenFilters: jest.fn(),
        }}
      />,
    );
    expect(desktopView.getByTestId('zenvu-app-header-desktop')).toBeTruthy();
    expect(
      desktopView.getByTestId('zenvu-app-header-desktop-inner'),
    ).toBeTruthy();
    expect(desktopView.queryByTestId('zenvu-app-header-mobile')).toBeNull();
    expect(desktopView.getAllByTestId('desktop-header-search')).toHaveLength(1);
    desktopView.unmount();
  });

  test('BottomDock muestra 5 acciones en móvil, colapsa etiqueta en 320px a escala >= 1.3 y se oculta en >= 768px', () => {
    const onSelectTab = jest.fn();
    setTestViewport(390, 844);
    const mobileView = renderWithProviders(
      <BottomDock activeTab="home" onSelectTab={onSelectTab} bagCount={2} />,
    );

    expect(mobileView.getByTestId('zenvu-bottom-dock')).toBeTruthy();
    expect(mobileView.getByTestId('zenvu-bottom-dock-tab-home')).toBeTruthy();
    expect(mobileView.getByTestId('zenvu-bottom-dock-tab-categories')).toBeTruthy();
    expect(mobileView.getByTestId('zenvu-bottom-dock-tab-zenvu')).toBeTruthy();
    expect(mobileView.getByTestId('zenvu-bottom-dock-tab-bag')).toBeTruthy();
    expect(mobileView.getByTestId('zenvu-bottom-dock-tab-profile')).toBeTruthy();
    expect(mobileView.getByTestId('zenvu-bottom-dock-active-label-home')).toBeTruthy();

    fireEvent.press(mobileView.getByTestId('zenvu-bottom-dock-tab-zenvu'));
    expect(onSelectTab).toHaveBeenCalledWith('zenvu');
    mobileView.unmount();

    // En 320px con escala 1.5 colapsa la etiqueta visible del pill manteniendo el botón accesible
    setTestViewport(320, 568);
    const compactScaledView = renderWithProviders(
      <BottomDock activeTab="home" onSelectTab={onSelectTab} />,
      { initialAccessibility: { fontScaleMultiplier: 1.5 } },
    );
    expect(compactScaledView.getByTestId('zenvu-bottom-dock-tab-home')).toBeTruthy();
    expect(
      compactScaledView.queryByTestId('zenvu-bottom-dock-active-label-home'),
    ).toBeNull();
    compactScaledView.unmount();

    setTestViewport(768, 1024);
    const desktopView = renderWithProviders(
      <BottomDock activeTab="home" onSelectTab={onSelectTab} />,
    );
    expect(desktopView.queryByTestId('zenvu-bottom-dock')).toBeNull();
    desktopView.unmount();
  });

  test('ProductCard muestra badge, precio COP y pulsar favorito NO dispara onPress de tarjeta', () => {
    const laptop = MOCK_PRODUCTS[0];
    if (!laptop) {
      throw new Error('MOCK_PRODUCTS[0] requerido');
    }
    const onPress = jest.fn();
    const onToggleFavorite = jest.fn();

    const view = renderWithProviders(
      <ProductCard
        product={laptop}
        isFavorite={false}
        onPress={onPress}
        onToggleFavorite={onToggleFavorite}
      />,
    );

    expect(view.getByText('Laptop Gaming Z15')).toBeTruthy();
    expect(view.getByText('-14%')).toBeTruthy();
    expect(view.getByText('$\u00A04.199.000')).toBeTruthy();
    expect(view.getByText('$\u00A04.899.000')).toBeTruthy();

    // Pulsar el corazón solo dispara onToggleFavorite, nunca onPress
    fireEvent.press(view.getByTestId(`product-card-favorite-${laptop.id}`));
    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
    expect(onToggleFavorite).toHaveBeenCalledWith(laptop.id);
    expect(onPress).not.toHaveBeenCalled();

    fireEvent.press(view.getByTestId(`product-card-press-${laptop.id}`));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(laptop.id);
  });

  test('AccessibilityPopover actualiza tema, alto contraste (bloquea transparencia), escala 200%, movimiento y restablece', () => {
    function Harness(): React.JSX.Element {
      const { visualMode, accessibility, components } = useTheme();
      return (
        <>
          <Text testID="harness-state">
            {`${visualMode}|${accessibility.fontScaleMultiplier}|${components.borderWidth}|${String(components.useBlur)}|${String(accessibility.reducedMotion)}`}
          </Text>
          <AccessibilityPopover visible onClose={jest.fn()} />
        </>
      );
    }

    const view = renderWithProviders(<Harness />);
    expect(view.getByTestId('harness-state').props.children).toBe(
      'light|1|1|true|false',
    );

    fireEvent.press(view.getByTestId('a11y-theme-dark'));
    fireEvent(view.getByTestId('a11y-switch-high-contrast'), 'valueChange', true);
    fireEvent.press(view.getByTestId('a11y-font-scale-200'));
    fireEvent(view.getByTestId('a11y-switch-reduced-motion'), 'valueChange', true);

    expect(view.getByTestId('harness-state').props.children).toBe(
      'dark+high-contrast|2|2|false|true',
    );
    expect(
      view.getByTestId('a11y-switch-reduced-transparency').props.disabled,
    ).toBe(true);

    fireEvent.press(view.getByTestId('a11y-reset-button'));
    expect(view.getByTestId('harness-state').props.children).toBe(
      'dark|1|1|true|false',
    );
  });

  test('SwitchSettingRow evita nested-interactive y dispara onValueChange exactamente 1 vez', () => {
    const onValueChange = jest.fn();
    const view = renderWithProviders(
      <SwitchSettingRow
        title="Alto contraste"
        description="Bordes sólidos de 2 px"
        value={false}
        onValueChange={onValueChange}
        switchTestID="row-hc-switch"
        accessibilityLabel="Activar alto contraste"
      />,
    );

    const row = view.getByTestId('row-hc-switch-row');
    expect(row.props.accessibilityRole).toBeUndefined();

    const labelPressable = view.getByTestId('row-hc-switch-label', {
      includeHiddenElements: true,
    });
    expect(labelPressable.props.accessible).toBe(false);

    fireEvent(view.getByTestId('row-hc-switch'), 'valueChange', true);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(true);

    fireEvent.press(labelPressable);
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(onValueChange).toHaveBeenLastCalledWith(true);
  });

  test('SurfaceCard omite BlurView cuando reducedTransparency o highContrast están activos', () => {
    const glassView = renderWithProviders(
      <SurfaceCard testID="card-glass">
        <Text>Cristal</Text>
      </SurfaceCard>,
    );
    expect(glassView.getByTestId('mock-blur-view')).toBeTruthy();
    glassView.unmount();

    const solidView = renderWithProviders(
      <SurfaceCard testID="card-solid">
        <Text>Sólido</Text>
      </SurfaceCard>,
      { initialAccessibility: { reducedTransparency: true } },
    );
    expect(solidView.queryByTestId('mock-blur-view')).toBeNull();
    solidView.unmount();
  });

  test('AccessibleModal cierra desde botón cerrar y backdrop sin role=button en backdrop', () => {
    const onClose = jest.fn();
    const view = renderWithProviders(
      <AccessibleModal visible title="Filtros" onClose={onClose} testID="test-modal">
        <Text>Contenido</Text>
      </AccessibleModal>,
    );

    const backdrop = view.getByTestId('test-modal-backdrop', {
      includeHiddenElements: true,
    });
    expect(backdrop.props.accessible).toBe(false);
    expect(backdrop.props.accessibilityRole).toBeUndefined();

    fireEvent.press(backdrop);
    fireEvent.press(view.getByTestId('test-modal-close'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test('SearchBar maneja singular/plural de filtros, limpieza de texto y submit', () => {
    const onChangeText = jest.fn();
    const onSubmit = jest.fn();
    const onOpenFilters = jest.fn();

    const view = renderWithProviders(
      <SearchBar
        value="laptop"
        onChangeText={onChangeText}
        onSubmit={onSubmit}
        onOpenFilters={onOpenFilters}
        activeFilterCount={1}
      />,
    );

    expect(
      view.getByLabelText('Abrir filtros, 1 filtro activo'),
    ).toBeTruthy();
    fireEvent.press(view.getByTestId('zenvu-search-bar-clear'));
    expect(onChangeText).toHaveBeenCalledWith('');

    fireEvent(view.getByTestId('zenvu-search-bar-input'), 'submitEditing');
    expect(onSubmit).toHaveBeenCalledWith('laptop');

    fireEvent.press(view.getByTestId('zenvu-search-bar-filters'));
    expect(onOpenFilters).toHaveBeenCalledTimes(1);

    view.rerender(
      <SafeAreaProvider>
        <ThemeProvider initialThemeMode="light" disablePersistence>
          <SearchBar
            value=""
            onChangeText={onChangeText}
            onOpenFilters={onOpenFilters}
            activeFilterCount={3}
          />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
    expect(
      view.getByLabelText('Abrir filtros, 3 filtros activos'),
    ).toBeTruthy();
  });

  test('Button muestra spinner y bloquea onPress cuando isSubmitting es true', () => {
    const onPress = jest.fn();
    const view = renderWithProviders(
      <Button
        label="Iniciar sesión para comprar"
        onPress={onPress}
        isSubmitting
        testID="cta-btn"
      />,
    );

    expect(view.getByTestId('cta-btn-spinner')).toBeTruthy();
    fireEvent.press(view.getByTestId('cta-btn'));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('ThemeProvider usa system por defecto, hidrata preferencias y no sobrescribe mutaciones previas', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.themeMode, 'dark');

    function ThemeInspector(): React.JSX.Element {
      const { themeMode, isHydrated, setThemeMode } = useTheme();
      return (
        <>
          <Text testID="theme-status">{`${themeMode}|${String(isHydrated)}`}</Text>
          <Button
            testID="force-light"
            label="Forzar claro"
            onPress={() => setThemeMode('light')}
          />
        </>
      );
    }

    const hydratedView = render(
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemeInspector />
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    expect(hydratedView.getByTestId('theme-status').props.children).toBe(
      'system|false',
    );
    await waitFor(() => {
      expect(hydratedView.getByTestId('theme-status').props.children).toBe(
        'dark|true',
      );
    });
    hydratedView.unmount();

    // Race condition: mutación del usuario antes de completar hidratación debe ganar
    await AsyncStorage.setItem(STORAGE_KEYS.themeMode, 'dark');
    const raceView = render(
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemeInspector />
        </ThemeProvider>
      </SafeAreaProvider>,
    );

    fireEvent.press(raceView.getByTestId('force-light'));
    await waitFor(() => {
      expect(raceView.getByTestId('theme-status').props.children).toBe(
        'light|true',
      );
    });
    raceView.unmount();
  });

  test('States renderiza Skeleton, EmptyState, ErrorState (Reintentar) y OfflineBanner', () => {
    const onRetry = jest.fn();
    const onAction = jest.fn();

    const view = renderWithProviders(
      <>
        <Skeleton height={24} testID="test-skeleton" />
        <ProductCardSkeleton testID="test-card-skeleton" />
        <EmptyState
          title="No encontramos productos que coincidan"
          description="Ajusta los filtros aplicados."
          actionLabel="Limpiar filtros"
          onAction={onAction}
        />
        <ErrorState
          title="No pudimos cargar el catálogo"
          message="Verifica tu conexión e inténtalo nuevamente."
          onRetry={onRetry}
        />
        <OfflineBanner onRetry={onRetry} />
      </>,
    );

    expect(
      view.getByTestId('test-skeleton', { includeHiddenElements: true }),
    ).toBeTruthy();
    expect(view.getByTestId('test-card-skeleton')).toBeTruthy();

    fireEvent.press(view.getByText('Limpiar filtros'));
    expect(onAction).toHaveBeenCalledTimes(1);

    fireEvent.press(view.getByTestId('error-state-retry'));
    fireEvent.press(view.getByTestId('offline-banner-retry'));
    expect(onRetry).toHaveBeenCalledTimes(2);
  });

  test('SafeImage renderiza artwork local y muestra fallback seguro ante error de URI', () => {
    const artworkView = renderWithProviders(
      <SafeImage
        source={{ artwork: 'laptop-z15' }}
        alt="Portátil Laptop Gaming Z15"
        width={640}
        height={480}
        aspectRatio="4/3"
        fitMode="contain"
        testID="safe-artwork"
      />,
    );
    expect(
      artworkView.getByLabelText('Portátil Laptop Gaming Z15'),
    ).toBeTruthy();

    const brokenView = renderWithProviders(
      <SafeImage
        source={{ uri: 'https://invalid.zenvu.test/broken.png' }}
        alt="Imagen de prueba"
        width={640}
        height={480}
        aspectRatio="4/3"
        fitMode="contain"
        testID="safe-broken"
      />,
    );

    const img = brokenView.UNSAFE_getByType(Image);
    fireEvent(img, 'error');
    expect(brokenView.getByTestId('safe-broken-fallback')).toBeTruthy();
    expect(brokenView.getByText('Imagen no disponible')).toBeTruthy();
  });
});
