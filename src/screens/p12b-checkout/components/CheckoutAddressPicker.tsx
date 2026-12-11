import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { TextAction } from '../../../components/ui/ListParts';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { BuyerAddress } from '../../../types/buyer';

export function CheckoutAddressPicker({ addresses, selectedId, onSelect, onAdd, error }: {
  readonly addresses: readonly BuyerAddress[];
  readonly selectedId: string | null;
  readonly onSelect: (addressId: string) => void;
  readonly onAdd: () => void;
  readonly error: string | null;
}): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const [focused, setFocused] = useState<string | null>(null);
  return (
    <View style={styles.field}>
      <Text style={[typography.micro, styles.bold, { color: colors.textPrimary }]}>Dirección de envío</Text>
      <View role={Platform.OS === 'web' ? 'radiogroup' : undefined} accessibilityLabel="Dirección de envío" style={styles.list}>
        {addresses.map((address) => {
          const checked = address.id === selectedId;
          return (
            <Pressable
              key={address.id}
              testID={`p12b-address-${address.id}`}
              {...(Platform.OS === 'web' ? ({ role: 'radio', 'aria-checked': checked } as object) : { accessibilityRole: 'radio' as const })}
              accessibilityState={{ checked }}
              onPress={() => onSelect(address.id)}
              onFocus={() => setFocused(address.id)}
              onBlur={() => setFocused(null)}
              style={[styles.row, { borderColor: checked ? colors.accentIcon : colors.divider, borderWidth: checked ? 1.5 : components.borderWidth, backgroundColor: checked ? colors.bgAccentSoft : 'transparent' }, getWebFocusRingStyle(focused === address.id, colors.focusRing)]}
            >
              <View style={[styles.dot, { borderColor: checked ? colors.accentIcon : colors.textSecondary }]}>
                {checked ? <View style={[styles.fill, { backgroundColor: colors.accentBg }]} /> : null}
              </View>
              <View style={styles.copy}>
                <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{address.name}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{address.line} · {address.city}, {address.department}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <TextAction testID="p12b-add-address" label="Agregar dirección" onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH_TARGETS.min, padding: 12, borderRadius: RADII.md },
  dot: { width: 22, height: 22, borderRadius: RADII.pill, borderWidth: 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fill: { width: 10, height: 10, borderRadius: RADII.pill },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  bold: { fontWeight: '700' },
  semibold: { fontWeight: '600' },
});
