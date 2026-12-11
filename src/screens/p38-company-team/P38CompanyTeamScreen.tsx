import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { CheckRow, ListCard, StatusPill, TextAction } from '../../components/ui/ListParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyMember, CompanyMemberRole, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';

const ROLES: readonly { readonly id: CompanyMemberRole; readonly detail: string }[] = [
  { id: 'Administrador', detail: 'Todo, incluido el equipo' },
  { id: 'Vendedor', detail: 'Productos, precios y pedidos' },
  { id: 'Soporte', detail: 'Mensajes de compradores' },
  { id: 'Logística', detail: 'Despachos y guías' },
];

export interface P38CompanyTeamScreenProps {
  readonly uiState: UiAsyncState;
  readonly members: readonly CompanyMember[];
  readonly onAdd: (email: string, roles: readonly CompanyMemberRole[]) => Promise<CompanyResult<CompanyMember>>;
  readonly onUpdateRoles: (memberId: string, roles: readonly CompanyMemberRole[]) => Promise<CompanyResult<CompanyMember>>;
  readonly onRemove: (memberId: string) => Promise<CompanyResult<CompanyMember>>;
  readonly onRetry: () => void;
}

interface Editing {
  readonly member: CompanyMember | null;
  readonly email: string;
  readonly roles: readonly CompanyMemberRole[];
}

export function P38CompanyTeamScreen({ uiState, members, onAdd, onUpdateRoles, onRemove, onRetry }: P38CompanyTeamScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<CompanyMember | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  if (uiState === 'loading') return <View testID="p38-loading" style={styles.content}><Skeleton height={64} /><Skeleton height={240} /></View>;
  if (uiState === 'error') return <ErrorState testID="p38-error" title="No pudimos cargar tu equipo" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  const offline = uiState === 'offline';

  const open = (member: CompanyMember | null): void => { setError(null); setEditing({ member, email: member?.email ?? '', roles: member?.roles ?? [] }); };
  const save = async (): Promise<void> => {
    if (!editing) return;
    const result = editing.member ? await onUpdateRoles(editing.member.id, editing.roles) : await onAdd(editing.email, editing.roles);
    if (!result.ok) { setError(result.error.message); return; }
    setEditing(null);
    setMessage(editing.member ? 'Roles actualizados.' : `${result.data.email} ya puede entrar a tu tienda.`);
  };
  const remove = async (): Promise<void> => {
    const target = removing;
    setRemoving(null);
    if (!target) return;
    const result = await onRemove(target.id);
    setMessage(result.ok ? `${target.name} ya no tiene acceso.` : result.error.message);
  };

  return (
    <View testID="p38-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p38-offline" message="Sin conexión. Podrás cambiar tu equipo cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Equipo" subtitle="Quién puede entrar a tu tienda" />
      <ListCard testID="p38-list">
        {members.map((member) => (
          <View key={member.id} testID={`p38-${member.id}`} style={styles.row}>
            <View style={[styles.avatar, { backgroundColor: colors.bgAccentSoft }]}>
              <Text style={[typography.bodyDense, styles.initial, { color: colors.textPrimary }]}>{member.name.charAt(0)}</Text>
            </View>
            <View style={styles.copy}>
              <View style={styles.head}>
                <Text style={[typography.bodyDense, styles.name, { color: colors.textPrimary }]}>{member.name}</Text>
                {member.isSelf ? <StatusPill label="Tú" tone="muted" /> : null}
              </View>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{member.email}</Text>
              <View style={styles.roles}>{member.roles.map((role) => <StatusPill key={role} label={role} tone="ok" />)}</View>
              <View style={styles.actions}>
                <TextAction testID={`p38-roles-${member.id}`} label="Cambiar roles" accessibilityLabel={`Cambiar roles de ${member.name}`} disabled={offline} onPress={() => open(member)} />
                {!member.isSelf ? <TextAction testID={`p38-remove-${member.id}`} danger label="Quitar" accessibilityLabel={`Quitar a ${member.name}`} disabled={offline} onPress={() => setRemoving(member)} /> : null}
              </View>
            </View>
          </View>
        ))}
      </ListCard>
      <Button testID="p38-add" fullWidth label="Agregar persona" disabled={offline} onPress={() => open(null)} style={styles.cta} />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message}</Text>

      <AccessibleModal testID="p38-form" visible={editing !== null} placement="sheet" title={editing?.member ? `Roles de ${editing.member.name}` : 'Agregar a tu equipo'} onClose={() => setEditing(null)}>
        {editing ? (
          <View style={styles.form}>
            {!editing.member ? <GlassTextField testID="p38-email" label="Correo de su cuenta ZENVU" value={editing.email} placeholder="nombre@correo.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" onChangeText={(email) => { setError(null); setEditing({ ...editing, email }); }} /> : null}
            <View>
              {ROLES.map((role) => (
                <CheckRow key={role.id} testID={`p38-role-${role.id}`} label={role.id} detail={role.detail} checked={editing.roles.includes(role.id)} onChange={(next) => { setError(null); setEditing({ ...editing, roles: next ? [...editing.roles, role.id] : editing.roles.filter((item) => item !== role.id) }); }} />
              ))}
            </View>
            {error ? <Text testID="p38-form-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
            <Button testID="p38-save" fullWidth label={editing.member ? 'Guardar roles' : 'Agregar al equipo'} onPress={() => { void save(); }} style={styles.cta} />
          </View>
        ) : null}
      </AccessibleModal>

      <AccessibleModal testID="p38-confirm" visible={removing !== null} placement="sheet" title={`¿Quitar a ${removing?.name ?? ''}?`} onClose={() => setRemoving(null)}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>Deja de entrar a tu tienda. Su cuenta ZENVU sigue activa.</Text>
        <Button testID="p38-confirm-keep" fullWidth label="Dejar en el equipo" onPress={() => setRemoving(null)} />
        <Button testID="p38-confirm-remove" fullWidth variant="secondary" label="Quitar del equipo" textStyle={{ color: colors.statusDanger }} onPress={() => { void remove(); }} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12 },
  avatar: { width: 40, height: 40, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, minWidth: 0, fontWeight: '600' },
  roles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
  form: { gap: 12 },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
  initial: { fontWeight: '700', textTransform: 'capitalize' },
});
