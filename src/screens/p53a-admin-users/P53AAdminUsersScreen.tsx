import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableRow, RowCard } from '../../components/admin/AdminListParts';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { PAGE_SIZES, Pagination, paginate, type PageSize } from '../../components/ui/Pagination';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useUrlNumber, useUrlState } from '../../hooks/useUrlState';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AdminResult, AdminRole, AdminUser } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

const ALL = 'all';

export interface P53AAdminUsersScreenProps {
  readonly uiState: UiAsyncState;
  readonly users: readonly AdminUser[];
  readonly roles: readonly AdminRole[];
  readonly userTotal: number;
  readonly currentEmail: string;
  readonly onCreate: (email: string, roleId: string) => AdminResult<AdminUser>;
  readonly onSetRole: (userId: string, roleId: string) => AdminResult<AdminUser>;
  readonly onSetBlocked: (userId: string, blocked: boolean) => AdminResult<AdminUser>;
  readonly onRetry: () => void;
}

export function P53AAdminUsersScreen({ uiState, users, roles, userTotal, currentEmail, onCreate, onSetRole, onSetBlocked, onRetry }: P53AAdminUsersScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [query, setQuery] = useState('');
  const [filter, setFilterValue] = useUrlState<string>('p53a.rol', ALL, [ALL, ...roles.map((role) => role.id)]);
  const [page, setPage] = useUrlNumber('p53a.pagina', 1);
  const [pageSize, setPageSizeValue] = useUrlState<PageSize>('p53a.por', PAGE_SIZES[0], PAGE_SIZES);
  const setFilter = (next: string): void => { setFilterValue(next); setPage(1); };
  const setPageSize = (next: PageSize): void => { setPageSizeValue(next); setPage(1); };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [blocking, setBlocking] = useState(false);
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState(roles[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p53a-loading" style={styles.content}><Skeleton height={48} /><Skeleton height={260} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p53a-error" title="No pudimos cargar los usuarios" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const term = query.trim().toLocaleLowerCase('es-CO');
  const visible = users.filter((user) => (filter === ALL || user.roleId === filter)
    && (!term || user.email.includes(term) || user.id.toLocaleLowerCase('es-CO').includes(term)));
  const paged = paginate(visible, page, Number(pageSize));
  const roleName = (id: string): string => roles.find((role) => role.id === id)?.name ?? 'Sin rol';
  const selected = users.find((user) => user.id === selectedId) ?? null;
  const roleOptions = roles.map((role) => ({ id: role.id, label: role.name }));

  const close = (): void => { setSelectedId(null); setBlocking(false); setError(null); };
  const report = (result: AdminResult<AdminUser>): void => setError(result.ok ? null : result.error.message);

  return (
    <View testID="p53a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p53a-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Usuarios" subtitle={`${userTotal.toLocaleString('es-CO')} cuentas registradas.`} />
      <GlassTextField testID="p53a-search" label="Buscar por correo o ID" value={query} onChangeText={(text) => { setQuery(text); setPage(1); }} autoCapitalize="none" />
      <ChoiceChips testID="p53a-filter" label="Rol" options={[{ id: ALL, label: 'Todos' }, ...roleOptions]} value={filter} onChange={setFilter} />

      {visible.length === 0 ? (
        <Text testID="p53a-no-results" style={[typography.bodyDense, styles.note, { color: colors.textSecondary }]}>Ninguna cuenta coincide.</Text>
      ) : (
        <RowCard>
          {paged.rows.map((user) => {
            const detail = user.company ? `${roleName(user.roleId)} · ${user.company}` : roleName(user.roleId);
            return (
              <PressableRow key={user.id} testID={`p53a-user-${user.id}`} accessibilityLabel={`${user.email}, ${detail}${user.blocked ? ', bloqueado' : ''}. Gestionar`} onPress={() => { setSelectedId(user.id); setError(null); }}>
                <View style={styles.copy}>
                  <Text numberOfLines={1} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{user.email}</Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text>
                </View>
                {user.blocked ? (
                  <View style={[styles.badge, { backgroundColor: colors.statusDangerBg, borderColor: colors.statusDangerBorder }]}>
                    <Text style={[typography.micro, styles.bold, { color: colors.statusDanger }]}>Bloqueado</Text>
                  </View>
                ) : null}
                <Icon name="chevron-right" size={17} color={colors.textSecondary} />
              </PressableRow>
            );
          })}
        </RowCard>
      )}
      <Pagination testID="p53a-pagination" total={visible.length} page={paged.page} pageSize={pageSize} itemLabel="cuentas" onPageChange={setPage} onPageSizeChange={setPageSize} />

      <Button testID="p53a-create" fullWidth label="Crear usuario" disabled={offline} onPress={() => { setEmail(''); setRoleId(roles[0]?.id ?? ''); setError(null); setCreating(true); }} style={styles.cta} />

      <AccessibleModal testID="p53a-sheet" visible={selected !== null} placement="sheet" title={selected?.email ?? ''} onClose={close}>
        {selected ? (
          <>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>{selected.id}{selected.blocked ? ' · Bloqueado' : ''}</Text>
            {selected.email === currentEmail ? (
              <Text testID="p53a-self" style={[typography.bodyDense, { color: colors.textPrimary }]}>Es tu cuenta: no puedes cambiar tu propio acceso.</Text>
            ) : (
              <>
                <ChoiceChips testID="p53a-role" label="Rol" options={roleOptions} value={selected.roleId} onChange={(next) => { if (!offline) report(onSetRole(selected.id, next)); }} />
                {selected.blocked ? (
                  <Button testID="p53a-unblock" fullWidth label="Desbloquear cuenta" disabled={offline} onPress={() => report(onSetBlocked(selected.id, false))} />
                ) : blocking ? (
                  <>
                    <Text style={[typography.micro, { color: colors.textSecondary }]}>No podrá iniciar sesión hasta que la desbloquees.</Text>
                    <Button testID="p53a-block-confirm" fullWidth label="Sí, bloquear" onPress={() => { report(onSetBlocked(selected.id, true)); setBlocking(false); }} />
                  </>
                ) : <Button testID="p53a-block" fullWidth variant="secondary" label="Bloquear cuenta" disabled={offline} onPress={() => setBlocking(true)} />}
              </>
            )}
            {error ? <Text accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
          </>
        ) : null}
      </AccessibleModal>

      <AccessibleModal testID="p53a-create-sheet" visible={creating} placement="sheet" title="Crear usuario" onClose={() => setCreating(false)}>
        <GlassTextField testID="p53a-email" label="Correo" value={email} onChangeText={(text) => { setEmail(text); setError(null); }} keyboardType="email-address" autoCapitalize="none" error={error} errorTestID="p53a-email-error" />
        <ChoiceChips testID="p53a-new-role" label="Rol" options={roleOptions} value={roleId} onChange={setRoleId} />
        <Button testID="p53a-save" fullWidth label="Crear" onPress={() => { const result = onCreate(email, roleId); report(result); if (result.ok) setCreating(false); }} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  badge: { borderRadius: RADII.pill, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 3 },
  note: { textAlign: 'center' },
  cta: { minHeight: 50 },
});
