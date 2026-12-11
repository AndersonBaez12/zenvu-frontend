import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinkRow, RowCard } from '../../components/admin/AdminListParts';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminResult, AdminRole } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

function roleDetail(role: AdminRole): string {
  const users = role.userCount === 0 ? 'Sin usuarios' : role.userCount === 1 ? '1 usuario' : `${role.userCount.toLocaleString('es-CO')} usuarios`;
  return `${users} · ${role.base ? 'rol base' : 'creado por ti'}`;
}

export interface P53BAdminRolesScreenProps {
  readonly uiState: UiAsyncState;
  readonly roles: readonly AdminRole[];
  readonly onOpenRole: (roleId: string) => void;
  readonly onCreate: (name: string) => AdminResult<AdminRole>;
  readonly onRetry: () => void;
}

export function P53BAdminRolesScreen({ uiState, roles, onOpenRole, onCreate, onRetry }: P53BAdminRolesScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p53b-loading" style={styles.content}><Skeleton height={230} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p53b-error" title="No pudimos cargar los roles" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';

  const create = (): void => {
    const result = onCreate(name);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setCreating(false);
    onOpenRole(result.data.id);
  };

  return (
    <View testID="p53b-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p53b-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Roles" subtitle="Toca un rol para ver sus permisos." />
      <RowCard>
        {roles.map((role) => <LinkRow key={role.id} testID={`p53b-role-${role.id}`} title={role.name} detail={roleDetail(role)} onPress={() => onOpenRole(role.id)} />)}
      </RowCard>
      <Text style={[typography.micro, styles.note, { color: colors.textSecondary }]}>Los roles base no se pueden eliminar.</Text>
      <Button testID="p53b-create" fullWidth label="Crear rol" disabled={offline} onPress={() => { setName(''); setError(null); setCreating(true); }} style={styles.cta} />

      <AccessibleModal testID="p53b-sheet" visible={creating} placement="sheet" title="Crear rol" onClose={() => setCreating(false)}>
        <GlassTextField testID="p53b-name" label="Nombre del rol" value={name} onChangeText={(text) => { setName(text); setError(null); }} placeholder="Ej.: Soporte" error={error} errorTestID="p53b-name-error" />
        <Button testID="p53b-save" fullWidth label="Crear y elegir permisos" onPress={create} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  note: { textAlign: 'center' },
  cta: { minHeight: 50 },
});
