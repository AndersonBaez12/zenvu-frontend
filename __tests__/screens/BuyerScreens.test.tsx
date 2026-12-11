import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  MOCK_BUYER_CART_ITEMS,
  MOCK_BUYER_ORDERS,
  MOCK_BUYER_PROFILE,
  MOCK_BUYER_RESERVATIONS,
  MOCK_BUYER_SCORING,
} from '../../src/data/buyerMock';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '../../src/data/catalogMock';
import { P10BuyerDashboardScreen } from '../../src/screens/p10-buyer-dashboard';
import { P11BuyerCatalogScreen } from '../../src/screens/p11-buyer-catalog';
import { P11ABuyerProductDetailScreen } from '../../src/screens/p11a-buyer-product-detail';
import { P12BuyerOrdersScreen } from '../../src/screens/p12-buyer-orders';
import { focusBuyerOrderTab, getBuyerOrderTabKeyTarget } from '../../src/screens/p12-buyer-orders/components/BuyerOrderTabs';
import { ReservationModal } from '../../src/screens/p11a-buyer-product-detail/components/ReservationModal';
import {
  createCartSummary,
  DEFAULT_BUYER_CATALOG_FILTERS,
} from '../../src/services/buyerService';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { BuyerDashboardSummary } from '../../src/types/buyer';

const cartSummary = createCartSummary(MOCK_BUYER_CART_ITEMS);
const dashboardSummary: BuyerDashboardSummary = {
  greeting: `Hola, ${MOCK_BUYER_PROFILE.firstName}`,
  profile: MOCK_BUYER_PROFILE,
  scoring: MOCK_BUYER_SCORING,
  kpis: {
    inTransitCount: 1,
    favoritesCount: 2,
    pendingReservationsCount: 1,
    unreadNotificationsCount: 3,
  },
  recentOrders: MOCK_BUYER_ORDERS.slice(0, 3),
};

function setTestViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

function renderBuyer(node: React.ReactNode) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" disablePersistence>
        {node}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

const common = {
  uiState: 'ideal' as const,
  cartSummary,
  onOpenCart: jest.fn(),
  onNavigateBuyer: jest.fn(),
  onSelectDockTab: jest.fn(),
};

