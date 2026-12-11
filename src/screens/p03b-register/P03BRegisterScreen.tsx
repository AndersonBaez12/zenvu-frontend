import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import {
  AuthActionBarAlert,
  AuthGreeting,
  AuthNoticeBanner,
  AuthSplitShell,
  AuthStepper,
  Button,
  Icon,
} from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_OFFSET,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import {
  DEFAULT_LEY_1581_CONSENTS,
  type Ley1581Consents,
  type RegisterPayload,
  type RegistrationRole,
} from '../../types/auth';
import type { P03BRegisterScreenProps } from '../../types/navigation';
import {
  canSubmitAuthForm,
  evaluatePasswordStrength,
  getLey1581ConsentFieldErrors,
  normalizeEmail,
  normalizeNit,
  validateContactPhone,
  validateNit,
  validateCommercialName,
  validateEmail,
  validateFullName,
  validatePasswordConfirmation,
} from '../../utils/authValidation';
import { Ley1581Modal, type Ley1581ModalTopic } from './components/Ley1581Modal';
import { RegisterStepComplete } from './components/RegisterStepComplete';
import {
  RegisterStepPersonal,
  type RegisterStepPersonalErrors,
} from './components/RegisterStepPersonal';
import {
  RegisterStepVerification,
  RegisterSummaryLabel,
} from './components/RegisterStepVerification';

/** Evita que un doble toque en "Continuar" pulse "Crear cuenta" (misma posición). */
const STEP_CHANGE_GUARD_MS = 300;

/**
 * P03B · Registro progresivo en 3 pasos (`Datos · Confirmar · Listo`):
 * - Móvil: paso 1 con dos puertas de rol, paso 2 con etiqueta resumen, paso 3 con vitrina.
 *   La acción principal de los pasos 1 y 2 vive en la barra fija.
 * - Rol excluyente (`buyer` XOR `seller`), tienda en borrador y 3 casillas desmarcadas por defecto.
 */
