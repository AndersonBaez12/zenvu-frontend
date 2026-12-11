import { act, fireEvent, render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import {
  Dimensions,
  TextInput,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P03ALoginScreen } from '../../src/screens/p03a-login';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { AccessibilitySettings } from '../../src/types/ui';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});


function renderWithProviders(
  ui: ReactElement,
  accessibility?: Partial<AccessibilitySettings>,
) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode="light"
        initialAccessibility={accessibility}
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


function login(onSubmitLogin: () => void = jest.fn()) {
  return (
    <P03ALoginScreen
      uiState="ideal"
      onSubmitLogin={onSubmitLogin}
      onSelectDemoPreset={jest.fn()}
      onGoToRegister={jest.fn()}
      onGoToRecovery={jest.fn()}
      onBack={jest.fn()}
      onRetry={jest.fn()}
    />
  );
}


describe('Medidor de P03A', () => {
  beforeEach(() => setViewport(390, 844));




  test('"Siguiente" en el correo enfoca la contraseña sin desenfocar antes', () => {
    const focus = jest.spyOn(TextInput.prototype, 'focus');
    const view = renderWithProviders(login());
    const email = view.getByTestId('p03a-email-input');

    expect(email.props.submitBehavior).toBe('submit');
    fireEvent(email, 'submitEditing');
    expect(focus).toHaveBeenCalledTimes(1);
    view.unmount();
  });
});

describe('Fallos de acceso en P03A', () => {
  beforeEach(() => setViewport(390, 844));

  const reject = () => jest.fn(() => Promise.reject(new Error('sin red')));

  test.each(['correo', 'social', 'demo'])(
    'si el acceso por %s rechaza, avisa y permite reintentar',
    async (path) => {
      const task = reject();
      const view = renderWithProviders(
        <P03ALoginScreen
          uiState="ideal"
          onSubmitLogin={task}
          onSocialLogin={task}
          onSelectDemoPreset={task}
          onGoToRegister={jest.fn()}
          onGoToRecovery={jest.fn()}
          onBack={jest.fn()}
          onRetry={jest.fn()}
        />,
      );
      fireEvent.changeText(view.getByTestId('p03a-email-input'), 'laura@correo.com');
      fireEvent.changeText(view.getByTestId('p03a-password-input'), '12345678');

      if (path === 'demo') fireEvent.press(view.getByTestId('p03a-demo-trigger'));

      await act(async () => {
        if (path === 'correo') {
          fireEvent.press(view.getByTestId('p03a-submit-button'));
        } else if (path === 'social') {
          fireEvent.press(view.getByTestId('p03a-social-google'));
        } else {
          fireEvent.press(view.getByTestId('p03a-demo-option-buyer'));
        }
      });

      expect(task).toHaveBeenCalledTimes(1);
      expect(view.getByTestId('p03a-notice-banner')).toBeTruthy();
      expect(view.getByText('No pudimos conectar')).toBeTruthy();
      expect(view.getByTestId('p03a-password-input').props.value).toBe('12345678');
      expect(view.getByTestId('p03a-submit-button').props.accessibilityState.disabled).toBe(
        false,
      );
      view.unmount();
    },
  );
});
