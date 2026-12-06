import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { IconName } from '../icons/Icons';
import { Icon } from '../icons/Icons';

export type BadgeVariant =
  | 'discount'
  | 'success'
  | 'warning'
  | 'danger'
  | 'editorial'
  | 'neutral';

export interface BadgeProps {
  readonly label: string;
  readonly variant?: BadgeVariant;
  readonly icon?: IconName;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/**
 * Pill semántico en formato oración. Los estados semáforo incluyen icono + texto (nunca solo color).
 */
export function Badge({
  label,
  variant = 'neutral',
  icon,
  style,
  testID,
}: BadgeProps): React.JSX.Element {
  const { colors, components, typography, isHighContrast } = useTheme();

  const palette = (() => {
    switch (variant) {
      case 'discount':
        return {
          bg: colors.accentBg,
          text: colors.accentOnBg,
          iconColor: colors.accentOnBg,
          border: isHighContrast ? colors.borderInteractive : 'transparent',
          borderWidth: isHighContrast ? components.borderWidth : 0,
          defaultIcon: undefined as IconName | undefined,
        };
      case 'success':
        return {
          bg: colors.statusSuccessBg,
          text: colors.statusSuccess,
          iconColor: colors.statusSuccess,
          border: colors.statusSuccessBorder,
          borderWidth: components.statusBorderWidth,
          defaultIcon: 'check' as IconName,
        };
      case 'warning':
        return {
          bg: colors.statusWarningBg,
          text: colors.statusWarning,
          iconColor: colors.statusWarning,
          border: colors.statusWarningBorder,
          borderWidth: components.statusBorderWidth,
          defaultIcon: 'alert' as IconName,
        };
      case 'danger':
        return {
          bg: colors.statusDangerBg,
          text: colors.statusDanger,
          iconColor: colors.statusDanger,
          border: colors.statusDangerBorder,
          borderWidth: components.statusBorderWidth,
          defaultIcon: 'alert' as IconName,
        };
      case 'editorial':
        return {
          bg: colors.bgAccentSoft,
          text: colors.textPrimary,
          iconColor: colors.accentIcon,
          border: isHighContrast ? colors.borderSubtle : 'transparent',
          borderWidth: isHighContrast ? components.borderWidth : 0,
          defaultIcon: 'sparkle' as IconName,
        };
      case 'neutral':
      default:
        return {
          bg: colors.bgSubtle,
          text: colors.textPrimary,
          iconColor: colors.textSecondary,
          border: colors.borderSubtle,
          borderWidth: components.borderWidth,
          defaultIcon: undefined as IconName | undefined,
        };
    }
  })();

  const resolvedIcon = icon ?? palette.defaultIcon;

  return (
    <View
      testID={testID}
      style={[
        styles.pill,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: palette.borderWidth,
        },
        style,
      ]}
    >
      {resolvedIcon ? (
        <Icon name={resolvedIcon} size={13} color={palette.iconColor} />
      ) : null}
      <Text
        numberOfLines={1}
        style={[
          variant === 'discount' ? typography.badge : typography.micro,
          styles.label,
          { color: palette.text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: RADII.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 5,
  },
  label: {
    fontWeight: '600',
  },
});
