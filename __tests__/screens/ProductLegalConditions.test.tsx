import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MOCK_PRODUCTS } from '../../src/data/catalogMock';
import { ProductLegalNoticeCard } from '../../src/screens/p02a-product-detail/components/ProductLegalNoticeCard';
import { BuyerLegalCard } from '../../src/screens/p11a-buyer-product-detail/components/BuyerLegalCard';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { Product } from '../../src/types/domain';

const STANDARD_PRODUCT = MOCK_PRODUCTS.find(
  (p) => p.id === 'prod-laptop-z15',
) as Product;
const PERSONALIZED_PRODUCT = MOCK_PRODUCTS.find(
  (p) => p.id === 'prod-sneakers-blancos',
) as Product;

/** Producto personalizado vendido por un vendedor con política estándar. */
function personalizedFromStandardSeller(tiempoPreparacion?: string): Product {
  return { ...STANDARD_PRODUCT, isPersonalized: true, tiempoPreparacion };
}

const CARDS = [
  { screen: 'P02A', Card: ProductLegalNoticeCard, modalTestID: 'p02a-conditions-modal' },
  { screen: 'P11A', Card: BuyerLegalCard, modalTestID: 'p11a-conditions-modal' },
] as const;

describe.each(CARDS)('$screen — condiciones de compra', ({ Card, modalTestID }) => {
  function renderCard(product: Product) {
    const view = render(
      <SafeAreaProvider>
        <ThemeProvider initialThemeMode="light" disablePersistence>
          <Card product={product} />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
    const openModal = () => {
      fireEvent.press(view.getByTestId('product-conditions-trigger'));
      return within(view.getByTestId(modalTestID));
    };
    return { view, openModal };
  }

  test.each([
    ['undefined', undefined],
    ['cadena vacía', ''],
    ['solo espacios', '   '],
  ])('no inventa el plazo si tiempoPreparacion es %s', (_label, value) => {
    const { view, openModal } = renderCard(personalizedFromStandardSeller(value));

    expect(
      view.getByText(/Hecho bajo pedido; tiempo de preparación por confirmar\./),
    ).toBeTruthy();
    const modal = openModal();
    expect(modal.getByText('Tiempo de preparación')).toBeTruthy();
    expect(modal.getByText('Está por confirmar.')).toBeTruthy();
    expect(view.queryByText(/5 a 7/)).toBeNull();
  });

  test('usa el plazo de la política si el del producto viene vacío', () => {
    const { view, openModal } = renderCard({
      ...PERSONALIZED_PRODUCT,
      tiempoPreparacion: '',
    });

    expect(view.getByText(/Hecho bajo pedido \(5 a 7 días hábiles\)/)).toBeTruthy();
    expect(openModal().getByText('5 a 7 días hábiles antes del despacho.')).toBeTruthy();
  });

  test('producto personalizado de vendedor con política estándar no ofrece retracto', () => {
    const { view, openModal } = renderCard(
      personalizedFromStandardSeller('10 días hábiles'),
    );

    expect(view.getByText(/Sin devolución por cambio de opinión/)).toBeTruthy();
    const modal = openModal();
    expect(modal.getByText(/artículo 47 numeral 3/)).toBeTruthy();
    expect(modal.getByText('10 días hábiles antes del despacho.')).toBeTruthy();
    expect(modal.queryByText(/Tienes 5 días hábiles/)).toBeNull();
    expect(modal.queryByText(/5 a 7/)).toBeNull();
  });

  test('el aviso de la política con excepción no contradice el plazo del producto', () => {
    const { openModal } = renderCard({
      ...PERSONALIZED_PRODUCT,
      tiempoPreparacion: '10 días hábiles',
      // La promesa de entrega del mock también cita un plazo; aquí se aísla el aviso.
      seller: {
        ...PERSONALIZED_PRODUCT.seller,
        deliveryPromiseText: 'Se envía después de prepararlo',
      },
    });

    const modal = openModal();
    expect(modal.getByText('10 días hábiles antes del despacho.')).toBeTruthy();
    expect(modal.getByText(/artículo 47 numeral 3/)).toBeTruthy();
    expect(modal.queryByText(/5 a 7/)).toBeNull();
  });

  test('política con excepción y producto no marcado: tarjeta y modal aplican la excepción', () => {
    const { view, openModal } = renderCard({
      ...PERSONALIZED_PRODUCT,
      isPersonalized: false,
      tiempoPreparacion: undefined,
    });

    expect(view.getByText(/Sin devolución por cambio de opinión/)).toBeTruthy();
    const modal = openModal();
    expect(modal.getByText(/artículo 47 numeral 3/)).toBeTruthy();
    expect(modal.queryByText(/Tienes 5 días hábiles/)).toBeNull();
  });

  test('producto estándar mantiene el retracto y no muestra tiempo de preparación', () => {
    const { openModal } = renderCard(STANDARD_PRODUCT);

    const modal = openModal();
    expect(modal.getByText(/Tienes 5 días hábiles desde la entrega/)).toBeTruthy();
    expect(modal.queryByText('Tiempo de preparación')).toBeNull();
    expect(modal.queryByText(/artículo 47/)).toBeNull();
  });
});
