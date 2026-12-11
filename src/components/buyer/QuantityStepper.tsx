import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import { Button } from '../ui/Button';
import { SlideOnChange } from '../ui/Effects';
import { BuyerIcon } from './BuyerIcons';

export interface QuantityStepperProps {
  readonly value: number;
  readonly max: number;
  readonly onChange: (value: number) => void;
  readonly disabled?: boolean;
  readonly testID?: string;
}

export function QuantityStepper({ value, max, onChange, disabled = false, testID = 'buyer-quantity' }: QuantityStepperProps): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast, reduceTransparency } = useTheme();
  const safeMax = Math.max(0, Math.floor(max));
  const safeValue = Math.min(Math.max(1, Math.floor(value)), Math.max(1, safeMax));
  const decreaseLabel = 'Disminuir cantidad';
  const increaseLabel = 'Aumentar cantidad';
  const webTabProps = Platform.OS === 'web' ? { 'aria-live': 'polite' as const } : {};
  const stepperBg =
    isHighContrast || reduceTransparency || isDark
      ? colors.bgSubtle
      : 'rgba(255, 255, 255, 0.68)';
  const stepperBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <View style={styles.root}>
      <View style={styles.labelGroup}>
        <Text style={[typography.bodyDense, styles.title, { color: colors.textPrimary }]}>Cantidad</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>Máx. {safeMax} disponibles</Text>
      </View>
      <View style={[styles.stepper, { backgroundColor: stepperBg, borderColor: stepperBorder, borderWidth: components.borderWidth }]}>
        <Button
          variant="icon"
          testID={`${testID}-decrease`}
          accessibilityLabel={decreaseLabel}
          disabled={disabled || safeValue <= 1}
          onPress={() => onChange(Math.max(1, safeValue - 1))}
          leadingIcon={<BuyerIcon name="minus" color={colors.textPrimary} />}
          style={styles.stepButton}
        />
        <SlideOnChange value={safeValue}>
          <Text testID={`${testID}-value`} accessibilityLiveRegion="polite" {...webTabProps} style={[typography.bodyDense, styles.value, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{safeValue}</Text>
        </SlideOnChange>
        <Button
          variant="icon"
          testID={`${testID}-increase`}
          accessibilityLabel={increaseLabel}
          disabled={disabled || safeValue >= safeMax}
          onPress={() => onChange(Math.min(safeMax, safeValue + 1))}
          leadingIcon={<BuyerIcon name="plus" color={colors.textPrimary} />}
          style={styles.stepButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  labelGroup: { gap: 3, flexShrink: 1 },
  title: { fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: RADII.pill, paddingHorizontal: 3 },
  stepButton: { width: TOUCH_TARGETS.min, height: TOUCH_TARGETS.min, minHeight: TOUCH_TARGETS.min },
  value: { minWidth: 40, textAlign: 'center', fontWeight: '700' },
});
