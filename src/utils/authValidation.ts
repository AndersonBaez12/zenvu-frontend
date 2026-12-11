import type {
  Ley1581Consents,
  LoginPayload,
  PasswordStrengthChecks,
  PasswordStrengthLevel,
  PasswordStrengthResult,
  RegisterPayload,
  RegistrationRole,
  ResetPasswordPayload,
} from '../types/auth';
import type { UiAsyncState } from '../types/ui';

export const AUTH_VALIDATION_MESSAGES = {
  invalidEmail: 'Ingresa un correo válido.',
  invalidFullName: 'Ingresa tu nombre completo.',
  invalidCommercialName: 'Ingresa el nombre de tu tienda.',
  invalidPassword:
    'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.',
  invalidPasswordPolicy:
    'La contraseña debe tener entre 8 y 128 caracteres, sin caracteres de control.',
  requiredPassword: 'Ingresa tu contraseña para continuar.',
  passwordMismatch: 'Las contraseñas no coinciden.',
  invalidRole: 'Selecciona un tipo de cuenta para continuar.',
  missingConsents:
    'Acepta los términos de uso y autoriza el uso de tus datos para continuar.',
  missingTerms: 'Acepta los términos de uso para continuar.',
  missingPersonalData: 'Autoriza el uso de tus datos para crear la cuenta.',
  invalidOtp: 'Escribe los 6 números del código.',
  invalidSellerDraft:
    'La tienda inicia en borrador sin documentos iniciales.',
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const OTP_EXACT_PATTERN = /^\d{6}$/;

function hasControlCharacters(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 31 || code === 127) {
      return true;
    }
  }
  return false;
}

/** Normaliza el correo eliminando espacios extremos y pasando a minúsculas */
export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Valida sintaxis, límites RFC básicos y ausencia de espacios */
export function validateEmail(raw: string): string | null {
  const normalized = normalizeEmail(raw);
  if (
    normalized.length === 0 ||
    normalized.length > 254 ||
    hasControlCharacters(normalized) ||
    !EMAIL_PATTERN.test(normalized)
  ) {
    return AUTH_VALIDATION_MESSAGES.invalidEmail;
  }
  const atIndex = normalized.indexOf('@');
  return atIndex <= 0 || atIndex > 64 ? AUTH_VALIDATION_MESSAGES.invalidEmail : null;
}

/** Valida nombre completo (2..80 caracteres sin caracteres de control) */
export function validateFullName(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed.length < 2 || trimmed.length > 80 || hasControlCharacters(trimmed)
    ? AUTH_VALIDATION_MESSAGES.invalidFullName
    : null;
}

/** Valida nombre comercial de tienda en borrador (2..80 caracteres sin control) */
export function validateCommercialName(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed.length < 2 || trimmed.length > 80 || hasControlCharacters(trimmed)
    ? AUTH_VALIDATION_MESSAGES.invalidCommercialName
    : null;
}

export const MAX_PASSWORD_LENGTH = 128;

/**
 * Evalúa política y fortaleza accesible de contraseña (4 niveles: Débil, Media, Fuerte, Muy fuerte).
 * Regla obligatoria ZENVU: `8..128` caracteres, sin caracteres de control, al menos 1 mayúscula, 1 minúscula y 1 número.
 */
