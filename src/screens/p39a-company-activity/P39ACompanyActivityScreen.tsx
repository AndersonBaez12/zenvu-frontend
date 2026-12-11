import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { ListCard, SegmentedTabs } from '../../components/ui/ListParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CompanyActivity, CompanyActivityKind } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { eventDayLabel, eventTimeLabel } from '../../utils/adminDates';

type Filter = 'all' | Exclude<CompanyActivityKind, 'team'>;

const FILTERS: readonly { readonly id: Filter; readonly label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'orders', label: 'Pedidos' },
  { id: 'products', label: 'Productos' },
  { id: 'offers', label: 'Ofertas' },
];

const PAGE = 6;

export interface P39ACompanyActivityScreenProps {
  readonly uiState: UiAsyncState;
  readonly storeName: string;
  /** De la más reciente a la más antigua. */
  readonly activity: readonly CompanyActivity[];
  readonly now: Date;
  readonly onRetry: () => void;
}

export function P39ACompanyActivityScreen({ uiState, storeName, activity, now, onRetry }: P39ACompanyActivityScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [shown, setShown] = useState(PAGE);

  if (uiState === 'loading') {
    return <View testID="p39a-loading" style={styles.content}><Skeleton height={52} /><Skeleton height={280} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p39a-error" title="No pudimos cargar la actividad" message="Intenta cargarla otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || activity.length === 0) {
    return <EmptyState testID="p39a-empty" title="Sin actividad todavía" description="Aquí verás lo que pase con pedidos, productos y ofertas." icon="sparkle" actionLabel="Actualizar" onAction={onRetry} />;
  }

  const matching = activity.filter((item) => filter === 'all' || item.kind === filter);
  const visible = matching.slice(0, shown);
  const days = [...new Set(visible.map((item) => eventDayLabel(item.atIso, now)))];

  return (
    <View testID="p39a-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p39a-offline" message="Sin conexión. Mostrando lo guardado." onRetry={onRetry} /> : null}
      <PageHeading title="Actividad" subtitle={`Solo lo de ${storeName}.`} />
      <SegmentedTabs testID="p39a-filter" label="Filtrar actividad" tabs={FILTERS} value={filter} onChange={(next) => { setFilter(next); setShown(PAGE); }} />
      {matching.length === 0 ? <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>No hay actividad de este tipo.</Text> : null}
      {days.map((day) => (
        <View key={day} style={styles.day}>
          <Text accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>{day}</Text>
          <ListCard>
            {visible.filter((item) => eventDayLabel(item.atIso, now) === day).map((item) => (
              <View key={item.id} testID={`p39a-item-${item.id}`} style={styles.row}>
                <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{item.title}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.actor} · {eventTimeLabel(item.atIso)}</Text>
              </View>
            ))}
          </ListCard>
        </View>
      ))}
      {matching.length > visible.length ? <Button testID="p39a-more" variant="ghost" fullWidth label="Ver más" onPress={() => setShown((current) => current + PAGE)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  day: { gap: SPACING[1] },
  row: { paddingVertical: 12, gap: 2 },
  semibold: { fontWeight: '600' },
});
