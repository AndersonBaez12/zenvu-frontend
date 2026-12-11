import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_RESERVATION_RULES, MOCK_COMPANY_SESSION } from '../../src/data/companyMock';
import { P33AReservationRulesScreen } from '../../src/screens/p33a-reservation-rules';
import { MockCompanyService } from '../../src/services/companyService';
import { ThemeProvider } from '../../src/theme/ThemeContext';

const rule = MOCK_COMPANY_RESERVATION_RULES[0]!;
const product = MOCK_COMPANY_PRODUCTS.find((item) => item.id === rule.productId)!;

describe('P33A · condiciones y abonos', () => {
  it('no guarda un abono igual al precio y sí uno menor', async () => {
    const onSave = jest.fn().mockResolvedValue({ ok: true, data: rule });
    const view = await render(
      <ThemeProvider>
        <P33AReservationRulesScreen uiState="ideal" products={MOCK_COMPANY_PRODUCTS} rules={MOCK_COMPANY_RESERVATION_RULES} onSave={onSave} onRetry={jest.fn()} />
      </ThemeProvider>,
    );
    await fireEvent.changeText(view.getByTestId('p33a-deposit'), String(product.priceCop));
    await fireEvent.press(view.getByTestId('p33a-save'));
    expect(onSave).not.toHaveBeenCalled();

    await fireEvent.changeText(view.getByTestId('p33a-deposit'), '100000');
    await fireEvent.press(view.getByTestId('p33a-save'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ productId: product.id, enabled: true, depositCop: 100_000 }));
  });

  it('valida el abono y el tenant en el servicio', async () => {
    const service = new MockCompanyService(MOCK_COMPANY_SESSION);
    const { tenantId } = MOCK_COMPANY_SESSION;
    const draft = { productId: product.id, enabled: true, depositCop: 0, conditions: '' };
    await expect(service.saveReservationRule(tenantId, draft)).resolves.toMatchObject({ ok: false, error: { code: 'VALIDATION_ERROR' } });
    await expect(service.saveReservationRule(tenantId, { ...draft, enabled: false })).resolves.toMatchObject({ ok: true });
    await expect(service.saveReservationRule('tenant-ajeno', draft)).resolves.toMatchObject({ ok: false, error: { code: 'FORBIDDEN_TENANT' } });
  });
});
