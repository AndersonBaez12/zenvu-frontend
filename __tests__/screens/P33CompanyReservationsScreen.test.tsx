import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_RESERVATION_RULES } from '../../src/data/companyMock';
import { P33CompanyReservationsScreen } from '../../src/screens/p33-company-reservations';
import { ThemeProvider } from '../../src/theme/ThemeContext';

describe('P33 · reservas de la tienda', () => {
  it('abre las condiciones generales y las de un producto', async () => {
    const onConfigure = jest.fn();
    const view = await render(
      <ThemeProvider>
        <P33CompanyReservationsScreen uiState="ideal" rules={MOCK_COMPANY_RESERVATION_RULES} products={MOCK_COMPANY_PRODUCTS} onConfigure={onConfigure} onRetry={jest.fn()} />
      </ThemeProvider>,
    );
    expect(view.getByText('3 productos se pueden apartar con un abono.')).toBeTruthy();
    await fireEvent.press(view.getByTestId('p33-configure'));
    expect(onConfigure).toHaveBeenLastCalledWith();

    const first = MOCK_COMPANY_RESERVATION_RULES[0]!;
    await fireEvent.press(view.getByTestId(`p33-rule-${first.productId}`));
    expect(onConfigure).toHaveBeenLastCalledWith(first.productId);
  });
});
