import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P04BResetPasswordScreen } from '../../src/screens/p04b-reset-password';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { P04BResetPasswordScreenProps } from '../../src/types/navigation';

function renderWithProviders(
  ui: ReactElement,
  reducedMotion = false,
) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode="light"
        initialAccessibility={reducedMotion ? { reducedMotion: true } : undefined}
        disablePersistence
      >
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
  overrides?: Partial<P04BResetPasswordScreenProps>,
): P04BResetPasswordScreenProps {
  return {
    uiState: 'ideal',
    email: 'camila@zenvu.co',
    maskedEmail: 'c***@zenvu.co',
    resetSessionId: 'reset-ram-1',
    onSubmitReset: jest.fn(() => true),
    onResendOtp: jest.fn(() => true),
    onRequestNewCode: jest.fn(),
    onGoToLogin: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

describe('P04BResetPasswordScreen (OTP 6 dígitos y nueva clave aislada)', () => {
  beforeEach(() => {
    setViewport(390, 844);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('soporta pegado OTP 6 dígitos, layout 3+3 en 320px, validación de coincidencia y bloqueo doble envío', async () => {
    const onSubmitReset = jest.fn(() => true);

    const view = renderWithProviders(
      <P04BResetPasswordScreen {...buildProps({ onSubmitReset })} />,
    );
    expect(view.getByText('Mira tu')).toBeTruthy();
    expect(view.queryByText(/\bOTP\b/)).toBeNull();
    expect(view.queryByTestId('zenvu-bottom-dock')).toBeNull();
    // A 390px el código va en una sola fila
    expect(view.getByTestId('p04b-otp-input-row-single')).toBeTruthy();

    // Validación de contraseñas que no coinciden vincula aria-describedby
    fireEvent.changeText(view.getByTestId('p04b-otp-input-cell-0'), '482-910');
    fireEvent.changeText(view.getByTestId('p04b-new-password-input'), 'Zenvu2026!');
    fireEvent.changeText(
      view.getByTestId('p04b-confirm-password-input'),
      'Diferente1',
    );
    fireEvent.press(view.getByTestId('p04b-submit-button'));

    const confirmInput = view.getByTestId('p04b-confirm-password-input');
    const confirmErr = view.getByTestId('p04b-confirm-password-input-error');
    expect(confirmInput.props['aria-invalid']).toBe('true');
    expect(confirmInput.props['aria-describedby']).toContain(
      confirmErr.props.nativeID,
    );
    expect(onSubmitReset).not.toHaveBeenCalled();

    // Coincidencia válida envía payload y muestra estado de éxito
    fireEvent.changeText(confirmInput, 'Zenvu2026!');
    fireEvent.press(view.getByTestId('p04b-submit-button'));

    await waitFor(() => {
      expect(onSubmitReset).toHaveBeenCalledTimes(1);
    });
    expect(onSubmitReset).toHaveBeenCalledWith({
      email: 'camila@zenvu.co',
      resetSessionId: 'reset-ram-1',
      newPassword: 'Zenvu2026!',
      confirmPassword: 'Zenvu2026!',
      otpCode: '482910',
    });
    expect(view.getByTestId('p04b-success-state')).toBeTruthy();
    view.unmount();

    // Sin email válido NO fabrica identidad sintética y bloquea el envío
    const noEmailSubmit = jest.fn(() => true);
    const noEmailView = renderWithProviders(
      <P04BResetPasswordScreen
        {...buildProps({ email: undefined, maskedEmail: undefined, onSubmitReset: noEmailSubmit })}
      />,
    );
    fireEvent.changeText(noEmailView.getByTestId('p04b-otp-input-cell-0'), '482910');
    fireEvent.changeText(noEmailView.getByTestId('p04b-new-password-input'), 'Zenvu2026!');
    fireEvent.changeText(noEmailView.getByTestId('p04b-confirm-password-input'), 'Zenvu2026!');
    fireEvent.press(noEmailView.getByTestId('p04b-submit-button'));
    expect(noEmailSubmit).not.toHaveBeenCalled();
    expect(noEmailView.getByTestId('p04b-notice-banner')).toBeTruthy();
    noEmailView.unmount();

    // En 320px degrada automáticamente a 3+3 y bloquea envío en isSubmitting=true
    setViewport(320, 568);
    const blocked = jest.fn(() => true);
    const compactBusy = renderWithProviders(
      <P04BResetPasswordScreen
        {...buildProps({ isSubmitting: true, onSubmitReset: blocked })}
      />,
    );
    expect(compactBusy.getByTestId('p04b-otp-input-grid-3x2')).toBeTruthy();
    expect(compactBusy.getByTestId('p04b-submit-button-spinner')).toBeTruthy();
    fireEvent.press(compactBusy.getByTestId('p04b-submit-button'));
    expect(blocked).not.toHaveBeenCalled();
    compactBusy.unmount();
  });

  test('cuenta regresiva de reenvío habilita el botón y limpia el intervalo al desmontar', async () => {
    jest.useFakeTimers();
    const setSpy = jest.spyOn(global, 'setInterval');
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const onResendOtp = jest.fn(() => true);

    const view = renderWithProviders(
      <P04BResetPasswordScreen {...buildProps({ onResendOtp })} />,
      true,
    );
    expect(view.getByTestId('p04b-resend-countdown')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(46_000);
    });

    const resendBtn = view.getByTestId('p04b-resend-button');
    await act(async () => {
      fireEvent.press(resendBtn);
    });
    expect(onResendOtp).toHaveBeenCalledWith('camila@zenvu.co');
    expect(view.getByTestId('p04b-resend-countdown')).toBeTruthy();

    view.unmount();
    // Todos los intervalos abiertos por el cooldown fueron limpiados 1 a 1
    expect(setSpy.mock.calls.length).toBeGreaterThan(0);
    expect(clearSpy.mock.calls.length).toBeGreaterThanOrEqual(
      setSpy.mock.calls.length,
    );

    act(() => {
      jest.advanceTimersByTime(10_000);
    });

    setSpy.mockRestore();
    clearSpy.mockRestore();
  });

  test('soporta los 5 estados UI obligatorios (loading, empty, error, offline)', () => {
    const onRetry = jest.fn();
    const onRequestNewCode = jest.fn();

    const loadingView = renderWithProviders(
      <P04BResetPasswordScreen {...buildProps({ uiState: 'loading' })} />,
    );
    expect(
      loadingView.getByTestId('p04b-reset-password-screen-skeleton'),
    ).toBeTruthy();
    loadingView.unmount();

    const emptyView = renderWithProviders(
      <P04BResetPasswordScreen
        {...buildProps({ uiState: 'empty', onRequestNewCode })}
      />,
    );
    fireEvent.press(emptyView.getByText('Solicitar código'));
    expect(onRequestNewCode).toHaveBeenCalledTimes(1);
    emptyView.unmount();

    const errorView = renderWithProviders(
      <P04BResetPasswordScreen {...buildProps({ uiState: 'error', onRetry })} />,
    );
    fireEvent.press(
      errorView.getByTestId('p04b-reset-password-screen-error-retry'),
    );
    expect(onRetry).toHaveBeenCalledTimes(1);
    errorView.unmount();

    const offlineView = renderWithProviders(
      <P04BResetPasswordScreen {...buildProps({ uiState: 'offline', onRetry })} />,
    );
    expect(
      offlineView.getByTestId('p04b-reset-password-screen-offline-banner'),
    ).toBeTruthy();
    expect(offlineView.getByTestId('p04b-otp-input')).toBeTruthy();
    offlineView.unmount();
  });
});
