import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { getPressFeedbackStyle, MOTION_SCALE } from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { SelectPop } from './Reveal';

export function PageHeading({ title, subtitle }: { readonly title: string; readonly subtitle: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.heading}>
      <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
        {title}
      </Text>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>{subtitle}</Text>
    </View>
  );
}

export interface ChoiceChipsProps<T extends string> {
  readonly label: string;
  readonly options: readonly { readonly id: T; readonly label: string }[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly testID: string;
}

export function ChoiceChips<T extends string>({ label, options, value, onChange, testID }: ChoiceChipsProps<T>): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceMotion } = useTheme();
  const [focused, setFocused] = useState<T | null>(null);
  const [hovered, setHovered] = useState<T | null>(null);
  return (
    <View style={styles.field}>
      <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>{label}</Text>
      <View role={Platform.OS === 'web' ? 'radiogroup' : undefined} accessibilityLabel={label} style={styles.chips}>
        {options.map((option) => {
          const checked = option.id === value;
          return (
            <Pressable
              key={option.id}
              testID={`${testID}-${option.id}`}
              {...(Platform.OS === 'web' ? ({ role: 'radio', 'aria-checked': checked } as object) : { accessibilityRole: 'radio' as const })}
              accessibilityState={{ checked }}
              onPress={() => onChange(option.id)}
              onFocus={() => setFocused(option.id)}
              onBlur={() => setFocused(null)}
              onHoverIn={Platform.OS === 'web' ? () => setHovered(option.id) : undefined}
              onHoverOut={Platform.OS === 'web' ? () => setHovered(null) : undefined}
              style={({ pressed }) => [
                styles.chip,
                getPressFeedbackStyle(pressed, reduceMotion, MOTION_SCALE.buttonPress, hovered === option.id),
                {
                  backgroundColor: checked ? (isHighContrast ? colors.accentBg : colors.bgAccentSoft) : colors.bgSubtle,
                  borderColor: checked ? (isHighContrast ? colors.borderInteractive : colors.accentIcon) : isDark ? colors.borderSubtle : colors.divider,
                  borderWidth: checked ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                },
                getWebFocusRingStyle(focused === option.id, colors.focusRing),
              ]}
            >
              <SelectPop selected={checked}>
                <Text style={[typography.micro, { color: checked && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: checked ? '700' : '500' }]}>{option.label}</Text>
              </SelectPop>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function PickerField({ label, value, onPress, testID }: { readonly label: string; readonly value: string; readonly onPress: () => void; readonly testID: string }): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>{label}</Text>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}. Cambiar`}
        onPress={onPress}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.select, { backgroundColor: colors.bgInput, borderColor: colors.divider, borderWidth: components.borderWidth }, getWebFocusRingStyle(focused, colors.focusRing)]}
      >
        <Text numberOfLines={1} style={[typography.input, styles.selectText, { color: colors.textPrimary }]}>{value}</Text>
        <Icon name="chevron-down" size={17} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 4 },
  field: { gap: 6 },
  label: { fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  chip: { flexGrow: 1, minHeight: TOUCH_TARGETS.min, paddingHorizontal: 10, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  select: { minHeight: 50, borderRadius: RADII.md, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  selectText: { flex: 1, minWidth: 0 },
});
