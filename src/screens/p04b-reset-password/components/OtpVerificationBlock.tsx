import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthOtpInput } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';

export interface OtpVerificationBlockProps {
  readonly otpCode: string;
  readonly otpError: string | null;
  readonly resendSeconds: number;
  readonly resendAnnouncement: string | null;
  readonly disabled: boolean;
  readonly canResend: boolean;
  readonly onChangeOtp: (next: string) => void;
  readonly onResend: () => void;
  /** Móvil: el código es la vitrina (teclas grandes 3+3, correo arriba) */
  readonly showcase?: boolean;
  readonly maskedEmail?: string | null;
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Cabecera OTP + cuenta regresiva `tabular-nums` + botón reenvío + `AuthOtpInput` */
export function OtpVerificationBlock({
  otpCode,
  otpError,
  resendSeconds,
  resendAnnouncement,
  disabled,
  canResend,
  onChangeOtp,
  onResend,
  showcase = false,
  maskedEmail,
}: OtpVerificationBlockProps): React.JSX.Element {
  const { colors, typography, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [resendFocused, setResendFocused] = useState<boolean>(false);

  const resendNode = resendSeconds > 0 ? (
    <Text
      testID="p04b-resend-countdown"
      aria-live="off"
      style={[
        typography.micro,
        TABULAR_NUMS_STYLE,
        { color: colors.textSecondary },
      ]}
    >
      {`Reenviar en ${formatCountdown(resendSeconds)}`}
    </Text>
  ) : (
    <Pressable
      testID="p04b-resend-button"
      accessibilityRole="button"
      accessibilityLabel="Reenviar código de verificación"
      disabled={!canResend}
      onPress={onResend}
      onFocus={() => setResendFocused(true)}
      onBlur={() => setResendFocused(false)}
      style={[
        styles.resendButton,
        getWebFocusRingStyle(resendFocused, colors.focusRing, {
          disabled: !canResend,
        }),
      ]}
    >
      <Text
        style={[
          typography.micro,
          {
            color: colors.accentText,
            fontWeight: '600',
            textDecorationLine: isHighContrast ? 'underline' : 'none',
          },
        ]}
      >
        Reenviar código
      </Text>
    </Pressable>
  );

  const announcementNode = resendAnnouncement ? (
    <Text
      testID="p04b-resend-live"
      aria-live="polite"
      accessibilityLiveRegion="polite"
      style={[typography.micro, { color: colors.textSecondary }]}
    >
      {resendAnnouncement}
    </Text>
  ) : null;

  if (showcase) {
    const narrow = responsive.width < 360;
    const emailNode = (
      <Text style={[typography.bodyDense, styles.email, { color: colors.textSecondary }]}>
        {maskedEmail ?? 'Escribe el código que enviamos a tu correo.'}
      </Text>
    );

    return (
      <View style={styles.showcase}>
        {narrow ? (
          <View style={styles.headerRow}>
            {emailNode}
            {resendNode}
          </View>
        ) : (
          emailNode
        )}
        <AuthOtpInput
          testID="p04b-otp-input"
          value={otpCode}
          onChange={onChangeOtp}
          error={otpError}
          disabled={disabled}
          variant="showcase"
          cellHeight={Math.round(Math.min(96, Math.max(64, responsive.height * 0.1)))}
        />
        {narrow ? null : <View style={styles.resendCenter}>{resendNode}</View>}
        {announcementNode}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <Text
          style={[
            typography.bodyDense,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          Código de 6 dígitos
        </Text>
        {resendNode}
      </View>

      <AuthOtpInput
        testID="p04b-otp-input"
        value={otpCode}
        onChange={onChangeOtp}
        error={otpError}
        disabled={disabled}
      />

      {announcementNode}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 6 },
  showcase: { width: '100%', gap: 10 },
  email: { flexShrink: 1 },
  resendCenter: {
    minHeight: TOUCH_TARGETS.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  resendButton: {
    minHeight: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: RADII.sm,
  },
});
