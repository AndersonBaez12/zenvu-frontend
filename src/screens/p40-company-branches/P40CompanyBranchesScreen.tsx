import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ListCard, StatusPill, TextAction } from '../../components/ui/ListParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CompanyBranch, CompanyBranchDraft, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';

const EMPTY: CompanyBranchDraft = { name: '', city: '', address: '', phone: '' };

export interface P40CompanyBranchesScreenProps {
  readonly uiState: UiAsyncState;
  readonly branches: readonly CompanyBranch[];
  readonly onSave: (draft: CompanyBranchDraft, branchId?: string) => Promise<CompanyResult<CompanyBranch>>;
  readonly onSetOpen: (branchId: string, isOpen: boolean) => Promise<CompanyResult<CompanyBranch>>;
  readonly onRemove: (branchId: string) => Promise<CompanyResult<CompanyBranch>>;
  readonly onRetry: () => void;
}

export function P40CompanyBranchesScreen({ uiState, branches, onSave, onSetOpen, onRemove, onRetry }: P40CompanyBranchesScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [form, setForm] = useState<{ readonly id?: string; readonly draft: CompanyBranchDraft } | null>(null);
  const [removing, setRemoving] = useState<CompanyBranch | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') return <View testID="p40-loading" style={styles.content}><Skeleton height={52} /><Skeleton height={220} /></View>;
  if (uiState === 'error') return <ErrorState testID="p40-error" title="No pudimos cargar las sucursales" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  const offline = uiState === 'offline';
  const open = branches.filter((item) => item.isOpen).length;

  const field = (key: keyof CompanyBranchDraft, label: string) => (
    <GlassTextField testID={`p40-${key}`} label={label} value={form?.draft[key] ?? ''} keyboardType={key === 'phone' ? 'phone-pad' : undefined} onChangeText={(text) => { setForm((current) => (current ? { ...current, draft: { ...current.draft, [key]: text } } : current)); setError(null); }} />
  );
  const save = async (): Promise<void> => {
    if (!form) return;
    const result = await onSave(form.draft, form.id);
    if (result.ok) setForm(null);
    else setError(result.error.message);
  };
  const start = (branch?: CompanyBranch): void => {
    setError(null);
    setForm(branch ? { id: branch.id, draft: { name: branch.name, city: branch.city, address: branch.address, phone: branch.phone } } : { draft: EMPTY });
  };

  return (
    <View testID="p40-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p40-offline" message="Sin conexión. Podrás cambiarlas cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Sucursales" subtitle={open === 1 ? '1 abierta.' : `${open} abiertas.`} />
      <Button testID="p40-new" fullWidth label="Nueva sucursal" disabled={offline} onPress={() => start()} />
      {branches.length === 0 ? <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Aún no has registrado puntos desde donde operas.</Text> : (
        <ListCard>
          {branches.map((branch) => (
            <View key={branch.id} testID={`p40-branch-${branch.id}`} style={styles.row}>
              <View style={styles.head}>
                <Text style={[typography.bodyDense, styles.name, { color: colors.textPrimary }]}>{branch.name}</Text>
                <StatusPill label={branch.isOpen ? 'Abierta' : 'Cerrada'} tone={branch.isOpen ? 'ok' : 'muted'} />
              </View>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{branch.address}, {branch.city}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{branch.phone}</Text>
              <View style={styles.actions}>
                <TextAction testID={`p40-edit-${branch.id}`} label="Editar" accessibilityLabel={`Editar ${branch.name}`} disabled={offline} onPress={() => start(branch)} />
                <TextAction testID={`p40-open-${branch.id}`} label={branch.isOpen ? 'Cerrar' : 'Reabrir'} accessibilityLabel={`${branch.isOpen ? 'Cerrar' : 'Reabrir'} ${branch.name}`} disabled={offline} onPress={() => { void onSetOpen(branch.id, !branch.isOpen); }} />
                <TextAction testID={`p40-remove-${branch.id}`} danger label="Eliminar" accessibilityLabel={`Eliminar ${branch.name}`} disabled={offline} onPress={() => setRemoving(branch)} />
              </View>
            </View>
          ))}
        </ListCard>
      )}

      <AccessibleModal testID="p40-form" visible={form !== null} placement="sheet" title={form?.id ? 'Editar sucursal' : 'Nueva sucursal'} onClose={() => setForm(null)}>
        {field('name', 'Nombre')}
        {field('city', 'Ciudad')}
        {field('address', 'Dirección')}
        {field('phone', 'Teléfono')}
        {error ? <Text testID="p40-form-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
        <Button testID="p40-save" fullWidth label="Guardar sucursal" onPress={() => { void save(); }} />
      </AccessibleModal>

      <AccessibleModal testID="p40-confirm" visible={removing !== null} placement="sheet" title={`¿Eliminar ${removing?.name ?? ''}?`} onClose={() => setRemoving(null)}>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>Se borra de tu tienda y no se puede deshacer. Si solo dejó de atender, ciérrala.</Text>
        <Button testID="p40-confirm-keep" fullWidth label="Conservarla" onPress={() => setRemoving(null)} />
        <Button testID="p40-confirm-yes" fullWidth variant="ghost" label="Eliminar" textStyle={{ color: colors.statusDanger }} onPress={() => { if (removing) void onRemove(removing.id); setRemoving(null); }} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  row: { paddingVertical: 12, gap: 2 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, minWidth: 0, fontWeight: '600' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18 },
});
