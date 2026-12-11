import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MOCK_BUYER_ORDERS } from '../../src/data/buyerMock';
import { MOCK_PRODUCTS } from '../../src/data/catalogMock';
import { OrderDetailModal } from '../../src/screens/p12-buyer-orders/components/OrderDetailModal';
import { P12BCheckoutScreen } from '../../src/screens/p12b-checkout';
import {
  createBuyerCheckoutQuote,
  MockBuyerCheckoutService,
} from '../../src/services/buyerCheckoutService';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { BuyerCheckoutQuote, BuyerOrderSummary, CartItem } from '../../src/types/buyer';
import type { Product } from '../../src/types/domain';

function findProduct(id: string): Product {
  return MOCK_PRODUCTS.find((product) => product.id === id) as Product;
}

// Laptop y smartphone comparten vendedor (TecnoAndes) con política estándar.
const STANDARD = findProduct('prod-laptop-z15');
const CUSTOM: Product = {
  ...findProduct('prod-smartphone-nova'),
  isPersonalized: true,
  tiempoPreparacion: '10 días hábiles',
};
const SNEAKERS = findProduct('prod-sneakers-blancos');

const RETRACT = /Tienes 5 días hábiles desde la entrega/;
const EXCEPTION = /artículo 47 numeral 3/;

function quoteFor(...products: readonly Product[]): BuyerCheckoutQuote {
  const items: CartItem[] = products.map((product) => ({
    productId: product.id,
    product,
    quantity: 1,
    lineTotalCop: product.priceCop,
    addedAtIso: '2026-12-06T12:00:00.000Z',
  }));
  const quote = createBuyerCheckoutQuote(items, null);
  if (!quote.ok) throw new Error('No se pudo calcular el checkout de prueba.');
  return quote.data;
}

async function payFor(quote: BuyerCheckoutQuote): Promise<BuyerOrderSummary> {
  const gateway = new MockBuyerCheckoutService();
  const paid = await gateway.submitTokenizedPayment(quote, {
    gatewayToken: gateway.issueGatewayToken('legal-once'),
    totalCop: quote.totalCop,
    paymentMethod: 'card',
    threeDSAuthenticated: true,
    stepUpKycApproved: true,
    idempotencyKey: 'legal-once',
  });
  if (!paid.ok) throw new Error('No se pudo confirmar el pago de prueba.');
  return paid.data.order;
}

function renderNode(node: React.ReactNode) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" disablePersistence>
        {node}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

function renderCheckout(quote: BuyerCheckoutQuote) {
  const view = renderNode(
    <P12BCheckoutScreen
      uiState="ideal"
      checkout={quote}
      cartItemCount={quote.items.length}
      onBackToCart={jest.fn()}
      onConfirmSummary={jest.fn()}
      onNavigateBuyer={jest.fn()}
      onOpenCart={jest.fn()}
      onSelectDockTab={jest.fn()}
      onRetry={jest.fn()}
    />,
  );
  const card = () => within(view.getByTestId(`p12b-seller-${quote.sellers[0]?.sellerId}`));
  const openEntry = (productId: string) => {
    fireEvent.press(view.getByTestId(`p12b-conditions-${quote.sellers[0]?.sellerId}`));
    return within(view.getByTestId(`p12b-conditions-modal-entry-${productId}`));
  };
  return { view, card, openEntry };
}

function summaryLine(summary: string, productName: string): string {
  return summary.split('\n').find((line) => line.includes(`${productName}: `)) ?? '';
}

