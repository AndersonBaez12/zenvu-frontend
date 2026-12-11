import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BuyerCartModal } from '../../src/components/buyer/BuyerCartModal';
import { MOCK_BUYER_CART_ITEMS, MOCK_BUYER_ORDERS } from '../../src/data/buyerMock';
import { createBuyerCheckoutQuote } from '../../src/services/buyerCheckoutService';
import { P12ACartScreen } from '../../src/screens/p12a-cart';
import { P12BCheckoutScreen } from '../../src/screens/p12b-checkout';
import { P12CPaymentScreen } from '../../src/screens/p12c-payments';
import { BuyerPreviewRouter } from '../../src/preview/BuyerPreviewRouter';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { BuyerPaymentConfirmation, BuyerPaymentRequest, BuyerResult, CartItem, CartSummary } from '../../src/types/buyer';
import type { PreviewScreenId } from '../../src/types/navigation';

const quoteResult = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, null);
if (!quoteResult.ok) throw new Error('No se pudo generar el carrito para las pruebas.');
const checkout = quoteResult.data;
const highRiskQuoteResult = createBuyerCheckoutQuote(MOCK_BUYER_CART_ITEMS, null, { isNewAccount: true, buyerScoring: 4.85 });
if (!highRiskQuoteResult.ok) throw new Error('No se pudo generar el checkout de riesgo para las pruebas.');
const highRiskCheckout = highRiskQuoteResult.data;
const noFavorites: readonly string[] = [];

function renderBuyer(node: React.ReactNode) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" initialAccessibility={{ reducedMotion: true }} disablePersistence>
        {node}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

const navigation = {
  uiState: 'ideal' as const,
  onNavigateBuyer: jest.fn(),
  onOpenCart: jest.fn(),
  onSelectDockTab: jest.fn(),
};

function createCartSummary(items: readonly CartItem[]): CartSummary {
  const subtotalCop = items.reduce((total, item) => total + item.lineTotalCop, 0);
  return {
    items,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    subtotalCop,
    estimatedVatCop: 100,
    estimatedShippingCop: 0,
    hasPendingShippingQuote: false,
    vatIncludedInSubtotal: items.every((item) => item.product.includesIva),
    totalCop: subtotalCop,
    requiresDeliveryPin: false,
  };
}

