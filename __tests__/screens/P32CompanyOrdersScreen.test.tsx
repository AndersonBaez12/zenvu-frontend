import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MOCK_COMPANY_ORDERS, MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { P32CompanyOrdersScreen } from '../../src/screens/p32-company-orders';
import { MockCompanyService } from '../../src/services/companyService';
import { ThemeProvider } from '../../src/theme/ThemeContext';

describe('P32 · pedidos de la tienda', () => {
  it('filtra por estado y abre el pedido tocado', async () => {
    const onOpenOrder = jest.fn();
    const view = await render(
      <ThemeProvider>
        <P32CompanyOrdersScreen uiState="ideal" orders={MOCK_COMPANY_ORDERS} storeName="TechStore" onOpenOrder={onOpenOrder} onRetry={jest.fn()} />
      </ThemeProvider>,
    );
    expect(view.getByTestId('p32-order-ORD-3106')).toBeTruthy();
    expect(view.queryByTestId('p32-order-ORD-3105')).toBeNull();

    await fireEvent.press(view.getByTestId('p32-tab-Enviado'));
    await fireEvent.press(view.getByTestId('p32-order-ORD-3105'));
    expect(onOpenOrder).toHaveBeenCalledWith('company-order-4');
  });

  it('no entrega pedidos de otra tienda', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    await expect(service.listOrders('tenant-ajeno')).resolves.toMatchObject({ ok: false, error: { code: 'FORBIDDEN_TENANT' } });
  });
});