describe('pantallas buyer — contratos principales', () => {
  beforeEach(() => setTestViewport(390, 844));

  test('P10 presenta el score explicable y acciones del panel', () => {
    const onOpenOrdersTab = jest.fn();
    const view = renderBuyer(
      <P10BuyerDashboardScreen
        {...common}
        summary={dashboardSummary}
        onSelectOrder={jest.fn()}
        onOpenOrdersTab={onOpenOrdersTab}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByTestId('p10-dashboard-content')).toBeTruthy();
    expect(view.getByTestId('buyer-scoring-score').props.children).toBe('4.85');
    fireEvent.press(view.getByTestId('p10-scoring-explainer-trigger'));
    expect(view.getByTestId('p10-scoring-modal')).toBeTruthy();
    expect(view.getByText(/Pagos confirmados sin contracargos/)).toBeTruthy();
    expect(view.getByTestId('p10-bottom-dock')).toBeTruthy();
    view.unmount();

    const notifications = renderBuyer(
      <P10BuyerDashboardScreen {...common} summary={dashboardSummary} onSelectOrder={jest.fn()} onOpenOrdersTab={onOpenOrdersTab} onRetry={jest.fn()} />,
    );
    const notificationTile = notifications.getByTestId('p10-kpi-strip-item-3');
    expect(notificationTile.props.accessibilityRole).not.toBe('button');
    expect(notifications.getByText('Sin leer')).toBeTruthy();
    fireEvent.press(notificationTile);
    expect(onOpenOrdersTab).not.toHaveBeenCalled();
  });

  test('P11 no cuenta disponibilidad predeterminada como filtro activo ni deja el chip al limpiar', () => {
    const onResetFilters = jest.fn();
    const view = renderBuyer(
      <P11BuyerCatalogScreen
        {...common}
        products={MOCK_PRODUCTS}
        totalCount={MOCK_PRODUCTS.length}
        categories={MOCK_CATEGORIES.filter((category) => category.featuredInCatalog)}
        filters={DEFAULT_BUYER_CATALOG_FILTERS}
        favoriteProductIds={[]}
        onFiltersChange={jest.fn()}
        onResetFilters={onResetFilters}
        onSelectProduct={jest.fn()}
        onToggleFavorite={jest.fn()}
        onAddToCart={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByText('Filtrar')).toBeTruthy();
    expect(view.queryByText('Filtros activos')).toBeNull();
    fireEvent.press(view.getByTestId('p11-filter-trigger'));
    expect(view.getByText('Ajusta los resultados a lo que buscas.')).toBeTruthy();
    fireEvent.press(view.getByText('Limpiar filtros'));
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });

  test('P11 etiqueta y selecciona Más vendidos como orden por reseñas', () => {
    const onFiltersChange = jest.fn();
    const view = renderBuyer(
      <P11BuyerCatalogScreen
        {...common}
        products={MOCK_PRODUCTS}
        totalCount={MOCK_PRODUCTS.length}
        categories={MOCK_CATEGORIES.filter((category) => category.featuredInCatalog)}
        filters={DEFAULT_BUYER_CATALOG_FILTERS}
        favoriteProductIds={[]}
        onFiltersChange={onFiltersChange}
        onResetFilters={jest.fn()}
        onSelectProduct={jest.fn()}
        onToggleFavorite={jest.fn()}
        onAddToCart={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    fireEvent.press(view.getByTestId('p11-sort-trigger'));
    fireEvent.press(view.getByTestId('p11-sort-option-reviews_desc'));
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ sortBy: 'reviews_desc' }));
  });

  test('P11 conserva un único buscador en desktop y separa favorito de selección', () => {
    setTestViewport(1280, 800);
    const onSelectProduct = jest.fn();
    const onToggleFavorite = jest.fn();
    const view = renderBuyer(
      <P11BuyerCatalogScreen
        {...common}
        products={MOCK_PRODUCTS}
        totalCount={MOCK_PRODUCTS.length}
        categories={MOCK_CATEGORIES.filter((category) => category.featuredInCatalog)}
        filters={{ ...DEFAULT_BUYER_CATALOG_FILTERS, collectionTab: 'all' }}
        favoriteProductIds={[]}
        onFiltersChange={jest.fn()}
        onResetFilters={jest.fn()}
        onSelectProduct={onSelectProduct}
        onToggleFavorite={onToggleFavorite}
        onAddToCart={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getAllByTestId('p11-desktop-search')).toHaveLength(1);
    expect(view.queryByTestId('p11-mobile-search')).toBeNull();
    expect(view.getByTestId('p11-product-grid')).toBeTruthy();

    fireEvent.press(view.getByTestId('buyer-product-favorite-prod-laptop-z15'));
    expect(onToggleFavorite).toHaveBeenCalledWith('prod-laptop-z15');
    expect(onSelectProduct).not.toHaveBeenCalled();
    fireEvent.press(view.getByTestId('buyer-product-open-prod-laptop-z15'));
    expect(onSelectProduct).toHaveBeenCalledWith('prod-laptop-z15');
  });

  test('P11A omite BottomDock y coloca la divulgación legal antes de cantidad y compra', () => {
    const product = MOCK_PRODUCTS.find((item) => item.id === 'prod-laptop-z15');
    if (!product) throw new Error('Falta producto de demo prod-laptop-z15');
    const view = renderBuyer(
      <P11ABuyerProductDetailScreen
        uiState="ideal"
        product={product}
        isFavorite={false}
        cartQuantityForProduct={0}
        cartSummary={cartSummary}
        onBack={jest.fn()}
        onNavigateBuyer={jest.fn()}
        onToggleFavorite={jest.fn()}
        onAddToCart={jest.fn()}
        onCreateReservation={jest.fn()}
        onOpenCart={jest.fn()}
        onOpenReservations={jest.fn()}
        onSelectDockTab={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByTestId('p11a-detail-layout')).toBeTruthy();
    expect(view.queryByTestId('p11a-bottom-dock')).toBeNull();
    expect(view.getByText(/Ley 1480 de 2011 y la Ley 2439 de 2024/)).toBeTruthy();
    const tree = JSON.stringify(view.toJSON());
    expect(tree.indexOf('p11a-legal-card')).toBeLessThan(
      tree.indexOf('p11a-purchase-panel-quantity'),
    );
  });

  test('P12 expone Activos, Historial y Reservas y cambia de pestaña de forma controlada', () => {
    const onTabChange = jest.fn();
    const view = renderBuyer(
      <P12BuyerOrdersScreen
        {...common}
        activeTab="active"
        orders={MOCK_BUYER_ORDERS}
        reservations={MOCK_BUYER_RESERVATIONS}
        onTabChange={onTabChange}
        onSelectProduct={jest.fn()}
        onCancelReservation={jest.fn()}
        onExploreCatalog={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByTestId('p12-cart-ready')).toBeTruthy();
    expect(view.getByText('Activos')).toBeTruthy();
    expect(view.getByText('Historial')).toBeTruthy();
    expect(view.getByText('Reservas')).toBeTruthy();
    fireEvent.press(view.getByTestId('p12-order-tabs-reservations'));
    expect(onTabChange).toHaveBeenCalledWith('reservations');
  });

  test('P12 resuelve flechas/Home/End a otra pestaña, enfoca su ref y actualiza selección', () => {
    const focus = [jest.fn(), jest.fn(), jest.fn()];
    const onChange = jest.fn();
    const refs = focus.map((focusTab) => ({ focus: focusTab }));

    expect(getBuyerOrderTabKeyTarget('active', 'ArrowRight')).toBe('history');
    expect(getBuyerOrderTabKeyTarget('active', 'ArrowLeft')).toBe('reservations');
    expect(getBuyerOrderTabKeyTarget('history', 'Home')).toBe('active');
    expect(getBuyerOrderTabKeyTarget('active', 'End')).toBe('reservations');
    expect(getBuyerOrderTabKeyTarget('active', 'Enter')).toBeNull();

    focusBuyerOrderTab('history', refs, onChange);
    expect(onChange).toHaveBeenCalledWith('history');
    expect(focus[1]).toHaveBeenCalledTimes(1);
  });

  test('la reserva exige aceptación nueva al cambiar cantidad y tras cerrar/reabrir', () => {
    const product = MOCK_PRODUCTS.find((item) => item.id === 'prod-audifonos-pro-x');
    if (!product) throw new Error('Falta producto de demo prod-audifonos-pro-x');
    const renderModal = (visible: boolean, quantity: number) => (
      <SafeAreaProvider>
        <ThemeProvider initialThemeMode="light" disablePersistence>
          <ReservationModal visible={visible} product={product} quantity={quantity} onClose={jest.fn()} onConfirm={jest.fn()} />
        </ThemeProvider>
      </SafeAreaProvider>
    );
    const view = render(renderModal(true, 1));
    const accept = view.getByTestId('p11a-reservation-modal-accept');
    fireEvent.press(accept);
    expect(accept.props.accessibilityState.checked).toBe(true);

    view.rerender(renderModal(true, 2));
    expect(view.getByTestId('p11a-reservation-modal-accept').props.accessibilityState.checked).toBe(false);
    fireEvent.press(view.getByTestId('p11a-reservation-modal-accept'));
    view.rerender(renderModal(false, 2));
    view.rerender(renderModal(true, 2));
    expect(view.getByTestId('p11a-reservation-modal-accept').props.accessibilityState.checked).toBe(false);
  });
});