export function evaluatePasswordStrength(
  password: string,
): PasswordStrengthResult {
  const hasInvalidControls = hasControlCharacters(password);
  const exceedsMaxLength = password.length > MAX_PASSWORD_LENGTH;
  const checks: PasswordStrengthChecks = {
    hasMinLength: password.length >= 8 && !exceedsMaxLength,
    hasUppercase: /[A-ZÁÉÍÓÚÜÑ]/.test(password),
    hasLowercase: /[a-záéíóúüñ]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s]/.test(password),
  };

  const isValid =
    !hasInvalidControls &&
    !exceedsMaxLength &&
    checks.hasMinLength &&
    checks.hasUppercase &&
    checks.hasLowercase &&
    checks.hasNumber;

  let score: 0 | 1 | 2 | 3 | 4;
  let level: PasswordStrengthLevel;
  let label: string;

  if (password.length === 0) {
    score = 0;
    level = 'weak';
    label = 'Pendiente';
  } else if (hasInvalidControls || exceedsMaxLength) {
    score = 1;
    level = 'weak';
    label = 'Débil';
  } else if (isValid && password.length >= 10 && checks.hasSymbol) {
    score = 4;
    level = 'very-strong';
    label = 'Muy fuerte';
  } else if (isValid) {
    score = 3;
    level = 'strong';
    label = 'Fuerte';
  } else {
    const classCount = [
      checks.hasUppercase,
      checks.hasLowercase,
      checks.hasNumber,
      checks.hasSymbol,
    ].filter(Boolean).length;

    if (checks.hasMinLength && classCount >= 2) {
      score = 2;
      level = 'fair';
      label = 'Media';
    } else {
      score = 1;
      level = 'weak';
      label = 'Débil';
    }
  }

  return {
    isValid,
    level,
    score,
    label,
    checks,
    errorMessage: isValid
      ? null
      : hasInvalidControls || exceedsMaxLength
        ? AUTH_VALIDATION_MESSAGES.invalidPasswordPolicy
        : AUTH_VALIDATION_MESSAGES.invalidPassword,
  };
}

/** Valida contraseña contra la política mínima obligatoria */
export function validatePassword(password: string): string | null {
  return evaluatePasswordStrength(password).errorMessage;
}

export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string,
): string | null {
  return confirmPassword.length === 0 || password !== confirmPassword
    ? AUTH_VALIDATION_MESSAGES.passwordMismatch
    : null;
}

export function isRegistrationRole(value: unknown): value is RegistrationRole {
  return value === 'buyer' || value === 'seller';
}

export function validateRegistrationRole(role: unknown): string | null {
  return isRegistrationRole(role) ? null : AUTH_VALIDATION_MESSAGES.invalidRole;
}

export function validateLey1581Consents(consents: Ley1581Consents): string | null {
  return !consents.termsAccepted || !consents.personalDataAccepted
    ? AUTH_VALIDATION_MESSAGES.missingConsents
    : null;
}

export interface Ley1581ConsentFieldErrors {
  readonly termsAccepted: string | null;
  readonly personalDataAccepted: string | null;
}

/** Devuelve errores granulares por cada casilla legal obligatoria */
export function getLey1581ConsentFieldErrors(
  consents: Ley1581Consents,
): Ley1581ConsentFieldErrors {
  return {
    termsAccepted: consents.termsAccepted
      ? null
      : AUTH_VALIDATION_MESSAGES.missingTerms,
    personalDataAccepted: consents.personalDataAccepted
      ? null
      : AUTH_VALIDATION_MESSAGES.missingPersonalData,
  };
}

/** Remueve cualquier carácter no numérico y recorta exactamente a 6 dígitos */
export function sanitizeOtpInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

/** Valida que el código OTP tenga exactamente 6 dígitos numéricos */
export function validateOtpCode(code: string): string | null {
  return OTP_EXACT_PATTERN.test(code)
    ? null
    : AUTH_VALIDATION_MESSAGES.invalidOtp;
}

/** Enmascara la parte local de un correo para mostrarlo en UI sin exponer PII completa */
export function maskEmailAddress(email: string): string {
  const normalized = normalizeEmail(email);
  const atIndex = normalized.indexOf('@');
  if (atIndex <= 0) {
    return '***';
  }
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  if (domain.length === 0) {
    return '***';
  }
  const visiblePrefix = local.slice(0, 1);
  return `${visiblePrefix}***@${domain}`;
}

