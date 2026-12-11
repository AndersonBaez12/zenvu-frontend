import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COMPANY_STATUS_LABEL, CompanyIdentity, CompanyStatusBadge, PressableRow } from '../../components/admin/AdminListParts';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { PAGE_SIZES, Pagination, paginate, type PageSize } from '../../components/ui/Pagination';
import { useUrlNumber, useUrlState } from '../../hooks/useUrlState';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AdminCompany, AdminCompanyStatus } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

type Filter = 'all' | 'pending' | 'suspended';
const FILTERS: readonly Filter[] = ['all', 'pending', 'suspended'];

export interface P51AdminCompaniesScreenProps {
  readonly uiState: UiAsyncState;
  readonly companies: readonly AdminCompany[];
  readonly activeTotal: number;
  readonly onSetStatus: (companyId: string, status: AdminCompanyStatus) => void;
  readonly onRegister: () => void;
  readonly onRetry: () => void;
}

export function P51AdminCompaniesScreen({ uiState, companies, activeTotal, onSetStatus, onRegister, onRetry }: P51AdminCompaniesScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [filter, setFilterValue] = useUrlState<Filter>('p51.mostrar', 'all', FILTERS);
  const [page, setPage] = useUrlNumber('p51.pagina', 1);
  const [pageSize, setPageSizeValue] = useUrlState<PageSize>('p51.por', PAGE_SIZES[0], PAGE_SIZES);
  const setFilter = (next: Filter): void => { setFilterValue(next); setPage(1); };
  const setPageSize = (next: PageSize): void => { setPageSizeValue(next); setPage(1); };
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (uiState === 'loading') {
    return <View testID="p51-loading" style={styles.content}><Skeleton height={48} /><Skeleton height={64} /><Skeleton height={64} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p51-error" title="No pudimos cargar las empresas" message="Intenta cargarlas otra vez." onRetry={onRetry} />;
  }
  if (uiState === 'empty' || companies.length === 0) {
    return <EmptyState testID="p51-empty" title="Todavía no hay empresas" description="Registra la primera para empezar." icon="package" actionLabel="Registrar empresa" onAction={onRegister} />;
  }

  const offline = uiState === 'offline';
  const term = query.trim().toLocaleLowerCase('es-CO');
  const termDigits = term.replace(/\D/g, '');
  const visible = companies.filter((item) => (filter === 'all' || item.status === filter)
    && (!term || item.name.toLocaleLowerCase('es-CO').includes(term) || (termDigits.length > 0 && item.nit.replace(/\D/g, '').includes(termDigits))));
  const paged = paginate(visible, page, Number(pageSize));
  const count = (status: AdminCompanyStatus) => companies.filter((item) => item.status === status).length;
  const selected = companies.find((item) => item.id === selectedId) ?? null;

  const close = (): void => { setSelectedId(null); setConfirming(false); };
  const apply = (status: AdminCompanyStatus): void => {
    if (selected) onSetStatus(selected.id, status);
    close();
  };

  return (
    <View testID="p51-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p51-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Empresas" subtitle={`${activeTotal} activas en ZENVU.`} />
      <GlassTextField testID="p51-search" label="Buscar por nombre o NIT" value={query} onChangeText={(text) => { setQuery(text); setPage(1); }} />
      <ChoiceChips
        testID="p51-filter"
        label="Mostrar"
        options={[
          { id: 'all', label: 'Todas' },
          { id: 'pending', label: `Pendientes ${count('pending')}` },
          { id: 'suspended', label: `Suspendidas ${count('suspended')}` },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <Text testID="p51-no-results" style={[typography.bodyDense, styles.note, { color: colors.textSecondary }]}>Ninguna empresa coincide.</Text>
      ) : paged.rows.map((company) => (
        <SurfaceCard key={company.id} borderRadius={RADII.card} contentStyle={styles.card}>
          <PressableRow testID={`p51-company-${company.id}`} accessibilityLabel={`${company.name}, ${COMPANY_STATUS_LABEL[company.status]}. Ver ficha`} onPress={() => setSelectedId(company.id)}>
            <CompanyIdentity company={company} />
            <CompanyStatusBadge status={company.status} />
          </PressableRow>
        </SurfaceCard>
      ))}
      <Pagination testID="p51-pagination" total={visible.length} page={paged.page} pageSize={pageSize} itemLabel="empresas" onPageChange={setPage} onPageSizeChange={setPageSize} />

      <Button testID="p51-register" fullWidth label="Registrar empresa" onPress={onRegister} style={styles.cta} />

      <AccessibleModal testID="p51-sheet" visible={selected !== null} placement="sheet" title={selected?.name ?? ''} onClose={close}>
        {selected ? (
          <>
            <CompanyStatusBadge status={selected.status} />
            <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>{selected.about || 'Sin descripción.'}</Text>
            <Text style={[typography.micro, { color: colors.textSecondary }]}>NIT {selected.nit} · {selected.email}</Text>
            {selected.status === 'pending' ? (
              confirming ? (
                <>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>Rechazar no se puede deshacer.</Text>
                  <Button testID="p51-reject-confirm" fullWidth label="Sí, rechazar" onPress={() => apply('rejected')} />
                </>
              ) : (
                <>
                  <Button testID="p51-approve" fullWidth label="Aprobar" disabled={offline} onPress={() => apply('active')} />
                  <Button testID="p51-reject" fullWidth variant="secondary" label="Rechazar" disabled={offline} onPress={() => setConfirming(true)} />
                </>
              )
            ) : null}
            {selected.status === 'active' ? (
              confirming ? (
                <>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>Sus productos dejarán de venderse hasta que la reactives.</Text>
                  <Button testID="p51-suspend-confirm" fullWidth label="Sí, suspender" onPress={() => apply('suspended')} />
                </>
              ) : <Button testID="p51-suspend" fullWidth variant="secondary" label="Suspender empresa" disabled={offline} onPress={() => setConfirming(true)} />
            ) : null}
            {selected.status === 'suspended' ? <Button testID="p51-reactivate" fullWidth label="Reactivar empresa" disabled={offline} onPress={() => apply('active')} /> : null}
          </>
        ) : null}
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  card: { paddingHorizontal: 12, paddingVertical: 4 },
  note: { textAlign: 'center' },
  cta: { minHeight: 50 },
});
