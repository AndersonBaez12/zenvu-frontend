import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import type { BuyerAddressDraft, BuyerResult } from '../../types/buyer';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Button } from '../ui/Button';
import { GlassTextField } from '../ui/GlassTextField';
import { CheckRow } from '../ui/ListParts';

export const EMPTY_ADDRESS: BuyerAddressDraft = { name: '', line: '', city: '', department: '', postalCode: '', reference: '', isPrimary: false };

export interface AddressFormSheetProps {
  /** `null` mantiene el formulario cerrado. */
  readonly initial: BuyerAddressDraft | null;
  readonly title: string;
  readonly testID: string;
  readonly onClose: () => void;
  readonly onSubmit: (draft: BuyerAddressDraft) => Promise<BuyerResult<unknown>>;
}

export function AddressFormSheet({ initial, title, testID, onClose, onSubmit }: AddressFormSheetProps): React.JSX.Element {
  return (
    <AccessibleModal testID={`${testID}-form`} visible={initial !== null} placement="sheet" title={title} onClose={onClose}>
      {initial ? <AddressFields initial={initial} testID={testID} onClose={onClose} onSubmit={onSubmit} /> : null}
    </AccessibleModal>
  );
}

function AddressFields({ initial, testID, onClose, onSubmit }: Omit<AddressFormSheetProps, 'title' | 'initial'> & { readonly initial: BuyerAddressDraft }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState<BuyerAddressDraft>(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const change = (patch: Partial<BuyerAddressDraft>): void => {
    setError(null);
    setDraft((current) => ({ ...current, ...patch }));
  };
  const save = async (): Promise<void> => {
    setBusy(true);
    const result = await onSubmit(draft);
    setBusy(false);
    if (!result.ok) { setError(result.error.message); return; }
    onClose();
  };

  return (
    <View style={styles.form}>
      <GlassTextField testID={`${testID}-name`} label="Nombre para reconocerla" value={draft.name} placeholder="Casa" onChangeText={(name) => change({ name })} />
      <GlassTextField testID={`${testID}-department`} label="Departamento" value={draft.department} placeholder="Boyacá" onChangeText={(department) => change({ department })} />
      <GlassTextField testID={`${testID}-city`} label="Ciudad" value={draft.city} placeholder="Tunja" onChangeText={(city) => change({ city })} />
      <GlassTextField testID={`${testID}-line`} label="Dirección" value={draft.line} placeholder="Calle 19 # 9-35, apto 402" autoComplete="street-address" onChangeText={(line) => change({ line })} />
      <GlassTextField testID={`${testID}-reference`} label="Indicaciones (opcional)" value={draft.reference} placeholder="Frente al parque" onChangeText={(reference) => change({ reference })} />
      <GlassTextField testID={`${testID}-postal`} label="Código postal (opcional)" value={draft.postalCode} placeholder="150001" keyboardType="number-pad" onChangeText={(postalCode) => change({ postalCode })} />
      <CheckRow testID={`${testID}-is-primary`} label="Usar como principal" checked={draft.isPrimary} onChange={(isPrimary) => change({ isPrimary })} />
      {error ? <Text testID={`${testID}-error`} role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID={`${testID}-save`} fullWidth label="Guardar dirección" isSubmitting={busy} disabled={busy} onPress={() => { void save(); }} style={styles.cta} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  cta: { minHeight: 50 },
});
