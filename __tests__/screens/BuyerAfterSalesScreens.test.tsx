import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { Pressable, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BuyerAfterSalesRouter } from '../../src/preview/BuyerAfterSalesRouter';
import { MOCK_BUYER_CART_ITEMS, MOCK_BUYER_ORDERS } from '../../src/data/buyerMock';
import { MOCK_BUYER_AFTERSALES_RESERVATIONS, MOCK_BUYER_FAVORITE_IDS, MOCK_BUYER_OPERATIONS, MOCK_BUYER_PROFILE_DETAILS } from '../../src/data/buyerAfterSalesMock';
import { MOCK_BUYER_RESERVATIONS } from '../../src/data/buyerMock';
import { createReservationPaymentHandler, mergeBuyerReservations } from '../../src/services/buyerAfterSalesService';
import { createCartSummary } from '../../src/services/buyerService';
import { BuyerPreviewRouter } from '../../src/preview/BuyerPreviewRouter';
import { P18AEditProfileScreen } from '../../src/screens/p18a-edit-profile';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { BuyerAfterSalesScreenId, PreviewScreenId } from '../../src/types/navigation';
import type { UiAsyncState } from '../../src/types/ui';
import { isBuyerAfterSalesScreenId } from '../../src/preview/previewConfig';

const cartSummary = createCartSummary(MOCK_BUYER_CART_ITEMS);

function renderBuyer(node: React.ReactNode) {
  return render(<SafeAreaProvider><ThemeProvider initialThemeMode="light" initialAccessibility={{ reducedMotion: true }} disablePersistence>{node}</ThemeProvider></SafeAreaProvider>);
}

function AfterSalesFlow({ initialScreen, uiState = 'ideal', onToggleFavorite = jest.fn() }: { readonly initialScreen: BuyerAfterSalesScreenId; readonly uiState?: UiAsyncState; readonly onToggleFavorite?: (productId: string) => void }): React.JSX.Element {
  const [screen, setScreen] = React.useState<PreviewScreenId>(initialScreen);
  const [favoriteIds, setFavoriteIds] = React.useState<readonly string[]>(MOCK_BUYER_FAVORITE_IDS);
  const [reservations, setReservations] = React.useState(mergeBuyerReservations(MOCK_BUYER_RESERVATIONS, MOCK_BUYER_AFTERSALES_RESERVATIONS));
  const [operations, setOperations] = React.useState(MOCK_BUYER_OPERATIONS);
  const reservationRef = React.useRef(reservations);
  reservationRef.current = reservations;
  const paymentFingerprints = React.useRef(new Map<string, string>());
  const submitReservationPayment = createReservationPaymentHandler(
    () => reservationRef.current,
    (next) => { reservationRef.current = next; setReservations(next); },
    paymentFingerprints.current,
    (reservation, request) => { setOperations((current) => [{ id: request.idempotencyKey, label: 'Pago de saldo', reference: reservation.reservationCode, status: 'Confirmado', amountCop: request.amountCop, createdAtIso: new Date().toISOString() }, ...current]); },
  );
  if (!isBuyerAfterSalesScreenId(screen)) return <Text testID="outside-buyer-screen">{screen}</Text>;
  return <BuyerAfterSalesRouter activeScreen={screen} uiState={uiState} cartSummary={cartSummary} favoriteIds={favoriteIds} orders={MOCK_BUYER_ORDERS} operations={operations} reservations={reservations} onToggleFavorite={(id) => { setFavoriteIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); onToggleFavorite(id); }} onSubmitReservationPayment={submitReservationPayment} onNavigateBuyer={jest.fn()} onOpenCart={jest.fn()} onSelectDockTab={(tab) => { if (tab === 'profile') setScreen('p18-profile'); }} onSelectScreen={setScreen} onRetry={jest.fn()} />;
}

function BuyerRouterFlow({ initialScreen }: { readonly initialScreen: PreviewScreenId }): React.JSX.Element {
  const [screen, setScreen] = React.useState<PreviewScreenId>(initialScreen);
  const [favorites, setFavorites] = React.useState<readonly string[]>(['prod-laptop-z15']);
  const toggleFavorite = (productId: string): void => setFavorites((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]);
  return <>
    <Pressable testID="preview-switch-to-p11" onPress={() => setScreen('p11-buyer-catalog')}><Text>Catálogo</Text></Pressable>
    <Pressable testID="preview-switch-to-p13" onPress={() => setScreen('p13-favorites')}><Text>Favoritos</Text></Pressable>
    <Pressable testID="preview-switch-to-p14" onPress={() => setScreen('p14-reservations')}><Text>Reservas</Text></Pressable>
    <BuyerPreviewRouter activeScreen={screen} uiState="ideal" favoriteIds={favorites} onToggleFavorite={toggleFavorite} onSelectScreen={setScreen} onRetry={jest.fn()} />
  </>;
}

