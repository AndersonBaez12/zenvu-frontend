import { act, fireEvent, render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  AuthCheckbox,
  AuthIcon,
  AuthOtpInput,
  AuthSplitShell,
  AuthStepper,
  AuthTextField,
  PasswordStrengthMeter,
  type AuthIconName,
} from '../../src/components/auth';
import { ThemeProvider } from '../../src/theme/ThemeContext';
import type { AccessibilitySettings, ThemeMode } from '../../src/types/ui';

function renderWithProviders(
  ui: ReactElement,
  options?: {
    readonly initialThemeMode?: ThemeMode;
    readonly initialAccessibility?: Partial<AccessibilitySettings>;
  },
) {
  return render(
    <SafeAreaProvider>
      <ThemeProvider
        initialThemeMode={options?.initialThemeMode ?? 'light'}
        initialAccessibility={options?.initialAccessibility}
        disablePersistence
      >
        {ui}
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

function setTestViewport(width: number, height: number): void {
  act(() => {
    Dimensions.set({
      window: { width, height, scale: 1, fontScale: 1 },
      screen: { width, height, scale: 1, fontScale: 1 },
    });
  });
}

describe('Primitivos UI compartidos de Autenticación (Fase 4)', () => {
  beforeEach(() => {
    setTestViewport(390, 844);
  });

  test('AuthSplitShell renderiza móvil (390px) y split desktop (1280px) con 0 BottomDock y los 5 estados UI', () => {
    const onBack = jest.fn();
    const onRetry = jest.fn();

    // Móvil 390px: cabecera 3 zonas, 1 columna, sin panel editorial ni BottomDock
    setTestViewport(390, 844);
    const mobileView = renderWithProviders(
      <AuthSplitShell
        headerTitle="Iniciar sesión"
        cardTitle="Iniciar sesión"
        onBack={onBack}
        onRetry={onRetry}
      >
        <Text>Formulario de acceso</Text>
      </AuthSplitShell>,
    );
    expect(mobileView.getByTestId('auth-split-shell-mobile-header')).toBeTruthy();
    expect(mobileView.getByTestId('auth-split-shell-single-layout')).toBeTruthy();
    expect(mobileView.queryByTestId('auth-split-shell-editorial-panel')).toBeNull();
    expect(mobileView.queryByTestId('zenvu-bottom-dock')).toBeNull();
    expect(mobileView.queryByTestId('zenvu-search-bar')).toBeNull();

    fireEvent.press(mobileView.getByTestId('auth-split-shell-back'));
    expect(onBack).toHaveBeenCalledTimes(1);

    fireEvent.press(mobileView.getByTestId('auth-split-shell-a11y-trigger'));
    expect(mobileView.getByTestId('auth-split-shell-a11y-popover')).toBeTruthy();
    mobileView.unmount();

    // Escritorio 1280px: topbar única + split 2 columnas limpio (cero viñetas burocráticas) + 0 BottomDock
    setTestViewport(1280, 800);
    const desktopView = renderWithProviders(
      <AuthSplitShell
        headerTitle="Iniciar sesión"
        cardTitle="Iniciar sesión"
        onBack={onBack}
        onRetry={onRetry}
      >
        <Text>Formulario desktop</Text>
      </AuthSplitShell>,
    );
    expect(desktopView.getByTestId('auth-split-shell-desktop-header')).toBeTruthy();
    expect(desktopView.getByTestId('auth-split-shell-split-layout')).toBeTruthy();
    expect(desktopView.getByTestId('auth-split-shell-editorial-panel')).toBeTruthy();
    expect(desktopView.getByText('Crafted for few')).toBeTruthy();
    expect(desktopView.getByText('Compra con calma o gestiona tu tienda')).toBeTruthy();
    expect(desktopView.queryByText(/Ley 1581/i)).toBeNull();
    expect(desktopView.queryByText(/Plan Escudo/i)).toBeNull();
    expect(desktopView.queryByTestId('zenvu-bottom-dock')).toBeNull();
    desktopView.unmount();

    // Alto contraste desktop oculta foto de fondo del panel editorial (>= 7:1)
    const hcDesktop = renderWithProviders(
      <AuthSplitShell onBack={onBack}>
        <Text>Alto contraste</Text>
      </AuthSplitShell>,
      { initialAccessibility: { highContrast: true } },
    );
    expect(
      hcDesktop.queryByTestId('auth-split-shell-editorial-panel-backdrop-photo'),
    ).toBeNull();
    hcDesktop.unmount();

    // Estados loading, empty, error y offline garantizan un único <h1> accesible
    const loadingView = renderWithProviders(
      <AuthSplitShell uiState="loading" skeletonVariant="reset" onBack={onBack}>
        <Text>Oculto en carga</Text>
      </AuthSplitShell>,
    );
    expect(loadingView.getByTestId('auth-split-shell-skeleton')).toBeTruthy();
    expect(loadingView.getByTestId('auth-split-shell-state-heading')).toBeTruthy();
    loadingView.unmount();

    // En 320px AuthSkeleton reset usa cuadrícula 3+3 (CLS = 0)
    setTestViewport(320, 568);
    const compactSkeleton = renderWithProviders(
      <AuthSplitShell uiState="loading" skeletonVariant="reset" onBack={onBack}>
        <Text>Oculto</Text>
      </AuthSplitShell>,
    );
    expect(
      compactSkeleton.getByTestId('auth-split-shell-skeleton-otp-grid-3x2'),
    ).toBeTruthy();
    compactSkeleton.unmount();
    setTestViewport(1280, 800);

    const emptyView = renderWithProviders(
      <AuthSplitShell
        uiState="empty"
        emptyState={{ title: 'Sin sesión activa', description: 'Solicita un código primero.', actionLabel: 'Solicitar código', onAction: onRetry }}
        onBack={onBack}
      >
        <Text>Oculto en vacío</Text>
      </AuthSplitShell>,
    );
    expect(emptyView.getByTestId('auth-split-shell-empty')).toBeTruthy();
    expect(emptyView.getByTestId('auth-split-shell-state-heading')).toBeTruthy();
    fireEvent.press(emptyView.getByText('Solicitar código'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    emptyView.unmount();

    const errorView = renderWithProviders(
      <AuthSplitShell
        uiState="error"
        errorInfo={{ title: 'No pudimos conectar', message: 'Inténtalo de nuevo.' }}
        onBack={onBack}
        onRetry={onRetry}
      >
        <Text>Oculto en error</Text>
      </AuthSplitShell>,
    );
    expect(errorView.getByTestId('auth-split-shell-error')).toBeTruthy();
    expect(errorView.getByTestId('auth-split-shell-state-heading')).toBeTruthy();
    fireEvent.press(errorView.getByTestId('auth-split-shell-error-retry'));
    expect(onRetry).toHaveBeenCalledTimes(2);
    errorView.unmount();

    const offlineView = renderWithProviders(
      <AuthSplitShell uiState="offline" onBack={onBack} onRetry={onRetry}>
        <Text>Contenido preservado offline</Text>
      </AuthSplitShell>,
    );
    expect(offlineView.getByTestId('auth-split-shell-offline-banner')).toBeTruthy();
    expect(offlineView.getByText('Contenido preservado offline')).toBeTruthy();
    fireEvent.press(
      offlineView.getByTestId('auth-split-shell-offline-banner-retry'),
    );
    expect(onRetry).toHaveBeenCalledTimes(3);
    offlineView.unmount();
  });

  test('AuthTextField aplica fontSize >= 16, vincula aria-describedby/aria-invalid y alterna contraseña', () => {
    const onChangeText = jest.fn();
    const view = renderWithProviders(
      <AuthTextField
        testID="pwd-field"
        label="Contraseña"
        value="Zenvu2026"
        onChangeText={onChangeText}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        error="La contraseña no cumple el formato."
      />,
    );

    const input = view.getByTestId('pwd-field');
    const errorNode = view.getByTestId('pwd-field-error');
    const flatStyle = StyleSheet.flatten(input.props.style);

    expect(flatStyle.fontSize).toBeGreaterThanOrEqual(16);
    expect(input.props.secureTextEntry).toBe(true);
    expect(input.props['aria-invalid']).toBe('true');
    expect(input.props['aria-describedby']).toContain(errorNode.props.nativeID);

    const toggle = view.getByTestId('pwd-field-password-toggle');
    expect(toggle.props.accessibilityLabel).toBe('Mostrar contraseña');
    fireEvent.press(toggle);
    expect(view.getByTestId('pwd-field').props.secureTextEntry).toBe(false);
    expect(
      view.getByTestId('pwd-field-password-toggle').props.accessibilityLabel,
    ).toBe('Ocultar contraseña');
  });

  test('AuthCheckbox evita nested-interactive y separa el toggle de la acción legal', () => {
    const onChange = jest.fn();
    const onActionPress = jest.fn();

    const view = renderWithProviders(
      <AuthCheckbox
        testID="ley1581-box"
        checked={false}
        onChange={onChange}
        label="Autorizo el tratamiento de datos personales (Ley 1581)."
        actionLabel="Ver política"
        onActionPress={onActionPress}
        error="Debes autorizar el tratamiento de datos personales."
      />,
    );

    const wrapper = view.getByTestId('ley1581-box-wrapper');
    expect(wrapper.props.accessibilityRole).toBeUndefined();

    const checkbox = view.getByTestId('ley1581-box');
    const errorNode = view.getByTestId('ley1581-box-error');
    expect(checkbox.props.accessibilityRole).toBe('checkbox');
    expect(checkbox.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });
    expect(checkbox.props['aria-invalid']).toBe('true');
    expect(checkbox.props['aria-describedby']).toBe(errorNode.props.nativeID);

    // Pulsar acción secundaria NO alterna el checkbox
    fireEvent.press(view.getByTestId('ley1581-box-action'));
    expect(onActionPress).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.press(checkbox);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  test('AuthOtpInput soporta pegado rápido de 6 dígitos, aria-invalid y layout 3+3 en 320px', () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();

    // En 390px usa 1 fila de 6 celdas
    setTestViewport(390, 844);
    const standardView = renderWithProviders(
      <AuthOtpInput
        testID="otp-input"
        value=""
        onChange={onChange}
        onComplete={onComplete}
        error="Ingresa el código OTP de 6 dígitos numéricos."
      />,
    );
    expect(standardView.getByTestId('otp-input-row-single')).toBeTruthy();

    const firstCell = standardView.getByTestId('otp-input-cell-0');
    const errorNode = standardView.getByTestId('otp-input-error');
    expect(firstCell.props['aria-invalid']).toBe('true');
    expect(firstCell.props['aria-describedby']).toBe(errorNode.props.nativeID);

    // Pegado rápido con guion
    fireEvent.changeText(firstCell, '482-910');
    expect(onChange).toHaveBeenCalledWith('482910');
    expect(onComplete).toHaveBeenCalledWith('482910');
    standardView.unmount();

    // Editar una celda ya ocupada reemplaza solo ese dígito sin borrar las celdas 2..5
    const onReplace = jest.fn();
    const populatedView = renderWithProviders(
      <AuthOtpInput testID="otp-edit" value="482910" onChange={onReplace} />,
    );
    fireEvent.changeText(populatedView.getByTestId('otp-edit-cell-1'), '89');
    expect(onReplace).toHaveBeenCalledWith('492910');
    populatedView.unmount();

    // En 320px degrada automáticamente a cuadrícula 3+3
    setTestViewport(320, 568);
    const compactView = renderWithProviders(
      <AuthOtpInput testID="otp-compact" value="123456" onChange={jest.fn()} />,
    );
    expect(compactView.getByTestId('otp-compact-grid-3x2')).toBeTruthy();
    expect(compactView.queryByTestId('otp-compact-row-single')).toBeNull();
    compactView.unmount();
  });

  test('AuthStepper y PasswordStrengthMeter exponen semántica accesible y renderizan los 11 AuthIcons', () => {
    setTestViewport(390, 844);
    const stepperView = renderWithProviders(<AuthStepper currentStep={2} />);
    expect(stepperView.getByText('Datos')).toBeTruthy();
    expect(stepperView.getByText('Confirmar')).toBeTruthy();
    expect(stepperView.getByText('Listo')).toBeTruthy();
    expect(stepperView.getByTestId('auth-stepper-step-2').props['aria-current']).toBe(
      'step',
    );
    expect(
      stepperView.getByTestId('auth-stepper-step-1').props['aria-current'],
    ).toBeUndefined();
    stepperView.unmount();

    setTestViewport(320, 568);
    const compactStepper = renderWithProviders(<AuthStepper currentStep={1} />);
    expect(compactStepper.getByText('Paso 1 de 3 · Datos')).toBeTruthy();
    compactStepper.unmount();

    const meterView = renderWithProviders(
      <PasswordStrengthMeter password="Zenvu2026!" showChecklist />,
    );
    expect(meterView.getByText('Seguridad: Muy fuerte')).toBeTruthy();
    expect(
      meterView.getByTestId('password-strength-meter-status').props['aria-live'],
    ).toBe('polite');
    expect(
      meterView.getByTestId('password-strength-meter-checklist'),
    ).toBeTruthy();
    meterView.unmount();

    const allIcons: readonly AuthIconName[] = [
      'eye', 'eye-off', 'mail', 'store', 'key', 'user-check',
      'lock', 'google', 'apple', 'facebook', 'shield-check',
    ];
    const iconsView = renderWithProviders(
      <View>
        {allIcons.map((name) => (
          <AuthIcon key={name} name={name} color="#1B1B19" />
        ))}
      </View>,
    );
    expect(iconsView.toJSON()).toBeTruthy();
    iconsView.unmount();
  });
});
