import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AuthBannerNotice } from '../../types/auth';
import { Icon } from '../icons/Icons';
import { PopIn, Reveal } from '../ui/Reveal';

export interface AuthNoticeBannerProps {
  readonly notice: AuthBannerNotice;
  readonly testID?: string;
  /** `false` cuando otra región ya anuncia el aviso (p. ej. la barra de acción) */
  readonly announce?: boolean;
}

/**
 * Banner accesible inline para alertas y avisos de autenticación (`role="alert"` en danger,
 * `role="status"` en info/success/warning). Siempre usa icono + texto, nunca solo color.
 */
export function AuthNoticeBanner({
  notice,
  testID = 'auth-notice-banner',
  announce = true,
}: AuthNoticeBannerProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();

  const palette = (() => {
    switch (notice.tone) {
      case 'danger':
        return {
          bg: colors.statusDangerBg,
          border: colors.statusDangerBorder,
          text: colors.statusDanger,
          icon: 'alert' as const,
        };
      case 'warning':
        return {
          bg: colors.statusWarningBg,
          border: colors.statusWarningBorder,
          text: colors.statusWarning,
          icon: 'alert' as const,
        };
      case 'success':
        return {
          bg: colors.statusSuccessBg,
          border: colors.statusSuccessBorder,
          text: colors.statusSuccess,
          icon: 'check' as const,
        };
      case 'info':
      default:
        return {
          bg: colors.bgAccentSoft,
          border: colors.borderSubtle,
          text: colors.textPrimary,
          icon: 'sparkle' as const,
        };
    }
  })();

  const isDanger = notice.tone === 'danger';

  const iconNode = <Icon name={palette.icon} size={16} color={palette.text} />;

  return (
    <Reveal resetKey={`${notice.title}|${notice.message}`}>
    <View
      testID={testID}
      role={
        announce && Platform.OS === 'web' ? (isDanger ? 'alert' : 'status') : undefined
      }
      accessibilityLiveRegion={!announce ? 'none' : isDanger ? 'assertive' : 'polite'}
      style={[
        styles.box,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: Math.max(1, components.statusBorderWidth),
        },
      ]}
    >
      <View style={styles.iconWrap}>
        {notice.tone === 'success' ? <PopIn burst>{iconNode}</PopIn> : iconNode}
      </View>
      <View style={styles.copy}>
        <Text
          style={[
            typography.micro,
            { color: palette.text, fontWeight: '700' },
          ]}
        >
          {notice.title}
        </Text>
        <Text style={[typography.micro, { color: palette.text }]}>
          {notice.message}
        </Text>
      </View>
    </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING[2],
  },
  iconWrap: {
    marginTop: 1,
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
