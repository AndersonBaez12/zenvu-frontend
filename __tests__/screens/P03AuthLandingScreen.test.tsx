import { act, fireEvent, render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { P03AuthLandingScreen } from '../../src/screens/p03-auth-landing';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { P03AuthLandingScreenProps } from '../../src/types/navigation';

function renderWithProviders(
  ui: ReactElement,
  highContrast = false,
) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode="light"
        initialAccessibility={highContrast ? { highContrast: true } : undefined}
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
  overrides?: Partial<P03AuthLandingScreenProps>,
): P03AuthLandingScreenProps {
  return {
    uiState: 'ideal',
    onContinueToLogin: jest.fn(),
    onContinueToRegister: jest.fn(),
    onContinueToRecovery: jest.fn(),
    onContinueAsGuest: jest.fn(),
    onSignOutPreview: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

describe('P03AuthLandingScreen (Puerta de acceso aislada)', () => {
  beforeEach(() => {
    setViewport(390, 844);
  });

  test('renderiza móvil y split desktop con 0 BottomDock, acciones y modal sólido de condiciones', () => {
    const props = buildProps({
      returnContextLabel: 'Para comprar Laptop Gaming Z15',
    });

    const mobileView = renderWithProviders(<P03AuthLandingScreen {...props} />);
    expect(mobileView.getByTestId('p03-auth-landing-screen-mobile-header')).toBeTruthy();
    expect(mobileView.queryByTestId('zenvu-bottom-dock')).toBeNull();
    expect(mobileView.queryByTestId('zenvu-search-bar')).toBeNull();
    expect(mobileView.getByText('Pasa, estás')).toBeTruthy();
    expect(
      mobileView.getByText(
        'Tecnología escogida para ti, y un lugar para tu tienda.',
      ),
    ).toBeTruthy();
    expect(mobileView.getByText('Términos y privacidad')).toBeTruthy();
    expect(mobileView.queryByText(/respaldo legal|Ley 1581|Plan Escudo/i)).toBeNull();
    expect(mobileView.getByTestId('p03-return-context')).toBeTruthy();

    fireEvent.press(mobileView.getByTestId('p03-login-cta'));
    expect(props.onContinueToLogin).toHaveBeenCalledTimes(1);

    fireEvent.press(mobileView.getByTestId('p03-register-cta'));
    expect(props.onContinueToRegister).toHaveBeenCalledTimes(1);

    fireEvent.press(mobileView.getByTestId('p03-recovery-cta'));
    expect(props.onContinueToRecovery).toHaveBeenCalledTimes(1);

    fireEvent.press(mobileView.getByTestId('p03-guest-cta'));
    expect(props.onContinueAsGuest).toHaveBeenCalledTimes(1);

    // Modal de condiciones de uso nace cerrado y abre en 1 clic
    expect(mobileView.queryByTestId('p03-terms-modal')).toBeNull();
    fireEvent.press(mobileView.getByTestId('p03-terms-trigger'));
    expect(mobileView.getByTestId('p03-terms-modal')).toBeTruthy();
    fireEvent.press(mobileView.getByTestId('p03-terms-modal-accept'));
    mobileView.unmount();

    // Desktop 1280x800 muestra split editorial limpio y 0 BottomDock
    setViewport(1280, 800);
    const desktopView = renderWithProviders(
      <P03AuthLandingScreen
        {...buildProps({
          activeSession: {
            sessionId: 'ram-1',
            role: 'seller',
            displayName: 'Taller Norte',
            maskedEmail: 't***@zenvu.co',
            sellerOnboardingStatus: 'draft',
            requiredInitialPdfs: 0,
            isDemoSession: true,
            authenticatedAtIso: '2026-12-06T12:00:00.000Z',
          },
        })}
      />,
    );
    expect(
      desktopView.getByTestId('p03-auth-landing-screen-split-layout'),
    ).toBeTruthy();
    expect(desktopView.getByText('Compra con calma o gestiona tu tienda')).toBeTruthy();
    expect(desktopView.getByTestId('p03-active-session')).toBeTruthy();
    expect(desktopView.queryByTestId('zenvu-bottom-dock')).toBeNull();
    desktopView.unmount();
  });

  test('soporta los 5 estados UI obligatorios (loading, empty, error, offline)', () => {
    const onRetry = jest.fn();
    const onContinueAsGuest = jest.fn();

    const loadingView = renderWithProviders(
      <P03AuthLandingScreen {...buildProps({ uiState: 'loading' })} />,
    );
    expect(loadingView.getByTestId('p03-auth-landing-screen-skeleton')).toBeTruthy();
    loadingView.unmount();

    const emptyView = renderWithProviders(
      <P03AuthLandingScreen
        {...buildProps({ uiState: 'empty', onContinueAsGuest })}
      />,
    );
    expect(emptyView.getByTestId('p03-auth-landing-screen-empty')).toBeTruthy();
    fireEvent.press(emptyView.getByText('Volver al inicio'));
    expect(onContinueAsGuest).toHaveBeenCalledTimes(1);
    emptyView.unmount();

    const errorView = renderWithProviders(
      <P03AuthLandingScreen {...buildProps({ uiState: 'error', onRetry })} />,
    );
    expect(errorView.getByTestId('p03-auth-landing-screen-error')).toBeTruthy();
    fireEvent.press(errorView.getByTestId('p03-auth-landing-screen-error-retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    errorView.unmount();

    const onContinueToLogin = jest.fn();
    const offlineView = renderWithProviders(
      <P03AuthLandingScreen
        {...buildProps({ uiState: 'offline', onRetry, onContinueToLogin })}
      />,
    );
    expect(
      offlineView.getByTestId('p03-auth-landing-screen-offline-banner'),
    ).toBeTruthy();
    fireEvent.press(offlineView.getByTestId('p03-login-cta'));
    expect(onContinueToLogin).not.toHaveBeenCalled();
    offlineView.unmount();
  });
});
