import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { MOCK_COMPANY_OFFERS } from '../../src/data/companyMock';
import { P34PromotionsCouponsScreen } from '../../src/screens/p34-promotions-coupons';
import { ThemeProvider } from '../../src/theme/ThemeContext';

describe('P34 · promociones y cupones', () => {
  it('filtra cupones y oculta lo vencido', async () => {
    const view = await render(
      <ThemeProvider>
        <P34PromotionsCouponsScreen uiState="ideal" offers={MOCK_COMPANY_OFFERS} now={new Date('2026-12-25T12:00:00-05:00')} onRetry={jest.fn()} />
      </ThemeProvider>,
    );
    // El 25 de diciembre la semana del audio (20 dic) ya venció
    expect(view.queryByTestId('p34-offer-offer-audio')).toBeNull();
    expect(view.getByTestId('p34-offer-offer-general')).toBeTruthy();

    await fireEvent.press(view.getByTestId('p34-tab-coupon'));
    expect(view.queryByTestId('p34-offer-offer-general')).toBeNull();
    expect(view.getByTestId('p34-offer-offer-promo26')).toBeTruthy();
  });
});
