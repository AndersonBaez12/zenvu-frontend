import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import {
  AuthHeading,
  AuthTextField,
  Button,
  Icon,
  PasswordStrengthMeter,
} from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';

export interface ResetPasswordFieldsProps {
  readonly newPassword: string;
  readonly confirmPassword: string;
  readonly passwordError: string | null;
  readonly confirmError: string | null;
  readonly disabled: boolean;
  readonly onChangeNewPassword: (value: string) => void;
  readonly onChangeConfirmPassword: (value: string) => void;
  readonly onSubmit: () => void;
}

/** Campos de nueva clave + medidor accesible + confirmación para P04B */
export function ResetPasswordFields({
  newPassword,
  confirmPassword,
  passwordError,
  confirmError,
  disabled,
  onChangeNewPassword,
  onChangeConfirmPassword,
  onSubmit,
}: ResetPasswordFieldsProps): React.JSX.Element {
  const responsive = useResponsive();
  const compact = responsive.fitDesktopViewport;

  return (
    <View style={styles.root}>
      <View style={styles.passwordGroup}>
        <AuthTextField
          testID="p04b-new-password-input"
          label="Nueva contraseña"
          value={newPassword}
          onChangeText={onChangeNewPassword}
          placeholder="Mínimo 8 caracteres"
          leadingIcon="lock"
          error={passwordError}
          disabled={disabled}
          secureTextEntry
          maxLength={128}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          compact={compact}
          required
        />
        <PasswordStrengthMeter
          password={newPassword}
          testID="p04b-password-meter"
        />
      </View>

      <AuthTextField
        testID="p04b-confirm-password-input"
        label="Confirmar contraseña"
        value={confirmPassword}
        onChangeText={onChangeConfirmPassword}
        placeholder="Repite tu nueva contraseña"
        leadingIcon="lock"
        error={confirmError}
        disabled={disabled}
        secureTextEntry
        maxLength={128}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        compact={compact}
        required
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: SPACING[3] },
  passwordGroup: { width: '100%', gap: 6, marginBottom: 4 },
  successBlock: { width: '100%', alignItems: 'center', gap: SPACING[3], paddingVertical: SPACING[3] },
  successCircle: { width: 52, height: 52, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  centeredText: { textAlign: 'center' },
  successCta: { minHeight: 54 },
  successMobile: { width: '100%', gap: SPACING[3] },
});

export interface ResetSuccessCardProps {
  readonly isSplitDesktop: boolean;
  readonly onGoToLogin: () => void;
  /** Móvil: el check vive en la vitrina y aquí quedan titular y acción */
  readonly isMobile?: boolean;
}

/** Estado de confirmación tras actualizar la contraseña en P04B */
export function ResetSuccessCard({
  isSplitDesktop,
  onGoToLogin,
  isMobile = false,
}: ResetSuccessCardProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();

  if (isMobile) {
    return (
      <View testID="p04b-success-state" style={styles.successMobile}>
        <AuthHeading testID="p04b-heading">Contraseña actualizada</AuthHeading>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
          Ya puedes entrar con tu nueva contraseña.
        </Text>
        <Button
          testID="p04b-success-login-cta"
          variant="primary"
          fullWidth
          label="Iniciar sesión"
          onPress={onGoToLogin}
          style={styles.successCta}
        />
      </View>
    );
  }

  return (
    <View testID="p04b-success-state" style={styles.successBlock}>
      <View
        style={[
          styles.successCircle,
          {
            backgroundColor: colors.statusSuccessBg,
            borderColor: colors.statusSuccessBorder,
            borderWidth: Math.max(1, components.statusBorderWidth),
          },
        ]}
      >
        <Icon name="check" size={26} color={colors.statusSuccess} />
      </View>

      <Text
        testID="p04b-heading"
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        style={[
          typography.pageTitle,
          styles.centeredText,
          { color: colors.textPrimary, fontSize: isSplitDesktop ? 26 : 24 },
        ]}
      >
        Contraseña actualizada
      </Text>
      <Text style={[typography.bodyDense, styles.centeredText, { color: colors.textSecondary }]}>
        Ya puedes entrar con tu nueva contraseña.
      </Text>

      <Button
        testID="p04b-success-login-cta"
        variant="primary"
        fullWidth
        label="Iniciar sesión"
        onPress={onGoToLogin}
        style={styles.successCta}
      />
    </View>
  );
}
