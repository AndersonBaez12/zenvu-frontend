import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RowCard } from '../../components/admin/AdminListParts';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SwitchSettingRow } from '../../components/ui/SwitchSettingRow';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminResult, AdminSettings } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

type SessionChoice = '15' | '30' | '60' | '480';

const SESSION_CHOICES: readonly { readonly id: SessionChoice; readonly label: string }[] = [
  { id: '15', label: '15 min' },
  { id: '30', label: '30 min' },
  { id: '60', label: '1 hora' },
  { id: '480', label: '8 horas' },
];

export interface P54BGlobalSettingsScreenProps {
  readonly uiState: UiAsyncState;
  readonly settings: AdminSettings;
  readonly onSave: (settings: AdminSettings) => AdminResult<AdminSettings>;
  readonly onRetry: () => void;
}

export function P54BGlobalSettingsScreen({ uiState, settings, onSave, onRetry }: P54BGlobalSettingsScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState<AdminSettings>(settings);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (uiState === 'loading') {
    return <View testID="p54b-loading" style={styles.content}><Skeleton height={320} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p54b-error" title="No pudimos cargar la configuración" message="Intenta cargarla otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const set = (patch: Partial<AdminSettings>): void => { setDraft((current) => ({ ...current, ...patch })); setMessage(null); };

  const commit = (): void => {
    setConfirming(false);
    const result = onSave(draft);
    setMessage(result.ok ? 'Configuración guardada.' : result.error.message);
  };

  // Activar el mantenimiento deja a todos fuera: se confirma antes
  const save = (): void => {
    if (draft.maintenance && !settings.maintenance) setConfirming(true);
    else commit();
  };

  return (
    <View testID="p54b-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p54b-offline" message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Configuración" subtitle="Afecta a todos los usuarios." />
      <RowCard>
        <SwitchSettingRow title="Modo mantenimiento" description="Solo los administradores podrán entrar" value={draft.maintenance} onValueChange={(maintenance) => set({ maintenance })} switchTestID="p54b-maintenance" accessibilityLabel="Modo mantenimiento" />
      </RowCard>
      <GlassTextField testID="p54b-name" label="Nombre de la plataforma" value={draft.platformName} onChangeText={(platformName) => set({ platformName })} />
      <ChoiceChips testID="p54b-session" label="Cerrar sesión por inactividad" options={SESSION_CHOICES} value={String(draft.sessionMinutes) as SessionChoice} onChange={(next) => set({ sessionMinutes: Number(next) as AdminSettings['sessionMinutes'] })} />
      <Text testID="p54b-message" accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message ?? 'Cada cambio queda en el registro de actividad.'}</Text>
      <Button testID="p54b-save" fullWidth label="Guardar configuración" disabled={offline} onPress={save} style={styles.cta} />

      <AccessibleModal testID="p54b-sheet" visible={confirming} placement="sheet" title="¿Activar el mantenimiento?" onClose={() => setConfirming(false)}>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Compradores y empresas no podrán entrar hasta que lo desactives.</Text>
        <Button testID="p54b-confirm" fullWidth label="Activar mantenimiento" onPress={commit} />
        <Button variant="ghost" fullWidth label="Volver" onPress={() => setConfirming(false)} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  note: { textAlign: 'center' },
  cta: { minHeight: 50 },
});
