import React, { useMemo, useState } from 'react';
import { P03AuthLandingScreen } from '../screens/p03-auth-landing';
import { P03ALoginScreen } from '../screens/p03a-login';
import { P03BRegisterScreen } from '../screens/p03b-register';
import { P04PasswordRecoveryScreen } from '../screens/p04-password-recovery';
import { P04BResetPasswordScreen } from '../screens/p04b-reset-password';
import { MockAuthService } from '../services/authService';
import type {
  AuthBannerNotice,
  AuthSessionPreview,
  DemoRolePreset,
  LoginPayload,
  RecoveryRequestConfirmation,
  RecoveryRequestPayload,
  RegisterPayload,
  RegistrationRole,
  ResetPasswordPayload,
} from '../types/auth';
import type { PreviewScreenId } from '../types/navigation';
import type { UiAsyncState } from '../types/ui';

export interface AuthPreviewRouterProps {
  readonly activeScreen: PreviewScreenId;
  readonly uiState: UiAsyncState;
  readonly returnContextLabel?: string;
  readonly onSelectScreen: (screen: PreviewScreenId) => void;
  readonly onExitAuth: () => void;
  readonly onRetry: () => void;
  /** Entra al panel del rol que acaba de iniciar sesión. */
  readonly onSignedIn?: (role: AuthSessionPreview['role']) => void;
}

/**
 * Orquestador volátil en RAM para las 5 pantallas aisladas de Fase 4 (P03–P04B).
 * INVARIANTE DE SEGURIDAD: 0 escrituras en AsyncStorage, localStorage o sessionStorage,
 * y limpieza explícita de estado de recuperación al salir o cerrar sesión.
 */
