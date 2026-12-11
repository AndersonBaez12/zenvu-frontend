import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/ui/Button';
import { GlassTextField } from '../../../components/ui/GlassTextField';
import { useTheme } from '../../../theme/ThemeContext';
import type { CompanyDriver, CompanyDriverDraft, CompanyResult } from '../../../types/company';

export function DriverFields({ onSubmit, onSaved }: {
  readonly onSubmit: (draft: CompanyDriverDraft) => Promise<CompanyResult<CompanyDriver>>;
  readonly onSaved: (driver: CompanyDriver) => void;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState<CompanyDriverDraft>({ name: '', phone: '', vehicle: '', plate: '' });
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof CompanyDriverDraft) => (value: string): void => setDraft((current) => ({ ...current, [key]: value }));

  const save = async (): Promise<void> => {
    const result = await onSubmit(draft);
    if (result.ok) onSaved(result.data);
    else setError(result.error.message);
  };

  return (
    <View style={styles.form}>
      <GlassTextField testID="p35-driver-name" label="Nombre" value={draft.name} onChangeText={set('name')} />
      <GlassTextField testID="p35-driver-phone" label="Teléfono" value={draft.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
      <View style={styles.pair}>
        <GlassTextField testID="p35-driver-vehicle" label="Vehículo" value={draft.vehicle} onChangeText={set('vehicle')} placeholder="Moto" style={styles.half} />
        <GlassTextField testID="p35-driver-plate" label="Placa" value={draft.plate} onChangeText={set('plate')} placeholder="ABC12D" style={styles.half} />
      </View>
      {error ? <Text testID="p35-driver-error" accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID="p35-driver-save" fullWidth label="Guardar repartidor" onPress={() => { void save(); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 10 },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1, minWidth: 0 },
});
