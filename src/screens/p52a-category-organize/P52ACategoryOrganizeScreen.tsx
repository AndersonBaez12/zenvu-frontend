import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import type { AdminCategory, AdminResult } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { childrenOf, productsLabel, totalProducts } from '../../utils/adminCategories';

export interface P52ACategoryOrganizeScreenProps {
  readonly uiState: UiAsyncState;
  readonly categories: readonly AdminCategory[];
  readonly onRename: (categoryId: string, name: string) => AdminResult<AdminCategory>;
  readonly onDelete: (categoryId: string) => AdminResult<string>;
  readonly onSaveOrder: (orderedIds: readonly string[]) => AdminResult<readonly AdminCategory[]>;
  readonly onSaved: () => void;
  readonly onRetry: () => void;
}

type Sheet = { readonly kind: 'rename' | 'delete'; readonly category: AdminCategory } | null;

export function P52ACategoryOrganizeScreen({ uiState, categories, onRename, onDelete, onSaveOrder, onSaved, onRetry }: P52ACategoryOrganizeScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [order, setOrder] = useState<readonly string[]>([]);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p52a-loading" style={styles.content}><Skeleton height={360} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p52a-error" title="No pudimos cargar las categorías" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }

  const current = childrenOf(categories, null);
  if (uiState === 'empty' || current.length === 0) {
    return <EmptyState testID="p52a-empty" title="No hay categorías" description="Crea una desde la pantalla anterior." icon="grid" actionLabel="Volver" onAction={onSaved} />;
  }

  const offline = uiState === 'offline';
  // El orden pendiente se conserva aunque se renombre o elimine algo
  const rank = (id: string): number => { const at = order.indexOf(id); return at === -1 ? order.length : at; };
  const roots = [...current].sort((a, b) => rank(a.id) - rank(b.id));

  const move = (index: number, step: -1 | 1): void => {
    const ids = roots.map((item) => item.id);
    const [moved] = ids.splice(index, 1);
    if (moved) ids.splice(index + step, 0, moved);
    setOrder(ids);
  };

  const open = (kind: 'rename' | 'delete', category: AdminCategory): void => {
    setName(category.name);
    setError(null);
    setSheet({ kind, category });
  };

  const confirm = (): void => {
    if (!sheet) return;
    const result = sheet.kind === 'rename' ? onRename(sheet.category.id, name) : onDelete(sheet.category.id);
    if (result.ok) setSheet(null);
    else setError(result.error.message);
  };

  const tools = (category: AdminCategory): React.JSX.Element => (
    <>
      <Button variant="ghost" testID={`p52a-rename-${category.id}`} accessibilityLabel={`Renombrar ${category.name}`} disabled={offline} onPress={() => open('rename', category)} leadingIcon={<Icon name="edit" size={18} color={colors.textPrimary} />} style={styles.tool} />
      <Button variant="ghost" testID={`p52a-delete-${category.id}`} accessibilityLabel={`Eliminar ${category.name}`} disabled={offline || totalProducts(categories, category) > 0} onPress={() => open('delete', category)} leadingIcon={<Icon name="trash" size={18} color={colors.textPrimary} />} style={styles.tool} />
    </>
  );

  return (
    <View testID="p52a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p52a-offline" message="Sin conexión. Podrás cambiar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Organizar" subtitle="Cambia el orden o el nombre, o retira categorías." />

      {roots.map((root, index) => (
        <SurfaceCard key={root.id} borderRadius={RADII.card} contentStyle={styles.card}>
          <View testID={`p52a-category-${root.id}`} style={styles.row}>
            <View style={styles.copy}>
              <Text numberOfLines={2} style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{root.name}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{productsLabel(totalProducts(categories, root))}</Text>
            </View>
            <Button variant="ghost" testID={`p52a-up-${root.id}`} accessibilityLabel={`Subir ${root.name}`} disabled={offline || index === 0} onPress={() => move(index, -1)} leadingIcon={<View style={styles.flip}><Icon name="chevron-down" size={18} color={colors.textPrimary} /></View>} style={styles.tool} />
            <Button variant="ghost" testID={`p52a-down-${root.id}`} accessibilityLabel={`Bajar ${root.name}`} disabled={offline || index === roots.length - 1} onPress={() => move(index, 1)} leadingIcon={<Icon name="chevron-down" size={18} color={colors.textPrimary} />} style={styles.tool} />
            {tools(root)}
          </View>
          {childrenOf(categories, root.id).map((child) => (
            <View key={child.id} style={[styles.row, styles.sub, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider }]}>
              <Text numberOfLines={2} style={[typography.bodyDense, styles.copy, { color: colors.textPrimary }]}>{child.name}</Text>
              {tools(child)}
            </View>
          ))}
        </SurfaceCard>
      ))}

      <Text style={[typography.micro, styles.note, { color: colors.textSecondary }]}>Solo se puede eliminar una categoría sin productos.</Text>
      <Button
        testID="p52a-save"
        fullWidth
        label="Guardar orden"
        disabled={offline}
        onPress={() => { if (onSaveOrder(roots.map((item) => item.id)).ok) onSaved(); }}
        style={styles.cta}
      />

      <AccessibleModal testID="p52a-sheet" visible={sheet !== null} placement="sheet" title={sheet?.kind === 'delete' ? `¿Eliminar ${sheet.category.name}?` : 'Cambiar nombre'} onClose={() => setSheet(null)}>
        {sheet?.kind === 'rename' ? (
          <GlassTextField testID="p52a-name" label="Nombre" value={name} onChangeText={(text) => { setName(text); setError(null); }} error={error} errorTestID="p52a-name-error" />
        ) : (
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>{error ?? 'También se quitan sus subcategorías vacías. No se puede deshacer.'}</Text>
        )}
        <Button testID="p52a-confirm" fullWidth label={sheet?.kind === 'delete' ? 'Eliminar' : 'Guardar'} onPress={confirm} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  card: { paddingLeft: 14, paddingRight: 6, paddingVertical: 4 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 2 },
  sub: { minHeight: 48, paddingLeft: 16 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  semibold: { fontWeight: '600' },
  tool: { width: TOUCH_TARGETS.min, height: TOUCH_TARGETS.min, minHeight: TOUCH_TARGETS.min, paddingHorizontal: 0 },
  flip: { transform: [{ rotate: '180deg' }] },
  note: { textAlign: 'center' },
  cta: { minHeight: 50 },
});
