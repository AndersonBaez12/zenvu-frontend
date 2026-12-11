import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CompanyOrderTable } from '../../src/components/company/CompanyOrderTable';
import { MOCK_COMPANY_ORDERS } from '../../src/data/companyMock';
import { ThemeProvider } from '../../src/theme/ThemeContext';

const orders = Array.from({ length: 12 }, (_, index) => ({ ...MOCK_COMPANY_ORDERS[0]!, id: `o-${index}`, orderCode: `ORD-${index}` }));

describe('tabla de pedidos de escritorio', () => {
  it('pagina de a 10 y abre el pedido elegido', async () => {
    const onOpenOrder = jest.fn();
    const view = await render(<ThemeProvider><CompanyOrderTable orders={orders} onOpenOrder={onOpenOrder} /></ThemeProvider>);
    expect(view.queryByTestId('p32-order-ORD-10')).toBeNull();

    await fireEvent.press(view.getByTestId('company-order-table-next'));
    await fireEvent.press(view.getByTestId('p32-order-ORD-10'));
    expect(onOpenOrder).toHaveBeenCalledWith('o-10');
    expect(view.queryByTestId('p32-order-ORD-0')).toBeNull();
  });
});
