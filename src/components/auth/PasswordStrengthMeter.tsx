import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { evaluatePasswordStrength } from '../../utils/authValidation';
import { Icon } from '../icons/Icons';

export interface PasswordStrengthMeterProps {
  readonly password: string;
  readonly showChecklist?: boolean;
  readonly testID?: string;
}

const BAR_INDICES = [1, 2, 3, 4] as const;

/**
 * Medidor accesible de fortaleza de contraseña (`CLS = 0`, 4 barras + icono + texto).
 * Anuncia cambios con `aria-live="polite"` y nunca depende únicamente del color.
 */
export function PasswordStrengthMeter({
  password,
  showChecklist = false,
  testID = 'password-strength-meter',
}: PasswordStrengthMeterProps): React.JSX.Element {
  const { colors, typography, isHighContrast } = useTheme();
  const result = evaluatePasswordStrength(password);

  const activeColor = (() => {
    if (result.score === 0) return colors.divider;
    if (result.score === 1) return colors.statusDanger;
    if (result.score === 2) return colors.statusWarning;
    if (result.score === 3) {
      return isHighContrast ? colors.statusSuccess : colors.accentIcon;
    }
    return colors.statusSuccess;
  })();

  const statusTextColor =
    result.score === 0
      ? colors.textSecondary
      : isHighContrast
        ? colors.textPrimary
        : result.score === 3
          ? colors.accentText
          : activeColor;

  const statusIconName = result.isValid ? 'check' : 'alert';

  const checklistItems = [
    {
      id: 'length',
      met: result.checks.hasMinLength,
      label: 'Al menos 8 caracteres',
    },
    {
      id: 'upper',
      met: result.checks.hasUppercase,
      label: 'Una letra mayúscula',
    },
    {
      id: 'lower',
      met: result.checks.hasLowercase,
      label: 'Una letra minúscula',
    },
    {
      id: 'number',
      met: result.checks.hasNumber,
      label: 'Un número',
    },
  ] as const;

  return (
    <View testID={testID} style={styles.root}>
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={styles.barsRow}
      >
        {BAR_INDICES.map((segment) => {
          const isFilled = segment <= result.score;
          return (
            <View
              key={segment}
              testID={`${testID}-bar-${segment}`}
              style={[
                styles.barSegment,
                {
                  backgroundColor: isFilled ? activeColor : colors.divider,
                  borderWidth: isHighContrast ? 1 : 0,
                  borderColor: isHighContrast
                    ? isFilled
                      ? colors.borderInteractive
                      : colors.borderSubtle
                    : 'transparent',
                },
              ]}
            />
          );
        })}
      </View>

      <View
        testID={`${testID}-status`}
        role={Platform.OS === 'web' ? 'status' : undefined}
        aria-live="polite"
        accessibilityLiveRegion="polite"
        style={styles.metaRow}
      >
        {result.score > 0 ? (
          <View style={styles.statusLead}>
            <Icon name={statusIconName} size={13} color={activeColor} />
            <Text
              style={[
                typography.micro,
                {
                  color: statusTextColor,
                  fontWeight: '600',
                },
              ]}
            >
              {`Seguridad: ${result.label}`}
            </Text>
          </View>
        ) : null}

        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Mínimo 8 caracteres, una mayúscula y un número
        </Text>
      </View>

      {showChecklist ? (
        <View testID={`${testID}-checklist`} style={styles.checklist}>
          {checklistItems.map((item) => (
            <View
              key={item.id}
              testID={`${testID}-check-${item.id}`}
              style={styles.checkRow}
            >
              <Icon
                name={item.met ? 'check' : 'alert'}
                size={13}
                color={
                  item.met ? colors.statusSuccess : colors.textSecondary
                }
              />
              <Text
                style={[
                  typography.micro,
                  {
                    color: item.met
                      ? colors.textPrimary
                      : colors.textSecondary,
                    fontWeight: item.met ? '600' : '400',
                  },
                ]}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: 6,
    paddingTop: 2,
    marginBottom: 4,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 5,
  },
  barSegment: {
    flex: 1,
    height: 5,
    borderRadius: RADII.pill,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusLead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  checklist: {
    marginTop: 4,
    gap: 4,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
