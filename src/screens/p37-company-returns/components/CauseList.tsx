import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { ReturnCause } from '../../../types/company';

const CAUSES: readonly { readonly id: ReturnCause; readonly label: string; readonly detail: string }[] = [
  { id: 'Usado', label: 'Llegó usado', detail: 'Tiene señales de uso' },
  { id: 'Danado', label: 'Llegó dañado', detail: 'No estaba así al enviarlo' },
  { id: 'Incompleto', label: 'Está incompleto', detail: 'Faltan partes o accesorios' },
  { id: 'Distinto', label: 'No es el producto', detail: 'Enviaron otra cosa' },
  { id: 'NoRecibido', label: 'No ha llegado', detail: 'La guía no muestra entrega' },
];

export function CauseList({ value, onChange }: { readonly value: ReturnCause | null; readonly onChange: (next: ReturnCause) => void }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [focused, setFocused] = useState<ReturnCause | null>(null);
  return (
    <View role={Platform.OS === 'web' ? 'radiogroup' : undefined} accessibilityLabel="Causa de la objeción">
      {CAUSES.map((cause) => {
        const checked = cause.id === value;
        return (
          <Pressable
            key={cause.id}
            testID={`p37-cause-${cause.id}`}
            {...(Platform.OS === 'web' ? ({ role: 'radio', 'aria-checked': checked } as object) : { accessibilityRole: 'radio' as const })}
            accessibilityState={{ checked }}
            onPress={() => onChange(cause.id)}
            onFocus={() => setFocused(cause.id)}
            onBlur={() => setFocused(null)}
            style={[styles.row, getWebFocusRingStyle(focused === cause.id, colors.focusRing)]}
          >
            <View style={[styles.dot, { borderColor: checked ? colors.accentIcon : colors.textSecondary }]}>
              {checked ? <View style={[styles.fill, { backgroundColor: colors.accentBg }]} /> : null}
            </View>
            <View style={styles.copy}>
              <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{cause.label}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{cause.detail}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH_TARGETS.min, paddingVertical: 6, borderRadius: RADII.md },
  dot: { width: 22, height: 22, borderRadius: RADII.pill, borderWidth: 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fill: { width: 10, height: 10, borderRadius: RADII.pill },
  copy: { flex: 1, minWidth: 0 },
  semibold: { fontWeight: '600' },
});
