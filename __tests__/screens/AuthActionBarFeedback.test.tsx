import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P03BRegisterScreen } from '../../src/screens/p03b-register';
import { P04BResetPasswordScreen } from '../../src/screens/p04b-reset-password';
import { ThemeProvider } from '../../src/theme/ThemeContext';

function renderWithProviders(ui: ReactElement) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" disablePersistence>
        {ui}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

const registerProps = {
  uiState: 'ideal' as const,
  onGoToLogin: jest.fn(),
  onBack: jest.fn(),
  onRetry: jest.fn(),
};

const resetProps = {
  ...registerProps,
  email: 'camila@zenvu.co',
  resetSessionId: 'reset-ram-1',
  onSubmitReset: jest.fn(() => true),
  onRequestNewCode: jest.fn(),
};

const failure = {
  tone: 'danger' as const,
  title: 'No pudimos completar la acción',
  message: 'Sin respuesta del servidor.',
};

describe('Auth móvil: barra de acción fija', () => {
  let now = 1_000_000;
  let nowSpy: jest.SpyInstance;

  beforeEach(() => {
    nowSpy = jest.spyOn(Date, 'now').mockImplementation(() => now);
    act(() => {
      Dimensions.set({
        window: { width: 320, height: 568, scale: 1, fontScale: 1 },
        screen: { width: 320, height: 568, scale: 1, fontScale: 1 },
      });
    });
  });

  afterEach(() => {
    nowSpy.mockRestore();
  });

  test('P03B resume en la barra los errores de campos, consentimientos y banner', () => {
    const view = renderWithProviders(
      <P03BRegisterScreen {...registerProps} onSubmitRegister={jest.fn(() => true)} />,
    );
    expect(view.queryByTestId('p03b-action-alert')).toBeNull();

    fireEvent.press(view.getByTestId('p03b-step1-next'));
    expect(view.getByTestId('p03b-action-alert').props.role).toBe('alert');
    expect(view.getByText('Revisa los campos marcados.')).toBeTruthy();

    fireEvent.changeText(view.getByTestId('p03b-fullname-input'), 'Laura Gómez');
    fireEvent.changeText(view.getByTestId('p03b-email-input'), 'laura@zenvu.co');
    fireEvent.changeText(view.getByTestId('p03b-password-input'), 'Zenvu2026!');
    fireEvent.changeText(view.getByTestId('p03b-confirm-password-input'), 'Zenvu2026!');
    fireEvent.press(view.getByTestId('p03b-step1-next'));
    expect(view.queryByTestId('p03b-action-alert')).toBeNull();

    now += 400;
    fireEvent.press(view.getByTestId('p03b-submit-button'));
    expect(view.getByText('Revisa las casillas marcadas.')).toBeTruthy();
    view.unmount();

    const failed = renderWithProviders(
      <P03BRegisterScreen
        {...registerProps}
        bannerNotice={failure}
        onSubmitRegister={jest.fn(() => false)}
      />,
    );
    expect(failed.getByTestId('p03b-action-alert')).toBeTruthy();
    // Solo la barra anuncia el fallo
    expect(failed.getByTestId('p03b-banner-notice').props.accessibilityLiveRegion).toBe(
      'none',
    );
    failed.unmount();
  });

  test('P03B ignora el segundo toque de "Continuar" que cae sobre "Crear cuenta"', async () => {
    const onSubmitRegister = jest.fn(() => true);
    const view = renderWithProviders(
      <P03BRegisterScreen {...registerProps} onSubmitRegister={onSubmitRegister} />,
    );
    fireEvent.changeText(view.getByTestId('p03b-fullname-input'), 'Laura Gómez');
    fireEvent.changeText(view.getByTestId('p03b-email-input'), 'laura@zenvu.co');
    fireEvent.changeText(view.getByTestId('p03b-password-input'), 'Zenvu2026!');
    fireEvent.changeText(view.getByTestId('p03b-confirm-password-input'), 'Zenvu2026!');
    fireEvent.press(view.getByTestId('p03b-step1-next'));
    fireEvent.press(view.getByTestId('p03b-consent-terms'));
    fireEvent.press(view.getByTestId('p03b-consent-data'));

    now += 120;
    fireEvent.press(view.getByTestId('p03b-submit-button'));
    expect(onSubmitRegister).not.toHaveBeenCalled();

    now += 300;
    fireEvent.press(view.getByTestId('p03b-submit-button'));
    await waitFor(() => expect(onSubmitRegister).toHaveBeenCalledTimes(1));
    view.unmount();
  });

  test('P04B resume en la barra los errores de campos y el fallo del banner', () => {
    const view = renderWithProviders(<P04BResetPasswordScreen {...resetProps} />);
    expect(view.queryByTestId('p04b-action-alert')).toBeNull();
    fireEvent.press(view.getByTestId('p04b-submit-button'));
    expect(view.getByTestId('p04b-action-alert').props.role).toBe('alert');
    expect(view.getByText('Revisa los campos marcados.')).toBeTruthy();
    view.unmount();

    const failed = renderWithProviders(
      <P04BResetPasswordScreen {...resetProps} bannerNotice={failure} />,
    );
    expect(failed.getByTestId('p04b-action-alert')).toBeTruthy();
    expect(failed.getByTestId('p04b-notice-banner').props.accessibilityLiveRegion).toBe(
      'none',
    );
    failed.unmount();
  });
});
