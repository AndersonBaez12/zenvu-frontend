import React, { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthCheckbox, AuthTextField, Button } from '../../../components';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';

export interface LoginFormFieldsProps {
  readonly email: string;
  readonly password: string;
  readonly rememberMe: boolean;
  readonly emailError: string | null;
  readonly passwordError: string | null;
  readonly submitting: boolean;
  readonly canSubmit: boolean;
  readonly onChangeEmail: (value: string) => void;
  readonly onChangePassword: (value: string) => void;
  readonly onChangeRememberMe: (next: boolean) => void;
  readonly onGoToRecovery: () => void;
  readonly onSubmit: () => void;
  /** Teléfonos bajos (320x568): campos 46px y menos aire para que "Entrar" quede arriba */
  readonly dense?: boolean;
  /** Composición móvil sobre lienzo */
  readonly canvas?: boolean;
}

/** Campos de acceso, casilla Recordarme (`false` por defecto), enlace P04 y CTA Ingresar */
export function LoginFormFields({
  email,
  password,
  rememberMe,
  emailError,
  passwordError,
  submitting,
  canSubmit,
  onChangeEmail,
  onChangePassword,
  onChangeRememberMe,
  onGoToRecovery,
  onSubmit,
  dense = false,
  canvas = false,
}: LoginFormFieldsProps): React.JSX.Element {
  const { colors, typography, accessibility, isHighContrast } = useTheme();
  const [recoveryFocused, setRecoveryFocused] = useState<boolean>(false);
  const passwordRef = useRef<TextInput>(null);

  return (
    <View style={[styles.root, dense ? styles.rootDense : null]}>
      <AuthTextField
        compact={dense}
        roomy={canvas}
        testID="p03a-email-input"
        label="Correo"
        value={email}
        onChangeText={onChangeEmail}
        placeholder="nombre@correo.com"
        leadingIcon="mail"
        error={emailError}
        disabled={submitting}
        autoComplete="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        returnKeyType="next"
        // `submit` no desenfoca: el teclado sigue abierto y el medidor no salta
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        required
      />

      <AuthTextField
        compact={dense}
        roomy={canvas}
        testID="p03a-password-input"
        inputRef={passwordRef}
        label="Contraseña"
        value={password}
        onChangeText={onChangePassword}
        placeholder="Tu contraseña"
        leadingIcon="lock"
        error={passwordError}
        disabled={submitting}
        secureTextEntry
        maxLength={128}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        required
      />

      <View style={styles.auxRow}>
        <View style={[styles.rememberWrap, canvas ? styles.rememberCentered : null]}>
          <AuthCheckbox
            testID="p03a-remember-checkbox"
            checked={rememberMe}
            onChange={onChangeRememberMe}
            label="Recordarme"
            disabled={submitting}
          />
        </View>

        <Pressable
          testID="p03a-recovery-link"
          accessibilityRole="button"
          accessibilityLabel="Recuperar contraseña olvidada"
          onPress={onGoToRecovery}
          onFocus={() => setRecoveryFocused(true)}
          onBlur={() => setRecoveryFocused(false)}
          style={[
            styles.inlineLink,
            getWebFocusRingStyle(recoveryFocused, colors.focusRing),
          ]}
        >
          <Text
            style={[
              typography.micro,
              styles.linkLabel,
              canvas ? { fontSize: 13 * accessibility.fontScaleMultiplier } : null,
              {
                color: colors.accentText,
                textDecorationLine: isHighContrast ? 'underline' : 'none',
              },
            ]}
          >
            ¿Olvidaste tu clave?
          </Text>
        </Pressable>
      </View>

      <Button
        testID="p03a-submit-button"
        variant="primary"
        fullWidth
        label="Entrar"
        isSubmitting={submitting}
        disabled={!canSubmit}
        onPress={onSubmit}
        style={canvas ? styles.submitCanvas : styles.submitCta}
        textStyle={canvas ? { fontSize: 16 * accessibility.fontScaleMultiplier } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: SPACING[3] },
  rootDense: { gap: SPACING[2] },
  auxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  rememberWrap: { flexShrink: 1, minWidth: 140 },
  inlineLink: {
    minHeight: TOUCH_TARGETS.min,
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: RADII.sm,
  },
  linkLabel: { fontWeight: '600' },
  submitCta: { minHeight: 54 },
  submitCanvas: { minHeight: 52 },
  // La casilla alinea su contenido arriba: 4px la centran con el enlace
  rememberCentered: { paddingTop: 4, marginBottom: -4 },
});
