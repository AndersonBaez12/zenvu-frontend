import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEMO_ROLE_PRESETS,
  INVALID_CREDENTIALS_MESSAGE,
  INVALID_OTP_MESSAGE,
  INVALID_RESET_SESSION_MESSAGE,
  MockAuthService,
  OTP_RATE_LIMITED_MESSAGE,
  RECOVERY_NEUTRAL_MESSAGE,
} from '../../src/services/authService';
import {
  DEFAULT_LEY_1581_CONSENTS,
  type BuyerRegisterPayload,
  type SellerRegisterPayload,
} from '../../src/types/auth';
import {
  AUTH_VALIDATION_MESSAGES,
  canSubmitAuthForm,
  evaluatePasswordStrength,
  getLey1581ConsentFieldErrors,
  isRegistrationRole,
  maskEmailAddress,
  normalizeEmail,
  sanitizeOtpInput,
  validateCommercialName,
  validateEmail,
  validateFullName,
  validateLey1581Consents,
  validateOtpCode,
  validatePassword,
  validatePasswordConfirmation,
  validateRegistrationRole,
} from '../../src/utils/authValidation';
import { isValidSentenceCase } from '../../src/utils/sentenceCase';

const TEST_PASS_STRONG = 'Zenvu2026';
const TEST_PASS_VERY_STRONG = 'Zenvu2026!#';

describe('Validaciones puras de autenticación (Fase 4)', () => {
  test('normaliza, valida y enmascara correos electrónicos correctamente', () => {
    expect(normalizeEmail('  Camila.Rojas@ZENVU.CO  ')).toBe(
      'camila.rojas@zenvu.co',
    );
    expect(validateEmail('camila@zenvu.co')).toBeNull();
    expect(validateEmail('correo-sin-arroba')).toBe(
      AUTH_VALIDATION_MESSAGES.invalidEmail,
    );
    expect(validateEmail('con espacio@zenvu.co')).toBe(
      AUTH_VALIDATION_MESSAGES.invalidEmail,
    );
    expect(validateEmail('')).toBe(AUTH_VALIDATION_MESSAGES.invalidEmail);
    expect(maskEmailAddress('Camila@zenvu.co')).toBe('c***@zenvu.co');
    expect(maskEmailAddress('invalido')).toBe('***');
  });

  test('valida nombre completo y nombre comercial sin caracteres de control', () => {
    expect(validateFullName('Laura Gómez')).toBeNull();
    expect(validateFullName('A')).toBe(AUTH_VALIDATION_MESSAGES.invalidFullName);
    expect(validateFullName('Laura\u0007')).toBe(
      AUTH_VALIDATION_MESSAGES.invalidFullName,
    );
    expect(validateCommercialName('Estudio Norte S.A.S.')).toBeNull();
    expect(validateCommercialName(' ')).toBe(
      AUTH_VALIDATION_MESSAGES.invalidCommercialName,
    );
  });

  test('evalúa política y fortaleza de contraseña en 4 niveles accesibles', () => {
    expect(evaluatePasswordStrength('')).toMatchObject({ isValid: false, score: 0, level: 'weak', label: 'Pendiente' });
    expect(evaluatePasswordStrength('abc')).toMatchObject({ isValid: false, score: 1, level: 'weak', label: 'Débil' });
    expect(evaluatePasswordStrength('abcdefgh1')).toMatchObject({ isValid: false, score: 2, level: 'fair', label: 'Media' });

    const strong = evaluatePasswordStrength(TEST_PASS_STRONG);
    expect(strong).toMatchObject({ isValid: true, score: 3, level: 'strong', label: 'Fuerte', errorMessage: null });

    const veryStrong = evaluatePasswordStrength(TEST_PASS_VERY_STRONG);
    expect(veryStrong).toMatchObject({ isValid: true, score: 4, level: 'very-strong', label: 'Muy fuerte' });

    expect(validatePassword('solo-minusculas')).toBe(AUTH_VALIDATION_MESSAGES.invalidPassword);
    expect(evaluatePasswordStrength(`${'A1a'.repeat(45)}`).isValid).toBe(false);
    expect(evaluatePasswordStrength('Zenvu2026\u0007').isValid).toBe(false);
    expect(validatePasswordConfirmation(TEST_PASS_STRONG, TEST_PASS_STRONG)).toBeNull();
    expect(validatePasswordConfirmation(TEST_PASS_STRONG, 'OtraClave1')).toBe(
      AUTH_VALIDATION_MESSAGES.passwordMismatch,
    );
  });

  test('sanitiza pegado sucio y valida OTP exacto de 6 dígitos numéricos', () => {
    expect(sanitizeOtpInput(' 482-910 ext 99 ')).toBe('482910');
    expect(sanitizeOtpInput('abc12d3')).toBe('123');
    expect(validateOtpCode('482910')).toBeNull();
    expect(validateOtpCode('48291')).toBe(AUTH_VALIDATION_MESSAGES.invalidOtp);
    expect(validateOtpCode('48291a')).toBe(AUTH_VALIDATION_MESSAGES.invalidOtp);
  });

  test('exige rol exclusivo (buyer XOR seller) y Ley 1581 con defaults estrictos en false', () => {
    expect(DEFAULT_LEY_1581_CONSENTS).toEqual({
      termsAccepted: false,
      personalDataAccepted: false,
      marketingAccepted: false,
    });

    expect(isRegistrationRole('buyer')).toBe(true);
    expect(isRegistrationRole('seller')).toBe(true);
    expect(isRegistrationRole('admin')).toBe(false);
    expect(isRegistrationRole(['buyer', 'seller'])).toBe(false);
    expect(validateRegistrationRole('buyer')).toBeNull();
    expect(validateRegistrationRole('admin')).toBe(
      AUTH_VALIDATION_MESSAGES.invalidRole,
    );

    expect(validateLey1581Consents(DEFAULT_LEY_1581_CONSENTS)).toBe(
      AUTH_VALIDATION_MESSAGES.missingConsents,
    );
    expect(
      getLey1581ConsentFieldErrors({
        termsAccepted: true,
        personalDataAccepted: false,
        marketingAccepted: false,
      }),
    ).toEqual({
      termsAccepted: null,
      personalDataAccepted: AUTH_VALIDATION_MESSAGES.missingPersonalData,
    });
    expect(
      validateLey1581Consents({
        termsAccepted: true,
        personalDataAccepted: true,
        marketingAccepted: false,
      }),
    ).toBeNull();
  });

  test('protege contra doble envío y bloquea en offline/loading', () => {
    expect(canSubmitAuthForm(false, 'ideal')).toBe(true);
    expect(canSubmitAuthForm(true, 'ideal')).toBe(false);
    expect(canSubmitAuthForm(false, 'offline')).toBe(false);
    expect(canSubmitAuthForm(false, 'loading')).toBe(false);
  });

  test('todo el copy y mensajes de validación cumplen formato oración 100%', () => {
    const allMessages: readonly string[] = [
      ...Object.values(AUTH_VALIDATION_MESSAGES),
      RECOVERY_NEUTRAL_MESSAGE,
      INVALID_CREDENTIALS_MESSAGE,
      INVALID_OTP_MESSAGE,
      INVALID_RESET_SESSION_MESSAGE,
      OTP_RATE_LIMITED_MESSAGE,
      ...DEMO_ROLE_PRESETS.flatMap((p) => [p.label, p.description, p.badgeLabel]),
    ];
    for (const text of allMessages) {
      expect(isValidSentenceCase(text, { includeTechnicalSpecs: false })).toBe(
        true,
      );
    }
  });
});