describe('buyer postventa y perfil P13–P18A', () => {
  test('P13 muestra 12 favoritos, permite quitar y deshacer', () => {
    const onToggleFavorite = jest.fn();
    const view = renderBuyer(<AfterSalesFlow initialScreen="p13-favorites" onToggleFavorite={onToggleFavorite} />);
    expect(view.getByText('12 guardados')).toBeTruthy();
    fireEvent.press(view.getByTestId('p13-toggle-prod-laptop-z15'));
    expect(view.getByTestId('p13-undo-notice')).toBeTruthy();
    expect(onToggleFavorite).toHaveBeenCalledWith('prod-laptop-z15');
    fireEvent.press(view.getByTestId('p13-undo'));
    expect(view.getByText('12 guardados')).toBeTruthy();
    expect(onToggleFavorite).toHaveBeenCalledTimes(2);
  });

  test('BuyerPreviewRouter conserva favoritos al cambiar de pantalla y el dock Perfil abre P18', async () => {
    const view = renderBuyer(<BuyerRouterFlow initialScreen="p13-favorites" />);
    await act(async () => { await Promise.resolve(); });
    await act(async () => { fireEvent.press(view.getByTestId('p13-toggle-prod-laptop-z15')); await Promise.resolve(); });
    expect(view.getByTestId('p13-count').props.children).toEqual([11, ' guardados']);
    await act(async () => { fireEvent.press(view.getByTestId('preview-switch-to-p11')); await Promise.resolve(); });
    expect(view.getByTestId('p11-screen')).toBeTruthy();
    await act(async () => { fireEvent.press(view.getByTestId('preview-switch-to-p13')); await Promise.resolve(); });
    expect(view.getByTestId('p13-count').props.children).toEqual([11, ' guardados']);
    expect(view.queryByTestId('p13-favorite-prod-laptop-z15')).toBeNull();
    fireEvent.press(view.getByTestId('p13-bottom-dock-tab-profile'));
    expect(view.getByTestId('p18-screen')).toBeTruthy();
  });

  test('P14 en BuyerPreviewRouter conserva RES-0014, RES-0042 y RES-0067 sin duplicar fixtures', async () => {
    const view = renderBuyer(<BuyerRouterFlow initialScreen="p14-reservations" />);
    await act(async () => { await Promise.resolve(); });
    expect(view.getByText('RES-0014')).toBeTruthy();
    expect(view.getByText('RES-0042')).toBeTruthy();
    expect(view.getByText('RES-0067')).toBeTruthy();
    expect(view.getAllByText(/Condiciones de la empresa/)).toHaveLength(3);
  });

  test('P14 recibe una reserva nueva creada en P11A junto a los fixtures existentes', async () => {
    const view = renderBuyer(<BuyerRouterFlow initialScreen="p11a-buyer-product-detail" />);
    await act(async () => { await Promise.resolve(); });
    fireEvent.press(view.getByText('Reservar'));
    fireEvent.press(view.getByTestId('p11a-reservation-modal-accept'));
    await act(async () => { fireEvent.press(view.getByText(/Crear reserva con abono/)); await Promise.resolve(); });
    expect(view.getByTestId('p12-screen')).toBeTruthy();
    expect(view.getByText('RES-0015')).toBeTruthy();
    fireEvent.press(view.getByTestId('preview-switch-to-p14'));
    expect(view.getByText('RES-0015')).toBeTruthy();
    expect(view.getByText('RES-0042')).toBeTruthy();
    expect(view.getByText('RES-0067')).toBeTruthy();
  });

  test.each([
    ['loading', 'p13-loading'],
    ['empty', 'p13-empty'],
    ['error', 'p13-error'],
    ['offline', 'p13-offline'],
  ] as const)('P13 muestra el estado %s', (uiState, testID) => {
    const view = renderBuyer(<AfterSalesFlow initialScreen="p13-favorites" uiState={uiState} />);
    expect(view.getByTestId(testID)).toBeTruthy();
  });

  test('P14 lleva a P14A, aplica el saldo de RES-0042 con PSE/3DS y actualiza la reserva', async () => {
    const view = renderBuyer(<AfterSalesFlow initialScreen="p14-reservations" />);
    expect(view.getByText('RES-0042')).toBeTruthy();
    expect(view.getByText('RES-0067')).toBeTruthy();
    expect(view.getByText(/Pago completo · Confirmada/)).toBeTruthy();
    fireEvent.press(view.getByTestId('p14-pay-remaining-RES-0042'));
    expect(view.getByTestId('p14a-heading')).toBeTruthy();
    expect(view.getByTestId('p14a-amount').props.value).toBe('350000');
    expect(view.queryByTestId('p14a-pan')).toBeNull();
    expect(view.queryByTestId('p14a-cvv')).toBeNull();
    expect(view.getByTestId('p14a-method-pse')).toBeTruthy();
    fireEvent.press(view.getByTestId('p14a-method-pse'));
    fireEvent.press(view.getByTestId('p14a-complete-3ds'));
    await act(async () => { fireEvent.press(view.getByTestId('p14a-submit')); await Promise.resolve(); });
    expect(view.getByTestId('p14a-success')).toBeTruthy();
    fireEvent.press(view.getByText('Volver a reservas'));
    expect(view.getAllByText('Pago completo · Confirmada').length).toBeGreaterThanOrEqual(2);
    expect(view.queryByTestId('p14-pay-remaining-RES-0042')).toBeNull();
  });

  test('P15 muestra timeline Bogotá, transportadora y PIN condicionado al total', () => {
    const view = renderBuyer(<AfterSalesFlow initialScreen="p15-order-tracking" />);
    expect(view.getByText(/ORD-0091/)).toBeTruthy();
    expect(view.getByText('Pedido confirmado')).toBeTruthy();
    expect(view.getByText('En camino')).toBeTruthy();
    expect(view.getByText('Entregado')).toBeTruthy();
    expect(view.getByText('Servientrega')).toBeTruthy();
    expect(view.getByTestId('p15-tracking-number')).toBeTruthy();
    expect(view.getByText(/Fechas en hora de Colombia/)).toBeTruthy();
    expect(view.getByTestId('p15-pin-notice')).toBeTruthy();
  });

  test('P16 filtra Operaciones y pagina sus movimientos', () => {
    const view = renderBuyer(<AfterSalesFlow initialScreen="p16-history" />);
    expect(within(view.getByTestId('p16-total-purchases')).getByText('$ 4.917.700')).toBeTruthy();
    expect(view.getByTestId('p16-total-operations')).toBeTruthy();
    fireEvent.press(view.getByTestId('p16-tab-operations'));
    expect(view.getByTestId('p16-row-operation-3')).toBeTruthy();
    expect(view.queryByTestId('p16-row-operation-1')).toBeNull();
    fireEvent.press(view.getByText('Filtrar'));
    expect(view.getByTestId('p16-month-filters')).toBeTruthy();
    fireEvent.press(view.getByText('Siguiente'));
    expect(view.getByTestId('p16-row-operation-1')).toBeTruthy();
  });

  test('P17 marca notificaciones como leídas y actualiza la pestaña No leídas', () => {
    const view = renderBuyer(<AfterSalesFlow initialScreen="p17-notifications" />);
    expect(view.getByText('3 no leídas')).toBeTruthy();
    fireEvent.press(view.getByTestId('p17-mark-read-notice-order-0091'));
    expect(view.getByText('2 no leídas')).toBeTruthy();
    fireEvent.press(view.getByTestId('p17-tab-unread'));
    expect(view.queryByTestId('p17-notice-notice-order-0091')).toBeNull();
  });

  test('P18 muestra ARCO/PQRS y confirma cierre de sesión sin oscurecer la salida', () => {
    const view = renderBuyer(<AfterSalesFlow initialScreen="p18-profile" />);
    expect(view.getByText('Camila Rojas')).toBeTruthy();
    expect(view.getByText(/Ley 1581 de 2012/)).toBeTruthy();
    expect(view.getByText('Radicado PQRS-2026-0042')).toBeTruthy();
    fireEvent.press(view.getByTestId('p18-sign-out'));
    expect(view.getByTestId('p18-signout-dialog')).toBeTruthy();
    fireEvent.press(view.getByText('Seguir en mi cuenta'));
    expect(view.queryByTestId('p18-signout-dialog')).toBeNull();
    fireEvent.press(view.getByTestId('p18-sign-out'));
    fireEvent.press(view.getByTestId('p18-signout-confirm'));
    expect(view.getByTestId('outside-buyer-screen').props.children).toBe('p03-auth-landing');
  });

  test('P18A valida campos, autocomplete y relaciones aria-describedby/invalid', async () => {
    const onSave = jest.fn<Promise<boolean>, [typeof MOCK_BUYER_PROFILE_DETAILS]>().mockResolvedValue(true);
    const view = renderBuyer(<P18AEditProfileScreen uiState="ideal" profile={MOCK_BUYER_PROFILE_DETAILS} cartSummary={cartSummary} onSave={onSave} onCancel={jest.fn()} onNavigateBuyer={jest.fn()} onOpenCart={jest.fn()} onSelectDockTab={jest.fn()} onRetry={jest.fn()} />);
    fireEvent.changeText(view.getByTestId('p18a-email'), 'bad-email');
    expect(view.getByTestId('p18a-email').props.autoComplete).toBe('email');
    await act(async () => { fireEvent.press(view.getByTestId('p18a-save')); });
    expect(onSave).not.toHaveBeenCalled();
    expect(view.getByTestId('p18a-email').props['aria-invalid']).toBe(true);
    expect(view.getByTestId('p18a-email').props['aria-describedby']).toBe('p18a-email-error');
    expect(view.getByTestId('p18a-email-error')).toBeTruthy();
    fireEvent.changeText(view.getByTestId('p18a-email'), 'carlos@example.test');
    fireEvent.changeText(view.getByTestId('p18a-phone'), '3005550142');
    expect(view.queryByTestId('p18a-address')).toBeNull();
    await act(async () => { fireEvent.press(view.getByTestId('p18a-save')); await Promise.resolve(); });
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
