import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MOCK_PRODUCTS } from '../../src/data/catalogMock';
import {
  P02AProductDetailScreen,
  type P02AProductDetailScreenProps,
} from '../../src/screens/p02a-product-detail';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { Product } from '../../src/types/domain';

const STANDARD_PRODUCT = MOCK_PRODUCTS.find(
  (p) => p.id === 'prod-laptop-z15',
) as Product;
const PERSONALIZED_PRODUCT = MOCK_PRODUCTS.find(
  (p) => p.id === 'prod-sneakers-blancos',
) as Product;
const OUT_OF_STOCK_PRODUCT: Product = {
  ...STANDARD_PRODUCT,
  id: 'prod-agotado',
  stockAvailable: 0,
  availabilityStatus: 'out_of_stock',
};

function setTestViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

function createProps(
  overrides?: Partial<P02AProductDetailScreenProps>,
): P02AProductDetailScreenProps {
  return {
    uiState: 'ideal',
    product: STANDARD_PRODUCT,
    isFavorite: false,
    isGuest: true,
    onBack: jest.fn(),
    onToggleFavorite: jest.fn(),
    onLoginToBuy: jest.fn(),
    onOpenMenu: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

function renderP02A(overrides?: Partial<P02AProductDetailScreenProps>) {
  const props = createProps(overrides);
  const view = render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" disablePersistence>
        <P02AProductDetailScreen {...props} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return { view, props };
}

describe('P02AProductDetailScreen — Detalle de producto · Vista pública', () => {
  beforeEach(() => {
    setTestViewport(390, 844);
  });

  test('renderiza layout vertical en 320px/390px y 2 columnas en 1280px, SIN BottomDock en ningún viewport', () => {
    const mobile = renderP02A();
    expect(mobile.view.getByTestId('p02a-header-mobile')).toBeTruthy();
    expect(mobile.view.getByTestId('p02a-stacked-layout')).toBeTruthy();
    expect(mobile.view.queryByTestId('p02a-two-column-layout')).toBeNull();
    expect(mobile.view.queryByTestId('zenvu-bottom-dock')).toBeNull();
    mobile.view.unmount();

    setTestViewport(320, 568);
    const compact = renderP02A();
    expect(compact.view.getByTestId('p02a-stacked-layout')).toBeTruthy();
    expect(compact.view.queryByTestId('zenvu-bottom-dock')).toBeNull();
    compact.view.unmount();

    setTestViewport(1280, 800);
    const onSelectNavTab = jest.fn();
    const desktop = renderP02A({ onSelectNavTab });
    expect(desktop.view.getByTestId('p02a-header-desktop')).toBeTruthy();
    expect(desktop.view.getByTestId('p02a-desktop-back')).toBeTruthy();
    expect(desktop.view.getByTestId('p02a-two-column-layout')).toBeTruthy();
    expect(desktop.view.queryByTestId('p02a-stacked-layout')).toBeNull();
    expect(desktop.view.queryByTestId('zenvu-bottom-dock')).toBeNull();

    fireEvent.press(desktop.view.getByTestId('p02a-header-nav-home'));
    expect(onSelectNavTab).toHaveBeenCalledWith('home');

    fireEvent.press(desktop.view.getByTestId('p02a-desktop-back'));
    expect(desktop.props.onBack).toHaveBeenCalledTimes(1);
    desktop.view.unmount();
  });

  test('muestra cumplimiento legal completo Ley 1480/2011 y Ley 2439/2024 para producto estándar, aviso invitado y CTA en formato oración', () => {
    const { view, props } = renderP02A({ product: STANDARD_PRODUCT });

    expect(view.getByText('Laptop Gaming Z15 RTX 4060')).toBeTruthy();
    expect(view.getByText('Laptops · Vista pública')).toBeTruthy();
    expect(view.getByText('Disponible')).toBeTruthy();
    expect(view.getByText('$\u00A04.199.000')).toBeTruthy();
    expect(view.getByText('$\u00A04.899.000')).toBeTruthy();
    expect(view.getByText('Stock disponible')).toBeTruthy();
    expect(view.getByText('12 unidades')).toBeTruthy();

    // Tarjeta compacta: vendedor, entrega y acceso a las condiciones
    expect(view.getByText('Vendido por TecnoAndes S.A.S. · Bogotá D.C.')).toBeTruthy();
    expect(view.getByTestId('p02a-legal-card-verified-badge')).toBeTruthy();
    expect(
      view.getByText(
        'Entrega en 3 a 5 días hábiles · Devolución disponible en 5 días hábiles.',
      ),
    ).toBeTruthy();

    // Bloque legal obligatorio en el modal de condiciones
    fireEvent.press(view.getByTestId('product-conditions-trigger'));
    const conditions = within(view.getByTestId('p02a-conditions-modal'));
    expect(conditions.getByText('TecnoAndes S.A.S.')).toBeTruthy();
    expect(conditions.getByText('Bogotá D.C.')).toBeTruthy();
    expect(conditions.getByText('Entrega estimada y plazo máximo')).toBeTruthy();
    expect(conditions.getByText(/Máximo 8 días calendario/)).toBeTruthy();
    expect(conditions.getByText('Política de devoluciones')).toBeTruthy();
    expect(conditions.getByText(/derecho de retracto/)).toBeTruthy();
    expect(conditions.getByText(/5 días hábiles desde la entrega/)).toBeTruthy();
    expect(conditions.getByText(/15 días calendario/)).toBeTruthy();
    fireEvent.press(conditions.getByText('Entendido'));

    // Aviso invitado exacto y CTA en formato oración
    expect(
      view.getByText(
        'Para comprar o reservar este producto debes iniciar sesión.',
      ),
    ).toBeTruthy();
    expect(view.getByText('Iniciar sesión para comprar')).toBeTruthy();

    // Interacción favorito y CTA
    fireEvent.press(view.getByTestId('p02a-media-stage-favorite'));
    expect(props.onToggleFavorite).toHaveBeenCalledWith(STANDARD_PRODUCT.id);

    fireEvent.press(view.getByTestId('p02a-login-to-buy-cta'));
    expect(props.onLoginToBuy).toHaveBeenCalledWith(STANDARD_PRODUCT.id);
    expect(view.getByTestId('p02a-auth-modal')).toBeTruthy();
    fireEvent.press(view.getByTestId('p02a-auth-modal-ok'));

    // En móvil (< 768px) el bloque legal Ley 1480/2439 precede al CTA de compra
    const serializedTree = JSON.stringify(view.toJSON());
    expect(serializedTree.indexOf('p02a-legal-card')).toBeLessThan(
      serializedTree.indexOf('p02a-login-to-buy-cta'),
    );

    // Selector manual de miniaturas cambia la imagen principal y su etiqueta accesible
    expect(
      view.getByTestId('p02a-media-stage-main-image').props.accessibilityLabel,
    ).toBe(STANDARD_PRODUCT.media[0].alt);
    fireEvent.press(view.getByTestId('p02a-media-stage-thumb-1'));
    expect(
      view.getByTestId('p02a-media-stage-main-image').props.accessibilityLabel,
    ).toBe(STANDARD_PRODUCT.media[1]?.alt);
    view.unmount();
  });

  test('muestra etiqueta Producto personalizado, tiempoPreparacion y excepción Art. 47 num. 3 para bien a medida', () => {
    const { view } = renderP02A({ product: PERSONALIZED_PRODUCT });

    expect(view.getByTestId('p02a-purchase-card-personalized-pill')).toBeTruthy();
    expect(
      view.getByText(
        'Hecho bajo pedido (5 a 7 días hábiles). Sin devolución por cambio de opinión; mantiene su garantía.',
      ),
    ).toBeTruthy();

    fireEvent.press(view.getByTestId('product-conditions-trigger'));
    const conditions = within(view.getByTestId('p02a-conditions-modal'));
    expect(conditions.getByText('Taller Albor Calzado S.A.S.')).toBeTruthy();
    expect(conditions.getByText('Producto hecho bajo pedido')).toBeTruthy();
    expect(conditions.getByText('Tiempo de preparación')).toBeTruthy();
    expect(
      conditions.getByText('5 a 7 días hábiles antes del despacho.'),
    ).toBeTruthy();
    expect(conditions.getByText(/Máximo 15 días calendario/)).toBeTruthy();
    expect(conditions.getByText(/artículo 47 numeral 3/i)).toBeTruthy();
    view.unmount();
  });

  test('maneja producto agotado deshabilitando el CTA principal con badge Agotado', () => {
    const { view, props } = renderP02A({ product: OUT_OF_STOCK_PRODUCT });

    expect(view.getByText('Agotado')).toBeTruthy();
    expect(view.getByText('Producto sin stock disponible')).toBeTruthy();
    fireEvent.press(view.getByTestId('p02a-login-to-buy-cta'));
    expect(props.onLoginToBuy).not.toHaveBeenCalled();
    view.unmount();
  });

  test('soporta los 5 estados UI: loading, empty (producto no encontrado), error (Reintentar) y offline', () => {
    const loading = renderP02A({ uiState: 'loading' });
    expect(loading.view.getByTestId('p02a-loading-skeleton')).toBeTruthy();
    loading.view.unmount();

    const empty = renderP02A({ uiState: 'empty', product: null });
    expect(empty.view.getByTestId('p02a-empty-state')).toBeTruthy();
    fireEvent.press(empty.view.getByText('Volver al catálogo'));
    expect(empty.props.onBack).toHaveBeenCalledTimes(1);
    empty.view.unmount();

    const error = renderP02A({ uiState: 'error' });
    expect(error.view.getByTestId('p02a-error-state')).toBeTruthy();
    fireEvent.press(error.view.getByTestId('p02a-error-state-retry'));
    expect(error.props.onRetry).toHaveBeenCalledTimes(1);
    error.view.unmount();

    const offline = renderP02A({ uiState: 'offline' });
    expect(offline.view.getByTestId('p02a-offline-banner')).toBeTruthy();
    expect(offline.view.getByTestId('p02a-product-title')).toBeTruthy();
    fireEvent.press(offline.view.getByTestId('p02a-offline-banner-retry'));
    expect(offline.props.onRetry).toHaveBeenCalledTimes(1);
    offline.view.unmount();
  });
});
