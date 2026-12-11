import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GlassTextField } from '../../../components/ui/GlassTextField';
import { TextAction } from '../../../components/ui/ListParts';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { BuyerProductVariant } from '../../../types/buyer';
import { formatCop } from '../../../utils/formatters';
import { pickWebFile } from '../../../utils/pickWebFile';

export interface PurchaseOptionsProps {
  readonly variants: readonly BuyerProductVariant[];
  readonly selected?: BuyerProductVariant;
  readonly onSelect: (variantId: string) => void;
  readonly personalized: boolean;
  readonly text: string;
  readonly onChangeText: (next: string) => void;
  readonly fileName?: string;
  readonly onChangeFile: (next: string | undefined) => void;
}

export function PurchaseOptions({ variants, selected, onSelect, personalized, text, onChangeText, fileName, onChangeFile }: PurchaseOptionsProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const colorNames = [...new Set(variants.map((item) => item.color))];
  const sameColor = variants.filter((item) => item.color === selected?.color);

  return (
    <View testID="p11a-options" style={styles.group}>
      {selected ? (
        <>
          <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>Color</Text>
          <View style={styles.chips}>
            {colorNames.map((name) => {
              const first = variants.find((item) => item.color === name && item.stock > 0);
              return <Chip key={name} testID={`p11a-color-${name}`} label={name} selected={selected.color === name} disabled={!first} onPress={() => first && onSelect(first.id)} />;
            })}
          </View>
          <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>Talla</Text>
          <View style={styles.chips}>
            {sameColor.map((item) => (
              <Chip key={item.id} testID={`p11a-size-${item.size}`} label={item.size} selected={selected.id === item.id} disabled={item.stock === 0} onPress={() => onSelect(item.id)} />
            ))}
          </View>
          {selected.extraPriceCop > 0 ? (
            <Text style={[typography.micro, { color: colors.textSecondary }]}>El precio incluye {formatCop(selected.extraPriceCop)} adicionales por esta talla.</Text>
          ) : null}
        </>
      ) : null}
      {personalized ? (
        <>
          <GlassTextField testID="p11a-personalization" label="Qué quieres personalizar" value={text} onChangeText={onChangeText} placeholder="Ej.: iniciales L. G. en la lengüeta" multiline />
          {/* Elegir archivos en el teléfono necesita una librería que aún no está instalada */}
          {Platform.OS === 'web' ? (
            <TextAction
              testID="p11a-personalization-file"
              label={fileName ? `${fileName} · Quitar` : 'Adjuntar foto o PDF (opcional)'}
              onPress={() => (fileName ? onChangeFile(undefined) : void pickWebFile('application/pdf,image/jpeg,image/png').then((file) => file && onChangeFile(file.name)))}
            />
          ) : null}
          <Text style={[typography.micro, { color: colors.textSecondary }]}>Los productos personalizados no se devuelven.</Text>
        </>
      ) : null}
    </View>
  );
}

function Chip({ label, selected, disabled, onPress, testID }: {
  readonly label: string;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
  readonly testID: string;
}): React.JSX.Element {
  const { colors, typography, components, isHighContrast } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={disabled ? `${label}, agotado` : label}
      accessibilityState={{ selected, disabled }}
      {...(Platform.OS === 'web' ? ({ 'aria-pressed': selected } as object) : {})}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.chip,
        { borderColor: selected ? colors.accentIcon : colors.divider, borderWidth: selected && isHighContrast ? 2 : components.borderWidth, backgroundColor: selected ? colors.bgAccentSoft : colors.bgSubtle, opacity: disabled ? 0.45 : 1 },
        getWebFocusRingStyle(focused, colors.focusRing),
      ]}
    >
      <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: selected ? '700' : '500', textDecorationLine: disabled ? 'line-through' : 'none' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minWidth: 64, minHeight: TOUCH_TARGETS.min, paddingHorizontal: 14, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
});
