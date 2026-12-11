import { act, fireEvent, render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { AuthBrandLockup, AuthSplitShell } from '../../src/components/auth';
import { AuthPreviewRouter } from '../../src/preview/AuthPreviewRouter';
import { PreviewSwitcher } from '../../src/preview/PreviewSwitcher';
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

function setViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

describe('PreviewSwitcher y AuthPreviewRouter (Integración Fase 4)', () => {
  beforeEach(() => {
    setViewport(390, 844);
  });

  test('PreviewSwitcher permanece oculto en p01-home y se ubica abajo a la derecha en Auth móvil', () => {
    const p01View = renderWithProviders(
      <PreviewSwitcher
        activeScreen="p01-home"
        uiState="ideal"
        selectedProductId="prod-laptop-z15"
        onSelectScreen={jest.fn()}
        onSelectUiState={jest.fn()}
        onSelectDemoProduct={jest.fn()}
      />,
    );
    expect(p01View.queryByTestId('preview-switcher-trigger')).toBeNull();
    p01View.unmount();

    const authMobileView = renderWithProviders(
      <PreviewSwitcher
        activeScreen="p03a-login"
        uiState="ideal"
        selectedProductId="prod-laptop-z15"
        onSelectScreen={jest.fn()}
        onSelectUiState={jest.fn()}
        onSelectDemoProduct={jest.fn()}
      />,
    );
    const trigger = authMobileView.getByTestId('preview-switcher-trigger');
    const flatStyle = StyleSheet.flatten(trigger.props.style);
    expect(flatStyle.bottom).toBeGreaterThanOrEqual(12);
    expect(flatStyle.right).toBe(12);
    expect(flatStyle.top).toBeUndefined();
    authMobileView.unmount();
  });

  test('AuthPreviewRouter muestra emptyState en P04B sin solicitud previa en P04 y redirige a P04', () => {
    const onSelectScreen = jest.fn();
    const view = renderWithProviders(
      <AuthPreviewRouter
        activeScreen="p04b-reset-password"
        uiState="ideal"
        onSelectScreen={onSelectScreen}
        onExitAuth={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(view.getByTestId('p04b-reset-password-screen-empty')).toBeTruthy();
    fireEvent.press(view.getByText('Solicitar código'));
    expect(onSelectScreen).toHaveBeenCalledWith('p04-password-recovery');
    view.unmount();
  });

  test('AuthBrandLockup y AuthSplitShell móvil renderizan emblema oficial y hoja anclada a pantalla completa', () => {
    setViewport(390, 844);
    const lockupView = renderWithProviders(
      <AuthBrandLockup variant="hero" testID="test-brand-lockup" />,
    );
    expect(lockupView.getByTestId('test-brand-lockup')).toBeTruthy();
    expect(lockupView.getByText('Crafted for few')).toBeTruthy();
    lockupView.unmount();

    const shellView = renderWithProviders(
      <AuthSplitShell
        mobileLayout="anchored-sheet"
        brandLockupVariant="hero"
        onBack={jest.fn()}
      >
        <Text>Contenido en hoja anclada</Text>
      </AuthSplitShell>,
    );
    expect(shellView.getByTestId('auth-split-shell-mobile-hero')).toBeTruthy();
    expect(shellView.getByTestId('auth-split-shell-brand-lockup')).toBeTruthy();
    const sheetStyle = StyleSheet.flatten(
      shellView.getByTestId('auth-split-shell-card').props.style,
    );
    expect(sheetStyle.flexGrow).toBe(1);
    expect(sheetStyle.borderTopLeftRadius).toBe(32);
    expect(sheetStyle.borderBottomLeftRadius).toBe(0);
    shellView.unmount();
  });
});
