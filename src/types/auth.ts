/** Roles RBAC de la plataforma ZENVU */
export type AuthRole = 'buyer' | 'seller' | 'admin';

/**
 * Rol seleccionable en registro (P03B).
 * Invariante estricto: mutuamente excluyente (nunca un arreglo ni ambos a la vez).
 * El rol `admin` nunca se auto-registra desde UI pública.
 */
export type RegistrationRole = 'buyer' | 'seller';

/** Estado inicial obligatorio al crear cuenta de vendedor sin fricción (Plan Escudo) */
export type SellerOnboardingStatus = 'draft';

/** Presets de demostración controlada en P03A (0 secretos ni contraseñas embebidas) */
export type DemoRolePreset = 'buyer' | 'seller' | 'admin' | 'error';

/** Proveedores de acceso social sobrio en P03A */
export type AuthSocialProvider = 'google' | 'apple' | 'facebook';

export interface DemoRolePresetOption {
  readonly preset: DemoRolePreset;
  readonly label: string;
  readonly description: string;
  readonly badgeLabel: string;
  readonly targetRole?: AuthRole;
}

/**
 * Consentimientos Ley 1581 de 2012 (Habeas Data · Colombia) y DSA Art. 25.
 * Invariante: todos los valores iniciales son estrictamente `false` (prohibido premarcar).
 * Validación obligatoria: `termsAccepted && personalDataAccepted`.
 * `marketingAccepted` es estrictamente opcional.
 */
export interface Ley1581Consents {
  readonly termsAccepted: boolean;
  readonly personalDataAccepted: boolean;
  readonly marketingAccepted: boolean;
}

export const DEFAULT_LEY_1581_CONSENTS: Ley1581Consents = {
  termsAccepted: false,
  personalDataAccepted: false,
  marketingAccepted: false,
} as const;

export interface LoginPayload {
  readonly email: string;
  readonly password: string;
  readonly rememberMe?: boolean;
}

interface BaseRegisterPayload {
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly consents: Ley1581Consents;
}

export interface BuyerRegisterPayload extends BaseRegisterPayload {
  readonly role: 'buyer';
}

export interface SellerRegisterPayload extends BaseRegisterPayload {
  readonly role: 'seller';
  /** Vendedor inicia en borrador sin documentos bloqueantes */
  readonly sellerOnboardingStatus: SellerOnboardingStatus;
  /** Cero PDFs requeridos durante el registro inicial */
  readonly requiredInitialPdfs: 0;
  readonly storeDraftName?: string;
  /** RF-09: sin NIT y sin aceptar los términos comerciales no hay tienda. */
  readonly nit: string;
  readonly contactPhone: string;
  readonly commercialTermsAccepted: boolean;
}

/** Unión discriminada: impide en tiempo de compilación mezclar buyer y seller */
export type RegisterPayload = BuyerRegisterPayload | SellerRegisterPayload;

export interface RecoveryRequestPayload {
  readonly email: string;
}

export interface RecoveryOtpVerifyPayload {
  readonly email: string;
  /** Exactamente 6 dígitos numéricos */
  readonly otpCode: string;
}

export interface ResetPasswordPayload {
  readonly email: string;
  /** Identificador efímero en memoria emitido tras verificar el OTP */
  readonly resetSessionId: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
  readonly otpCode?: string;
}

/**
 * Sesión ligera de previsualización UI.
 * INVARIANTE DE SEGURIDAD: existe únicamente en memoria (RAM / React state).
 * Jamás se persiste en localStorage, sessionStorage ni AsyncStorage.
 */
export interface AuthSessionPreview {
  readonly sessionId: string;
  readonly role: AuthRole;
  readonly displayName: string;
  readonly maskedEmail: string;
  readonly sellerOnboardingStatus?: SellerOnboardingStatus;
  readonly requiredInitialPdfs?: 0;
  readonly isDemoSession: boolean;
  readonly authenticatedAtIso: string;
}

/** Resultado neutro al solicitar recuperación (sin enumeración de cuentas) */
export interface RecoveryRequestConfirmation {
  readonly maskedEmail: string;
  readonly expiresInMinutes: 10;
  readonly resendCooldownSeconds: 60;
  readonly neutralMessage: string;
}

/** Autorización efímera en memoria tras validar OTP de 6 dígitos en P04 */
export interface RecoveryVerificationToken {
  readonly email: string;
  readonly maskedEmail: string;
  readonly resetSessionId: string;
  readonly verifiedAtIso: string;
}

export type AuthErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_OR_EXPIRED_OTP'
  | 'INVALID_RESET_SESSION'
  | 'RATE_LIMITED'
  | 'NETWORK_OFFLINE'
  | 'SERVER_ERROR'
  | 'ABORTED';

export interface AuthError {
  readonly code: AuthErrorCode;
  readonly message: string;
  readonly fieldErrors?: Readonly<Record<string, string>>;
  readonly statusCode?: number;
}

export type AuthResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: AuthError };

export interface PasswordStrengthChecks {
  readonly hasMinLength: boolean;
  readonly hasUppercase: boolean;
  readonly hasLowercase: boolean;
  readonly hasNumber: boolean;
  readonly hasSymbol: boolean;
}

export type PasswordStrengthLevel = 'weak' | 'fair' | 'strong' | 'very-strong';

export interface PasswordStrengthResult {
  readonly isValid: boolean;
  readonly level: PasswordStrengthLevel;
  readonly score: 0 | 1 | 2 | 3 | 4;
  readonly label: string;
  readonly checks: PasswordStrengthChecks;
  readonly errorMessage: string | null;
}

/** Alias retrocompatible para consumidores que referencien PasswordValidationResult */
export type PasswordValidationResult = PasswordStrengthResult;

export type AuthNoticeTone = 'info' | 'success' | 'warning' | 'danger';

export interface AuthBannerNotice {
  readonly tone: AuthNoticeTone;
  readonly title: string;
  readonly message: string;
}