describe('MockAuthService (NestJS-ready, sin secretos, sin storage)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('soporta los 4 presets demo sin secretos y vendedor en borrador con 0 PDFs', async () => {
    const service = new MockAuthService();

    // Presets no contienen contraseñas ni tokens hardcodeados
    const serializedPresets = JSON.stringify(DEMO_ROLE_PRESETS).toLowerCase();
    expect(serializedPresets).not.toContain('password');
    expect(serializedPresets).not.toContain('secret');
    expect(serializedPresets).not.toContain('bearer');

    const buyerRes = await service.loginWithDemoPreset('buyer');
    expect(buyerRes.ok).toBe(true);
    if (buyerRes.ok) {
      expect(buyerRes.data.role).toBe('buyer');
      expect(buyerRes.data.isDemoSession).toBe(true);
    }

    const sellerRes = await service.loginWithDemoPreset('seller');
    expect(sellerRes.ok).toBe(true);
    if (sellerRes.ok) {
      expect(sellerRes.data.role).toBe('seller');
      expect(sellerRes.data.sellerOnboardingStatus).toBe('draft');
      expect(sellerRes.data.requiredInitialPdfs).toBe(0);
    }

    const adminRes = await service.loginWithDemoPreset('admin');
    expect(adminRes.ok).toBe(true);
    if (adminRes.ok) {
      expect(adminRes.data.role).toBe('admin');
    }

    const errorRes = await service.loginWithDemoPreset('error');
    expect(errorRes.ok).toBe(false);
    if (!errorRes.ok) {
      expect(errorRes.error.code).toBe('INVALID_CREDENTIALS');
    }
  });

  test('registra comprador y vendedor (draft, 0 PDFs) y rechaza si faltan consentimientos Ley 1581', async () => {
    const service = new MockAuthService();

    const invalidBuyer: BuyerRegisterPayload = {
      role: 'buyer',
      fullName: 'Laura Gómez',
      email: 'laura@zenvu.co',
      password: TEST_PASS_STRONG,
      confirmPassword: TEST_PASS_STRONG,
      consents: DEFAULT_LEY_1581_CONSENTS,
    };
    const rejected = await service.register(invalidBuyer);
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.error.code).toBe('VALIDATION_ERROR');
      expect(rejected.error.fieldErrors?.consents).toBe(
        AUTH_VALIDATION_MESSAGES.missingConsents,
      );
    }

    const validSeller: SellerRegisterPayload = {
      role: 'seller',
      fullName: 'Andrés Morales',
      storeDraftName: 'Estudio Norte S.A.S.',
      sellerOnboardingStatus: 'draft',
      requiredInitialPdfs: 0,
      nit: '901555204-1',
      contactPhone: '300 555 0142',
      commercialTermsAccepted: true,
      email: 'norte@zenvu.co',
      password: TEST_PASS_STRONG,
      confirmPassword: TEST_PASS_STRONG,
      consents: {
        termsAccepted: true,
        personalDataAccepted: true,
        marketingAccepted: false,
      },
    };
    await expect(service.register({ ...validSeller, commercialTermsAccepted: false })).resolves.toMatchObject({ ok: false });
    await expect(service.register({ ...validSeller, nit: '123' })).resolves.toMatchObject({ ok: false });
    const created = await service.register(validSeller);
    await expect(service.register({ ...validSeller, email: 'otra@zenvu.co' })).resolves.toMatchObject({ ok: false, error: { fieldErrors: { nit: 'Ya hay una tienda con ese NIT.' } } });
    expect(created.ok).toBe(true);
    if (created.ok) {
      expect(created.data.role).toBe('seller');
      expect(created.data.sellerOnboardingStatus).toBe('draft');
      expect(created.data.requiredInitialPdfs).toBe(0);
      expect(created.data.displayName).toBe('Estudio Norte S.A.S.');
    }
  });

  test('garantiza anti-enumeración en recuperación, consumo único de resetSessionId y 0 escrituras en storage', async () => {
    const service = new MockAuthService();

    await service.register({
      role: 'buyer',
      fullName: 'Camila Rojas',
      email: 'existente@zenvu.co',
      password: TEST_PASS_STRONG,
      confirmPassword: TEST_PASS_STRONG,
      consents: {
        termsAccepted: true,
        personalDataAccepted: true,
        marketingAccepted: false,
      },
    });

    const existingRecovery = await service.requestPasswordRecovery({
      email: 'existente@zenvu.co',
    });
    const unknownRecovery = await service.requestPasswordRecovery({
      email: 'no-existe@ejemplo.co',
    });

    expect(existingRecovery.ok).toBe(true);
    expect(unknownRecovery.ok).toBe(true);
    if (existingRecovery.ok && unknownRecovery.ok) {
      expect(existingRecovery.data.neutralMessage).toBe(RECOVERY_NEUTRAL_MESSAGE);
      expect(unknownRecovery.data.neutralMessage).toBe(
        existingRecovery.data.neutralMessage,
      );
    }

    // OTP reservado 000000 falla con código neutro
    const badOtp = await service.verifyRecoveryOtp({
      email: 'existente@zenvu.co',
      otpCode: '000000',
    });
    expect(badOtp.ok).toBe(false);
    if (!badOtp.ok) {
      expect(badOtp.error.code).toBe('INVALID_OR_EXPIRED_OTP');
    }

    // OTP válido genera resetSessionId efímero de un solo uso
    const goodOtp = await service.verifyRecoveryOtp({
      email: 'existente@zenvu.co',
      otpCode: '482910',
    });
    expect(goodOtp.ok).toBe(true);
    if (!goodOtp.ok) {
      throw new Error('OTP válido esperado');
    }

    const firstReset = await service.resetPassword({
      email: 'existente@zenvu.co',
      resetSessionId: goodOtp.data.resetSessionId,
      newPassword: TEST_PASS_VERY_STRONG,
      confirmPassword: TEST_PASS_VERY_STRONG,
    });
    expect(firstReset).toEqual({ ok: true, data: { completed: true } });

    // Reutilizar el mismo resetSessionId y el mismo OTP tras completar debe fallar
    const replayReset = await service.resetPassword({
      email: 'existente@zenvu.co',
      resetSessionId: goodOtp.data.resetSessionId,
      newPassword: TEST_PASS_VERY_STRONG,
      confirmPassword: TEST_PASS_VERY_STRONG,
    });
    expect(replayReset.ok).toBe(false);
    if (!replayReset.ok) {
      expect(replayReset.error.code).toBe('INVALID_RESET_SESSION');
    }

    const replayOtp = await service.verifyRecoveryOtp({
      email: 'existente@zenvu.co',
      otpCode: '482910',
    });
    expect(replayOtp.ok).toBe(false);

    // Invariante estricto: cero escrituras a AsyncStorage en todo el flujo Auth
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
});
