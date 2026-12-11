import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { CompanyProduct, CompanyProductStatus, CompanyResult } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { normalizeSearchText } from '../../utils/formatters';
import { StockFilter, StockProductRow } from './components/StockControlParts';

export interface P31CStockControlScreenProps {
  readonly uiState: UiAsyncState;
  readonly products: readonly CompanyProduct[];
  readonly onUpdateStock: (productId: string, stock: number) => Promise<CompanyResult<CompanyProduct>>;
  readonly onRetry: () => void;
}

const PAGE_SIZE = 6;
const STOCK_FILTERS: readonly { readonly id: CompanyProductStatus | 'all'; readonly label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'available', label: 'Disponible' },
  { id: 'low_stock', label: 'Bajo' },
  { id: 'out_of_stock', label: 'Agotado' },
];

function inventoryStatus(stock: number): CompanyProductStatus {
  return stock === 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'available';
}

export function P31CStockControlScreen({
  uiState,
  products,
  onUpdateStock,
  onRetry,
}: P31CStockControlScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CompanyProductStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(products[0]?.id ?? null);
  const [stockValue, setStockValue] = useState(String(products[0]?.stock ?? ''));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);

  const filtered = useMemo(() => {
    const normalizedSearch = normalizeSearchText(debouncedSearch);
    return products.filter((product) => {
      const matchesText =
        !normalizedSearch ||
        normalizeSearchText(`${product.name} ${product.categoryLabel}`).includes(normalizedSearch);
      return matchesText && (statusFilter === 'all' || inventoryStatus(product.stock) === statusFilter);
    });
  }, [debouncedSearch, products, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visibleProducts = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedProduct = products.find((product) => product.id === selectedId) ?? null;

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter]);
  useEffect(() => {
    if (!selectedProduct) {
      setSelectedId(products[0]?.id ?? null);
      setStockValue(String(products[0]?.stock ?? ''));
    }
  }, [products, selectedProduct]);

  if (uiState === 'loading') {
    return (
      <View style={styles.loading}>
        <Skeleton height={88} />
        <Skeleton height={280} />
      </View>
    );
  }
  if (uiState === 'error') {
    return (
      <ErrorState
        testID="p31c-error"
        title="No pudimos cargar el stock"
        message="Intenta cargar las existencias de nuevo."
        onRetry={onRetry}
      />
    );
  }
  if (uiState === 'empty' || products.length === 0) {
    return (
      <EmptyState
        testID="p31c-empty"
        title="No hay existencias para mostrar"
        description="Los productos de tu catálogo aparecerán aquí."
        icon="package"
      />
    );
  }

  const headingLevel = responsive.isMobileLayout ? 1 : 2;
  const subHeadingLevel = responsive.isMobileLayout ? 2 : 3;

  const selectProduct = (product: CompanyProduct): void => {
    setSelectedId(product.id);
    setStockValue(String(product.stock));
    setMessage(null);
  };

  const updateStock = async (): Promise<void> => {
    if (!selectedProduct) return;
    const normalizedStock = stockValue.trim();
    if (!/^\d+$/.test(normalizedStock)) {
      setMessage('Ingresa una cantidad entera de stock. Usa 0 si no hay unidades.');
      return;
    }
    setMessage(null);
    setIsSubmitting(true);
    try {
      const result = await onUpdateStock(selectedProduct.id, Number(normalizedStock));
      setMessage(result.ok ? `Stock de ${result.data.name} actualizado.` : result.error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View testID="p31c-content" style={styles.content}>
      {uiState === 'offline' ? (
        <OfflineBanner
          testID="p31c-offline"
          message="Sin conexión. Los cambios se aplican a la sesión de demostración."
          onRetry={onRetry}
        />
      ) : null}

      <View style={styles.heading}>
        <Text
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? headingLevel : undefined}
          accessibilityRole="header"
          style={[
            responsive.isMobileLayout ? typography.pageTitle : typography.sectionTitle,
            { color: colors.textPrimary },
          ]}
        >
          Control de stock
        </Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          Busca un producto y actualiza sus existencias.
        </Text>
      </View>

      <GlassTextField
        testID="p31c-search"
        capsule
        label="Buscar producto"
        accessibilityLabel="Buscar productos por nombre o categoría"
        value={search}
        onChangeText={setSearch}
        placeholder="Nombre o categoría"
        leadingIcon={(focused) => (
          <Icon name="search" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />
        )}
      />

      <View
        accessibilityRole="tablist"
        accessibilityLabel="Filtrar inventario por disponibilidad"
        style={styles.filterRow}
      >
        {STOCK_FILTERS.map((filter) => (
          <StockFilter
            key={filter.id}
            id={filter.id}
            label={filter.label}
            selected={statusFilter === filter.id}
            onPress={() => setStatusFilter(filter.id)}
          />
        ))}
      </View>

      <Text testID="p31c-result-count" accessibilityLiveRegion="polite" style={[typography.micro, { color: colors.textSecondary }]}>
        {filtered.length} productos encontrados
      </Text>

      <View style={styles.productList}>
        {visibleProducts.map((product) => (
          <StockProductRow
            key={product.id}
            product={product}
            selected={selectedId === product.id}
            onPress={() => selectProduct(product)}
          />
        ))}
        {visibleProducts.length === 0 ? (
          <Text testID="p31c-no-results" style={[typography.micro, { color: colors.textSecondary }]}>
            No encontramos productos con esos filtros.
          </Text>
        ) : null}
      </View>

      <View style={styles.pagination}>
        <Button
          testID="p31c-previous-page"
          variant="secondary"
          label="Anterior"
          disabled={page <= 1}
          onPress={() => setPage((current) => Math.max(1, current - 1))}
        />
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>
          {page} de {pageCount}
        </Text>
        <Button
          testID="p31c-next-page"
          variant="secondary"
          label="Siguiente"
          disabled={page >= pageCount}
          onPress={() => setPage((current) => Math.min(pageCount, current + 1))}
        />
      </View>

      {selectedProduct ? (
        <SurfaceCard testID="p31c-update-form" contentStyle={styles.updateCard}>
          <Text
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? subHeadingLevel : undefined}
            accessibilityRole="header"
            style={[typography.sectionTitle, { color: colors.textPrimary }]}
          >
            Actualizar existencias
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{selectedProduct.name}</Text>
          <GlassTextField
            testID="p31c-stock-input"
            accessibilityLabel="Nuevas existencias"
            value={stockValue}
            onChangeText={setStockValue}
            keyboardType="numeric"
            placeholder="0"
            leadingIcon={(focused) => (
              <Icon name="package" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />
            )}
          />
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Ingresa 0 si no hay unidades disponibles.
          </Text>
          {message ? (
            <Text
              testID="p31c-update-message"
              accessibilityLiveRegion="polite"
              style={[
                typography.micro,
                { color: message.startsWith('Stock') ? colors.statusSuccess : colors.statusDanger },
              ]}
            >
              {message}
            </Text>
          ) : null}
          <Button
            testID="p31c-save-stock"
            label="Actualizar stock"
            disabled={isSubmitting || stockValue.trim() === ''}
            isSubmitting={isSubmitting}
            onPress={() => void updateStock()}
            fullWidth
            style={styles.saveButton}
          />
        </SurfaceCard>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[4] },
  loading: { gap: SPACING[3] },
  heading: { gap: 4 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  productList: { width: '100%', gap: 10 },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  updateCard: { padding: 16, gap: 10 },
  saveButton: { minHeight: 50 },
});
