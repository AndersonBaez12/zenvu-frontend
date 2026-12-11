import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MOCK_COMPANY_ORDERS, MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { P32AOrderStatusScreen } from '../../src/screens/p32a-order-status';
import { MockCompanyService } from '../../src/services/companyService';
import { ThemeProvider } from '../../src/theme/ThemeContext';

const pending = MOCK_COMPANY_ORDERS[2]!;

async function renderScreen(onSaveStatus: jest.Mock) {
  return render(
    <ThemeProvider>
      <P32AOrderStatusScreen uiState="ideal" order={pending} onSaveStatus={onSaveStatus} onBack={jest.fn()} onRetry={jest.fn()} />
    </ThemeProvider>,
  );
}

describe('P32A · estado del pedido', () => {
  it('guarda "En preparación" sin pedir confirmación', async () => {
    const onSaveStatus = jest.fn().mockResolvedValue({ ok: true, data: pending });
    const view = await renderScreen(onSaveStatus);
    await fireEvent.press(view.getByTestId('p32a-save'));
    expect(onSaveStatus).toHaveBeenCalledWith(pending.id, 'En preparación');
  });

  it('pide confirmación antes de marcar como enviado', async () => {
    const onSaveStatus = jest.fn().mockResolvedValue({ ok: true, data: pending });
    const view = await renderScreen(onSaveStatus);
    await fireEvent.press(view.getByTestId('p32a-option-Enviado'));
    await fireEvent.press(view.getByTestId('p32a-save'));
    expect(onSaveStatus).not.toHaveBeenCalled();
    await fireEvent.press(view.getByTestId('p32a-confirm-yes'));
    expect(onSaveStatus).toHaveBeenCalledWith(pending.id, 'Enviado');
  });

  it('no guarda nada al cancelar la confirmación', async () => {
    const onSaveStatus = jest.fn();
    const view = await renderScreen(onSaveStatus);
    await fireEvent.press(view.getByTestId('p32a-option-Enviado'));
    await fireEvent.press(view.getByTestId('p32a-save'));
    await fireEvent.press(view.getByTestId('p32a-confirm-no'));
    expect(onSaveStatus).not.toHaveBeenCalled();
  });

  it('no permite saltar el envío ni devolver un pedido', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const { tenantId } = MOCK_COMPANY_SESSION;
    const invalid = { ok: false, error: { code: 'VALIDATION_ERROR' } };
    await expect(service.updateOrderStatus(tenantId, pending.id, 'Entregado')).resolves.toMatchObject(invalid);
    await expect(service.updateOrderStatus(tenantId, pending.id, 'Enviado')).resolves.toMatchObject({ ok: true });
    await expect(service.updateOrderStatus(tenantId, pending.id, 'En preparación')).resolves.toMatchObject(invalid);
    await expect(service.updateOrderStatus('tenant-ajeno', pending.id, 'Entregado')).resolves.toMatchObject({ ok: false, error: { code: 'FORBIDDEN_TENANT' } });
  });
});
