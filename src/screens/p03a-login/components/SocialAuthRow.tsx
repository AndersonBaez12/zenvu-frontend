import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthIcon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../../theme/motion';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import type { AuthSocialProvider } from '../../../types/auth';

export interface SocialAuthRowProps {
  readonly disabled?: boolean;
  readonly onSelectProvider: (provider: AuthSocialProvider) => void;
  readonly testID?: string;
  /** Composición móvil sobre lienzo: botones de vidrio claro y etiqueta de 14px */
  readonly canvas?: boolean;
}

const SOCIAL_PROVIDERS: readonly {
  readonly id: AuthSocialProvider;
  readonly shortLabel: string;
  readonly fullLabel: string;
}[] = [
  { id: 'google', shortLabel: 'Google', fullLabel: 'Continuar con Google' },
  { id: 'apple', shortLabel: 'Apple', fullLabel: 'Continuar con Apple' },
  {
    id: 'facebook',
    shortLabel: 'Facebook',
    fullLabel: 'Continuar con Facebook',
  },
] as const;

/**
 * Fila compacta de acceso social sobrio monocromático (Google, Apple, Facebook).
 * En `< 360px` (320px) o `fontScale >= 1.5` cambia automáticamente a columna vertical
 * con etiquetas completas para evitar truncamiento u overflow horizontal.
 */
export function SocialAuthRow({
  disabled = false,
  onSelectProvider,
  testID = 'p03a-social-auth',
  canvas = false,
}: SocialAuthRowProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    accessibility,
    reduceMotion,
    isHighContrast,
  } = useTheme();
  const responsive = useResponsive();
  const [focusedId, setFocusedId] = useState<AuthSocialProvider | null>(null);

  const stackVertically =
    responsive.isCompact ||
    responsive.width < 360 ||
    accessibility.fontScaleMultiplier >= 1.5;
  const isNarrowMobileRow = !stackVertically && responsive.width < (canvas ? 390 : 420);

  const webTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'border-color', 'background-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <View testID={testID} style={[styles.root, canvas ? styles.rootCanvas : null]}>
      <View style={[styles.dividerRow, canvas ? styles.dividerCanvas : null]}>
        <View style={[styles.dividerLine, { backgroundColor: colors.divider }]} />
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          O entra con
        </Text>
        <View style={[styles.dividerLine, { backgroundColor: colors.divider }]} />
      </View>

      <View
        testID={stackVertically ? `${testID}-stack` : `${testID}-row`}
        style={[
          stackVertically ? styles.buttonsStack : styles.buttonsRow,
          isNarrowMobileRow ? styles.buttonsRowTight : null,
        ]}
      >
        {SOCIAL_PROVIDERS.map((provider) => {
          const isFocused = focusedId === provider.id;
          return (
            <Pressable
              key={provider.id}
              testID={`p03a-social-${provider.id}`}
              accessibilityRole="button"
              accessibilityLabel={provider.fullLabel}
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={disabled ? undefined : () => onSelectProvider(provider.id)}
              onFocus={() => setFocusedId(provider.id)}
              onBlur={() => setFocusedId(null)}
              style={({ pressed }) => [
                styles.socialButton,
                isNarrowMobileRow ? styles.socialButtonNarrow : null,
                stackVertically ? styles.socialButtonFull : styles.socialButtonFlex,
                {
                  backgroundColor: canvas ? colors.bgSurface : colors.bgInput,
                  borderColor: isHighContrast
                    ? colors.borderInteractive
                    : canvas
                      ? colors.borderSubtle
                      : colors.divider,
                  borderWidth: components.borderWidth,
                  opacity: disabled ? 0.55 : pressed ? 0.88 : 1,
                  transform:
                    pressed && !disabled && !reduceMotion
                      ? [{ scale: MOTION_SCALE.buttonPress }]
                      : [{ scale: 1 }],
                },
                webTransition,
                getWebFocusRingStyle(isFocused, colors.focusRing, { disabled }),
              ]}
            >
              <AuthIcon
                name={provider.id}
                size={isNarrowMobileRow ? 15 : canvas ? 17 : 18}
                color={colors.textPrimary}
              />
              <Text
                style={[
                  typography.micro,
                  styles.socialLabel,
                  canvas ? { fontSize: 14 * accessibility.fontScaleMultiplier } : null,
                  isNarrowMobileRow
                    ? { fontSize: 12 * accessibility.fontScaleMultiplier }
                    : null,
                  { color: colors.textPrimary },
                ]}
              >
                {stackVertically ? provider.fullLabel : provider.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: SPACING[2.5],
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2.5],
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  rootCanvas: { gap: 14 },
  dividerCanvas: { gap: SPACING[3], marginTop: 20 },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  buttonsRowTight: {
    gap: 6,
  },
  buttonsStack: {
    flexDirection: 'column',
    gap: SPACING[2],
  },
  socialButton: {
    minHeight: 48,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  socialButtonNarrow: {
    paddingHorizontal: 6,
    gap: 5,
  },
  socialButtonFlex: {
    flex: 1,
    minWidth: 0,
  },
  socialButtonFull: {
    width: '100%',
  },
  socialLabel: {
    fontWeight: '600',
  },
});
