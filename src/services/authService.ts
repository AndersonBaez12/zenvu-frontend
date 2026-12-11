import type {
  AuthResult,
  AuthRole,
  AuthSessionPreview,
  DemoRolePreset,
  LoginPayload,
  RecoveryOtpVerifyPayload,
  RecoveryRequestConfirmation,
  RecoveryRequestPayload,
  RecoveryVerificationToken,
  RegisterPayload,
  ResetPasswordPayload,
} from '../types/auth';
import {
  AUTH_VALIDATION_MESSAGES,
  maskEmailAddress,
  normalizeEmail,
  validateEmail,
  validateLoginPayload,
  validateOtpCode,
  validateRegisterPayload,
  validateResetPasswordPayload,
} from '../utils/authValidation';
import {
  authAbortedResult,
  authFail,
  buildAuthSessionPreview,
  DEMO_PROFILES,
  INVALID_CREDENTIALS_MESSAGE,
  INVALID_OTP_MESSAGE,
  INVALID_RESET_SESSION_MESSAGE,
  MAX_OTP_FAILED_ATTEMPTS,
  OTP_RATE_LIMITED_MESSAGE,
  RECOVERY_NEUTRAL_MESSAGE,
  RESET_SESSION_TTL_MS,
} from './authPresets';

export {
  AUTH_API_ENDPOINTS,
  DEMO_ROLE_PRESETS,
  INVALID_CREDENTIALS_MESSAGE,
  INVALID_OTP_MESSAGE,
  INVALID_RESET_SESSION_MESSAGE,
  MAX_OTP_FAILED_ATTEMPTS,
  OTP_RATE_LIMITED_MESSAGE,
  RECOVERY_NEUTRAL_MESSAGE,
  RESET_SESSION_TTL_MS,
} from './authPresets';

