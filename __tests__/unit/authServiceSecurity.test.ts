import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  MAX_OTP_FAILED_ATTEMPTS,
  MockAuthService,
  RESET_SESSION_TTL_MS,
} from '../../src/services/authService';

const TEST_NEW_PASS = 'Zenvu2026!#';

describe('Seguridad avanzada de MockAuthService (TTL, rate limit y revocación)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('invalida resetSessionId previo al reenviar, aplica TTL 10 min, limita 5 intentos OTP y limpia en signOut', async () => {
    const service = new MockAuthService();
    const nowSpy = jest.spyOn(Date, 'now');
    let currentNow = 1_700_000_000_000;
    nowSpy.mockImplementation(() => currentNow);

    // 1. Exige desafío activo antes de verificar OTP
    const noChallenge = await service.verifyRecoveryOtp({
      email: 'sin-desafio@zenvu.co',
      otpCode: '123456',
    });
    expect(noChallenge.ok).toBe(false);
    if (!noChallenge.ok) {
      expect(noChallenge.error.code).toBe('INVALID_OR_EXPIRED_OTP');
    }

    // 2. Reenviar invalida resetSessionId emitido previamente
    await service.requestPasswordRecovery({ email: 'ttl@zenvu.co' });
    const firstOtp = await service.verifyRecoveryOtp({
      email: 'ttl@zenvu.co',
      otpCode: '123456',
    });
    expect(firstOtp.ok).toBe(true);
    await service.requestPasswordRecovery({ email: 'ttl@zenvu.co' });
    if (firstOtp.ok) {
      const revoked = await service.resetPassword({
        email: 'ttl@zenvu.co',
        resetSessionId: firstOtp.data.resetSessionId,
        newPassword: TEST_NEW_PASS,
        confirmPassword: TEST_NEW_PASS,
      });
      expect(revoked.ok).toBe(false);
      if (!revoked.ok) expect(revoked.error.code).toBe('INVALID_RESET_SESSION');
    }

    // 3. Expiración por TTL de 10 minutos
    const secondOtp = await service.verifyRecoveryOtp({
      email: 'ttl@zenvu.co',
      otpCode: '654321',
    });
    expect(secondOtp.ok).toBe(true);
    currentNow += RESET_SESSION_TTL_MS + 1;
    if (secondOtp.ok) {
      const expired = await service.resetPassword({
        email: 'ttl@zenvu.co',
        resetSessionId: secondOtp.data.resetSessionId,
        newPassword: TEST_NEW_PASS,
        confirmPassword: TEST_NEW_PASS,
      });
      expect(expired.ok).toBe(false);
      if (!expired.ok) expect(expired.error.code).toBe('INVALID_RESET_SESSION');
    }

    // 4. Límite de 5 intentos fallidos OTP -> RATE_LIMITED + invalidación del desafío
    await service.requestPasswordRecovery({ email: 'rate@zenvu.co' });
    let lastCode = '';
    for (let i = 0; i < MAX_OTP_FAILED_ATTEMPTS; i += 1) {
      const attempt = await service.verifyRecoveryOtp({
        email: 'rate@zenvu.co',
        otpCode: '000000',
      });
      if (!attempt.ok) lastCode = attempt.error.code;
    }
    expect(lastCode).toBe('RATE_LIMITED');

    // 5. signOut limpia sesiones y desafíos en RAM, y soporte AbortSignal
    await service.requestPasswordRecovery({ email: 'out@zenvu.co' });
    await service.signOut();
    const afterSignOut = await service.verifyRecoveryOtp({
      email: 'out@zenvu.co',
      otpCode: '123456',
    });
    expect(afterSignOut.ok).toBe(false);

    const controller = new AbortController();
    controller.abort();
    const aborted = await service.signOut(controller.signal);
    expect(aborted.ok).toBe(false);
    if (!aborted.ok) expect(aborted.error.code).toBe('ABORTED');

    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    nowSpy.mockRestore();
  });
});
