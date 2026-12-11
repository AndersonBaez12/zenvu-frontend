import type {
  AuthError,
  AuthResult,
  AuthRole,
  AuthSessionPreview,
  DemoRolePreset,
  DemoRolePresetOption,
} from '../types/auth';

export const RESET_SESSION_TTL_MS = 10 * 60 * 1000;
export const MAX_OTP_FAILED_ATTEMPTS = 5;
export const OTP_RATE_LIMITED_MESSAGE =
  'Probaste demasiadas veces. Pide un código nuevo.';

export const AUTH_API_ENDPOINTS = {
  login: '/api/v1/auth/login',
  register: '/api/v1/auth/register',
  requestPasswordRecovery: '/api/v1/auth/password/request-otp',
  verifyRecoveryOtp: '/api/v1/auth/password/verify-otp',
  resetPassword: '/api/v1/auth/password/reset',
  logout: '/api/v1/auth/logout',
} as const;

/** Mensaje neutro anti-enumeración obligatorio en recuperación de contraseña (P04) */
export const RECOVERY_NEUTRAL_MESSAGE =
  'Si este correo tiene una cuenta, ya enviamos un código válido por 10 minutos.';

export const INVALID_CREDENTIALS_MESSAGE =
  'El correo o la contraseña no coinciden.';

export const INVALID_OTP_MESSAGE =
  'Ese código no sirve o ya venció. Pide uno nuevo.';

export const INVALID_RESET_SESSION_MESSAGE =
  'Este código ya venció o se usó. Pide uno nuevo.';

/** Presets de prueba controlados en P03A (0 contraseñas ni secretos reales embebidos) */
export const DEMO_ROLE_PRESETS: readonly DemoRolePresetOption[] = [
  {
    preset: 'buyer',
    label: 'Comprador',
    description: 'Camila Rojas · Compradora',
    badgeLabel: 'Cuenta compradora',
    targetRole: 'buyer',
  },
  {
    preset: 'seller',
    label: 'Tienda',
    description: 'Taller Norte · En borrador',
    badgeLabel: 'Cuenta tienda',
    targetRole: 'seller',
  },
  {
    preset: 'admin',
    label: 'Administración',
    description: 'Equipo Zenvu · Administración',
    badgeLabel: 'Administración',
    targetRole: 'admin',
  },
  {
    preset: 'error',
    label: 'Probar error',
    description: 'Muestra un intento fallido',
    badgeLabel: 'Error de prueba',
  },
] as const;

export const DEMO_PROFILES: Readonly<
  Record<
    Exclude<DemoRolePreset, 'error'>,
    { readonly role: AuthRole; readonly displayName: string; readonly maskedEmail: string }
  >
> = {
  buyer: {
    role: 'buyer',
    displayName: 'Camila Rojas',
    maskedEmail: 'c***@zenvu.co',
  },
  seller: {
    role: 'seller',
    displayName: 'Taller Norte',
    maskedEmail: 't***@zenvu.co',
  },
  admin: {
    role: 'admin',
    displayName: 'Equipo Zenvu',
    maskedEmail: 'o***@zenvu.co',
  },
};

export function authFail<T>(error: AuthError): AuthResult<T> {
  return { ok: false, error };
}

export function authAbortedResult<T>(): AuthResult<T> {
  return authFail({ code: 'ABORTED', message: 'La solicitud fue cancelada.' });
}

export function buildAuthSessionPreview(
  sessionId: string,
  role: AuthRole,
  displayName: string,
  maskedEmail: string,
  isDemoSession: boolean,
): AuthSessionPreview {
  return {
    sessionId,
    role,
    displayName,
    maskedEmail,
    ...(role === 'seller'
      ? { sellerOnboardingStatus: 'draft' as const, requiredInitialPdfs: 0 as const }
      : {}),
    isDemoSession,
    authenticatedAtIso: new Date().toISOString(),
  };
}
