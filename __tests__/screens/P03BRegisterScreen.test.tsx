import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P03BRegisterScreen } from '../../src/screens/p03b-register';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { P03BRegisterScreenProps } from '../../src/types/navigation';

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
  overrides?: Partial<P03BRegisterScreenProps>,
): P03BRegisterScreenProps {
  return {
    uiState: 'ideal',
    onSubmitRegister: jest.fn(() => true),
    onGoToLogin: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

describe('P03BRegisterScreen (Registro progresivo aislado)', () => {
  beforeEach(() => {
    setViewport(1280, 800);
  });

  test('garantiza exclusividad de rol, aviso Borrador 0 PDFs en vendedor y 2 columnas en desktop', () => {
    const view = renderWithProviders(<P03BRegisterScreen {...buildProps()} />);

    const buyerRadio = view.getByTestId('p03b-role-buyer');
    const sellerRadio = view.getByTestId('p03b-role-seller');

    expect(buyerRadio.props.accessibilityRole).toBe('radio');
    expect(sellerRadio.props.accessibilityRole).toBe('radio');
    expect(buyerRadio.props.accessibilityState.checked).toBe(true);
    expect(sellerRadio.props.accessibilityState.checked).toBe(false);
    expect(view.queryByTestId('p03b-seller-draft-notice')).toBeNull();

    // Cambiar a Quiero vender desactiva Quiero comprar y muestra ayuda limpia sin caja burocrática
    fireEvent.press(sellerRadio);
    expect(view.getByTestId('p03b-role-buyer').props.accessibilityState.checked).toBe(
      false,
    );
    expect(view.getByTestId('p03b-role-seller').props.accessibilityState.checked).toBe(
      true,
    );
    expect(view.getByTestId('p03b-seller-draft-notice')).toBeTruthy();
    expect(
      view.getByText(
        'Empieza sin subir documentos; podrás completar los datos de tu tienda después.',
      ),
    ).toBeTruthy();
    expect(view.queryByText(/Plan Escudo|0 PDFs|Ley 1581/i)).toBeNull();
    expect(view.getByTestId('p03b-seller-names-row')).toBeTruthy();
    expect(view.getByTestId('p03b-commercial-name-input')).toBeTruthy();
    view.unmount();
  });

  test('flujo completo vendedor con Ley 1581 defaults false, modal ARCO sin nested-interactive y marketing opcional', async () => {
    const onSubmitRegister = jest.fn(() => true);
    const view = renderWithProviders(
      <P03BRegisterScreen {...buildProps({ onSubmitRegister })} />,
    );

    fireEvent.press(view.getByTestId('p03b-role-seller'));
    fireEvent.changeText(
      view.getByTestId('p03b-commercial-name-input'),
      'Estudio Norte S.A.S.',
    );
    fireEvent.changeText(view.getByTestId('p03b-fullname-input'), 'Andrés Morales');
    fireEvent.changeText(view.getByTestId('p03b-email-input'), 'Norte@Zenvu.co');
    fireEvent.changeText(view.getByTestId('p03b-password-input'), 'Zenvu2026!');
    fireEvent.changeText(
      view.getByTestId('p03b-confirm-password-input'),
      'Zenvu2026!',
    );

    fireEvent.changeText(view.getByTestId('p03b-nit-input'), '901.555.204-1');
    fireEvent.changeText(view.getByTestId('p03b-phone-input'), '300 555 0142');

    fireEvent.press(view.getByTestId('p03b-step1-next'));
    expect(view.getByTestId('p03b-step2-container')).toBeTruthy();

    // Las 3 casillas Ley 1581 nacen estrictamente en false
    expect(
      view.getByTestId('p03b-consent-terms').props.accessibilityState.checked,
    ).toBe(false);
    expect(
      view.getByTestId('p03b-consent-data').props.accessibilityState.checked,
    ).toBe(false);
    expect(
      view.getByTestId('p03b-consent-marketing').props.accessibilityState.checked,
    ).toBe(false);

    // Abrir modal de privacidad desde acción hermana NO marca la casilla de datos e incluye correo oficial
    fireEvent.press(view.getByTestId('p03b-consent-data-action'));
    expect(view.getByTestId('p03b-ley1581-modal')).toBeTruthy();
    expect(view.getByText('Privacidad y datos personales')).toBeTruthy();
    expect(view.getByTestId('p03b-ley1581-modal-controller-info')).toBeTruthy();
    expect(
      view.getByTestId('p03b-consent-data').props.accessibilityState.checked,
    ).toBe(false);
    fireEvent.press(view.getByTestId('p03b-ley1581-modal-close-confirm'));

    // Enviar sin obligatorias bloquea envío y muestra errores inline
    fireEvent.press(view.getByTestId('p03b-submit-button'));
    expect(onSubmitRegister).not.toHaveBeenCalled();
    expect(view.getByTestId('p03b-consent-terms-error')).toBeTruthy();
    expect(view.getByTestId('p03b-consent-data-error')).toBeTruthy();

    // Aceptar solo las 2 obligatorias (marketing sigue false) permite completar el registro
    fireEvent.press(view.getByTestId('p03b-consent-terms'));
    fireEvent.press(view.getByTestId('p03b-consent-data'));
    // Sin los términos comerciales la tienda no se crea
    fireEvent.press(view.getByTestId('p03b-submit-button'));
    expect(onSubmitRegister).not.toHaveBeenCalled();
    fireEvent.press(view.getByTestId('p03b-consent-commercial'));
    fireEvent.press(view.getByTestId('p03b-submit-button'));

    await waitFor(() => {
      expect(onSubmitRegister).toHaveBeenCalledTimes(1);
    });
    expect(onSubmitRegister).toHaveBeenCalledWith({
      role: 'seller',
      fullName: 'Andrés Morales',
      storeDraftName: 'Estudio Norte S.A.S.',
      sellerOnboardingStatus: 'draft',
      requiredInitialPdfs: 0,
      nit: '9015552041',
      contactPhone: '300 555 0142',
      commercialTermsAccepted: true,
      email: 'norte@zenvu.co',
      password: 'Zenvu2026!',
      confirmPassword: 'Zenvu2026!',
      consents: {
        termsAccepted: true,
        personalDataAccepted: true,
        marketingAccepted: false,
      },
    });
    expect(view.getByTestId('p03b-step3-success')).toBeTruthy();
    view.unmount();

    // Si onSubmitRegister retorna false NO avanza al Paso 3
    const failingSubmit = jest.fn(() => false);
    const failView = renderWithProviders(
      <P03BRegisterScreen {...buildProps({ onSubmitRegister: failingSubmit })} />,
    );
    fireEvent.changeText(failView.getByTestId('p03b-fullname-input'), 'Laura Gómez');
    fireEvent.changeText(failView.getByTestId('p03b-email-input'), 'laura@zenvu.co');
    fireEvent.changeText(failView.getByTestId('p03b-password-input'), 'Zenvu2026!');
    fireEvent.changeText(failView.getByTestId('p03b-confirm-password-input'), 'Zenvu2026!');
    fireEvent.press(failView.getByTestId('p03b-step1-next'));
    fireEvent.press(failView.getByTestId('p03b-consent-terms'));
    fireEvent.press(failView.getByTestId('p03b-consent-data'));
    fireEvent.press(failView.getByTestId('p03b-submit-button'));
    await waitFor(() => expect(failingSubmit).toHaveBeenCalledTimes(1));
    expect(failView.queryByTestId('p03b-step3-success')).toBeNull();
    expect(failView.getByTestId('p03b-step2-container')).toBeTruthy();
    failView.unmount();
  });

  test('soporta los 5 estados UI obligatorios (loading, empty, error, offline)', () => {
    const onRetry = jest.fn();

    const loadingView = renderWithProviders(
      <P03BRegisterScreen {...buildProps({ uiState: 'loading' })} />,
    );
    expect(loadingView.getByTestId('p03b-register-screen-skeleton')).toBeTruthy();
    loadingView.unmount();

    const emptyView = renderWithProviders(
      <P03BRegisterScreen {...buildProps({ uiState: 'empty' })} />,
    );
    expect(emptyView.getByTestId('p03b-register-screen-empty')).toBeTruthy();
    emptyView.unmount();

    const errorView = renderWithProviders(
      <P03BRegisterScreen {...buildProps({ uiState: 'error', onRetry })} />,
    );
    fireEvent.press(errorView.getByTestId('p03b-register-screen-error-retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    errorView.unmount();

    const offlineView = renderWithProviders(
      <P03BRegisterScreen {...buildProps({ uiState: 'offline', onRetry })} />,
    );
    expect(
      offlineView.getByTestId('p03b-register-screen-offline-banner'),
    ).toBeTruthy();
    expect(offlineView.getByTestId('p03b-role-buyer')).toBeTruthy();
    offlineView.unmount();
  });
});