describe('pantallas de compra P12A–P12C', () => {
  beforeEach(() => {
    Dimensions.set({ window: { width: 390, height: 844, scale: 1, fontScale: 1 }, screen: { width: 390, height: 844, scale: 1, fontScale: 1 } });
    jest.clearAllMocks();
  });

  test('P12A requiere confirmar quitar/vaciar y aplica el cupón sobre los totales COP', () => {
    const onRemoveCartItem = jest.fn();
    const view = renderBuyer(
      <P12ACartScreen
        {...navigation}
        cartSummary={{ items: MOCK_BUYER_CART_ITEMS, totalItems: 2, subtotalCop: 5_098_000, estimatedVatCop: 814_000, estimatedShippingCop: 0, hasPendingShippingQuote: false, vatIncludedInSubtotal: true, totalCop: 5_098_000, requiresDeliveryPin: true }}
        onClearCart={jest.fn()}
        onContinueToCheckout={jest.fn()}
        onRemoveCartItem={onRemoveCartItem}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByTestId('p12a-cart-image-prod-laptop-z15')).toBeTruthy();
    fireEvent.press(view.getByTestId('p12a-remove-prod-laptop-z15'));
    expect(view.getByTestId('p12a-confirm-dialog')).toBeTruthy();
    expect(onRemoveCartItem).not.toHaveBeenCalled();
    fireEvent.press(view.getByText('Quitar producto'));
    expect(onRemoveCartItem).toHaveBeenCalledWith('prod-laptop-z15');

    fireEvent.changeText(view.getByTestId('p12a-coupon-input'), 'ZENVU-PROMO-26');
    fireEvent.press(view.getByTestId('p12a-apply-coupon'));
    expect(view.getByText('Cupón ZENVU-PROMO-26 aplicado · 5 % de descuento')).toBeTruthy();
    expect(view.getByText('− $ 254.900')).toBeTruthy();
  });

  test('BuyerCartModal etiqueta el IVA según productos incluidos, añadidos o mixtos', () => {
    const source = MOCK_BUYER_CART_ITEMS[0];
    const second = MOCK_BUYER_CART_ITEMS[1];
    if (!source || !second) throw new Error('Faltan productos base para probar el modal del carrito.');
    const renderModal = (items: readonly CartItem[]) => renderBuyer(
      <BuyerCartModal visible summary={createCartSummary(items)} onClose={jest.fn()} onUpdateQuantity={jest.fn()} onRemoveItem={jest.fn()} onGoToOrders={jest.fn()} />,
    );

    const included = renderModal([source]);
    expect(included.getByText('IVA incluido (19%)')).toBeTruthy();
    included.unmount();

    const addedItem: CartItem = { ...source, product: { ...source.product, includesIva: false } };
    const added = renderModal([addedItem]);
    expect(added.getByText('IVA añadido (19%)')).toBeTruthy();
    added.unmount();

    const mixedItem: CartItem = { ...second, product: { ...second.product, includesIva: false } };
    const mixed = renderModal([source, mixedItem]);
    expect(mixed.getByText('IVA incluido + añadido')).toBeTruthy();
  });

  test('P12A pide confirmación antes de vaciar el carrito', () => {
    const onClearCart = jest.fn();
    const view = renderBuyer(
      <P12ACartScreen
        {...navigation}
        cartSummary={{ items: MOCK_BUYER_CART_ITEMS, totalItems: 2, subtotalCop: 5_098_000, estimatedVatCop: 814_000, estimatedShippingCop: 0, hasPendingShippingQuote: false, vatIncludedInSubtotal: true, totalCop: 5_098_000, requiresDeliveryPin: true }}
        onClearCart={onClearCart}
        onContinueToCheckout={jest.fn()}
        onRetry={jest.fn()}
      />,
    );
    fireEvent.press(view.getByTestId('p12a-clear-cart'));
    expect(onClearCart).not.toHaveBeenCalled();
    fireEvent.press(view.getByTestId('p12a-confirm-accept'));
    expect(onClearCart).toHaveBeenCalledTimes(1);
  });

  test('P12B muestra vendedores, entrega y retracto antes de habilitar el pago', async () => {
    const onConfirmSummary = jest.fn();
    const view = renderBuyer(
      <P12BCheckoutScreen
        {...navigation}
        checkout={checkout}
        cartItemCount={2}
        onBackToCart={jest.fn()}
        onConfirmSummary={onConfirmSummary}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByText('TecnoAndes S.A.S.')).toBeTruthy();
    expect(view.getByText('Sonora Estudio Colombia S.A.S.')).toBeTruthy();
    expect(view.getAllByText('Entrega estimada')).toHaveLength(2);
    expect(view.getAllByText(/5 días hábiles/).length).toBeGreaterThan(0);
    const continueButton = view.getByTestId('p12b-continue-payment');
    expect(continueButton.props.accessibilityState.disabled).toBe(true);
    fireEvent.press(view.getByTestId('p12b-summary-confirm-checkbox'));
    expect(continueButton.props.accessibilityState.disabled).toBe(false);
    await act(async () => { fireEvent.press(continueButton); });
    expect(onConfirmSummary).not.toHaveBeenCalled();
    expect(view.getByTestId('p12b-form-error')).toBeTruthy();
    fireEvent.changeText(view.getByTestId('p12b-name'), 'Ana Pérez');
    fireEvent.changeText(view.getByTestId('p12b-address'), 'Calle 123 #45-67');
    fireEvent.changeText(view.getByTestId('p12b-email'), 'ana@example.com');
    expect(view.getByTestId('p12b-name').props.autoComplete).toBe('name');
    expect(view.getByTestId('p12b-address').props.autoComplete).toBe('street-address');
    expect(view.getByTestId('p12b-email').props.autoComplete).toBe('email');
    await act(async () => { fireEvent.press(continueButton); });
    expect(onConfirmSummary).toHaveBeenCalledTimes(1);
  });

  test('P12C no pide datos de tarjeta; exige KYC/3DS, permite reintento y confirma el resultado', async () => {
    const confirmation: BuyerPaymentConfirmation = {
      paymentReference: 'PAY-F6-0001',
      order: MOCK_BUYER_ORDERS[0]!,
      deliveryPinRequired: true,
      stepUpKycCompleted: true,
    };
    const onSubmitPayment = jest.fn<Promise<BuyerResult<BuyerPaymentConfirmation>>, [Omit<BuyerPaymentRequest, 'gatewayToken'>]>()
      .mockResolvedValueOnce({ ok: false, error: { code: 'NETWORK_OFFLINE', message: 'Inténtalo de nuevo cuando tengas conexión.' } })
      .mockResolvedValueOnce({ ok: true, data: confirmation });
    const view = renderBuyer(
      <P12CPaymentScreen
        {...navigation}
        checkout={highRiskCheckout}
        cartItemCount={2}
        confirmation={null}
        onSubmitPayment={onSubmitPayment}
        onBackToCheckout={jest.fn()}
        onViewOrders={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(view.queryByPlaceholderText(/tarjeta|seguridad/i)).toBeNull();
    expect(view.queryAllByRole('textbox')).toHaveLength(0);
    expect(view.getByTestId('p12c-payment-panel')).toBeTruthy();
    for (const method of ['card', 'pse', 'wompi', 'mercado_pago', 'epayco']) {
      expect(view.getByTestId(`p12c-method-${method}`)).toBeTruthy();
    }
    expect(view.getByTestId('p12c-pay').props.accessibilityState.disabled).toBe(true);
    fireEvent.press(view.getByTestId('p12c-method-pse'));
    expect(view.getByTestId('p12c-method-pse').props.accessibilityState.selected).toBe(true);
    fireEvent.press(view.getByTestId('p12c-complete-kyc'));
    fireEvent.press(view.getByTestId('p12c-complete-3ds'));
    fireEvent.press(view.getByTestId('p12c-pay'));
    await act(async () => Promise.resolve());
    expect(view.getByTestId('p12c-payment-error')).toBeTruthy();
    expect(view.getByText('Reintentar')).toBeTruthy();
    expect(onSubmitPayment).toHaveBeenNthCalledWith(1, expect.objectContaining({ paymentMethod: 'pse', threeDSAuthenticated: true, stepUpKycApproved: true, totalCop: checkout.totalCop }));

    fireEvent.press(view.getByTestId('p12c-pay'));
    await act(async () => Promise.resolve());
    expect(view.getByTestId('p12c-payment-success')).toBeTruthy();
    expect(onSubmitPayment.mock.calls[1]?.[0].idempotencyKey).toBe(onSubmitPayment.mock.calls[0]?.[0].idempotencyKey);
    expect(onSubmitPayment.mock.calls[1]?.[0].paymentMethod).toBe('pse');
    expect(view.getByText('PAY-F6-0001')).toBeTruthy();
    expect(view.getByText(/se solicitará un PIN al momento de la entrega/)).toBeTruthy();
  });

  test('el router completa el recorrido P12A → P12B → P12C y registra el pedido', async () => {
    function Flow(): React.JSX.Element {
      const [screen, setScreen] = React.useState<PreviewScreenId>('p12a-cart');
      return <BuyerPreviewRouter activeScreen={screen} uiState="ideal" favoriteIds={noFavorites} onToggleFavorite={jest.fn()} onSelectScreen={setScreen} onRetry={jest.fn()} />;
    }
    const view = renderBuyer(<Flow />);
    await act(async () => { await Promise.resolve(); });

    expect(view.getByTestId('p12a-heading')).toBeTruthy();
    fireEvent.press(view.getByTestId('p12a-continue'));
    expect(view.getByTestId('p12b-heading')).toBeTruthy();
    fireEvent.press(view.getByTestId('p12b-summary-confirm-checkbox'));
    fireEvent.changeText(view.getByTestId('p12b-name'), 'Ana Pérez');
    expect(view.getByTestId('p12b-address-address-1').props.accessibilityState).toEqual({ checked: true });
    fireEvent.changeText(view.getByTestId('p12b-email'), 'ana@example.com');
    fireEvent.press(view.getByTestId('p12b-continue-payment'));
    expect(view.getByTestId('p12c-heading')).toBeTruthy();
    expect(view.getByText('Calle 19 # 9-35, apto 402, Tunja, Boyacá')).toBeTruthy();
    expect(view.queryByTestId('p12c-complete-kyc')).toBeNull();
    fireEvent.press(view.getByTestId('p12c-complete-3ds'));
    await act(async () => { fireEvent.press(view.getByTestId('p12c-pay')); });
    expect(view.getByTestId('p12c-payment-success')).toBeTruthy();
    fireEvent.press(view.getByTestId('p12c-view-orders'));
    expect(view.getByTestId('p12-heading')).toBeTruthy();
  });

  test('P12 abre el carrito completo desde la compra actual', async () => {
    function Flow(): React.JSX.Element {
      const [screen, setScreen] = React.useState<PreviewScreenId>('p12-buyer-orders');
      return <BuyerPreviewRouter activeScreen={screen} uiState="ideal" favoriteIds={noFavorites} onToggleFavorite={jest.fn()} onSelectScreen={setScreen} onRetry={jest.fn()} />;
    }
    const view = renderBuyer(<Flow />);
    await act(async () => { await Promise.resolve(); });
    fireEvent.press(view.getByText('Ir al carrito'));
    expect(view.getByTestId('p12a-heading')).toBeTruthy();
  });
});
