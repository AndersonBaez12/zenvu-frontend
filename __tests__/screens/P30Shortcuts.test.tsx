import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MOCK_COMPANY_DASHBOARD } from '../../src/data/companyMock';
import { P30CompanyDashboardScreen } from '../../src/screens/p30-company-dashboard';
import { ThemeProvider } from '../../src/theme/ThemeContext';

describe('P30 · accesos a reservas y promociones', () => {
  it('abre cada pantalla desde su casilla', async () => {
    const onOpenReservations = jest.fn();
    const onOpenOffers = jest.fn();
    const view = await render(
      <ThemeProvider>
        <P30CompanyDashboardScreen uiState="ideal" dashboard={MOCK_COMPANY_DASHBOARD} onOpenInventory={jest.fn()} onViewAllOrders={jest.fn()} onOpenReservations={onOpenReservations} onOpenOffers={onOpenOffers} onRetry={jest.fn()} />
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByTestId('p30-open-reservations'));
    await fireEvent.press(view.getByTestId('p30-open-offers'));
    expect(onOpenReservations).toHaveBeenCalledTimes(1);
    expect(onOpenOffers).toHaveBeenCalledTimes(1);
  });
});
