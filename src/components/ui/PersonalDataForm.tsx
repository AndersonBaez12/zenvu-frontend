import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { PersonalData } from '../../types/account';
import type { UiAsyncState } from '../../types/ui';
import { Button } from './Button';
import { PageHeading } from './FormParts';
import { GlassTextField } from './GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from './States';

export interface PersonalDataFormProps {
  readonly testID: string;
  readonly uiState: UiAsyncState;
  readonly subtitle: string;
  readonly data: PersonalData;
  /** Devuelve el mensaje de error, o null si quedó guardado. */
  readonly onSave: (draft: PersonalData) => string | null | Promise<string | null>;
  readonly onRetry: () => void;
}

export function PersonalDataForm({ testID, uiState, subtitle, data, onSave, onRetry }: PersonalDataFormProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState(data);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (uiState === 'loading') {
    return <View testID={`${testID}-loading`} style={styles.content}><Skeleton height={64} /><Skeleton height={320} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID={`${testID}-error`} title="No pudimos cargar tus datos" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';

  const field = (key: keyof PersonalData, label: string, extra?: Partial<React.ComponentProps<typeof GlassTextField>>) => (
    <GlassTextField
      testID={`${testID}-${key}`}
      label={label}
      value={draft[key]}
      onChangeText={(text) => { setDraft((current) => ({ ...current, [key]: text })); setMessage(null); }}
      style={styles.half}
      {...extra}
    />
  );

  const save = async (): Promise<void> => {
    setSaving(true);
    const error = await onSave(draft);
    setSaving(false);
    setMessage(error ?? 'Cambios guardados.');
  };

  return (
    <View testID={`${testID}-content`} style={styles.content}>
      {offline ? <OfflineBanner testID={`${testID}-offline`} message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Mis datos" subtitle={subtitle} />
      <View style={styles.pair}>
        {field('firstName', 'Primer nombre')}
        {field('middleName', 'Segundo (opcional)', { accessibilityLabel: 'Segundo nombre, opcional' })}
      </View>
      <View style={styles.pair}>
        {field('lastName', 'Primer apellido')}
        {field('secondLastName', 'Segundo (opcional)', { accessibilityLabel: 'Segundo apellido, opcional' })}
      </View>
      {field('email', 'Correo', { keyboardType: 'email-address', autoCapitalize: 'none', style: undefined })}
      {field('phone', 'Teléfono', { keyboardType: 'phone-pad', style: undefined })}
      <Button testID={`${testID}-save`} fullWidth label={saving ? 'Guardando…' : 'Guardar cambios'} disabled={offline || saving} onPress={() => { void save(); }} />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message ?? ''}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: SPACING[3] },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  half: { flexGrow: 1, flexBasis: 140, minWidth: 0 },
  note: { textAlign: 'center' },
});
