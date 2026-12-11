import React, { useState } from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import { formatCop } from '../../../utils/formatters';

export interface PricePreset {
  readonly id: string;
  readonly label: string;
  readonly minPriceCop?: number;
  readonly maxPriceCop?: number;
}

const PRICE_PRESETS: readonly PricePreset[] = [
  { id: 'any', label: 'Todos' },
  { id: 'under-500k', label: `Hasta ${formatCop(500000)}`, maxPriceCop: 500000 },
  {
    id: 'mid-range',
    label: `${formatCop(500000)} a ${formatCop(2000000)}`,
    minPriceCop: 500000,
    maxPriceCop: 2000000,
  },
  {
    id: 'over-2m',
    label: `Más de ${formatCop(2000000)}`,
    minPriceCop: 2000000,
  },
];

export interface PriceRangeSectionProps {
  readonly minPriceCop?: number;
  readonly maxPriceCop?: number;
  readonly minText: string;
  readonly maxText: string;
  readonly onSelectPreset: (preset: PricePreset) => void;
  readonly onChangeMinText: (text: string) => void;
  readonly onChangeMaxText: (text: string) => void;
}

const WEB_NO_OUTLINE: StyleProp<TextStyle> =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none' } as unknown as TextStyle)
    : undefined;

/** Sección de presets e inputs numéricos >= 16px para rango de precio COP */
export function PriceRangeSection({
  minPriceCop,
  maxPriceCop,
  minText,
  maxText,
  onSelectPreset,
  onChangeMinText,
  onChangeMaxText,
}: PriceRangeSectionProps): React.JSX.Element {
  const { colors, components, typography, accessibility } = useTheme();
  const responsive = useResponsive();
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const innerSurfaceColor = colors.bgModalRow;
  const stackInputs =
    responsive.isCompact || accessibility.fontScaleMultiplier >= 1.5;

  return (
    <View style={styles.section}>
      <Text
        style={[
          typography.bodyDense,
          { color: colors.textPrimary, fontWeight: '600' },
        ]}
      >
        Rango de precio en COP
      </Text>

      <View style={styles.presetWrap}>
        {PRICE_PRESETS.map((preset) => {
          const isSelected =
            minPriceCop === preset.minPriceCop &&
            maxPriceCop === preset.maxPriceCop;
          const webPressed =
            Platform.OS === 'web' ? { 'aria-pressed': isSelected } : {};

          return (
            <Pressable
              key={preset.id}
              testID={`p02-price-preset-${preset.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Rango de precio ${preset.label}`}
              onPress={() => onSelectPreset(preset)}
              onFocus={() => setFocusedId(preset.id)}
              onBlur={() => setFocusedId(null)}
              {...webPressed}
              style={[
                styles.presetChip,
                {
                  backgroundColor: isSelected
                    ? colors.accentBg
                    : innerSurfaceColor,
                  borderColor: isSelected
                    ? colors.borderInteractive
                    : colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
                getWebFocusRingStyle(focusedId === preset.id, colors.focusRing),
              ]}
            >
              <Text
                style={[
                  typography.micro,
                  TABULAR_NUMS_STYLE,
                  {
                    color: isSelected ? colors.accentOnBg : colors.textPrimary,
                    fontWeight: '600',
                  },
                ]}
              >
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View
        testID="p02-price-inputs-container"
        style={[
          styles.inputRow,
          stackInputs ? styles.inputRowStacked : null,
        ]}
      >
        <View style={styles.inputField}>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Precio mínimo (COP)
          </Text>
          <TextInput
            testID="p02-filter-min-price"
            value={minText}
            onChangeText={onChangeMinText}
            placeholder="Ej. 300000"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            inputMode="numeric"
            accessibilityLabel="Precio mínimo en COP"
            onFocus={() => setFocusedId('min-input')}
            onBlur={() => setFocusedId(null)}
            style={[
              typography.input,
              TABULAR_NUMS_STYLE,
              styles.priceInput,
              {
                color: colors.textPrimary,
                backgroundColor:
                  focusedId === 'min-input'
                    ? colors.bgInputFocused
                    : colors.bgInput,
                borderColor:
                  focusedId === 'min-input'
                    ? colors.focusRing
                    : colors.borderInteractive,
                borderWidth:
                  focusedId === 'min-input' ? 2 : components.borderWidth,
              },
              WEB_NO_OUTLINE,
            ]}
          />
        </View>

        <View style={styles.inputField}>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Precio máximo (COP)
          </Text>
          <TextInput
            testID="p02-filter-max-price"
            value={maxText}
            onChangeText={onChangeMaxText}
            placeholder="Ej. 2500000"
            placeholderTextColor={colors.textSecondary}
            keyboardType="numeric"
            inputMode="numeric"
            accessibilityLabel="Precio máximo en COP"
            onFocus={() => setFocusedId('max-input')}
            onBlur={() => setFocusedId(null)}
            style={[
              typography.input,
              TABULAR_NUMS_STYLE,
              styles.priceInput,
              {
                color: colors.textPrimary,
                backgroundColor:
                  focusedId === 'max-input'
                    ? colors.bgInputFocused
                    : colors.bgInput,
                borderColor:
                  focusedId === 'max-input'
                    ? colors.focusRing
                    : colors.borderInteractive,
                borderWidth:
                  focusedId === 'max-input' ? 2 : components.borderWidth,
              },
              WEB_NO_OUTLINE,
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING[2.5],
  },
  presetWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  presetChip: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: SPACING[2.5],
  },
  inputRowStacked: {
    flexDirection: 'column',
  },
  inputField: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  priceInput: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING[3],
    paddingVertical: 8,
  },
});
