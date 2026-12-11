import React from 'react';
import type { ViewProps } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import { Icon } from '../icons/Icons';

export interface AuthStepItem {
  readonly id: string;
  readonly label: string;
}

export const DEFAULT_AUTH_STEPS: readonly AuthStepItem[] = [
  { id: 'data', label: 'Datos' },
  { id: 'verification', label: 'Confirmar' },
  { id: 'finish', label: 'Listo' },
] as const;

export interface AuthStepperProps {
  /** Paso actual (base 1: 1, 2 o 3) */
  readonly currentStep: number;
  readonly steps?: readonly AuthStepItem[];
  /** `segments`: tres barras sin números (móvil), conserva los nombres accesibles */
  readonly variant?: 'nodes' | 'segments';
  readonly testID?: string;
}

interface WebStepAriaProps {
  readonly role?: 'listitem';
  readonly 'aria-current'?: 'step';
}

/**
 * Indicador horizontal de 3 pasos en formato oración (`1 Datos`, `2 Confirmar`, `3 Listo`).
 * Usa icono `check` para pasos completados (nunca solo color) y `aria-current="step"` en web.
 */
export function AuthStepper({
  currentStep,
  steps = DEFAULT_AUTH_STEPS,
  variant = 'nodes',
  testID = 'auth-stepper',
}: AuthStepperProps): React.JSX.Element {
  const { colors, components, typography, accessibility, isDark, isHighContrast } =
    useTheme();
  const responsive = useResponsive();

  const totalSteps = steps.length;
  const safeCurrent = Math.max(1, Math.min(currentStep, totalSteps));
  const useCompactSummary =
    responsive.isCompact || accessibility.fontScaleMultiplier >= 1.5;
  const activeItem = steps[safeCurrent - 1];

  const webListProps: Partial<ViewProps> =
    Platform.OS === 'web'
      ? { role: 'list', 'aria-label': 'Progreso del registro' }
      : {};

  if (variant === 'segments') {
    return (
      <View testID={testID} style={styles.root}>
        <View
          accessible={Platform.OS !== 'web'}
          accessibilityLabel={`Paso ${safeCurrent} de ${totalSteps}: ${activeItem?.label ?? ''}`}
          {...webListProps}
          style={styles.segmentRow}
        >
          {steps.map((step, index) => {
            const reached = index < safeCurrent;
            const segmentAria = {
              ...(Platform.OS === 'web' ? { role: 'listitem' as const } : {}),
              ...(index + 1 === safeCurrent ? { 'aria-current': 'step' as const } : {}),
              'aria-label': step.label,
            } as WebStepAriaProps as Partial<ViewProps>;

            return (
              <View
                key={step.id}
                testID={`${testID}-step-${index + 1}`}
                {...segmentAria}
                style={[
                  styles.segment,
                  {
                    backgroundColor: reached
                      ? isHighContrast
                        ? colors.borderInteractive
                        : colors.accentIcon
                      : colors.bgSheetSolid,
                    borderColor: isHighContrast ? colors.borderInteractive : 'transparent',
                    borderWidth: isHighContrast ? 1 : 0,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View testID={testID} style={styles.root}>
      <View
        accessible={Platform.OS !== 'web'}
        accessibilityLabel={`Paso ${safeCurrent} de ${totalSteps}: ${activeItem?.label ?? ''}`}
        {...webListProps}
        style={styles.trackRow}
      >
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < safeCurrent;
          const isCurrent = stepNumber === safeCurrent;

          const circleBg = isCompleted
            ? colors.accentBg
            : isCurrent
              ? colors.bgAccentSoft
              : colors.bgSubtle;
          const circleBorder = isCompleted
            ? isHighContrast
              ? colors.borderInteractive
              : colors.accentBg
            : isCurrent
              ? isHighContrast
                ? colors.borderInteractive
                : colors.accentIcon
              : isHighContrast
                ? colors.borderInteractive
                : isDark
                  ? colors.borderSubtle
                  : colors.divider;
          const circleBorderWidth = isCurrent
            ? Math.max(1.5, components.borderWidth)
            : components.borderWidth;

          const stepAriaProps = {
            ...(Platform.OS === 'web' ? { role: 'listitem' as const } : {}),
            ...(isCurrent ? { 'aria-current': 'step' as const } : {}),
          } as WebStepAriaProps as Partial<ViewProps>;

          return (
            <React.Fragment key={step.id}>
              <View
                testID={`${testID}-step-${stepNumber}`}
                {...stepAriaProps}
                style={styles.stepItem}
              >
                <View
                  style={[
                    styles.nodeCircle,
                    {
                      backgroundColor: circleBg,
                      borderColor: circleBorder,
                      borderWidth: circleBorderWidth,
                    },
                  ]}
                >
                  {isCompleted ? (
                    <Icon
                      name="check"
                      size={12}
                      color={colors.accentOnBg}
                      strokeWidth={2.4}
                    />
                  ) : (
                    <Text
                      style={[
                        typography.micro,
                        TABULAR_NUMS_STYLE,
                        {
                          color: isCurrent
                            ? colors.textPrimary
                            : colors.textSecondary,
                          fontWeight: isCurrent ? '700' : '600',
                          fontSize: 12,
                        },
                      ]}
                    >
                      {stepNumber}
                    </Text>
                  )}
                </View>

                {!useCompactSummary ? (
                  <Text
                    numberOfLines={1}
                    style={[
                      typography.micro,
                      {
                        color:
                          isCurrent || isCompleted
                            ? colors.textPrimary
                            : colors.textSecondary,
                        fontWeight: isCurrent ? '600' : '500',
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                ) : null}
              </View>

              {index < totalSteps - 1 ? (
                <View
                  style={[
                    styles.connector,
                    {
                      backgroundColor: isCompleted
                        ? colors.accentIcon
                        : colors.divider,
                    },
                  ]}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </View>

      {useCompactSummary && activeItem ? (
        <Text
          testID={`${testID}-compact-summary`}
          style={[
            typography.micro,
            TABULAR_NUMS_STYLE,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          {`Paso ${safeCurrent} de ${totalSteps} · ${activeItem.label}`}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: 6,
  },
  segmentRow: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: RADII.pill },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    minHeight: 30,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  nodeCircle: {
    width: 22,
    height: 22,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    flex: 1,
    height: 1.5,
    minWidth: 10,
    borderRadius: RADII.pill,
  },
});
