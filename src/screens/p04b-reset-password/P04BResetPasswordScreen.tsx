import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import {
  AuthActionBarAlert,
  AuthGreeting,
  AuthNoticeBanner,
  AuthSplitShell,
  Button,
} from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import type { AuthBannerNotice } from '../../types/auth';
import type { P04BResetPasswordScreenProps } from '../../types/navigation';
import {
  canSubmitAuthForm,
  evaluatePasswordStrength,
  maskEmailAddress,
  normalizeEmail,
  validateEmail,
  validateOtpCode,
  validatePasswordConfirmation,
} from '../../utils/authValidation';
import { OtpVerificationBlock } from './components/OtpVerificationBlock';
import {
  ResetPasswordFields,
  ResetSuccessCard,
} from './components/ResetPasswordFields';

const INITIAL_RESEND_SECONDS = 45;
const NEXT_RESEND_SECONDS = 60;
const RECOVERY_STEPS = [
  'Escribe tu correo en recuperación.',
  'Ingresa el código de seis dígitos.',
  'Elige y confirma tu nueva contraseña.',
] as const;

/**
 * P04B · Validar código de 6 dígitos y crear nueva contraseña (`src/screens/p04b-reset-password/`).
 * - Móvil: el código es la vitrina (teclas `3+3`), contraseñas en el mostrador y CTA en barra fija.
 * - `AuthOtpInput` `tabular-nums` y limpieza estricta de `setInterval`.
 */
