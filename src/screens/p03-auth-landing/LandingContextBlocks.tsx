import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthIcon, Button } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AuthSessionPreview } from '../../types/auth';

export interface LandingContextBlocksProps {
  readonly returnContextLabel?: string;
  readonly activeSession?: AuthSessionPreview | null;
  readonly onSignOutPreview?: () => void;
}

/** Bloques contextuales opcionales (motivo de retorno y sesión activa en memoria) para P03 */
export function LandingContextBlocks({
  returnContextLabel,
  activeSession,
  onSignOutPreview,
}: LandingContextBlocksProps): React.JSX.Element | null {
  const { colors, components, typography, isDark, isHighContrast } = useTheme();
  if (!returnContextLabel && !activeSession) return null;

  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <>
      {returnContextLabel ? (
        <View
          testID="p03-return-context"
          style={[
            styles.contextBox,
            {
              backgroundColor: colors.bgAccentSoft,
              borderColor: subtleBorder,
              borderWidth: components.borderWidth,
            },
          ]}
        >
          <AuthIcon name="lock" size={16} color={colors.accentIcon} />
          <Text style={[typography.micro, styles.contextText, { color: colors.textPrimary }]}>
            {returnContextLabel}
          </Text>
        </View>
      ) : null}

      {activeSession ? (
        <View
          testID="p03-active-session"
          style={[
            styles.sessionBox,
            {
              backgroundColor: colors.bgSubtle,
              borderColor: subtleBorder,
              borderWidth: components.borderWidth,
            },
          ]}
        >
          <View style={styles.sessionRow}>
            <AuthIcon name="user-check" size={18} color={colors.accentIcon} />
            <View style={styles.sessionTextWrap}>
              <Text
                style={[
                  typography.bodyDense,
                  { color: colors.textPrimary, fontWeight: '600' },
                ]}
              >
                {activeSession.displayName}
              </Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                {activeSession.role === 'seller'
                  ? `${activeSession.maskedEmail} · Tienda en revisión`
                  : `${activeSession.maskedEmail} · Sesión iniciada`}
              </Text>
            </View>
          </View>
          {onSignOutPreview ? (
            <Button
              testID="p03-signout-button"
              variant="secondary"
              label="Cerrar sesión"
              onPress={onSignOutPreview}
            />
          ) : null}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  contextBox: {
    width: '100%',
    borderRadius: RADII.md,
    paddingHorizontal: SPACING[3],
    paddingVertical: SPACING[2.5],
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    marginTop: 4,
  },
  contextText: { flex: 1, minWidth: 0, fontWeight: '600' },
  sessionBox: {
    width: '100%',
    borderRadius: RADII.lg,
    padding: SPACING[3],
    gap: SPACING[2.5],
    marginTop: 4,
  },
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING[2.5] },
  sessionTextWrap: { flex: 1, minWidth: 0, gap: 2 },
});