describe('checkout y pedido — condiciones por producto', () => {
  test('producto personalizado de vendedor estándar no ofrece retracto en checkout', () => {
    const quote = quoteFor(CUSTOM);
    expect(quote.sellers[0]?.personalizedItemsCount).toBe(1);
    expect(quote.sellers[0]?.withdrawalLegalNotice).toMatch(EXCEPTION);
    expect(quote.sellers[0]?.withdrawalLegalNotice).not.toMatch(RETRACT);

    const { card, openEntry } = renderCheckout(quote);
    expect(card().getByText(EXCEPTION)).toBeTruthy();
    expect(card().queryByText(RETRACT)).toBeNull();
    const entry = openEntry(CUSTOM.id);
    expect(entry.getByText(EXCEPTION)).toBeTruthy();
    expect(entry.getByText('10 días hábiles antes del despacho.')).toBeTruthy();
    expect(entry.queryByText(RETRACT)).toBeNull();
  });

  test('pedido y detalle de un producto personalizado de vendedor estándar', async () => {
    const order = await payFor(quoteFor(CUSTOM));
    expect(order.isPersonalizedOrder).toBe(true);
    expect(order.withdrawalPolicySummary).toMatch(EXCEPTION);
    expect(order.withdrawalPolicySummary).toContain('10 días hábiles antes del despacho.');
    expect(order.withdrawalPolicySummary).not.toMatch(RETRACT);

    const view = renderNode(
      <OrderDetailModal visible order={order} activeTab="active" onClose={jest.fn()} onSelectProduct={jest.fn()} />,
    );
    expect(view.getByText(EXCEPTION)).toBeTruthy();
    expect(view.queryByText(RETRACT)).toBeNull();
  });

  test('carrito mixto del mismo vendedor: cada producto conserva su condición', () => {
    const quote = quoteFor(STANDARD, CUSTOM);
    expect(quote.sellers).toHaveLength(1);
    const notice = quote.sellers[0]?.withdrawalLegalNotice ?? '';
    expect(summaryLine(notice, STANDARD.name)).toMatch(RETRACT);
    expect(summaryLine(notice, STANDARD.name)).not.toMatch(EXCEPTION);
    expect(summaryLine(notice, CUSTOM.name)).toMatch(EXCEPTION);
    expect(summaryLine(notice, CUSTOM.name)).not.toMatch(RETRACT);

    const { openEntry } = renderCheckout(quote);
    const standard = openEntry(STANDARD.id);
    expect(standard.getByText(STANDARD.name)).toBeTruthy();
    expect(standard.getByText(RETRACT)).toBeTruthy();
    expect(standard.queryByText(EXCEPTION)).toBeNull();
    expect(standard.queryByText('Tiempo de preparación')).toBeNull();
    const custom = openEntry(CUSTOM.id);
    expect(custom.getByText(CUSTOM.name)).toBeTruthy();
    expect(custom.getByText(EXCEPTION)).toBeTruthy();
    expect(custom.queryByText(RETRACT)).toBeNull();
  });

  test('carrito mixto: el pedido creado y su detalle indican a qué producto aplica cada aviso', async () => {
    const order = await payFor(quoteFor(STANDARD, CUSTOM));
    const summary = order.withdrawalPolicySummary;
    expect(summaryLine(summary, STANDARD.name)).toMatch(RETRACT);
    expect(summaryLine(summary, STANDARD.name)).not.toMatch(EXCEPTION);
    expect(summaryLine(summary, CUSTOM.name)).toMatch(EXCEPTION);
    expect(summaryLine(summary, CUSTOM.name)).not.toMatch(RETRACT);
    expect(summary).toContain(STANDARD.seller.commercialName);

    const view = renderNode(
      <OrderDetailModal visible order={order} activeTab="active" onClose={jest.fn()} onSelectProduct={jest.fn()} />,
    );
    expect(view.getByText(/Laptop Gaming Z15: Tienes 5 días hábiles/)).toBeTruthy();
  });

  test('no mezcla plazos: cada producto usa el suyo o queda por confirmar', () => {
    const pending: Product = { ...STANDARD, isPersonalized: true, tiempoPreparacion: '   ' };
    const quote = quoteFor(pending, CUSTOM);
    const notice = quote.sellers[0]?.withdrawalLegalNotice ?? '';
    expect(summaryLine(notice, pending.name)).toContain('Tiempo de preparación: por confirmar.');
    expect(summaryLine(notice, pending.name)).not.toContain('10 días');
    expect(summaryLine(notice, CUSTOM.name)).toContain('10 días hábiles antes del despacho.');

    const { openEntry } = renderCheckout(quote);
    const entry = openEntry(pending.id);
    expect(entry.getByText('Está por confirmar.')).toBeTruthy();
    expect(entry.queryByText(/10 días/)).toBeNull();
  });

  test('usa el plazo de la política si el del producto viene vacío', () => {
    const { openEntry } = renderCheckout(quoteFor({ ...SNEAKERS, tiempoPreparacion: '' }));
    expect(openEntry(SNEAKERS.id).getByText('5 a 7 días hábiles antes del despacho.')).toBeTruthy();
  });

  test('política con excepción y producto no marcado: checkout y pedido aplican la misma regla', async () => {
    const quote = quoteFor({ ...SNEAKERS, isPersonalized: false });
    expect(quote.sellers[0]?.personalizedItemsCount).toBe(1);
    expect((await payFor(quote)).isPersonalizedOrder).toBe(true);
  });

  test('el pedido de muestra personalizado identifica vendedor y producto', () => {
    const order = MOCK_BUYER_ORDERS.find((item) => item.id === 'order-0088');
    expect(order?.withdrawalPolicySummary).toContain(
      `${SNEAKERS.seller.commercialName} · ${SNEAKERS.name}: `,
    );
    expect(order?.withdrawalPolicySummary).toMatch(EXCEPTION);
  });
});
