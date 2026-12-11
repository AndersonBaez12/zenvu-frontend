import React from 'react';
import type { PressableProps, SwitchProps } from 'react-native';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { PRIMITIVE_COLORS, RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { SelectPop } from './Reveal';

interface WebSwitchProps extends SwitchProps {
  readonly activeThumbColor?: string;
  readonly activeTrackColor?: string;
}

const TypedSwitch: React.ComponentType<WebSwitchProps> = Switch;

export interface SwitchSettingRowProps {
  readonly title: string;
  readonly description: string;
  readonly value: boolean;
  readonly disabled?: boolean;
  readonly onValueChange: (next: boolean) => void;
  readonly switchTestID: string;
  readonly accessibilityLabel: string;
}

/**
 * Fila de ajuste accesible sin anidamiento interactivo (`nested-interactive` = 0):
 * - Contenedor externo `<View>` no interactivo.
 * - Etiqueta clickeable `<Pressable accessible={false} tabIndex={-1}>` como hermano del `<Switch>`.
 * - `<Switch>` único tab-stop dentro de un contenedor >= 44x44px.
 */
export function SwitchSettingRow({
  title,
  description,
  value,
  disabled = false,
  onValueChange,
  switchTestID,
  accessibilityLabel,
}: SwitchSettingRowProps): React.JSX.Element {
  const { colors, typography, isDark } = useTheme();

  const thumbColor = value
    ? colors.accentOnBg
    : isDark
      ? colors.textPrimary
      : PRIMITIVE_COLORS.stone[0];

  const webSwitchProps: Pick<
    WebSwitchProps,
    'activeThumbColor' | 'activeTrackColor'
  > =
    Platform.OS === 'web'
      ? {
          activeThumbColor: colors.accentOnBg,
          activeTrackColor: colors.accentBg,
        }
      : {};

  const webLabelProps: Partial<PressableProps> =
    Platform.OS === 'web'
      ? ({ tabIndex: -1 } as Partial<PressableProps>)
      : {};

  return (
    <View
      testID={`${switchTestID}-row`}
      style={[styles.switchRow, disabled ? styles.disabledRow : null]}
    >
      <Pressable
        testID={`${switchTestID}-label`}
        accessible={false}
        importantForAccessibility="no"
        disabled={disabled}
        onPress={disabled ? undefined : () => onValueChange(!value)}
        {...webLabelProps}
        style={styles.switchTextWrap}
      >
        <Text
          style={[
            typography.bodyDense,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          {title}
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {description}
        </Text>
      </Pressable>

      <View style={styles.switchControlWrap}>
        <SelectPop selected={value}>
        <TypedSwitch
          testID={switchTestID}
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ checked: value, disabled }}
          value={value}
          disabled={disabled}
          onValueChange={disabled ? undefined : onValueChange}
          trackColor={{
            false: colors.divider,
            true: colors.accentBg,
          }}
          ios_backgroundColor={colors.divider}
          thumbColor={thumbColor}
          {...webSwitchProps}
        />
        </SelectPop>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[3],
    paddingVertical: SPACING[2],
    borderRadius: RADII.sm,
  },
  disabledRow: {
    opacity: 0.72,
  },
  switchTextWrap: {
    flex: 1,
    minWidth: 0,
    minHeight: TOUCH_TARGETS.min,
    justifyContent: 'center',
    gap: 2,
  },
  switchControlWrap: {
    minWidth: TOUCH_TARGETS.min,
    minHeight: TOUCH_TARGETS.min,
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