export interface AuthService {
  login(payload: LoginPayload, signal?: AbortSignal): Promise<AuthResult<AuthSessionPreview>>;
  loginWithDemoPreset(
    preset: DemoRolePreset,
    signal?: AbortSignal,
  ): Promise<AuthResult<AuthSessionPreview>>;
  register(payload: RegisterPayload, signal?: AbortSignal): Promise<AuthResult<AuthSessionPreview>>;
  requestPasswordRecovery(
    payload: RecoveryRequestPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<RecoveryRequestConfirmation>>;
  verifyRecoveryOtp(
    payload: RecoveryOtpVerifyPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<RecoveryVerificationToken>>;
  resetPassword(
    payload: ResetPasswordPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<{ readonly completed: true }>>;
  signOut(signal?: AbortSignal): Promise<AuthResult<{ readonly signedOut: true }>>;
}

interface PendingResetEntry {
  readonly email: string;
  readonly createdAtMs: number;
}

interface RecoveryChallengeEntry {
  readonly createdAtMs: number;
  failedAttempts: number;
}

interface RegisteredAccountPreview {
  readonly role: AuthRole;
  readonly displayName: string;
}

const RESERVED_INVALID_OTP = '000000';

/**
 * Servicio local desacoplado detrás de `AuthService` (NestJS-ready).
 * - Estado 100 % volátil en RAM (0 escrituras en AsyncStorage / localStorage).
 * - TTL 10 min, máx. 5 intentos OTP, invalidación al reenviar y consumo único.
 */
export class MockAuthService implements AuthService {
  private readonly resetSessions = new Map<string, PendingResetEntry>();
  private readonly recoveryChallenges = new Map<string, RecoveryChallengeEntry>();
  private readonly ramAccounts = new Map<string, RegisteredAccountPreview>();
  private readonly registeredNits = new Set<string>();
  private sequenceCounter = 0;

  private nextEphemeralId(prefix: string): string {
    const uuid = globalThis.crypto?.randomUUID?.();
    if (uuid) return `${prefix}-${uuid}`;
    this.sequenceCounter += 1;
    return `${prefix}-${Date.now().toString(36)}-${this.sequenceCounter}`;
  }

  private invalidateResetSessionsForEmail(normalizedEmail: string): void {
    for (const [sessionId, entry] of this.resetSessions.entries()) {
      if (entry.email === normalizedEmail) {
        this.resetSessions.delete(sessionId);
      }
    }
  }

  async login(payload: LoginPayload, signal?: AbortSignal): Promise<AuthResult<AuthSessionPreview>> {
    if (signal?.aborted) return authAbortedResult();

    const fieldErrors = validateLoginPayload(payload);
    if (Object.keys(fieldErrors).length > 0) {
      return authFail({ code: 'VALIDATION_ERROR', message: 'Revisa los campos marcados antes de continuar.', fieldErrors, statusCode: 400 });
    }
    if (payload.password.length < 8) {
      return authFail({ code: 'INVALID_CREDENTIALS', message: INVALID_CREDENTIALS_MESSAGE, statusCode: 401 });
    }

    const normalizedEmail = normalizeEmail(payload.email);
    const registered = this.ramAccounts.get(normalizedEmail);
    return {
      ok: true,
      data: buildAuthSessionPreview(
        this.nextEphemeralId('ram-session'),
        registered?.role ?? 'buyer',
        registered?.displayName ?? 'Usuario ZENVU',
        maskEmailAddress(normalizedEmail),
        false,
      ),
    };
  }

  async loginWithDemoPreset(
    preset: DemoRolePreset,
    signal?: AbortSignal,
  ): Promise<AuthResult<AuthSessionPreview>> {
    if (signal?.aborted) return authAbortedResult();
    if (preset === 'error') {
      return authFail({ code: 'INVALID_CREDENTIALS', message: INVALID_CREDENTIALS_MESSAGE, statusCode: 401 });
    }

    const profile = DEMO_PROFILES[preset];
    return {
      ok: true,
      data: buildAuthSessionPreview(
        this.nextEphemeralId(`demo-${preset}`),
        profile.role,
        profile.displayName,
        profile.maskedEmail,
        true,
      ),
    };
  }

  async register(
    payload: RegisterPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<AuthSessionPreview>> {
    if (signal?.aborted) return authAbortedResult();

    const fieldErrors = validateRegisterPayload(payload);
    if (Object.keys(fieldErrors).length > 0) {
      return authFail({
        code: 'VALIDATION_ERROR',
        message: fieldErrors.consents ?? 'Revisa los campos marcados antes de continuar.',
        fieldErrors,
        statusCode: 400,
      });
    }

    const normalizedEmail = normalizeEmail(payload.email);
    const displayName =
      payload.role === 'seller' && payload.storeDraftName?.trim()
        ? payload.storeDraftName.trim()
        : payload.fullName.trim();

    if (payload.role === 'seller') {
      const nit = payload.nit.slice(0, 9);
      if (this.registeredNits.has(nit)) {
        return authFail({ code: 'VALIDATION_ERROR', message: 'Ya hay una tienda con ese NIT.', fieldErrors: { nit: 'Ya hay una tienda con ese NIT.' }, statusCode: 409 });
      }
      this.registeredNits.add(nit);
    }

    this.ramAccounts.set(normalizedEmail, { role: payload.role, displayName });
    return {
      ok: true,
      data: buildAuthSessionPreview(
        this.nextEphemeralId(`ram-${payload.role}`),
        payload.role,
        displayName,
        maskEmailAddress(normalizedEmail),
        false,
      ),
    };
  }

  async requestPasswordRecovery(
    payload: RecoveryRequestPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<RecoveryRequestConfirmation>> {
    if (signal?.aborted) return authAbortedResult();

    const emailError = validateEmail(payload.email);
    if (emailError) {
      return authFail({
        code: 'VALIDATION_ERROR',
        message: emailError,
        fieldErrors: { email: emailError },
        statusCode: 400,
      });
    }

    const normalizedEmail = normalizeEmail(payload.email);
    this.invalidateResetSessionsForEmail(normalizedEmail);
    this.recoveryChallenges.set(normalizedEmail, {
      createdAtMs: Date.now(),
      failedAttempts: 0,
    });

    return {
      ok: true,
      data: {
        maskedEmail: maskEmailAddress(normalizedEmail),
        expiresInMinutes: 10,
        resendCooldownSeconds: 60,
        neutralMessage: RECOVERY_NEUTRAL_MESSAGE,
      },
    };
  }

  async verifyRecoveryOtp(
    payload: RecoveryOtpVerifyPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<RecoveryVerificationToken>> {
    if (signal?.aborted) return authAbortedResult();

    const fieldErrors: Record<string, string> = {};
    const emailError = validateEmail(payload.email);
    const otpError = validateOtpCode(payload.otpCode);
    if (emailError) fieldErrors.email = emailError;
    if (otpError) fieldErrors.otpCode = otpError;
    if (Object.keys(fieldErrors).length > 0) {
      return authFail({
        code: 'VALIDATION_ERROR',
        message: otpError ?? emailError ?? AUTH_VALIDATION_MESSAGES.invalidOtp,
        fieldErrors,
        statusCode: 400,
      });
    }

    const normalizedEmail = normalizeEmail(payload.email);
    const challenge = this.recoveryChallenges.get(normalizedEmail);
    const now = Date.now();
    if (!challenge || now - challenge.createdAtMs > RESET_SESSION_TTL_MS) {
      this.recoveryChallenges.delete(normalizedEmail);
      return authFail({
        code: 'INVALID_OR_EXPIRED_OTP',
        message: INVALID_OTP_MESSAGE,
        fieldErrors: { otpCode: INVALID_OTP_MESSAGE },
        statusCode: 400,
      });
    }

    if (payload.otpCode === RESERVED_INVALID_OTP) {
      challenge.failedAttempts += 1;
      if (challenge.failedAttempts >= MAX_OTP_FAILED_ATTEMPTS) {
        this.recoveryChallenges.delete(normalizedEmail);
        this.invalidateResetSessionsForEmail(normalizedEmail);
        return authFail({
          code: 'RATE_LIMITED',
          message: OTP_RATE_LIMITED_MESSAGE,
          fieldErrors: { otpCode: OTP_RATE_LIMITED_MESSAGE },
          statusCode: 429,
        });
      }
      return authFail({
        code: 'INVALID_OR_EXPIRED_OTP',
        message: INVALID_OTP_MESSAGE,
        fieldErrors: { otpCode: INVALID_OTP_MESSAGE },
        statusCode: 400,
      });
    }

    this.invalidateResetSessionsForEmail(normalizedEmail);
    const resetSessionId = this.nextEphemeralId('reset-ram');
    this.resetSessions.set(resetSessionId, { email: normalizedEmail, createdAtMs: now });

    return {
      ok: true,
      data: {
        email: normalizedEmail,
        maskedEmail: maskEmailAddress(normalizedEmail),
        resetSessionId,
        verifiedAtIso: new Date(now).toISOString(),
      },
    };
  }

  async resetPassword(
    payload: ResetPasswordPayload,
    signal?: AbortSignal,
  ): Promise<AuthResult<{ readonly completed: true }>> {
    if (signal?.aborted) return authAbortedResult();

    const fieldErrors = validateResetPasswordPayload(payload);
    if (Object.keys(fieldErrors).length > 0) {
      return authFail({
        code: 'VALIDATION_ERROR',
        message: 'Revisa los campos marcados antes de continuar.',
        fieldErrors,
        statusCode: 400,
      });
    }

    const normalizedEmail = normalizeEmail(payload.email);
    const entry = this.resetSessions.get(payload.resetSessionId);
    const isExpired = !entry || Date.now() - entry.createdAtMs > RESET_SESSION_TTL_MS;

    if (!entry || entry.email !== normalizedEmail || isExpired) {
      this.resetSessions.delete(payload.resetSessionId);
      return authFail({
        code: 'INVALID_RESET_SESSION',
        message: INVALID_RESET_SESSION_MESSAGE,
        statusCode: 400,
      });
    }

    this.resetSessions.delete(payload.resetSessionId);
    this.recoveryChallenges.delete(normalizedEmail);
    return { ok: true, data: { completed: true } };
  }

  async signOut(signal?: AbortSignal): Promise<AuthResult<{ readonly signedOut: true }>> {
    if (signal?.aborted) return authAbortedResult();
    this.resetSessions.clear();
    this.recoveryChallenges.clear();
    return { ok: true, data: { signedOut: true } };
  }
}

export const defaultAuthService: AuthService = new MockAuthService();
