import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthIcon, Button } from '../../../components';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { AuthSessionPreview } from '../../../types/auth';

export interface LoginCardHeaderProps {
  readonly isMobile: boolean;
  readonly isSplitDesktop: boolean;
  readonly activeSession?: AuthSessionPreview | null;
  readonly onSignOutPreview?: () => void;
}

/** Cabecera limpia de P03A en escritorio y resumen compacto de sesión activa si existe */
export function LoginCardHeader({
  isMobile,
  isSplitDesktop,
  activeSession,
  onSignOutPreview,
}: LoginCardHeaderProps): React.JSX.Element | null {
  const { colors, components, typography, accessibility, isDark, isHighContrast } =
    useTheme();

  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  if (isMobile && !activeSession) {
    return null;
  }

  return (
    <>
      {!isMobile ? (
        <View style={styles.headingBlock}>
          <Text
            testID="p03a-heading"
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? 1 : undefined}
            accessibilityRole="header"
            style={[
              typography.pageTitle,
              {
                color: colors.textPrimary,
                fontSize: (isSplitDesktop ? 26 : 24) * accessibility.fontScaleMultiplier,
              },
            ]}
          >
            Iniciar sesión
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Usa tu correo y contraseña para entrar.
          </Text>
        </View>
      ) : null}

      {activeSession ? (
        <View
          testID="p03a-active-session"
          style={[
            styles.sessionBox,
            {
              backgroundColor: colors.bgAccentSoft,
              borderColor: subtleBorder,
              borderWidth: components.borderWidth,
            },
          ]}
        >
          <AuthIcon name="user-check" size={17} color={colors.accentIcon} />
          <View style={styles.sessionCopy}>
            <Text
              style={[
                typography.micro,
                { color: colors.textPrimary, fontWeight: '600' },
              ]}
            >
              {activeSession.displayName}
            </Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              {activeSession.maskedEmail}
            </Text>
          </View>
          {onSignOutPreview ? (
            <Button
              testID="p03a-signout-button"
              variant="ghost"
              label="Salir"
              onPress={onSignOutPreview}
              textStyle={{ color: colors.accentText }}
            />
          ) : null}
        </View>
      ) : null}
    </>
  );
}

export interface LoginFooterSlotProps {
  readonly canSubmit: boolean;
  readonly onGoToRegister: () => void;
  readonly onOpenDemo: () => void;
  readonly canvas?: boolean;
}

/** Pie discreto de P03A anclado al fondo de la hoja: enlace Crear cuenta + Cuentas de prueba */
export function LoginFooterSlot({
  canSubmit,
  onGoToRegister,
  onOpenDemo,
  canvas = false,
}: LoginFooterSlotProps): React.JSX.Element {
  const { colors, typography, accessibility, isHighContrast } = useTheme();
  const bodySize = canvas ? { fontSize: 14 * accessibility.fontScaleMultiplier } : null;
  const [focusedLink, setFocusedLink] = useState<'register' | 'demo' | null>(
    null,
  );

  return (
    <View style={styles.footerStack}>
      <View style={styles.footerRow}>
        <Text style={[typography.micro, bodySize, { color: colors.textSecondary }]}>
          ¿Aún no tienes cuenta?
        </Text>
        <Pressable
          testID="p03a-register-link"
          accessibilityRole="button"
          accessibilityLabel="Ir a crear cuenta"
          onPress={onGoToRegister}
          onFocus={() => setFocusedLink('register')}
          onBlur={() => setFocusedLink(null)}
          style={[
            styles.inlineLink,
            getWebFocusRingStyle(focusedLink === 'register', colors.focusRing),
          ]}
        >
          <Text
            style={[
              typography.micro,
              styles.linkLabel,
              bodySize,
              {
                color: colors.accentText,
                textDecorationLine: isHighContrast ? 'underline' : 'none',
              },
            ]}
          >
            Crear cuenta
          </Text>
        </Pressable>
      </View>

      {__DEV__ || process.env.EXPO_PUBLIC_DEMO === '1' ? (
        <Pressable
          testID="p03a-demo-trigger"
          accessibilityRole="button"
          accessibilityLabel="Abrir cuentas de prueba"
          disabled={!canSubmit}
          onPress={onOpenDemo}
          onFocus={() => setFocusedLink('demo')}
          onBlur={() => setFocusedLink(null)}
          style={[
            styles.demoLink,
            canvas ? styles.demoCanvas : null,
            { opacity: canSubmit ? 1 : 0.55 },
            getWebFocusRingStyle(focusedLink === 'demo', colors.focusRing, {
              disabled: !canSubmit,
            }),
          ]}
        >
          <Text
            style={[
              typography.micro,
              {
                fontSize: 12 * accessibility.fontScaleMultiplier,
                color: colors.textSecondary,
                textDecorationLine: isHighContrast ? 'underline' : 'none',
              },
            ]}
          >
            Cuentas de prueba ›
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headingBlock: { gap: 4 },
  // 44px táctiles que ocupan 28px en el pie
  demoCanvas: { minHeight: TOUCH_TARGETS.min, justifyContent: 'center', marginVertical: -8 },
  sessionBox: {
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  sessionCopy: { flex: 1, minWidth: 0 },
  footerStack: { width: '100%', alignItems: 'center', gap: 2 },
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
  linkLabel: { fontWeight: '600' },
  demoLink: {
    minHeight: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADII.sm,
  },
});