export function P03BRegisterScreen({
  uiState,
  errorInfo,
  isSubmitting = false,
  initialRole = 'buyer',
  activeSession,
  bannerNotice,
  onSubmitRegister,
  onGoToLogin,
  onBack,
  onRetry,
}: P03BRegisterScreenProps): React.JSX.Element {
  const { colors, typography, reduceMotion } =
    useTheme();
  const responsive = useResponsive();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [role, setRole] = useState<RegistrationRole>(initialRole);
  const [fullName, setFullName] = useState<string>('');
  const [storeDraftName, setStoreDraftName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [consents, setConsents] = useState<Ley1581Consents>(DEFAULT_LEY_1581_CONSENTS);
  const [step1Errors, setStep1Errors] = useState<RegisterStepPersonalErrors>({});
  const [termsError, setTermsError] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [nit, setNit] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [commercialAccepted, setCommercialAccepted] = useState(false);
  const [commercialError, setCommercialError] = useState<string | null>(null);
  const [legalModalTopic, setLegalModalTopic] = useState<Ley1581ModalTopic | null>(null);
  const [localSubmitting, setLocalSubmitting] = useState<boolean>(false);

  const inFlightRef = useRef<boolean>(false);
  const stepChangedAtRef = useRef<number>(0);
  const stepOpacity = useRef(new Animated.Value(1)).current;
  const stepTranslateX = useRef(new Animated.Value(0)).current;
  const firstStepRenderRef = useRef<boolean>(true);

  const submitting = isSubmitting || localSubmitting;
  const canSubmit = canSubmitAuthForm(submitting, uiState);
  const isSplitDesktop = responsive.width >= 1024;
  const isMobile = responsive.isMobileLayout;

  useEffect(() => {
    if (firstStepRenderRef.current) {
      firstStepRenderRef.current = false;
      return undefined;
    }
    if (reduceMotion) {
      stepOpacity.setValue(1);
      stepTranslateX.setValue(0);
      return undefined;
    }

    stepOpacity.setValue(0);
    stepTranslateX.setValue(stepDirection * MOTION_OFFSET.heroSlideX);
    const dur = getDuration(MOTION_DURATION.media, reduceMotion);
    const cfg = { duration: dur, easing: MOTION_EASING.easeOutQuint, useNativeDriver: NATIVE_DRIVER };
    const anim = Animated.parallel([
      Animated.timing(stepOpacity, { toValue: 1, ...cfg }),
      Animated.timing(stepTranslateX, { toValue: 0, ...cfg }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [step, stepDirection, reduceMotion, stepOpacity, stepTranslateX]);

  const goToStep = (next: 1 | 2 | 3): void => {
    stepChangedAtRef.current = Date.now();
    setStepDirection(next >= step ? 1 : -1);
    setStep(next);
  };

  const clearStep1FieldError = (key: keyof RegisterStepPersonalErrors): void => {
    if (step1Errors[key]) setStep1Errors((prev) => ({ ...prev, [key]: null }));
  };

  const handleContinueToStep2 = (): void => {
    if (submitting) return;
    const nextErrors: RegisterStepPersonalErrors = {
      fullName: validateFullName(fullName),
      storeDraftName: role === 'seller' ? validateCommercialName(storeDraftName) : null,
      email: validateEmail(email),
      nit: role === 'seller' ? validateNit(nit) : null,
      contactPhone: role === 'seller' ? validateContactPhone(contactPhone) : null,
      password: evaluatePasswordStrength(password).errorMessage,
      confirmPassword: validatePasswordConfirmation(password, confirmPassword),
    };
    setStep1Errors(nextErrors);
    if (!Object.values(nextErrors).some(Boolean)) goToStep(2);
  };

  const handleToggleConsent = (key: keyof Ley1581Consents, nextValue: boolean): void => {
    setConsents((prev) => ({ ...prev, [key]: nextValue }));
    if (key === 'termsAccepted' && nextValue) setTermsError(null);
    if (key === 'personalDataAccepted' && nextValue) setDataError(null);
  };

  const handleSubmitRegister = async (): Promise<void> => {
    if (!canSubmit || inFlightRef.current) return;
    // Solo móvil: en escritorio los botones de cada paso no comparten posición
    if (isMobile && Date.now() - stepChangedAtRef.current < STEP_CHANGE_GUARD_MS) return;
    const consentErrors = getLey1581ConsentFieldErrors(consents);
    setTermsError(consentErrors.termsAccepted);
    setDataError(consentErrors.personalDataAccepted);
    const missingCommercial = role === 'seller' && !commercialAccepted;
    setCommercialError(missingCommercial ? 'Acepta los términos comerciales para abrir la tienda.' : null);
    if (consentErrors.termsAccepted || consentErrors.personalDataAccepted || missingCommercial) return;

    const normalizedEmail = normalizeEmail(email);
    const base = {
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      confirmPassword,
      consents,
    };
    const payload: RegisterPayload =
      role === 'seller'
        ? {
            ...base,
            role: 'seller',
            storeDraftName: storeDraftName.trim(),
            sellerOnboardingStatus: 'draft',
            requiredInitialPdfs: 0,
            nit: normalizeNit(nit),
            contactPhone: contactPhone.trim(),
            commercialTermsAccepted: commercialAccepted,
          }
        : { ...base, role: 'buyer' };

    inFlightRef.current = true;
    setLocalSubmitting(true);
    try {
      const ok = await onSubmitRegister(payload);
      if (ok) {
        setPassword('');
        setConfirmPassword('');
        goToStep(3);
      }
    } finally {
      inFlightRef.current = false;
      setLocalSubmitting(false);
    }
  };


  const handleChangeRole = (nextRole: RegistrationRole): void => {
    setRole(nextRole);
    clearStep1FieldError('storeDraftName');
  };

  const greeting =
    step === 1
      ? { line: 'Hazte un', lead: '', accent: 'lugar', subtitle: 'Paso 1 de 2. Cada cuenta sirve para comprar o para vender.' }
      : step === 2
        ? { line: 'Ya casi', lead: '', accent: 'entras', subtitle: 'Paso 2 de 2. Revisa tus datos y acepta las condiciones.' }
        : { line: 'Todo', lead: '', accent: 'listo', subtitle: undefined };

  const failureNotice = bannerNotice?.tone === 'danger' ? bannerNotice : null;
  const fieldAlert =
    step === 1 && Object.values(step1Errors).some(Boolean)
      ? 'Revisa los campos marcados.'
      : step === 2 && (termsError || dataError || commercialError)
        ? 'Revisa las casillas marcadas.'
        : null;
  const barAlertMessage = fieldAlert ?? failureNotice?.message;

  const stepButton =
    step === 1 ? (
      <Button
        key="step-1"
        testID="p03b-step1-next"
        variant="primary"
        fullWidth
        label="Continuar"
        disabled={submitting}
        onPress={handleContinueToStep2}
        style={styles.barCta}
        trailingIcon={<Icon name="arrow-right" size={16} color={colors.accentOnBg} />}
      />
    ) : step === 2 ? (
      <Button
        key="step-2"
        testID="p03b-submit-button"
        variant="primary"
        fullWidth
        label="Crear cuenta"
        isSubmitting={submitting}
        disabled={!canSubmit}
        onPress={() => void handleSubmitRegister()}
        style={styles.barCta}
      />
    ) : undefined;

  const mobileActionBar = stepButton ? (
    <>
      {barAlertMessage ? (
        <AuthActionBarAlert message={barAlertMessage} testID="p03b-action-alert" />
      ) : null}
      {stepButton}
    </>
  ) : undefined;

  return (
    <>
      <AuthSplitShell
        testID="p03b-register-screen"
        uiState={uiState}
        mobileLayout="anchored-sheet"
        showBrandInMobileHeader
        brandLockupVariant="compact"
        mobileSheetContentGap={responsive.height < 640 ? 10 : 14}
        mobileCanvas
        mobileActionBar={mobileActionBar}
        scrollResetKey={step}
        headerTitle="Crear cuenta"
        backLabel="Volver"
        onBack={onBack}
        onRetry={onRetry}
        skeletonVariant="register"
        compactDesktopCard
        editorialTitle="Crea tu cuenta en dos minutos"
        editorialSubtitle="Elige si vienes a comprar o a vender. Si abres una tienda, subes documentos después."
        emptyState={{
          title: 'Ahora mismo no podemos crear cuentas',
          description: 'Intenta de nuevo en unos minutos.',
          actionLabel: 'Volver',
          onAction: onBack,
        }}
        errorInfo={
          errorInfo ?? {
            title: 'No pudimos cargar el registro',
            message: 'Revisa tu conexión e intenta otra vez.',
          }
        }
        offlineMessage="Sin conexión. Guardamos lo que escribiste hasta que vuelva el internet."
      >
        {isMobile ? (
          <View style={styles.greeting}>
            <AuthGreeting testID="p03b-heading" {...greeting} />
            {step === 2 ? (
              <RegisterSummaryLabel
                role={role}
                fullName={fullName}
                storeDraftName={storeDraftName}
                email={email}
                isSubmitting={submitting}
                onEditStepOne={() => goToStep(1)}
              />
            ) : null}
          </View>
        ) : (
          <>
            <AuthStepper currentStep={step} testID="p03b-stepper" />
            <Text
              testID="p03b-heading"
              role={Platform.OS === 'web' ? 'heading' : undefined}
              aria-level={Platform.OS === 'web' ? 1 : undefined}
              accessibilityRole="header"
              style={[
                typography.pageTitle,
                { color: colors.textPrimary, fontSize: isSplitDesktop ? 24 : 22 },
              ]}
            >
              {step === 3 ? 'Tu cuenta está lista' : 'Crear cuenta'}
            </Text>
          </>
        )}

        {bannerNotice ? (
          <AuthNoticeBanner
            notice={bannerNotice}
            testID="p03b-banner-notice"
            announce={!(isMobile && step < 3 && failureNotice)}
          />
        ) : null}

        <Animated.View
          style={{
            opacity: stepOpacity,
            transform: [{ translateX: stepTranslateX }],
          }}
        >
          {step === 1 ? (
            <RegisterStepPersonal
              role={role}
              fullName={fullName}
              storeDraftName={storeDraftName}
              email={email}
              password={password}
              confirmPassword={confirmPassword}
              errors={step1Errors}
              disabled={submitting}
              onChangeRole={handleChangeRole}
              isMobile={isMobile}
              showRoleSelector
              nit={nit}
              contactPhone={contactPhone}
              onChangeNit={(val) => {
                setNit(val);
                clearStep1FieldError('nit');
              }}
              onChangeContactPhone={(val) => {
                setContactPhone(val);
                clearStep1FieldError('contactPhone');
              }}
              onChangeFullName={(val) => {
                setFullName(val);
                clearStep1FieldError('fullName');
              }}
              onChangeStoreDraftName={(val) => {
                setStoreDraftName(val);
                clearStep1FieldError('storeDraftName');
              }}
              onChangeEmail={(val) => {
                setEmail(val);
                clearStep1FieldError('email');
              }}
              onChangePassword={(val) => {
                setPassword(val);
                clearStep1FieldError('password');
              }}
              onChangeConfirmPassword={(val) => {
                setConfirmPassword(val);
                clearStep1FieldError('confirmPassword');
              }}
              onContinue={handleContinueToStep2}
              onGoToLogin={onGoToLogin}
            />
          ) : step === 2 ? (
            <RegisterStepVerification
              role={role}
              fullName={fullName}
              storeDraftName={storeDraftName}
              email={email}
              consents={consents}
              termsError={termsError}
              commercialAccepted={commercialAccepted}
              commercialError={commercialError}
              onToggleCommercial={(next) => {
                setCommercialAccepted(next);
                if (next) setCommercialError(null);
              }}
              dataError={dataError}
              isSubmitting={submitting}
              canSubmit={canSubmit}
              onToggleConsent={handleToggleConsent}
              onOpenLegalModal={setLegalModalTopic}
              onEditStepOne={() => goToStep(1)}
              onSubmit={() => void handleSubmitRegister()}
              isMobile={isMobile}
            />
          ) : (
            <RegisterStepComplete
              role={role}
              displayName={activeSession?.displayName ?? storeDraftName.trim()}
              onGoToLogin={onGoToLogin}
              onBack={onBack}
              isMobile={isMobile}
            />
          )}
        </Animated.View>
      </AuthSplitShell>

      <Ley1581Modal
        visible={legalModalTopic !== null}
        topic={legalModalTopic ?? 'arco'}
        onClose={() => setLegalModalTopic(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  greeting: { width: '100%', paddingTop: 12, paddingBottom: 16, gap: 18 },
  barCta: { minHeight: 54 },
});