/** Guardia uniforme anti-doble-envío y protección en estados `offline` / `loading` */
export function canSubmitAuthForm(
  isSubmitting: boolean,
  uiState: UiAsyncState,
): boolean {
  if (isSubmitting) {
    return false;
  }
  return uiState !== 'offline' && uiState !== 'loading';
}

/** Valida campos de `LoginPayload` devolviendo errores por campo */
export function validateLoginPayload(
  payload: LoginPayload,
): Readonly<Record<string, string>> {
  const errors: Record<string, string> = {};
  const emailError = validateEmail(payload.email);
  if (emailError) errors.email = emailError;
  if (payload.password.length === 0) {
    errors.password = AUTH_VALIDATION_MESSAGES.requiredPassword;
  }
  return errors;
}

/** Valida `RegisterPayload` completo (rol exclusivo, borrador vendedor 0 PDFs y Ley 1581) */
export function validateRegisterPayload(
  payload: RegisterPayload,
): Readonly<Record<string, string>> {
  const errors: Record<string, string> = {};
  const roleError = validateRegistrationRole(payload.role);
  if (roleError) errors.role = roleError;

  const nameError = validateFullName(payload.fullName);
  if (nameError) errors.fullName = nameError;

  if (payload.role === 'seller') {
    if (payload.storeDraftName && payload.storeDraftName.trim().length > 0) {
      const commercialError = validateCommercialName(payload.storeDraftName);
      if (commercialError) errors.storeDraftName = commercialError;
    }
    if (
      payload.sellerOnboardingStatus !== 'draft' ||
      payload.requiredInitialPdfs !== 0
    ) {
      errors.role = AUTH_VALIDATION_MESSAGES.invalidSellerDraft;
    }
    const nitError = validateNit(payload.nit);
    if (nitError) errors.nit = nitError;
    const phoneError = validateContactPhone(payload.contactPhone);
    if (phoneError) errors.contactPhone = phoneError;
    if (!payload.commercialTermsAccepted) errors.commercialTerms = 'Acepta los términos comerciales para abrir la tienda.';
  }

  const emailError = validateEmail(payload.email);
  if (emailError) errors.email = emailError;

  const pwdResult = evaluatePasswordStrength(payload.password);
  if (!pwdResult.isValid && pwdResult.errorMessage) {
    errors.password = pwdResult.errorMessage;
  }

  const confirmError = validatePasswordConfirmation(
    payload.password,
    payload.confirmPassword,
  );
  if (confirmError) errors.confirmPassword = confirmError;

  const consentsError = validateLey1581Consents(payload.consents);
  if (consentsError) errors.consents = consentsError;

  return errors;
}

/** Valida `ResetPasswordPayload` devolviendo errores por campo */
export function validateResetPasswordPayload(
  payload: ResetPasswordPayload,
): Readonly<Record<string, string>> {
  const errors: Record<string, string> = {};
  const emailError = validateEmail(payload.email);
  if (emailError) errors.email = emailError;

  const pwdResult = evaluatePasswordStrength(payload.newPassword);
  if (!pwdResult.isValid && pwdResult.errorMessage) {
    errors.newPassword = pwdResult.errorMessage;
  }

  const confirmError = validatePasswordConfirmation(
    payload.newPassword,
    payload.confirmPassword,
  );
  if (confirmError) errors.confirmPassword = confirmError;

  return errors;
}

/** NIT colombiano: 9 dígitos y, si viene, el de verificación. */
export function normalizeNit(value: string): string {
  return value.replace(/[.\s-]/g, '');
}

export function validateNit(value: string): string | null {
  return /^\d{9,10}$/.test(normalizeNit(value)) ? null : 'Escribe el NIT, por ejemplo 901.555.204-1.';
}

export function validateContactPhone(value: string): string | null {
  return /^\d{7,15}$/.test(value.replace(/[\s()+-]/g, '')) ? null : 'Escribe un teléfono de contacto.';
}
