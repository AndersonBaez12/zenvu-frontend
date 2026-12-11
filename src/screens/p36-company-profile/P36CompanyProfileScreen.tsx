import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyResult, CompanyStoreProfile } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';

export interface P36CompanyProfileScreenProps {
  readonly uiState: UiAsyncState;
  readonly profile: CompanyStoreProfile;
  readonly verified: boolean;
  readonly onSave: (draft: Omit<CompanyStoreProfile, 'tenantId'>) => Promise<CompanyResult<CompanyStoreProfile>>;
  readonly onOpenActivation: () => void;
  readonly onOpenTeam?: () => void;
  readonly onSignOut: () => void;
  readonly onRetry: () => void;
}

export function P36CompanyProfileScreen({ uiState, profile, verified, onOpenActivation, onOpenTeam, onSave, onSignOut, onRetry }: P36CompanyProfileScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [name, setName] = useState(profile.name);
  const [description, setDescription] = useState(profile.description);
  const [email, setEmail] = useState(profile.email);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (uiState === 'loading') {
    return <View testID="p36-loading" style={styles.content}><Skeleton height={64} /><Skeleton height={320} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p36-error" title="No pudimos cargar tu perfil" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';

  const save = async (): Promise<void> => {
    setSaving(true);
    const result = await onSave({ name, description, email });
    setSaving(false);
    setMessage(result.ok ? 'Cambios guardados.' : result.error.message);
  };

  return (
    <View testID="p36-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p36-offline" message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}

      <View style={styles.who}>
        <View style={[styles.initial, { backgroundColor: colors.bgAccentSoft }]}>
          <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>{profile.name.charAt(0)}</Text>
        </View>
        <View style={styles.copy}>
          <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 1 : undefined} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            {profile.name}
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{verified ? 'Tienda verificada' : 'Tienda en revisión'}</Text>
        </View>
      </View>

      <Text role={Platform.OS === 'web' ? 'heading' : undefined} aria-level={Platform.OS === 'web' ? 2 : undefined} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
        Así te ven los compradores
      </Text>
      <GlassTextField testID="p36-name" label="Nombre de la tienda" value={name} onChangeText={(text) => { setName(text); setMessage(null); }} />
      <GlassTextField testID="p36-description" label="Descripción" value={description} onChangeText={(text) => { setDescription(text); setMessage(null); }} multiline />
      <GlassTextField testID="p36-email" label="Correo comercial" value={email} onChangeText={(text) => { setEmail(text); setMessage(null); }} keyboardType="email-address" autoCapitalize="none" />

      <Button testID="p36-save" fullWidth label={saving ? 'Guardando…' : 'Guardar cambios'} disabled={offline || saving} onPress={() => { void save(); }} style={styles.cta} />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message ?? ''}</Text>
      {onOpenTeam ? <Button testID="p36-team" variant="secondary" fullWidth label="Equipo" onPress={onOpenTeam} /> : null}
      <Button testID="p36-activation" variant="secondary" fullWidth label="Activación y documentos" onPress={onOpenActivation} />
      <Button testID="p36-signout" variant="ghost" fullWidth label="Cerrar sesión" onPress={onSignOut} textStyle={{ color: colors.statusDanger }} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  initial: { width: 48, height: 48, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
});