export function P04BResetPasswordScreen({
  uiState,
  errorInfo,
  isSubmitting = false,
  email,
  maskedEmail,
  resetSessionId,
  isCompleted = false,
  bannerNotice,
  onSubmitReset,
  onResendOtp,
  onRequestNewCode,
  onGoToLogin,
  onBack,
  onRetry,
}: P04BResetPasswordScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();

  const [otpCode, setOtpCode] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState<number>(
    INITIAL_RESEND_SECONDS,
  );
  const [resendAnnouncement, setResendAnnouncement] = useState<string | null>(
    null,
  );
  const [localNotice, setLocalNotice] = useState<AuthBannerNotice | null>(null);
  const [localSubmitting, setLocalSubmitting] = useState<boolean>(false);
  const [localCompleted, setLocalCompleted] = useState<boolean>(false);

  const inFlightRef = useRef<boolean>(false);
  const submitting = isSubmitting || localSubmitting;
  const canSubmit = canSubmitAuthForm(submitting, uiState);
  const completed = isCompleted || localCompleted;
  const isSplitDesktop = responsive.width >= 1024;
  const isMobile = responsive.isMobileLayout;
  const showFirstTimeState = isMobile && uiState === 'empty';
  const shellUiState = showFirstTimeState ? 'ideal' : uiState;
  const sectionGap = responsive.fitDesktopViewport ? 12 : 14;
  const activeNotice = localNotice ?? bannerNotice;

  const displayMaskedEmail =
    maskedEmail ?? (email ? maskEmailAddress(email) : null);

  useEffect(() => {
    setLocalNotice(null);
  }, [bannerNotice]);

  useEffect(
    () => () => {
      setOtpCode('');
      setNewPassword('');
      setConfirmPassword('');
    },
    [],
  );

  const isCountdownActive =
    resendSeconds > 0 && !completed && uiState === 'ideal';

  useEffect(() => {
    if (!isCountdownActive) {
      return undefined;
    }

    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isCountdownActive]);

  const handleResend = async (): Promise<void> => {
    if (resendSeconds > 0 || !canSubmit || inFlightRef.current) return;

    if (!onResendOtp) {
      onRequestNewCode();
      return;
    }

    inFlightRef.current = true;
    setLocalSubmitting(true);
    try {
      const ok = await onResendOtp(email ? normalizeEmail(email) : '');
      if (ok) {
        setResendSeconds(NEXT_RESEND_SECONDS);
        setResendAnnouncement('Enviamos un nuevo código a tu correo.');
        setLocalNotice({
          tone: 'info',
          title: 'Código reenviado',
          message: 'Revisa tu bandeja de entrada o correo no deseado.',
        });
      }
    } finally {
      inFlightRef.current = false;
      setLocalSubmitting(false);
    }
  };

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit || inFlightRef.current) return;

    const nextOtpError = validateOtpCode(otpCode);
    const nextPwdError = evaluatePasswordStrength(newPassword).errorMessage;
    const nextConfirmError = validatePasswordConfirmation(
      newPassword,
      confirmPassword,
    );

    setOtpError(nextOtpError);
    setPasswordError(nextPwdError);
    setConfirmError(nextConfirmError);
    if (nextOtpError || nextPwdError || nextConfirmError) {
      return;
    }

    if (!email || validateEmail(email) !== null) {
      setLocalNotice({
        tone: 'danger',
        title: 'Pide un código primero',
        message:
          'Ingresa tu correo en el paso anterior antes de cambiar la contraseña.',
      });
      return;
    }

    setLocalNotice(null);
    inFlightRef.current = true;
    setLocalSubmitting(true);
    try {
      const ok = await onSubmitReset({
        email: normalizeEmail(email),
        resetSessionId: resetSessionId ?? '',
        newPassword,
        confirmPassword,
        otpCode,
      });
      if (ok) {
        setOtpCode('');
        setNewPassword('');
        setConfirmPassword('');
        setLocalCompleted(true);
      }
    } finally {
      inFlightRef.current = false;
      setLocalSubmitting(false);
    }
  };

  const headingBlock = !completed ? (
    <View style={styles.headingBlock}>
      <Text
        testID="p04b-heading"
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        style={[
          typography.pageTitle,
          { color: colors.textPrimary, fontSize: isSplitDesktop ? 26 : 24 },
        ]}
      >
        Ingresa el código
      </Text>
      <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
        {displayMaskedEmail
          ? `Lo enviamos a ${displayMaskedEmail}. Luego elige tu nueva contraseña.`
          : 'Escribe el código que enviamos a tu correo y elige tu nueva contraseña.'}
      </Text>
    </View>
  ) : null;

  const backLoginButton = !completed ? (
    <Button
      testID="p04b-back-login-button"
      variant="ghost"
      fullWidth
      label="Volver a iniciar sesión"
      onPress={onGoToLogin}
      textStyle={{ color: colors.accentText }}
    />
  ) : null;

  const otpBlock = (
    <OtpVerificationBlock
      otpCode={otpCode}
      otpError={otpError}
      resendSeconds={resendSeconds}
      resendAnnouncement={resendAnnouncement}
      disabled={submitting}
      canResend={canSubmit}
      onChangeOtp={(next) => {
        setOtpCode(next);
        if (otpError) setOtpError(null);
      }}
      onResend={() => void handleResend()}
      showcase={false}
      maskedEmail={displayMaskedEmail}
    />
  );

  const passwordFields = (
    <ResetPasswordFields
      newPassword={newPassword}
      confirmPassword={confirmPassword}
      passwordError={passwordError}
      confirmError={confirmError}
      disabled={submitting}
      onChangeNewPassword={(val) => {
        setNewPassword(val);
        if (passwordError) setPasswordError(null);
      }}
      onChangeConfirmPassword={(val) => {
        setConfirmPassword(val);
        if (confirmError) setConfirmError(null);
      }}
      onSubmit={() => void handleSubmit()}
    />
  );

  const submitButton = (
    <Button
      testID="p04b-submit-button"
      variant="primary"
      fullWidth
      label="Guardar contraseña"
      isSubmitting={submitting}
      disabled={!canSubmit}
      onPress={() => void handleSubmit()}
      style={styles.submitCta}
    />
  );

  const failureNotice = activeNotice?.tone === 'danger' ? activeNotice : null;
  const barAlertMessage =
    otpError || passwordError || confirmError
      ? 'Revisa los campos marcados.'
      : failureNotice?.message;

  const noticeNode = activeNotice ? (
    <AuthNoticeBanner
      notice={activeNotice}
      testID="p04b-notice-banner"
      announce={!(isMobile && failureNotice)}
    />
  ) : null;

  // En teléfonos bajos el enlace de volver cierra el scroll y la barra solo lleva el CTA
  const backInActionBar = responsive.height >= 700;

  const greeting = showFirstTimeState
    ? { line: 'Primero pide', lead: 'un ', accent: 'código', subtitle: 'El código llega al correo asociado a tu cuenta y te permite crear una clave nueva.' }
    : completed
      ? { line: 'Listo,', lead: 'ya ', accent: 'está', subtitle: undefined }
      : {
          line: 'Mira tu',
          lead: '',
          accent: 'correo',
          subtitle: displayMaskedEmail
            ? `Escribe el código que enviamos a ${displayMaskedEmail} y elige tu nueva contraseña.`
            : 'Escribe el código que enviamos a tu correo y elige tu nueva contraseña.',
        };

  const mobileGreeting = (
    <View style={styles.greeting}>
      <AuthGreeting testID="p04b-heading" {...greeting} />
    </View>
  );

  const mobileContent = (
    <View style={styles.mobileBody}>
      {mobileGreeting}
      {showFirstTimeState ? (
        <>
          <View testID="p04b-reset-password-screen-empty" style={styles.stepList}>
            {RECOVERY_STEPS.map((text, index) => (
              <View key={text} style={styles.stepRow}>
                <Text style={[typography.pageTitle, styles.stepDigit, { color: colors.accentText }]}>
                  {index + 1}
                </Text>
                <Text style={[typography.bodyDense, styles.stepText, { color: colors.textPrimary }]}>
                  {text}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.counterActions}>
            <Button
              testID="p04b-request-code"
              variant="primary"
              fullWidth
              label="Solicitar código"
              onPress={onRequestNewCode}
              style={styles.submitCta}
            />
            {backLoginButton}
          </View>
        </>
      ) : completed ? (
        <ResetSuccessCard isMobile isSplitDesktop={false} onGoToLogin={onGoToLogin} />
      ) : (
        <>
          {otpBlock}
          {noticeNode}
          {passwordFields}
          {backInActionBar ? null : backLoginButton}
        </>
      )}
    </View>
  );

  const mobileActionBar =
    isMobile && !showFirstTimeState && !completed ? (
      <>
        {barAlertMessage ? (
          <AuthActionBarAlert message={barAlertMessage} testID="p04b-action-alert" />
        ) : null}
        {submitButton}
        {backInActionBar ? backLoginButton : null}
      </>
    ) : undefined;

  return (
    <AuthSplitShell
      testID="p04b-reset-password-screen"
      uiState={shellUiState}
      mobileLayout="anchored-sheet"
      showBrandInMobileHeader
      brandLockupVariant="compact"
      mobileSheetContentGap={16}
      mobileCanvas
      mobileActionBar={mobileActionBar}
      headerTitle="Nueva contraseña"
      backLabel="Volver"
      onBack={onBack}
      onRetry={onRetry}
      skeletonVariant="reset"
      compactDesktopCard
      editorialTitle="Crea tu nueva contraseña"
      editorialSubtitle="Escribe el código que llegó a tu correo y elige una clave nueva."
      emptyState={{
        title: 'Primero pide un código',
        description:
          'Envía tu correo para recibir el código antes de cambiar tu contraseña.',
        actionLabel: 'Solicitar código',
        onAction: onRequestNewCode,
      }}
      errorInfo={
        errorInfo ?? {
          title: 'No pudimos cambiar tu contraseña',
          message: 'Revisa tu conexión e intenta de nuevo.',
        }
      }
      secondaryErrorLabel="Solicitar nuevo código"
      onSecondaryErrorAction={onRequestNewCode}
      offlineMessage="Sin conexión. Completa los campos y guarda cuando vuelva el internet."
    >
      {isMobile ? (
        mobileContent
      ) : completed ? (
        <ResetSuccessCard
          isSplitDesktop={isSplitDesktop}
          onGoToLogin={onGoToLogin}
        />
      ) : (
        <View style={[styles.formComposition, { gap: sectionGap }]}>
          {headingBlock}
          {noticeNode}
          {otpBlock}
          {passwordFields}
          {submitButton}
          {backLoginButton}
        </View>
      )}
    </AuthSplitShell>
  );
}

const styles = StyleSheet.create({
  formComposition: { width: '100%', flexGrow: 1, justifyContent: 'flex-start' },
  headingBlock: { width: '100%', gap: 6 },
  submitCta: { minHeight: 54 },
  mobileBody: { width: '100%', flexGrow: 1, gap: 16 },
  greeting: { width: '100%', paddingTop: 16, paddingBottom: 4 },
  stepList: { flexGrow: 1, width: '100%', justifyContent: 'center', gap: 20 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  stepDigit: { fontSize: 72, lineHeight: 80, minWidth: 52, textAlign: 'center' },
  stepText: { flex: 1, minWidth: 0, fontSize: 16, lineHeight: 22, fontWeight: '600' },
  counterActions: { width: '100%', gap: 4 },
});
