import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventRow, RowCard } from '../../components/admin/AdminListParts';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { PAGE_SIZES, Pagination, paginate, type PageSize } from '../../components/ui/Pagination';
import { useUrlNumber, useUrlState } from '../../hooks/useUrlState';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminEvent, AdminEventCategory } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { eventDayLabel, eventTimeLabel } from '../../utils/adminDates';

type Filter = 'all' | AdminEventCategory;

const FILTERS: readonly { readonly id: Filter; readonly label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'security', label: 'Seguridad' },
  { id: 'system', label: 'Sistema' },
];

export interface P54AActivityLogScreenProps {
  readonly uiState: UiAsyncState;
  /** Ordenados del más nuevo al más antiguo. */
  readonly events: readonly AdminEvent[];
  readonly now: Date;
  readonly onRetry: () => void;
}

export function P54AActivityLogScreen({ uiState, events, now, onRetry }: P54AActivityLogScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [filter, setFilterValue] = useUrlState<Filter>('p54a.mostrar', 'all', FILTERS.map((item) => item.id));
  const [page, setPage] = useUrlNumber('p54a.pagina', 1);
  const [pageSize, setPageSizeValue] = useUrlState<PageSize>('p54a.por', PAGE_SIZES[0], PAGE_SIZES);
  const setFilter = (next: Filter): void => { setFilterValue(next); setPage(1); };
  const setPageSize = (next: PageSize): void => { setPageSizeValue(next); setPage(1); };

  if (uiState === 'loading') {
    return <View testID="p54a-loading" style={styles.content}><Skeleton height={190} /><Skeleton height={130} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p54a-error" title="No pudimos cargar el registro" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || events.length === 0) {
    return <EmptyState testID="p54a-empty" title="Todavía no hay actividad" description="Los cambios de la plataforma aparecerán aquí." icon="shield" actionLabel="Actualizar" onAction={onRetry} />;
  }

  const matching = events.filter((item) => filter === 'all' || item.category === filter);
  const paged = paginate(matching, page, Number(pageSize));
  const days: { label: string; items: AdminEvent[] }[] = [];
  for (const event of paged.rows) {
    const label = eventDayLabel(event.atIso, now);
    const last = days[days.length - 1];
    if (last?.label === label) last.items.push(event);
    else days.push({ label, items: [event] });
  }

  return (
    <View testID="p54a-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p54a-offline" message="Sin conexión. Mostrando lo último guardado." onRetry={onRetry} /> : null}
      <PageHeading title="Registro" subtitle="Lo que pasó, de lo más nuevo a lo más antiguo." />
      <ChoiceChips testID="p54a-filter" label="Mostrar" options={FILTERS} value={filter} onChange={setFilter} />
      {days.length === 0 ? <Text style={[typography.bodyDense, styles.note, { color: colors.textSecondary }]}>No hay actividad de este tipo.</Text> : null}
      {days.map((day) => (
        <View key={day.label} style={styles.day}>
          <Text accessibilityRole="header" aria-level={2} style={[typography.micro, { color: colors.textSecondary }]}>{day.label}</Text>
          <RowCard>
            {day.items.map((event) => <EventRow key={event.id} event={event} time={eventTimeLabel(event.atIso)} />)}
          </RowCard>
        </View>
      ))}
      {matching.length ? <Pagination testID="p54a-pagination" total={matching.length} page={paged.page} pageSize={pageSize} itemLabel="movimientos" onPageChange={setPage} onPageSizeChange={setPageSize} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  day: { gap: 6 },
  note: { textAlign: 'center' },
});
