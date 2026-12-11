import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AuthTextField,
  Button,
  Icon,
  PasswordStrengthMeter,
} from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { RegistrationRole } from '../../../types/auth';
import { RegistrationRoleSelector } from './RegistrationRoleSelector';

export interface RegisterStepPersonalErrors {
  readonly fullName?: string | null;
  readonly storeDraftName?: string | null;
  readonly email?: string | null;
  readonly password?: string | null;
  readonly confirmPassword?: string | null;
  readonly nit?: string | null;
  readonly contactPhone?: string | null;
}

export interface RegisterStepPersonalProps {
  readonly nit: string;
  readonly contactPhone: string;
  readonly onChangeNit: (value: string) => void;
  readonly onChangeContactPhone: (value: string) => void;
  readonly role: RegistrationRole;
  readonly fullName: string;
  readonly storeDraftName: string;
  readonly email: string;
  readonly password: string;
  readonly confirmPassword: string;
  readonly errors: RegisterStepPersonalErrors;
  readonly disabled: boolean;
  readonly onChangeRole: (role: RegistrationRole) => void;
  readonly onChangeFullName: (value: string) => void;
  readonly onChangeStoreDraftName: (value: string) => void;
  readonly onChangeEmail: (value: string) => void;
  readonly onChangePassword: (value: string) => void;
  readonly onChangeConfirmPassword: (value: string) => void;
  readonly onContinue: () => void;
  readonly onGoToLogin: () => void;
  /** Móvil: "Continuar" vive en la barra fija de la pantalla */
  readonly isMobile?: boolean;
  /** `false` cuando el rol ya se elige con las puertas sobre el mostrador */
  readonly showRoleSelector?: boolean;
}

/**
 * Paso 1 de P03B (`1 Datos`):
 * - Selector excluyente `Quiero comprar` | `Quiero vender`.
 * - En modo tienda: 1 línea serena bajo `Nombre de tu tienda` (cero cajas burocráticas).
 */
