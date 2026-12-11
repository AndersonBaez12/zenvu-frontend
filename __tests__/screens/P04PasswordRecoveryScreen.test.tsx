import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P04PasswordRecoveryScreen } from '../../src/screens/p04-password-recovery';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { P04PasswordRecoveryScreenProps } from '../../src/types/navigation';

function renderWithProviders(ui: ReactElement) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider initialThemeMode="light" disablePersistence>
        {ui}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

function setViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

function buildProps(
  overrides?: Partial<P04PasswordRecoveryScreenProps>,
): P04PasswordRecoveryScreenProps {
  return {
    uiState: 'ideal',
    onRequestRecovery: jest.fn(() => true),
    onVerifyOtp: jest.fn(() => true),
    onResendOtp: jest.fn(() => true),
    onGoToLogin: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

describe('P04PasswordRecoveryScreen (Recuperación de contraseña aislada)', () => {
  beforeEach(() => {
    setViewport(1280, 800);
  });

  test('valida correo con aria-describedby/aria-invalid, muestra mensaje neutro anti-enumeración y bloquea doble envío', async () => {
    const onRequestRecovery = jest.fn(() => true);
    const onGoToLogin = jest.fn();

    const view = renderWithProviders(
      <P04PasswordRecoveryScreen
        {...buildProps({ onRequestRecovery, onGoToLogin })}
      />,
    );

    expect(view.getByText('Recupera tu contraseña')).toBeTruthy();
    expect(view.queryByText(/\bOTP\b/)).toBeNull();
    expect(view.getByTestId('p04-neutral-notice')).toBeTruthy();
    expect(view.queryByTestId('zenvu-bottom-dock')).toBeNull();

    // Correo inválido dispara error inline vinculado por aria-describedby
    fireEvent.changeText(view.getByTestId('p04-email-input'), 'correo-malo');
    fireEvent.press(view.getByTestId('p04-submit-button'));
    const input = view.getByTestId('p04-email-input');
    const errNode = view.getByTestId('p04-email-input-error');
    expect(input.props['aria-invalid']).toBe('true');
    expect(input.props['aria-describedby']).toContain(errNode.props.nativeID);
    expect(onRequestRecovery).not.toHaveBeenCalled();

    // Correo válido envía normalizado y anuncia respuesta neutra
    fireEvent.changeText(input, '  Camila@ZENVU.co ');
    fireEvent.press(view.getByTestId('p04-submit-button'));
    await waitFor(() => {
      expect(onRequestRecovery).toHaveBeenCalledWith({
        email: 'camila@zenvu.co',
      });
    });
    expect(view.getByTestId('p04-notice-banner')).toBeTruthy();

    fireEvent.press(view.getByTestId('p04-back-login-button'));
    expect(onGoToLogin).toHaveBeenCalledTimes(1);
    view.unmount();

    // Bloqueo doble envío cuando isSubmitting=true
    const blocked = jest.fn(() => true);
    const busyView = renderWithProviders(
      <P04PasswordRecoveryScreen
        {...buildProps({ isSubmitting: true, onRequestRecovery: blocked })}
      />,
    );
    expect(busyView.getByTestId('p04-submit-button-spinner')).toBeTruthy();
    fireEvent.press(busyView.getByTestId('p04-submit-button'));
    expect(blocked).not.toHaveBeenCalled();
    busyView.unmount();
  });

  test('soporta los 5 estados UI obligatorios (loading, empty, error, offline)', () => {
    const onRetry = jest.fn();

    const loadingView = renderWithProviders(
      <P04PasswordRecoveryScreen {...buildProps({ uiState: 'loading' })} />,
    );
    expect(
      loadingView.getByTestId('p04-password-recovery-screen-skeleton'),
    ).toBeTruthy();
    loadingView.unmount();

    const emptyView = renderWithProviders(
      <P04PasswordRecoveryScreen {...buildProps({ uiState: 'empty' })} />,
    );
    expect(
      emptyView.getByTestId('p04-password-recovery-screen-empty'),
    ).toBeTruthy();
    emptyView.unmount();

    const errorView = renderWithProviders(
      <P04PasswordRecoveryScreen
        {...buildProps({ uiState: 'error', onRetry })}
      />,
    );
    fireEvent.press(
      errorView.getByTestId('p04-password-recovery-screen-error-retry'),
    );
    expect(onRetry).toHaveBeenCalledTimes(1);
    errorView.unmount();

    const onRequestRecovery = jest.fn(() => true);
    const offlineView = renderWithProviders(
      <P04PasswordRecoveryScreen
        {...buildProps({ uiState: 'offline', onRequestRecovery, onRetry })}
      />,
    );
    expect(
      offlineView.getByTestId('p04-password-recovery-screen-offline-banner'),
    ).toBeTruthy();
    fireEvent.press(offlineView.getByTestId('p04-submit-button'));
    expect(onRequestRecovery).not.toHaveBeenCalled();
    offlineView.unmount();
  });
});
