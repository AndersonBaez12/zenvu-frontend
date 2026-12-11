import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P03ALoginScreen } from '../../src/screens/p03a-login';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { P03ALoginScreenProps } from '../../src/types/navigation';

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
  overrides?: Partial<P03ALoginScreenProps>,
): P03ALoginScreenProps {
  return {
    uiState: 'ideal',
    onSubmitLogin: jest.fn(),
    onSelectDemoPreset: jest.fn(),
    onGoToRegister: jest.fn(),
    onGoToRecovery: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

describe('P03ALoginScreen (Iniciar sesión aislado)', () => {
  beforeEach(() => {
    setViewport(390, 844);
  });

  test('valida campos con aria-describedby/aria-invalid, Recordarme nace en false y bloquea doble envío', async () => {
    const onSubmitLogin = jest.fn();
    const view = renderWithProviders(
      <P03ALoginScreen {...buildProps({ onSubmitLogin })} />,
    );

    // Recordarme nace estrictamente desmarcada
    const rememberBox = view.getByTestId('p03a-remember-checkbox');
    expect(rememberBox.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });

    // Enviar vacío muestra errores inline y banner alert
    fireEvent.press(view.getByTestId('p03a-submit-button'));
    const emailInput = view.getByTestId('p03a-email-input');
    const emailError = view.getByTestId('p03a-email-input-error');
    expect(emailInput.props['aria-invalid']).toBe('true');
    expect(emailInput.props['aria-describedby']).toContain(
      emailError.props.nativeID,
    );
    expect(view.getByTestId('p03a-notice-banner')).toBeTruthy();
    expect(onSubmitLogin).not.toHaveBeenCalled();

    // Envío válido envía correo normalizado, recuerda preferencia y limpia contraseña en memoria
    fireEvent.changeText(emailInput, '  Camila@ZENVU.co ');
    fireEvent.changeText(view.getByTestId('p03a-password-input'), 'Zenvu2026');
    fireEvent.press(rememberBox);
    fireEvent.press(view.getByTestId('p03a-submit-button'));

    await waitFor(() => {
      expect(onSubmitLogin).toHaveBeenCalledTimes(1);
    });
    expect(onSubmitLogin).toHaveBeenCalledWith({
      email: 'camila@zenvu.co',
      password: 'Zenvu2026',
      rememberMe: true,
    });
    expect(view.getByTestId('p03a-password-input').props.value).toBe('');
    view.unmount();

    // Bloqueo doble pulsación simultánea con promesa en vuelo (`inFlightRef`)
    let resolveInFlight: (() => void) | null = null;
    const inflightSubmit = jest.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveInFlight = () => resolve(true);
        }),
    );
    const raceView = renderWithProviders(
      <P03ALoginScreen {...buildProps({ onSubmitLogin: inflightSubmit })} />,
    );
    fireEvent.changeText(raceView.getByTestId('p03a-email-input'), 'a@zenvu.co');
    fireEvent.changeText(raceView.getByTestId('p03a-password-input'), 'Zenvu2026');
    fireEvent.press(raceView.getByTestId('p03a-submit-button'));
    fireEvent.press(raceView.getByTestId('p03a-submit-button'));
    expect(inflightSubmit).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveInFlight?.();
    });
    raceView.unmount();

    // Bloqueo doble envío cuando isSubmitting=true
    const blockedSubmit = jest.fn();
    const busyView = renderWithProviders(
      <P03ALoginScreen
        {...buildProps({ isSubmitting: true, onSubmitLogin: blockedSubmit })}
      />,
    );
    expect(busyView.getByTestId('p03a-submit-button-spinner')).toBeTruthy();
    fireEvent.press(busyView.getByTestId('p03a-submit-button'));
    expect(blockedSubmit).not.toHaveBeenCalled();
    busyView.unmount();
  });

  test('popover demo nace oculto, abre en 1 clic sobre modal sólido con 4 perfiles y dispara callback', async () => {
    const onSelectDemoPreset = jest.fn();
    const view = renderWithProviders(
      <P03ALoginScreen {...buildProps({ onSelectDemoPreset })} />,
    );

    // Prohibido lista fija en formulario: opciones demo ocultas al montar
    expect(view.queryByTestId('p03a-demo-modal')).toBeNull();
    expect(view.queryByTestId('p03a-demo-option-buyer')).toBeNull();

    // 1 clic en Acceso rápido demo abre los 4 perfiles
    fireEvent.press(view.getByTestId('p03a-demo-trigger'));
    expect(view.getByTestId('p03a-demo-modal')).toBeTruthy();
    expect(view.getByTestId('p03a-demo-option-buyer')).toBeTruthy();
    expect(view.getByTestId('p03a-demo-option-seller')).toBeTruthy();
    expect(view.getByTestId('p03a-demo-option-admin')).toBeTruthy();
    expect(view.getByTestId('p03a-demo-option-error')).toBeTruthy();

    fireEvent.press(view.getByTestId('p03a-demo-option-seller'));
    await waitFor(() => {
      expect(onSelectDemoPreset).toHaveBeenCalledWith('seller');
    });
    view.unmount();
  });

  test('SocialAuthRow apila en 320px sin botones muertos y soporta los 5 estados UI', () => {
    const onSocialLogin = jest.fn();
    setViewport(320, 568);
    const compactView = renderWithProviders(
      <P03ALoginScreen {...buildProps({ onSocialLogin })} />,
    );
    expect(compactView.getByTestId('p03a-social-auth-stack')).toBeTruthy();
    fireEvent.press(compactView.getByTestId('p03a-social-google'));
    expect(onSocialLogin).toHaveBeenCalledWith('google');
    compactView.unmount();

    // Sin onSocialLogin muestra aviso informativo (cero botones muertos)
    setViewport(390, 844);
    const fallbackView = renderWithProviders(<P03ALoginScreen {...buildProps()} />);
    expect(fallbackView.getByTestId('p03a-social-auth-row')).toBeTruthy();
    fireEvent.press(fallbackView.getByTestId('p03a-social-apple'));
    expect(fallbackView.getByTestId('p03a-notice-banner')).toBeTruthy();
    fallbackView.unmount();

    // Estados loading, empty, error y offline
    const onRetry = jest.fn();
    const loadingView = renderWithProviders(
      <P03ALoginScreen {...buildProps({ uiState: 'loading' })} />,
    );
    expect(loadingView.getByTestId('p03a-login-screen-skeleton')).toBeTruthy();
    loadingView.unmount();

    const emptyView = renderWithProviders(
      <P03ALoginScreen {...buildProps({ uiState: 'empty' })} />,
    );
    expect(emptyView.getByTestId('p03a-login-screen-empty')).toBeTruthy();
    emptyView.unmount();

    const errorView = renderWithProviders(
      <P03ALoginScreen {...buildProps({ uiState: 'error', onRetry })} />,
    );
    fireEvent.press(errorView.getByTestId('p03a-login-screen-error-retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    errorView.unmount();

    const offlineView = renderWithProviders(
      <P03ALoginScreen {...buildProps({ uiState: 'offline', onRetry })} />,
    );
    expect(offlineView.getByTestId('p03a-login-screen-offline-banner')).toBeTruthy();
    expect(offlineView.getByTestId('p03a-email-input')).toBeTruthy();
    offlineView.unmount();
  });
});
