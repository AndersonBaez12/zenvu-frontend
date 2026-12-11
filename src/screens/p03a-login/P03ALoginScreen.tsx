import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AuthGreeting,
  AuthNoticeBanner,
  AuthSplitShell,
} from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import type {
  AuthBannerNotice,
  AuthSocialProvider,
  DemoRolePreset,
} from '../../types/auth';
import type { P03ALoginScreenProps } from '../../types/navigation';
import {
  AUTH_VALIDATION_MESSAGES,
  canSubmitAuthForm,
  normalizeEmail,
  validateEmail,
} from '../../utils/authValidation';
import { DemoRolePopover } from './components/DemoRolePopover';
import { LoginCardHeader, LoginFooterSlot } from './components/LoginCardHeader';
import { LoginFormFields } from './components/LoginFormFields';
import { SocialAuthRow } from './components/SocialAuthRow';

const PROVIDER_LABELS: Readonly<Record<AuthSocialProvider, string>> = {
  google: 'Google',
  apple: 'Apple',
  facebook: 'Facebook',
};

/**
 * P03A · Iniciar sesión (`src/screens/p03a-login/`).
 * - Móvil: medidor circular con la Z, titular centrado y formulario directo sobre el lienzo.
 * - `Recordarme` nace estrictamente en `false`.
 * - Cuentas de prueba vive al pie discreto (`testID="p03a-demo-trigger"`) -> `AccessibleModal` sólido.
 */