export function RegisterStepPersonal({
  role,
  fullName,
  storeDraftName,
  email,
  password,
  confirmPassword,
  errors,
  disabled,
  onChangeRole,
  onChangeFullName,
  onChangeStoreDraftName,
  onChangeEmail,
  onChangePassword,
  onChangeConfirmPassword,
  onContinue,
  onGoToLogin,
  isMobile = false,
  showRoleSelector = true,
  nit,
  contactPhone,
  onChangeNit,
  onChangeContactPhone,
}: RegisterStepPersonalProps): React.JSX.Element {
  const { colors, typography, accessibility, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [loginLinkFocused, setLoginLinkFocused] = useState<boolean>(false);

  const isSeller = role === 'seller';
  const twoColSellerNames =
    isSeller &&
    responsive.width >= 1024 &&
    accessibility.fontScaleMultiplier === 1;
  const compactFields = responsive.fitDesktopViewport;

  return (
    <View style={[styles.root, !compactFields ? styles.rootMobile : null]}>
      {showRoleSelector ? (
        <RegistrationRoleSelector
          value={role}
          onChange={onChangeRole}
          disabled={disabled}
        />
      ) : null}

      <View
        testID={twoColSellerNames ? 'p03b-seller-names-row' : 'p03b-names-stack'}
        style={twoColSellerNames ? styles.twoColsRow : styles.fieldsStack}
      >
        {isSeller ? (
          <View style={twoColSellerNames ? styles.colHalf : styles.colFull}>
            <AuthTextField
              testID="p03b-commercial-name-input"
              label="Nombre de tu tienda"
              value={storeDraftName}
              onChangeText={onChangeStoreDraftName}
              placeholder="Ej. Estudio Norte"
              leadingIcon="store"
              error={errors.storeDraftName}
              disabled={disabled}
              autoComplete="organization"
              autoCapitalize="words"
              compact={compactFields}
              required
            />
          </View>
        ) : null}

        <View style={twoColSellerNames ? styles.colHalf : styles.colFull}>
          <AuthTextField
            testID="p03b-fullname-input"
            label={isSeller ? 'Tu nombre' : 'Nombre completo'}
            value={fullName}
            onChangeText={onChangeFullName}
            placeholder={isSeller ? 'Ej. Andrés Morales' : 'Ej. Laura Gómez'}
            leadingIcon="user"
            error={errors.fullName}
            disabled={disabled}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            compact={compactFields}
            required
          />
        </View>
      </View>

      {isSeller ? (
        <Text
          testID="p03b-seller-draft-notice"
          style={[typography.micro, { color: colors.textSecondary }]}
        >
          Empieza sin subir documentos; podrás completar los datos de tu tienda después.
        </Text>
      ) : null}

      {isSeller ? (
        <>
          <AuthTextField
            testID="p03b-nit-input"
            label="NIT"
            value={nit}
            onChangeText={onChangeNit}
            placeholder="901.555.204-1"
            leadingIcon="store"
            error={errors.nit}
            disabled={disabled}
            compact={compactFields}
            required
          />
          <AuthTextField
            testID="p03b-phone-input"
            label="Teléfono de contacto"
            value={contactPhone}
            onChangeText={onChangeContactPhone}
            placeholder="300 555 0142"
            leadingIcon="user"
            error={errors.contactPhone}
            disabled={disabled}
            autoComplete="tel"
            keyboardType="phone-pad"
            compact={compactFields}
            required
          />
        </>
      ) : null}

      <AuthTextField
        testID="p03b-email-input"
        label="Correo"
        value={email}
        onChangeText={onChangeEmail}
        placeholder="nombre@correo.com"
        leadingIcon="mail"
        error={errors.email}
        disabled={disabled}
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        compact={compactFields}
        required
      />

      <View style={styles.passwordGroup}>
        <AuthTextField
          testID="p03b-password-input"
          label="Contraseña"
          value={password}
          onChangeText={onChangePassword}
          placeholder="Mínimo 8 caracteres"
          leadingIcon="lock"
          error={errors.password}
          disabled={disabled}
          secureTextEntry
          maxLength={128}
          autoComplete="new-password"
          textContentType="newPassword"
          compact={compactFields}
          required
        />
        <PasswordStrengthMeter
          password={password}
          testID="p03b-password-meter"
        />
      </View>

      <AuthTextField
        testID="p03b-confirm-password-input"
        label="Confirmar contraseña"
        value={confirmPassword}
        onChangeText={onChangeConfirmPassword}
        placeholder="Repite tu contraseña"
        leadingIcon="lock"
        error={errors.confirmPassword}
        disabled={disabled}
        secureTextEntry
        maxLength={128}
        autoComplete="new-password"
        textContentType="newPassword"
        compact={compactFields}
        onSubmitEditing={onContinue}
        required
      />

      {isMobile ? null : (
        <Button
          testID="p03b-step1-next"
          variant="primary"
          fullWidth
          label="Continuar"
          disabled={disabled}
          onPress={onContinue}
          style={styles.nextCta}
          trailingIcon={<Icon name="arrow-right" size={16} color={colors.accentOnBg} />}
        />
      )}

      <View style={styles.footerRow}>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          ¿Ya tienes cuenta?
        </Text>
        <Pressable
          testID="p03b-login-link"
          accessibilityRole="button"
          accessibilityLabel="Ir a iniciar sesión"
          onPress={onGoToLogin}
          onFocus={() => setLoginLinkFocused(true)}
          onBlur={() => setLoginLinkFocused(false)}
          style={[
            styles.inlineLink,
            getWebFocusRingStyle(loginLinkFocused, colors.focusRing),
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
            Iniciar sesión
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 10 },
  rootMobile: { gap: 14 },
  twoColsRow: { flexDirection: 'row', gap: 10, width: '100%' },
  fieldsStack: { gap: 14, width: '100%' },
  colHalf: { flex: 1, minWidth: 0 },
  colFull: { width: '100%' },
  passwordGroup: { gap: 6, marginBottom: 4 },
  nextCta: { minHeight: 54, marginTop: 4 },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  inlineLink: {
    minHeight: TOUCH_TARGETS.min,
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: RADII.sm,
  },
});
