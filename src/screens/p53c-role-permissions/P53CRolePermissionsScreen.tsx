import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RowCard } from '../../components/admin/AdminListParts';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SwitchSettingRow } from '../../components/ui/SwitchSettingRow';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminPermission, AdminResult, AdminRole } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

const PERMISSIONS: readonly { readonly id: AdminPermission; readonly title: string; readonly detail: string }[] = [
  { id: 'catalog', title: 'Catálogo e inventario', detail: 'Publicar y editar productos' },
  { id: 'orders', title: 'Ventas y pedidos', detail: 'Despachar y actualizar estados' },
  { id: 'users', title: 'Usuarios', detail: 'Crear o bloquear cuentas' },
  { id: 'audit', title: 'Auditoría', detail: 'Ver el registro de actividad' },
];

export interface P53CRolePermissionsScreenProps {
  readonly uiState: UiAsyncState;
  readonly roles: readonly AdminRole[];
  readonly roleId: string;
  readonly onSelectRole: (roleId: string) => void;
  readonly onSave: (roleId: string, permissions: readonly AdminPermission[]) => AdminResult<AdminRole>;
  readonly onDelete: (roleId: string) => AdminResult<string>;
  readonly onDeleted: () => void;
  readonly onRetry: () => void;
}

export function P53CRolePermissionsScreen({ uiState, roles, roleId, onSelectRole, onSave, onDelete, onDeleted, onRetry }: P53CRolePermissionsScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState<readonly AdminPermission[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (uiState === 'loading') {
    return <View testID="p53c-loading" style={styles.content}><Skeleton height={320} /></View>;
  }
  const role = roles.find((item) => item.id === roleId) ?? roles[0];
  if (uiState === 'error' || !role) {
    return <ErrorState testID="p53c-error" title="No pudimos cargar los permisos" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const permissions = draft ?? role.permissions;
  const accounts = role.userCount === 1 ? 'Aplica a 1 cuenta con este rol.' : `Aplica a las ${role.userCount.toLocaleString('es-CO')} cuentas con este rol.`;

  const toggle = (id: AdminPermission, on: boolean): void => {
    setDraft(on ? [...permissions, id] : permissions.filter((item) => item !== id));
    setMessage(null);
  };

  const save = (): void => {
    const result = onSave(role.id, permissions);
    setMessage(result.ok ? 'Permisos guardados.' : result.error.message);
    if (result.ok) setDraft(null);
  };

  return (
    <View testID="p53c-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p53c-offline" message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Permisos" subtitle={`Qué puede hacer el rol ${role.name}.`} />
      <ChoiceChips testID="p53c-role" label="Rol" options={roles.map((item) => ({ id: item.id, label: item.name }))} value={role.id} onChange={(next) => { setDraft(null); setMessage(null); onSelectRole(next); }} />
      <RowCard>
        {PERMISSIONS.map((item) => (
          <SwitchSettingRow key={item.id} title={item.title} description={item.detail} value={permissions.includes(item.id)} onValueChange={(on) => toggle(item.id, on)} switchTestID={`p53c-${item.id}`} accessibilityLabel={item.title} />
        ))}
      </RowCard>
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message ?? accounts}</Text>
      <Button testID="p53c-save" fullWidth label="Guardar permisos" disabled={offline || draft === null} onPress={save} style={styles.cta} />
      {role.base ? null : <Button testID="p53c-delete" variant="ghost" fullWidth label="Eliminar rol" disabled={offline} onPress={() => setDeleting(true)} textStyle={{ color: colors.statusDanger }} />}

      <AccessibleModal testID="p53c-sheet" visible={deleting} placement="sheet" title={`¿Eliminar el rol ${role.name}?`} onClose={() => setDeleting(false)}>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>No se puede deshacer.</Text>
        <Button
          testID="p53c-delete-confirm"
          fullWidth
          label="Eliminar"
          onPress={() => {
            const result = onDelete(role.id);
            setDeleting(false);
            if (result.ok) onDeleted();
            else setMessage(result.error.message);
          }}
        />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  note: { textAlign: 'center' },
  cta: { minHeight: 50 },
});
