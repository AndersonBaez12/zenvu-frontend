import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableRow } from '../../components/admin/AdminListParts';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { AdminCategory, AdminResult } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { childrenOf, productsLabel, totalProducts } from '../../utils/adminCategories';

const NO_PARENT = 'none';

export interface P52AdminCategoriesScreenProps {
  readonly uiState: UiAsyncState;
  readonly categories: readonly AdminCategory[];
  readonly onCreate: (name: string, parentId: string | null) => AdminResult<AdminCategory>;
  readonly onOrganize: () => void;
  readonly onRetry: () => void;
}

export function P52AdminCategoriesScreen({ uiState, categories, onCreate, onOrganize, onRetry }: P52AdminCategoriesScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [parent, setParent] = useState<string>(NO_PARENT);
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p52-loading" style={styles.content}><Skeleton height={48} /><Skeleton height={320} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p52-error" title="No pudimos cargar las categorías" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const term = query.trim().toLocaleLowerCase('es-CO');
  const matches = (item: AdminCategory): boolean => item.name.toLocaleLowerCase('es-CO').includes(term);
  const roots = childrenOf(categories, null);
  const visible = roots.filter((root) => !term || matches(root) || childrenOf(categories, root.id).some(matches));

  const create = (): void => {
    const result = onCreate(name, parent === NO_PARENT ? null : parent);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setOpenId(result.data.parentId);
    setCreating(false);
  };

  return (
    <View testID="p52-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p52-offline" message="Sin conexión. Mostrando las categorías guardadas." onRetry={onRetry} /> : null}
      <PageHeading title="Categorías" subtitle="Así se organiza el catálogo de ZENVU." />
      <GlassTextField testID="p52-search" label="Buscar categoría" value={query} onChangeText={setQuery} />

      {visible.length === 0 ? (
        <Text testID="p52-no-results" style={[typography.bodyDense, styles.note, { color: colors.textSecondary }]}>
          {roots.length === 0 ? 'Todavía no hay categorías.' : 'Ninguna categoría coincide.'}
        </Text>
      ) : (
        <SurfaceCard borderRadius={RADII.card} contentStyle={styles.list}>
          {visible.map((root, index) => {
            const children = childrenOf(categories, root.id);
            const open = children.length > 0 && (openId === root.id || (term.length > 0 && children.some(matches)));
            const summary = children.length === 0
              ? productsLabel(root.products)
              : `${children.length === 1 ? '1 subcategoría' : `${children.length} subcategorías`} · ${productsLabel(totalProducts(categories, root))}`;
            const head = (
              <View style={styles.copy}>
                <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{root.name}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{summary}</Text>
              </View>
            );
            return (
              <View key={root.id} testID={`p52-category-${root.id}`} style={index < visible.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null}>
                {children.length === 0 ? <View style={styles.row}>{head}</View> : (
                  <PressableRow testID={`p52-toggle-${root.id}`} accessibilityLabel={`${root.name}. ${summary}`} expanded={open} onPress={() => setOpenId(open ? null : root.id)}>
                    {head}
                    <Icon name={open ? 'chevron-down' : 'chevron-right'} size={17} color={colors.textSecondary} />
                  </PressableRow>
                )}
                {open ? children.map((child) => (
                  <View key={child.id} style={styles.sub}>
                    <Text style={[typography.bodyDense, styles.copy, { color: colors.textPrimary }]}>{child.name}</Text>
                    <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{productsLabel(child.products)}</Text>
                  </View>
                )) : null}
              </View>
            );
          })}
        </SurfaceCard>
      )}

      <View style={styles.actions}>
        <Button testID="p52-organize" variant="secondary" label="Organizar" disabled={roots.length === 0} onPress={onOrganize} style={styles.action} />
        <Button testID="p52-create" label="Crear categoría" disabled={offline} onPress={() => { setName(''); setParent(NO_PARENT); setError(null); setCreating(true); }} style={styles.action} />
      </View>

      <AccessibleModal testID="p52-sheet" visible={creating} placement="sheet" title="Crear categoría" onClose={() => setCreating(false)}>
        <GlassTextField testID="p52-name" label="Nombre" value={name} onChangeText={(text) => { setName(text); setError(null); }} error={error} errorTestID="p52-name-error" />
        <ChoiceChips testID="p52-parent" label="Dentro de" options={[{ id: NO_PARENT, label: 'Ninguna' }, ...roots.map((root) => ({ id: root.id, label: root.name }))]} value={parent} onChange={(next) => { setParent(next); setError(null); }} />
        <Button testID="p52-save" fullWidth label="Crear" onPress={create} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  list: { paddingHorizontal: 16, paddingVertical: 4 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 },
  sub: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 20 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  semibold: { fontWeight: '600' },
  note: { textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  action: { flexGrow: 1, minHeight: 50 },
});