export function AuthPreviewRouter({
  activeScreen,
  uiState,
  returnContextLabel,
  onSelectScreen,
  onExitAuth,
  onRetry,
  onSignedIn,
}: AuthPreviewRouterProps): React.JSX.Element {
  const authService = useMemo(() => new MockAuthService(), []);

  const [authSession, setAuthSession] = useState<AuthSessionPreview | null>(null);
  const [preferredRole, setPreferredRole] = useState<RegistrationRole>('buyer');
  const [prefillEmail, setPrefillEmail] = useState<string>('');
  const [recoveryConfirmation, setRecoveryConfirmation] =
    useState<RecoveryRequestConfirmation | null>(null);
  const [resetSessionId, setResetSessionId] = useState<string | null>(null);
  const [resetCompleted, setResetCompleted] = useState<boolean>(false);
  const [bannerNotice, setBannerNotice] = useState<AuthBannerNotice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const clearRecoveryRamState = (): void => {
    setPrefillEmail('');
    setRecoveryConfirmation(null);
    setResetSessionId(null);
    setResetCompleted(false);
  };

  const navigate = (nextScreen: PreviewScreenId): void => {
    setBannerNotice(null);
    onSelectScreen(nextScreen);
  };

  const handleLogin = async (payload: LoginPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const res = await authService.login(payload);
      if (res.ok) {
        setAuthSession(res.data);
        setBannerNotice({
          tone: 'success',
          title: 'Sesión iniciada',
          message: `Bienvenido, ${res.data.displayName}.`,
        });
        onSignedIn?.(res.data.role);
        return true;
      }
      setBannerNotice({
        tone: 'danger',
        title: 'No pudimos iniciar sesión',
        message: res.error.message,
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoPreset = async (preset: DemoRolePreset): Promise<void> => {
    setIsSubmitting(true);
    try {
      const res = await authService.loginWithDemoPreset(preset);
      if (res.ok) {
        setAuthSession(res.data);
        setBannerNotice({
          tone: 'success',
          title: 'Cuenta activa',
          message:
            res.data.role === 'seller'
              ? `${res.data.displayName} · Tienda en revisión.`
              : `${res.data.displayName} · Sesión iniciada.`,
        });
        onSignedIn?.(res.data.role);
      } else {
        setBannerNotice({
          tone: 'danger',
          title: 'No pudimos iniciar sesión',
          message: res.error.message,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (payload: RegisterPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const res = await authService.register(payload);
      if (res.ok) {
        setAuthSession(res.data);
        setBannerNotice({
          tone: 'success',
          title: 'Cuenta creada',
          message:
            res.data.role === 'seller'
              ? `${res.data.displayName} quedó en revisión.`
              : `Bienvenido, ${res.data.displayName}.`,
        });
        return true;
      }
      setBannerNotice({
        tone: 'danger',
        title: 'Revisa los datos de registro',
        message: res.error.message,
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestRecovery = async (
    payload: RecoveryRequestPayload,
  ): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const res = await authService.requestPasswordRecovery(payload);
      if (res.ok) {
        setPrefillEmail(payload.email);
        setRecoveryConfirmation(res.data);
        setResetSessionId(null);
        setResetCompleted(false);
        setBannerNotice(null);
        onSelectScreen('p04b-reset-password');
        return true;
      }
      setBannerNotice({
        tone: 'danger',
        title: 'Verifica el correo ingresado',
        message: res.error.message,
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async (email: string): Promise<boolean> => {
    const target = email || prefillEmail;
    if (!target) return false;
    setResetSessionId(null);
    setBannerNotice(null);
    const res = await authService.requestPasswordRecovery({ email: target });
    if (res.ok) {
      setRecoveryConfirmation(res.data);
      return true;
    }
    setBannerNotice({ tone: 'danger', title: 'No pudimos reenviar el código', message: res.error.message });
    return false;
  };

  const handleResetPassword = async (payload: ResetPasswordPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      let activeSessionId = resetSessionId;
      if (payload.otpCode) {
        const otpRes = await authService.verifyRecoveryOtp({ email: payload.email, otpCode: payload.otpCode });
        if (!otpRes.ok) {
          setResetSessionId(null);
          setBannerNotice({ tone: 'danger', title: 'Código no válido', message: otpRes.error.message });
          return false;
        }
        activeSessionId = otpRes.data.resetSessionId;
        setResetSessionId(activeSessionId);
      }

      const res = await authService.resetPassword({
        ...payload,
        resetSessionId: activeSessionId ?? payload.resetSessionId,
      });
      if (res.ok) {
        clearRecoveryRamState();
        setResetCompleted(true);
        setBannerNotice(null);
        return true;
      }
      setResetSessionId(null);
      setBannerNotice({ tone: 'danger', title: 'No pudimos actualizar la clave', message: res.error.message });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async (): Promise<void> => {
    await authService.signOut();
    setAuthSession(null);
    clearRecoveryRamState();
    setBannerNotice(null);
  };

  if (activeScreen === 'p03a-login') {
    return (
      <P03ALoginScreen
        uiState={uiState}
        isSubmitting={isSubmitting}
        initialEmail={prefillEmail}
        activeSession={authSession}
        bannerNotice={bannerNotice}
        onSubmitLogin={handleLogin}
        onSelectDemoPreset={handleDemoPreset}
        onGoToRegister={() => navigate('p03b-register')}
        onGoToRecovery={(emailDraft) => {
          if (emailDraft) setPrefillEmail(emailDraft);
          navigate('p04-password-recovery');
        }}
        onSignOutPreview={() => void handleSignOut()}
        onBack={() => navigate('p03-auth-landing')}
        onRetry={onRetry}
      />
    );
  }

  if (activeScreen === 'p03b-register') {
    return (
      <P03BRegisterScreen
        uiState={uiState}
        isSubmitting={isSubmitting}
        initialRole={preferredRole}
        activeSession={authSession}
        bannerNotice={bannerNotice}
        onSubmitRegister={handleRegister}
        onGoToLogin={() => navigate('p03a-login')}
        onBack={() => navigate('p03-auth-landing')}
        onRetry={onRetry}
      />
    );
  }

  if (activeScreen === 'p04-password-recovery') {
    return (
      <P04PasswordRecoveryScreen
        uiState={uiState}
        isSubmitting={isSubmitting}
        initialEmail={prefillEmail}
        recoveryConfirmation={recoveryConfirmation}
        bannerNotice={bannerNotice}
        onRequestRecovery={handleRequestRecovery}
        onResendOtp={handleResendOtp}
        onGoToLogin={() => navigate('p03a-login')}
        onBack={() => navigate('p03a-login')}
        onRetry={onRetry}
      />
    );
  }

  if (activeScreen === 'p04b-reset-password') {
    const hasActiveRecovery =
      Boolean(prefillEmail) ||
      Boolean(recoveryConfirmation) ||
      Boolean(resetSessionId) ||
      resetCompleted;
    const effectiveP04BUiState: UiAsyncState =
      uiState === 'ideal' && !hasActiveRecovery ? 'empty' : uiState;

    return (
      <P04BResetPasswordScreen
        uiState={effectiveP04BUiState}
        isSubmitting={isSubmitting}
        email={prefillEmail || undefined}
        maskedEmail={recoveryConfirmation?.maskedEmail}
        resetSessionId={resetSessionId}
        isCompleted={resetCompleted}
        bannerNotice={bannerNotice}
        onSubmitReset={handleResetPassword}
        onResendOtp={handleResendOtp}
        onRequestNewCode={() => {
          clearRecoveryRamState();
          navigate('p04-password-recovery');
        }}
        onGoToLogin={() => {
          clearRecoveryRamState();
          navigate('p03a-login');
        }}
        onBack={() => {
          clearRecoveryRamState();
          navigate('p04-password-recovery');
        }}
        onRetry={onRetry}
      />
    );
  }

  return (
    <P03AuthLandingScreen
      uiState={uiState}
      activeSession={authSession}
      returnContextLabel={returnContextLabel}
      onContinueToLogin={() => navigate('p03a-login')}
      onContinueToRegister={(nextRole) => {
        if (nextRole) setPreferredRole(nextRole);
        navigate('p03b-register');
      }}
      onContinueToRecovery={() => navigate('p04-password-recovery')}
      onContinueAsGuest={onExitAuth}
      onSignOutPreview={() => void handleSignOut()}
      onBack={onExitAuth}
      onRetry={onRetry}
    />
  );
}