export function P03ALoginScreen({
  uiState,
  errorInfo,
  isSubmitting = false,
  initialEmail = '',
  activeSession,
  bannerNotice,
  onSubmitLogin,
  onSelectDemoPreset,
  onSocialLogin,
  onGoToRegister,
  onGoToRecovery,
  onSignOutPreview,
  onBack,
  onRetry,
}: P03ALoginScreenProps): React.JSX.Element {
  const responsive = useResponsive();

  const [email, setEmail] = useState<string>(initialEmail);
  const [password, setPassword] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [demoOpen, setDemoOpen] = useState<boolean>(false);
  const [localNotice, setLocalNotice] = useState<AuthBannerNotice | null>(null);
  const [localSubmitting, setLocalSubmitting] = useState<boolean>(false);

  const inFlightRef = useRef<boolean>(false);
  const prevSessionRef = useRef(activeSession);
  const submitting = isSubmitting || localSubmitting;
  const canSubmit = canSubmitAuthForm(submitting, uiState);
  const isSplitDesktop = responsive.width >= 1024;
  const isMobile = responsive.isMobileLayout;
  const activeNotice = localNotice ?? bannerNotice;

  useEffect(() => {
    setLocalNotice(null);
  }, [bannerNotice]);

  useEffect(() => {
    if (prevSessionRef.current !== activeSession && activeSession === null) {
      setPassword('');
    }
    prevSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => () => setPassword(''), []);

  const runGuarded = async (task: () => Promise<void> | void): Promise<void> => {
    if (!canSubmit || inFlightRef.current) return;
    inFlightRef.current = true;
    setLocalSubmitting(true);
    try {
      await task();
    } catch {
      setLocalNotice({
        tone: 'danger',
        title: 'No pudimos conectar',
        message: 'Revisa tu internet e intenta otra vez.',
      });
    } finally {
      inFlightRef.current = false;
      setLocalSubmitting(false);
    }
  };

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit || inFlightRef.current) return;

    const nextEmailError = validateEmail(email);
    const nextPasswordError =
      password.length === 0 ? AUTH_VALIDATION_MESSAGES.requiredPassword : null;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      setLocalNotice({
        tone: 'danger',
        title: 'Faltan datos',
        message: 'Escribe un correo válido y tu contraseña.',
      });
      return;
    }

    setLocalNotice(null);
    await runGuarded(async () => {
      const ok = await onSubmitLogin({
        email: normalizeEmail(email),
        password,
        rememberMe,
      });
      if (ok !== false) {
        setPassword('');
      }
    });
  };

  const handleSelectDemo = async (preset: DemoRolePreset): Promise<void> => {
    setLocalNotice(null);
    await runGuarded(() => onSelectDemoPreset(preset));
  };

  const handleSocialPress = async (provider: AuthSocialProvider): Promise<void> => {
    if (!canSubmit || inFlightRef.current) return;
    if (!onSocialLogin) {
      setLocalNotice({
        tone: 'info',
        title: `${PROVIDER_LABELS[provider]} aún no está activo`,
        message: 'Por ahora entra con tu correo y contraseña.',
      });
      return;
    }
    setLocalNotice(null);
    await runGuarded(() => onSocialLogin(provider));
  };

  const isShort = responsive.height < 640;
  const footerSlot = (
    <LoginFooterSlot
      canvas={isMobile}
      canSubmit={canSubmit}
      onGoToRegister={onGoToRegister}
      onOpenDemo={() => setDemoOpen(true)}
    />
  );
  const mobileFormContent = (
    <View style={styles.mobileBody}>
      <View style={isShort ? styles.greetingShort : styles.greeting}>
        <AuthGreeting
          testID="p03a-heading"
          line="Otra vez"
          lead="por "
          accent="aquí"
          subtitle="Qué bueno verte. Entra con tu correo y sigue donde ibas."
        />
      </View>
      <LoginCardHeader
        isMobile
        isSplitDesktop={isSplitDesktop}
        activeSession={activeSession}
        onSignOutPreview={onSignOutPreview}
      />
      {activeNotice ? (
        <AuthNoticeBanner notice={activeNotice} testID="p03a-notice-banner" />
      ) : null}
      <LoginFormFields
        email={email}
        password={password}
        rememberMe={rememberMe}
        emailError={emailError}
        passwordError={passwordError}
        submitting={submitting}
        canSubmit={canSubmit}
        onChangeEmail={(next) => {
          setEmail(next);
          if (emailError) setEmailError(null);
        }}
        onChangePassword={(next) => {
          setPassword(next);
          if (passwordError) setPasswordError(null);
        }}
        onChangeRememberMe={setRememberMe}
        onGoToRecovery={() => onGoToRecovery(email.trim() || undefined)}
        onSubmit={() => void handleSubmit()}
        dense={isShort}
        canvas
      />
      <SocialAuthRow
        canvas
        disabled={!canSubmit}
        onSelectProvider={(provider) => void handleSocialPress(provider)}
      />
      <View style={styles.footer}>{footerSlot}</View>
    </View>
  );

  return (
    <>
      <AuthSplitShell
        testID="p03a-login-screen"
        uiState={uiState}
        mobileLayout="anchored-sheet"
        showBrandInMobileHeader
        brandLockupVariant="compact"
        mobileCanvas
        headerTitle="Iniciar sesión"
        backLabel="Volver"
        onBack={onBack}
        onRetry={onRetry}
        skeletonVariant="login"
        editorialTitle="Qué bueno verte de nuevo"
        editorialSubtitle="Te llevamos directo a tu cuenta de comprador o a tu tienda."
        emptyState={{
          title: 'No pudimos abrir el inicio de sesión',
          description: 'Vuelve atrás e intenta de otra forma.',
          actionLabel: 'Volver',
          onAction: onBack,
        }}
        errorInfo={
          errorInfo ?? {
            title: 'No pudimos conectar',
            message: 'Revisa tu internet e intenta otra vez.',
          }
        }
        secondaryErrorLabel="Volver"
        onSecondaryErrorAction={onBack}
        offlineMessage="Sin conexión. No perderás lo que escribiste."
      >
        {isMobile ? mobileFormContent : (
          <>
            <LoginCardHeader
              isMobile={false}
              isSplitDesktop={isSplitDesktop}
              activeSession={activeSession}
              onSignOutPreview={onSignOutPreview}
            />
            {activeNotice ? (
              <AuthNoticeBanner notice={activeNotice} testID="p03a-notice-banner" />
            ) : null}
            <LoginFormFields
              email={email}
              password={password}
              rememberMe={rememberMe}
              emailError={emailError}
              passwordError={passwordError}
              submitting={submitting}
              canSubmit={canSubmit}
              onChangeEmail={(next) => {
                setEmail(next);
                if (emailError) setEmailError(null);
              }}
              onChangePassword={(next) => {
                setPassword(next);
                if (passwordError) setPasswordError(null);
              }}
              onChangeRememberMe={setRememberMe}
              onGoToRecovery={() => onGoToRecovery(email.trim() || undefined)}
              onSubmit={() => void handleSubmit()}
            />
            <SocialAuthRow
              disabled={!canSubmit}
              onSelectProvider={(provider) => void handleSocialPress(provider)}
            />
            {footerSlot}
          </>
        )}
      </AuthSplitShell>

      <DemoRolePopover
        visible={demoOpen}
        isSubmitting={submitting}
        onClose={() => setDemoOpen(false)}
        onSelectPreset={(preset) => void handleSelectDemo(preset)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  mobileBody: { flexGrow: 1, width: '100%' },
  greeting: { paddingTop: 24, paddingBottom: 24 },
  greetingShort: { paddingTop: 4, paddingBottom: 12 },
  footer: { width: '100%', marginTop: 'auto', paddingTop: 10 },
});
