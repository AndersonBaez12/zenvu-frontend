import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { SwitchSettingRow } from '../../components/ui/SwitchSettingRow';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AdminCompany, AdminCompanyDraft, AdminResult } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

export interface P51ACompanyRegisterScreenProps {
  readonly uiState: UiAsyncState;
  readonly onRegister: (draft: AdminCompanyDraft) => AdminResult<AdminCompany>;
  readonly onRegistered: () => void;
  readonly onRetry: () => void;
}

export function P51ACompanyRegisterScreen({ uiState, onRegister, onRegistered, onRetry }: P51ACompanyRegisterScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState<AdminCompanyDraft>({ name: '', nit: '', email: '', about: '', acceptedTerms: false });
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p51a-loading" style={styles.content}><Skeleton height={420} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p51a-error" title="No pudimos abrir el registro" message="Intenta abrirlo otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const set = (patch: Partial<AdminCompanyDraft>): void => { setDraft((current) => ({ ...current, ...patch })); setError(null); };

  const save = (): void => {
    const result = onRegister(draft);
    if (result.ok) onRegistered();
    else setError(result.error.message);
  };

  return (
    <View testID="p51a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p51a-offline" message="Sin conexión. Podrás registrar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Registrar empresa" subtitle="Quedará pendiente hasta que la apruebes." />
      <GlassTextField testID="p51a-name" label="Nombre comercial" value={draft.name} onChangeText={(name) => set({ name })} placeholder="Ej.: Casa Nórdica" />
      <GlassTextField testID="p51a-nit" label="NIT" value={draft.nit} onChangeText={(nit) => set({ nit })} placeholder="900.000.000-0" />
      <GlassTextField testID="p51a-email" label="Correo de contacto" value={draft.email} onChangeText={(email) => set({ email })} placeholder="correo@empresa.example" keyboardType="email-address" autoCapitalize="none" />
      <GlassTextField testID="p51a-about" label="A qué se dedica" value={draft.about} onChangeText={(about) => set({ about })} placeholder="Qué vende y desde qué ciudad." multiline />
      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.switchCard}>
        <SwitchSettingRow title="Términos comerciales" description="La empresa ya los aceptó." value={draft.acceptedTerms} onValueChange={(acceptedTerms) => set({ acceptedTerms })} switchTestID="p51a-terms" accessibilityLabel="La empresa aceptó los términos comerciales" />
      </SurfaceCard>
      <Button testID="p51a-save" fullWidth label="Registrar empresa" disabled={offline} onPress={save} style={styles.cta} />
      <Text testID="p51a-error-text" accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.statusDanger }]}>{error ?? ''}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  switchCard: { paddingHorizontal: 12, paddingVertical: 4 },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
});
