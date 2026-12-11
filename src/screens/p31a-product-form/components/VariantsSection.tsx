import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { GlassTextField } from '../../../components/ui/GlassTextField';
import { TextAction } from '../../../components/ui/ListParts';
import { useTheme } from '../../../theme/ThemeContext';
import type { CompanyVariant } from '../../../types/company';
import { formatCop } from '../../../utils/formatters';

type Editing = CompanyVariant | 'new' | null;

export function VariantsSection({ variants, disabled, onChange }: {
  readonly variants: readonly CompanyVariant[];
  readonly disabled: boolean;
  readonly onChange: (next: readonly CompanyVariant[]) => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [editing, setEditing] = useState<Editing>(null);
  const close = (): void => setEditing(null);

  return (
    <View testID="p31a-variants" style={styles.group}>
      <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>Variantes</Text>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>
        {variants.length === 0 ? 'Úsalas si lo vendes en varios colores o tallas.' : 'Cada una tiene su SKU y sus unidades. Guarda el producto para aplicar los cambios.'}
      </Text>
      {variants.map((variant) => (
        <View key={variant.id} testID={`p31a-variant-${variant.id}`} style={[styles.row, { borderBottomColor: colors.divider }]}>
          <View style={styles.copy}>
            <Text style={[typography.bodyDense, styles.label, { color: colors.textPrimary }]}>{[variant.color, variant.size].filter(Boolean).join(' · ')}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              SKU {variant.sku} · {variant.stock} unidades{variant.extraPriceCop > 0 ? ` · + ${formatCop(variant.extraPriceCop)}` : ''}
            </Text>
          </View>
          <TextAction testID={`p31a-variant-edit-${variant.id}`} label="Editar" accessibilityLabel={`Editar la variante ${variant.sku}`} disabled={disabled} onPress={() => setEditing(variant)} />
        </View>
      ))}
      <Button testID="p31a-variant-add" variant="secondary" fullWidth label="Agregar variante" disabled={disabled} onPress={() => setEditing('new')} />
      <AccessibleModal testID="p31a-variant-form" visible={editing !== null} placement="sheet" title={editing === 'new' ? 'Nueva variante' : 'Editar variante'} onClose={close}>
        {editing !== null ? (
          <VariantFields
            initial={editing === 'new' ? null : editing}
            others={variants.filter((item) => item !== editing)}
            onSubmit={(next) => {
              onChange(editing === 'new' ? [...variants, next] : variants.map((item) => (item === editing ? next : item)));
              close();
            }}
            onRemove={editing === 'new' ? undefined : () => { onChange(variants.filter((item) => item !== editing)); close(); }}
          />
        ) : null}
      </AccessibleModal>
    </View>
  );
}

function VariantFields({ initial, others, onSubmit, onRemove }: {
  readonly initial: CompanyVariant | null;
  readonly others: readonly CompanyVariant[];
  readonly onSubmit: (next: CompanyVariant) => void;
  readonly onRemove?: () => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [color, setColor] = useState(initial?.color ?? '');
  const [size, setSize] = useState(initial?.size ?? '');
  const [sku, setSku] = useState(initial?.sku ?? '');
  const [stock, setStock] = useState(initial ? String(initial.stock) : '');
  const [extra, setExtra] = useState(initial?.extraPriceCop ? String(initial.extraPriceCop) : '');
  const [error, setError] = useState<string | null>(null);

  const submit = (): void => {
    if (!color.trim() && !size.trim()) return setError('Escribe el color o la talla.');
    if (!sku.trim()) return setError('Escribe el SKU.');
    if (others.some((item) => item.sku.toLowerCase() === sku.trim().toLowerCase())) return setError('Ese SKU ya está en otra variante.');
    if (!/^\d+$/.test(stock.trim())) return setError('Escribe las unidades con un número entero. Usa 0 si no hay.');
    onSubmit({
      id: initial?.id ?? `variant-${Date.now()}`,
      color: color.trim(),
      size: size.trim(),
      sku: sku.trim(),
      stock: Number(stock.trim()),
      extraPriceCop: Number(extra.replace(/\D/g, '')),
    });
  };

  return (
    <View style={styles.form}>
      <View style={styles.pair}>
        <GlassTextField testID="p31a-variant-color" label="Color" value={color} onChangeText={setColor} style={styles.half} />
        <GlassTextField testID="p31a-variant-size" label="Talla" value={size} onChangeText={setSize} style={styles.half} />
      </View>
      <GlassTextField testID="p31a-variant-sku" label="SKU" value={sku} onChangeText={setSku} />
      <View style={styles.pair}>
        <GlassTextField testID="p31a-variant-stock" label="Unidades" value={stock} onChangeText={setStock} keyboardType="numeric" style={styles.half} />
        <GlassTextField testID="p31a-variant-extra" label="Precio adicional" value={extra} onChangeText={setExtra} placeholder="Opcional" keyboardType="numeric" style={styles.half} />
      </View>
      {error ? <Text testID="p31a-variant-error" accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID="p31a-variant-save" fullWidth label="Guardar variante" onPress={submit} />
      {onRemove ? <Button testID="p31a-variant-remove" variant="ghost" fullWidth label="Quitar variante" onPress={onRemove} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  form: { gap: 10 },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1, minWidth: 0 },
});
