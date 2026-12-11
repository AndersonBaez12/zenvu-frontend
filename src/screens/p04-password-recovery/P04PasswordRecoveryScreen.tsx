import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import {
  AuthGreeting,
  AuthNoticeBanner,
  AuthSplitShell,
  AuthTextField,
  Button,
} from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AuthBannerNotice } from '../../types/auth';
import type { P04PasswordRecoveryScreenProps } from '../../types/navigation';
import {
  canSubmitAuthForm,
  normalizeEmail,
  validateEmail,
} from '../../utils/authValidation';

const ANTI_ENUMERATION_COPY =
  'Si este correo tiene una cuenta, te llegará un código válido por 10 minutos. Revisa también correo no deseado.';

const ANTI_ENUMERATION_SUCCESS_COPY =
  'Si hay una cuenta con ese correo, ya enviamos el código.';

/**
 * P04 · Recuperar contraseña (`src/screens/p04-password-recovery/`).
 * - Móvil: vitrina con el teléfono inclinado y mostrador con correo y envío.
 * - Respuesta estrictamente neutra anti-enumeración y protección anti-doble-envío.
 */
export function P04PasswordRecoveryScreen({
  uiState,
  errorInfo,
  isSubmitting = false,
  initialEmail = '',
  recoveryConfirmation,
  bannerNotice,
  onRequestRecovery,
  onGoToLogin,
  onBack,
  onRetry,
}: P04PasswordRecoveryScreenProps): React.JSX.Element {
  const { colors, typography, accessibility } = useTheme();
  const responsive = useResponsive();

  const [email, setEmail] = useState<string>(initialEmail);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<AuthBannerNotice | null>(null);
  const [localSubmitting, setLocalSubmitting] = useState<boolean>(false);

  const inFlightRef = useRef<boolean>(false);
  const submitting = isSubmitting || localSubmitting;
  const canSubmit = canSubmitAuthForm(submitting, uiState);
  const isSplitDesktop = responsive.width >= 1024;
  const isMobile = responsive.isMobileLayout;
  const activeNotice = localNotice ?? bannerNotice;

  useEffect(() => {
    setLocalNotice(null);
  }, [bannerNotice]);

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit || inFlightRef.current) return;

    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError);
    if (nextEmailError) {
      return;
    }

    setLocalNotice(null);
    inFlightRef.current = true;
    setLocalSubmitting(true);
    try {
      const ok = await onRequestRecovery({ email: normalizeEmail(email) });
      if (ok) {
        setLocalNotice({
          tone: 'success',
          title: 'Revisa tu correo',
          message: ANTI_ENUMERATION_SUCCESS_COPY,
        });
      }
    } finally {
      inFlightRef.current = false;
      setLocalSubmitting(false);
    }
  };

  const isShort = responsive.height < 640;
  const headingBlock = isMobile ? (
    <AuthGreeting
      testID="p04-heading"
      line="Le pasa a"
      accent="cualquiera"
      subtitle="Escribe tu correo y te enviaremos un código de 6 dígitos."
    />
  ) : (
    <View style={styles.headingBlock}>
      <Text
        testID="p04-heading"
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        style={[
          typography.pageTitle,
          {
            color: colors.textPrimary,
            fontSize: isSplitDesktop ? 26 : 24,
          },
        ]}
      >
        Recupera tu contraseña
      </Text>
      <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
        Escribe tu correo y te enviaremos un código de 6 dígitos.
      </Text>
    </View>
  );

  const backLoginButton = (
    <Button
      testID="p04-back-login-button"
      variant="ghost"
      fullWidth
      label="Volver a iniciar sesión"
      onPress={onGoToLogin}
      textStyle={{ color: colors.accentText }}
    />
  );

  const submitButton = (
    <Button
      testID="p04-submit-button"
      variant="primary"
      fullWidth
      label="Enviar código"
      isSubmitting={submitting}
      disabled={!canSubmit}
      onPress={() => void handleSubmit()}
      style={styles.submitCta}
    />
  );

  const mobileActions = (
    <View style={styles.mobileActions}>
      {submitButton}
      {backLoginButton}
    </View>
  );

  return (
    <AuthSplitShell
      testID="p04-password-recovery-screen"
      uiState={uiState}
      mobileLayout="anchored-sheet"
      showBrandInMobileHeader
      brandLockupVariant="compact"
      mobileSheetContentGap={16}
      mobileCanvas
      headerTitle="Recuperar contraseña"
      backLabel="Volver"
      onBack={onBack}
      onRetry={onRetry}
      skeletonVariant="recovery"
      editorialTitle="Vuelve a tu cuenta"
      editorialSubtitle="Te enviamos un código temporal a tu correo para crear una contraseña nueva."
      emptyState={{
        title: 'Escribe tu correo para empezar',
        description: 'Ingresa el correo de tu cuenta para recibir el código.',
        actionLabel: 'Volver a iniciar sesión',
        onAction: onGoToLogin,
      }}
      errorInfo={
        errorInfo ?? {
          title: 'No pudimos enviar el código',
          message: 'Revisa tu conexión e intenta de nuevo.',
        }
      }
      offlineMessage="Sin conexión. Conéctate para pedir el código."
    >
      <View
        style={
          isMobile
            ? [styles.mobileFormContent, isShort ? styles.formShort : null]
            : styles.desktopFormContent
        }
      >
        {headingBlock}

        {activeNotice ? (
          <AuthNoticeBanner notice={activeNotice} testID="p04-notice-banner" />
        ) : null}

        <View style={styles.fieldBlock}>
          <AuthTextField
            testID="p04-email-input"
            label="Correo"
            value={email}
            onChangeText={(next) => {
              setEmail(next);
              if (emailError) setEmailError(null);
            }}
            placeholder="nombre@correo.com"
            leadingIcon="mail"
            error={emailError}
            disabled={submitting}
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            compact={isShort}
            returnKeyType="send"
            onSubmitEditing={() => void handleSubmit()}
            required
          />

          <Text
            testID="p04-neutral-notice"
            style={[
              typography.micro,
              {
                color: colors.textSecondary,
                lineHeight: 19 * accessibility.fontScaleMultiplier,
              },
            ]}
          >
            {recoveryConfirmation?.neutralMessage ?? ANTI_ENUMERATION_COPY}
          </Text>
        </View>

        {isMobile ? (
          mobileActions
        ) : (
          <>
            {submitButton}
            {backLoginButton}
          </>
        )}
      </View>
    </AuthSplitShell>
  );
}

const styles = StyleSheet.create({
  headingBlock: { width: '100%', gap: 6 },
  fieldBlock: { width: '100%', gap: SPACING[2.5] },
  submitCta: { minHeight: 54 },
  mobileFormContent: { width: '100%', flexGrow: 1, paddingTop: 16, gap: 20 },
  formShort: { gap: 8 },
  desktopFormContent: { width: '100%', gap: 16 },
  mobileActions: { width: '100%', flexGrow: 1, justifyContent: 'space-between', gap: 4 },
});
