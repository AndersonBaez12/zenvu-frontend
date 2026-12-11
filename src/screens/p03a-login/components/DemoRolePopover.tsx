import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal, AuthIcon, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { DEMO_ROLE_PRESETS } from '../../../services/authService';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { DemoRolePreset } from '../../../types/auth';

export interface DemoRolePopoverProps {
  readonly visible: boolean;
  readonly isSubmitting?: boolean;
  readonly onClose: () => void;
  readonly onSelectPreset: (preset: DemoRolePreset) => void;
  readonly testID?: string;
}

/**
 * Selector compacto de perfiles demo en 1 clic sobre `AccessibleModal` sólido
 * (`colors.bgModal` sobre `MODAL_SCRIM`).
 * Nunca incrusta listas fijas en el formulario ni almacena contraseñas o secretos.
 */
export function DemoRolePopover({
  visible,
  isSubmitting = false,
  onClose,
  onSelectPreset,
  testID = 'p03a-demo-modal',
}: DemoRolePopoverProps): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [focusedPreset, setFocusedPreset] = useState<DemoRolePreset | null>(
    null,
  );

  const optionBg = colors.bgModalRow;

  const renderPresetIcon = (preset: DemoRolePreset): React.JSX.Element => {
    if (preset === 'seller') {
      return <AuthIcon name="store" size={18} color={colors.accentIcon} />;
    }
    if (preset === 'admin') {
      return <Icon name="shield" size={18} color={colors.accentIcon} />;
    }
    if (preset === 'error') {
      return <Icon name="alert" size={18} color={colors.statusDanger} />;
    }
    return <Icon name="profile" size={18} color={colors.accentIcon} />;
  };

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title="Probar con una cuenta"
      subtitle="Elige un perfil para entrar sin escribir contraseña."
      placement={responsive.isMobileLayout ? 'sheet' : 'center'}
      maxWidth={420}
      testID={testID}
    >
      <View style={styles.list}>
        {DEMO_ROLE_PRESETS.map((option) => {
          const isErrorOption = option.preset === 'error';
          const isFocused = focusedPreset === option.preset;

          return (
            <Pressable
              key={option.preset}
              testID={`p03a-demo-option-${option.preset}`}
              accessibilityRole="button"
              accessibilityLabel={`${option.label}. ${option.description}`}
              accessibilityState={{ disabled: isSubmitting }}
              disabled={isSubmitting}
              onPress={() => {
                onClose();
                onSelectPreset(option.preset);
              }}
              onFocus={() => setFocusedPreset(option.preset)}
              onBlur={() => setFocusedPreset(null)}
              style={({ pressed }) => [
                styles.optionRow,
                {
                  backgroundColor: optionBg,
                  borderColor:
                    isErrorOption && isHighContrast
                      ? colors.statusDangerBorder
                      : isHighContrast
                        ? colors.borderInteractive
                        : isDark
                          ? colors.borderSubtle
                          : colors.divider,
                  borderWidth: components.borderWidth,
                  opacity: isSubmitting ? 0.6 : pressed ? 0.88 : 1,
                },
                getWebFocusRingStyle(isFocused, colors.focusRing, {
                  disabled: isSubmitting,
                }),
              ]}
            >
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: isErrorOption
                      ? colors.statusDangerBg
                      : colors.bgAccentSoft,
                    borderColor: isErrorOption
                      ? colors.statusDangerBorder
                      : colors.borderSubtle,
                    borderWidth: isHighContrast ? components.borderWidth : 0,
                  },
                ]}
              >
                {renderPresetIcon(option.preset)}
              </View>

              <View style={styles.optionCopy}>
                <Text
                  style={[
                    typography.bodyDense,
                    {
                      color: isErrorOption
                        ? colors.statusDanger
                        : colors.textPrimary,
                      fontWeight: '600',
                    },
                  ]}
                >
                  {option.label}
                </Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  {option.description}
                </Text>
              </View>

              <Icon
                name="chevron-right"
                size={16}
                color={colors.textSecondary}
              />
            </Pressable>
          );
        })}
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING[2.5],
  },
  optionRow: {
    minHeight: 58,
    minWidth: TOUCH_TARGETS.min,
    borderRadius: RADII.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  optionCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
