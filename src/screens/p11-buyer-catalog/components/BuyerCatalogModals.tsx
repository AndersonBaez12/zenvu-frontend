import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import type { BuyerCatalogFilters, BuyerCatalogSortOption } from '../../../types/buyer';
import type { CategoryId } from '../../../types/domain';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { countBuyerActiveFilters } from '../../../services/buyerService';

export interface BuyerCatalogModalsProps {
  readonly filters: BuyerCatalogFilters;
  readonly sortOpen: boolean;
  readonly filterOpen: boolean;
  readonly onChange: (filters: BuyerCatalogFilters) => void;
  readonly onReset: () => void;
  readonly onCloseSort: () => void;
  readonly onCloseFilter: () => void;
  readonly testID?: string;
}

const SORTS: readonly { id: BuyerCatalogSortOption; label: string }[] = [
  { id: 'featured', label: 'Recomendados' },
  { id: 'reviews_desc', label: 'Más vendidos' },
  { id: 'price_asc', label: 'Menor precio' },
  { id: 'price_desc', label: 'Mayor precio' },
  { id: 'rating_desc', label: 'Mejor calificación' },
];

const CATEGORIES: readonly { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'laptops', label: 'Laptops' },
  { id: 'smartphones', label: 'Smartphones' },
  { id: 'audio', label: 'Audio' },
  { id: 'wearables', label: 'Wearables' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'accesorios', label: 'Accesorios' },
  { id: 'uso-cotidiano', label: 'Uso cotidiano' },
];

export function BuyerCatalogModals({ filters, sortOpen, filterOpen, onChange, onReset, onCloseSort, onCloseFilter, testID = 'p11' }: BuyerCatalogModalsProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const activeCount = countBuyerActiveFilters(filters);
  const update = (patch: Partial<BuyerCatalogFilters>): void => onChange({ ...filters, ...patch });
  const categoryChip = (item: { id: CategoryId; label: string }): React.JSX.Element => (
    <Button key={item.id} variant={filters.categoryId === item.id ? 'primary' : 'secondary'} label={item.label} isPressed={filters.categoryId === item.id} onPress={() => update({ categoryId: item.id })} style={styles.option} />
  );

  return (
    <>
      <AccessibleModal visible={sortOpen} onClose={onCloseSort} title="Ordenar productos" subtitle="Elige cómo quieres explorar el catálogo." placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={420} testID={`${testID}-sort-modal`}>
        <View style={styles.content}>
          {SORTS.map((option) => <Button key={option.id} testID={`${testID}-sort-option-${option.id}`} variant={filters.sortBy === option.id ? 'primary' : 'secondary'} label={option.label} isPressed={filters.sortBy === option.id} onPress={() => { update({ sortBy: option.id }); onCloseSort(); }} fullWidth />)}
        </View>
      </AccessibleModal>
      <AccessibleModal visible={filterOpen} onClose={onCloseFilter} title="Filtrar productos" subtitle={activeCount > 0 ? `${activeCount} filtros activos` : 'Ajusta los resultados a lo que buscas.'} placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={520} testID={`${testID}-filter-modal`}>
        <View style={styles.content}>
          <Text style={[typography.bodyDense, styles.sectionTitle, { color: colors.textPrimary }]}>Categoría</Text>
          <View style={styles.options}>{CATEGORIES.map(categoryChip)}</View>
          <Text style={[typography.bodyDense, styles.sectionTitle, { color: colors.textPrimary }]}>Rango de precio (COP)</Text>
          <View style={styles.options}>
            <Button variant={filters.minPriceCop === undefined && filters.maxPriceCop === undefined ? 'primary' : 'secondary'} label="Todos" isPressed={filters.minPriceCop === undefined && filters.maxPriceCop === undefined} onPress={() => update({ minPriceCop: undefined, maxPriceCop: undefined })} style={styles.option} />
            <Button variant={filters.maxPriceCop === 500_000 ? 'primary' : 'secondary'} label="Hasta $ 500.000" isPressed={filters.maxPriceCop === 500_000} onPress={() => update({ minPriceCop: undefined, maxPriceCop: 500_000 })} style={styles.option} />
            <Button variant={filters.minPriceCop === 500_000 ? 'primary' : 'secondary'} label="$ 500.000 a $ 2.000.000" isPressed={filters.minPriceCop === 500_000} onPress={() => update({ minPriceCop: 500_000, maxPriceCop: 2_000_000 })} style={styles.option} />
            <Button variant={filters.minPriceCop === 2_000_000 ? 'primary' : 'secondary'} label="Más de $ 2.000.000" isPressed={filters.minPriceCop === 2_000_000} onPress={() => update({ minPriceCop: 2_000_000, maxPriceCop: undefined })} style={styles.option} />
          </View>
          <Text style={[typography.bodyDense, styles.sectionTitle, { color: colors.textPrimary }]}>Disponibilidad y confianza</Text>
          <View style={styles.options}>
            <Button variant={filters.onlyDiscounted ? 'primary' : 'secondary'} label="Solo ofertas con descuento" isPressed={filters.onlyDiscounted} onPress={() => update({ onlyDiscounted: !filters.onlyDiscounted })} fullWidth />
            <Button variant={filters.onlyAvailable ? 'primary' : 'secondary'} label="Solo con stock disponible" isPressed={Boolean(filters.onlyAvailable)} onPress={() => update({ onlyAvailable: !filters.onlyAvailable })} fullWidth />
            <Button variant={filters.onlyVerifiedSellers ? 'primary' : 'secondary'} label="Solo vendedores verificados" isPressed={filters.onlyVerifiedSellers} onPress={() => update({ onlyVerifiedSellers: !filters.onlyVerifiedSellers })} fullWidth />
          </View>
          <View style={styles.footer}>
            <Button variant="secondary" label="Limpiar filtros" onPress={onReset} style={styles.footerButton} />
            <Button label="Aplicar filtros" onPress={onCloseFilter} style={styles.footerButton} />
          </View>
        </View>
      </AccessibleModal>
    </>
  );
}

const styles = StyleSheet.create({ content: { gap: 12 }, sectionTitle: { fontWeight: '600', marginTop: 4 }, options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, option: { minHeight: 44, borderRadius: RADII.pill, paddingHorizontal: 12 }, footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, marginTop: 8 }, footerButton: { minWidth: 130 } });
