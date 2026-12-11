import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import { formatShortDate, parseShortDate } from '../../utils/shortDate';
import { AccessibleModal } from './AccessibleModal';
import { Button } from './Button';
import { GlassTextField } from './GlassTextField';
import { StatusPill, TextAction, type PillTone } from './ListParts';

/** Promoción o cupón dentro de una lista: estado escrito y acciones debajo. */
export function OfferRow({ testID, title, lines, status, tone, active, onEdit, onToggle }: {
  readonly testID: string;
  readonly title: string;
  readonly lines: readonly string[];
  readonly status: string;
  readonly tone: PillTone;
  readonly active: boolean;
  readonly onEdit?: () => void;
  readonly onToggle?: () => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View testID={testID} style={styles.row}>
      <View style={styles.head}>
        <Text style={[typography.bodyDense, styles.title, { color: colors.textPrimary }]}>{title}</Text>
        <StatusPill label={status} tone={tone} />
      </View>
      {lines.map((line) => <Text key={line} style={[typography.micro, { color: colors.textSecondary }]}>{line}</Text>)}
      {onEdit || onToggle ? (
        <View style={styles.actions}>
          {onEdit ? <TextAction testID={`${testID}-edit`} label="Editar" accessibilityLabel={`Editar ${title}`} onPress={onEdit} /> : null}
          {onToggle ? <TextAction testID={`${testID}-toggle`} label={active ? 'Desactivar' : 'Activar'} accessibilityLabel={`${active ? 'Desactivar' : 'Activar'} ${title}`} danger={active} onPress={onToggle} /> : null}
        </View>
      ) : null}
    </View>
  );
}

export function DeactivateSheet({ testID, visible, what, onClose, onConfirm }: {
  readonly testID: string;
  readonly visible: boolean;
  readonly what: 'promoción' | 'cupón';
  readonly onClose: () => void;
  readonly onConfirm: () => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const feminine = what === 'promoción';
  return (
    <AccessibleModal testID={testID} visible={visible} placement="sheet" title={`¿Desactivar ${feminine ? 'la promoción' : 'el cupón'}?`} onClose={onClose}>
      <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Deja de aplicarse a las compras nuevas. Las que ya pagaron conservan su descuento. Puedes {feminine ? 'activarla' : 'activarlo'} de nuevo.</Text>
      <Button testID={`${testID}-keep`} fullWidth label={feminine ? 'Dejarla activa' : 'Dejarlo activo'} onPress={onClose} />
      <Button testID={`${testID}-confirm`} variant="ghost" fullWidth label="Desactivar" textStyle={{ color: colors.statusDanger }} onPress={onConfirm} />
    </AccessibleModal>
  );
}

export interface OfferEditTarget {
  readonly title: string;
  readonly hint: string;
  readonly fixed: boolean;
  readonly value: number;
  readonly endsAtIso: string;
  /** Topes y compra mínima solo existen en cupones. */
  readonly isCoupon: boolean;
  readonly maxUses?: number;
  readonly minAmountCop?: number;
}

export interface OfferEdit {
  readonly value: number;
  readonly endsAtIso: string;
  readonly maxUses?: number;
  readonly minAmountCop?: number;
}

const digits = (text: string): string => text.replace(/\D/g, '');

/** Se monta con la oferta elegida; `key` distinta reinicia el formulario. */
export function OfferEditSheet({ testID, target, onClose, onSave }: {
  readonly testID: string;
  readonly target: OfferEditTarget;
  readonly onClose: () => void;
  /** Devuelve el mensaje de error, o null si quedó guardado. */
  readonly onSave: (edit: OfferEdit) => Promise<string | null> | string | null;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [value, setValue] = useState(String(target.value));
  const [maxUses, setMaxUses] = useState(target.maxUses === undefined ? '' : String(target.maxUses));
  const [minAmount, setMinAmount] = useState(String(target.minAmountCop ?? 0));
  const [ends, setEnds] = useState(formatShortDate(target.endsAtIso));
  const [error, setError] = useState<string | null>(null);

  const save = async (): Promise<void> => {
    const endsAtIso = parseShortDate(ends, 'end');
    if (!endsAtIso) {
      setError('Escribe la fecha como día/mes/año, por ejemplo 31/12/2026.');
      return;
    }
    const failure = await onSave({
      value: Number(digits(value)),
      endsAtIso,
      ...(target.isCoupon ? { maxUses: digits(maxUses) ? Number(digits(maxUses)) : undefined, minAmountCop: Number(digits(minAmount)) } : {}),
    });
    if (failure) setError(failure);
    else onClose();
  };

  return (
    <AccessibleModal testID={testID} visible placement="sheet" title={`Editar ${target.title}`} onClose={onClose}>
      <Text style={[typography.micro, { color: colors.textSecondary }]}>{target.hint}</Text>
      <View style={styles.pair}>
        <GlassTextField testID={`${testID}-value`} label={target.fixed ? 'Descuento en pesos' : 'Descuento %'} value={value} onChangeText={(text) => { setValue(text); setError(null); }} keyboardType="number-pad" style={styles.half} />
        {target.isCoupon ? <GlassTextField testID={`${testID}-max`} label="Usos máximos" placeholder="Sin tope" value={maxUses} onChangeText={(text) => { setMaxUses(text); setError(null); }} keyboardType="number-pad" style={styles.half} /> : null}
      </View>
      {target.isCoupon ? <GlassTextField testID={`${testID}-min`} label="Compra mínima en pesos" value={minAmount} onChangeText={(text) => { setMinAmount(text); setError(null); }} keyboardType="number-pad" /> : null}
      <GlassTextField testID={`${testID}-ends`} label="Vence el" placeholder="dd/mm/aaaa" value={ends} onChangeText={(text) => { setEnds(text); setError(null); }} />
      {error ? <Text testID={`${testID}-message`} accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID={`${testID}-save`} fullWidth label="Guardar cambios" onPress={() => { void save(); }} />
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  row: { gap: 2, paddingVertical: 12, minWidth: 0 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontWeight: '600', flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  half: { flexGrow: 1, flexBasis: 130, minWidth: 0 },
});
