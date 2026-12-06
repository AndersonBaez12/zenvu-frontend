import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { CatalogFilters, CatalogSortOption } from '../../../types/domain';
import { formatCop, formatResultCount } from '../../../utils/formatters';

export const SORT_OPTION_LABELS: Readonly<Record<CatalogSortOption, string>> = {
  featured: 'Relevancia',
  price_asc: 'Menor precio',
  price_desc: 'Mayor precio',
  rating_desc: 'Mejor calificación',
  discount_desc: 'Mayor descuento',
};

export interface ActiveFiltersBarProps {
  readonly totalCount: number;
  readonly filters: CatalogFilters;
  readonly activeFilterCount: number;
  readonly categoryLabel?: string;
  readonly onOpenSort: () => void;
  readonly onOpenFilters: () => void;
  readonly onRemoveFilter: (
    key:
      | 'category'
      | 'search'
      | 'discounted'
      | 'available'
      | 'verified'
      | 'price',
  ) => void;
  readonly onResetAll: () => void;
  readonly testID?: string;
}

/**
 * Barra de resultados (`X productos encontrados` con `aria-live="polite"`), selector `Ordenar`,
 * botón `Filtros` en escritorio y chips removibles de filtros activos.
 */
export function ActiveFiltersBar({
  totalCount,
  filters,
  activeFilterCount,
  categoryLabel,
  onOpenSort,
  onOpenFilters,
  onRemoveFilter,
  onResetAll,
  testID = 'p02-results-bar',
}: ActiveFiltersBarProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();
  const responsive = useResponsive();
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const activeTags: {
    readonly id:
      | 'category'
      | 'search'
      | 'discounted'
      | 'available'
      | 'verified'
      | 'price';
    readonly label: string;
  }[] = [];

  if (filters.categoryId !== 'all' && categoryLabel) {
    activeTags.push({ id: 'category', label: categoryLabel });
  }
  if (filters.searchQuery.trim().length > 0) {
    activeTags.push({
      id: 'search',
      label: `Búsqueda: ${filters.searchQuery.trim()}`,
    });
  }
  if (filters.onlyDiscounted) {
    activeTags.push({ id: 'discounted', label: 'Con descuento' });
  }
  if (filters.onlyAvailable) {
    activeTags.push({ id: 'available', label: 'Solo disponibles' });
  }
  if (filters.onlyVerifiedSellers) {
    activeTags.push({ id: 'verified', label: 'Vendedores verificados' });
  }
  if (
    filters.minPriceCop !== undefined ||
    filters.maxPriceCop !== undefined
  ) {
    const priceLabel =
      filters.minPriceCop !== undefined && filters.maxPriceCop !== undefined
        ? `${formatCop(filters.minPriceCop)} – ${formatCop(filters.maxPriceCop)}`
        : filters.maxPriceCop !== undefined
          ? `Hasta ${formatCop(filters.maxPriceCop)}`
          : `Desde ${formatCop(filters.minPriceCop ?? 0)}`;
    activeTags.push({ id: 'price', label: priceLabel });
  }

  const webLiveProps =
    Platform.OS === 'web' ? { 'aria-live': 'polite' as const } : {};
  const sortLabel =
    filters.sortBy === 'featured'
      ? 'Ordenar'
      : SORT_OPTION_LABELS[filters.sortBy];

  return (
    <View testID={testID} style={styles.root}>
      <View style={styles.topRow}>
        <Text
          testID={`${testID}-count`}
          accessibilityLiveRegion="polite"
          {...webLiveProps}
          style={[
            typography.bodyDense,
            TABULAR_NUMS_STYLE,
            styles.countText,
            { color: colors.textSecondary },
          ]}
        >
          {formatResultCount(totalCount)}
        </Text>

        <View style={styles.controlsRow}>
          {responsive.isDesktopHeader ? (
            <Pressable
              testID="p02-desktop-filters-button"
              accessibilityRole="button"
              accessibilityLabel={
                activeFilterCount > 0
                  ? `Filtros, ${activeFilterCount} ${activeFilterCount === 1 ? 'activo' : 'activos'}`
                  : 'Abrir filtros'
              }
              onPress={onOpenFilters}
              onFocus={() => setFocusedKey('filters')}
              onBlur={() => setFocusedKey(null)}
              style={[
                styles.controlButton,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
                getWebFocusRingStyle(focusedKey === 'filters', colors.focusRing),
              ]}
            >
              <Icon name="sliders" size={16} color={colors.textPrimary} />
              <Text
                style={[
                  typography.bodyDense,
                  { color: colors.textPrimary, fontWeight: '600' },
                ]}
              >
                Filtros
              </Text>
              {activeFilterCount > 0 ? (
                <View
                  style={[
                    styles.countBadge,
                    { backgroundColor: colors.accentBg },
                  ]}
                >
                  <Text
                    style={[
                      typography.micro,
                      TABULAR_NUMS_STYLE,
                      { color: colors.accentOnBg, fontWeight: '700' },
                    ]}
                  >
                    {String(activeFilterCount)}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          ) : null}

          <Pressable
            testID="p02-sort-button"
            accessibilityRole="button"
            accessibilityLabel={`Ordenar productos, criterio actual: ${SORT_OPTION_LABELS[filters.sortBy]}`}
            onPress={onOpenSort}
            onFocus={() => setFocusedKey('sort')}
            onBlur={() => setFocusedKey(null)}
            style={[
              styles.controlButton,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
                borderWidth: components.borderWidth,
              },
              getWebFocusRingStyle(focusedKey === 'sort', colors.focusRing),
            ]}
          >
            <Icon name="sort" size={16} color={colors.textPrimary} />
            <Text
              numberOfLines={1}
              style={[
                typography.bodyDense,
                { color: colors.textPrimary, fontWeight: '600' },
              ]}
            >
              {sortLabel}
            </Text>
            <Icon name="chevron-down" size={15} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {activeTags.length > 0 ? (
        <View testID="p02-active-filter-tags" style={styles.tagsRow}>
          {activeTags.map((tag) => (
            <Pressable
              key={tag.id}
              testID={`p02-remove-tag-${tag.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Quitar filtro ${tag.label}`}
              onPress={() => onRemoveFilter(tag.id)}
              onFocus={() => setFocusedKey(`tag-${tag.id}`)}
              onBlur={() => setFocusedKey(null)}
              style={[
                styles.tagChip,
                {
                  backgroundColor: colors.bgSubtle,
                  borderColor: colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
                getWebFocusRingStyle(
                  focusedKey === `tag-${tag.id}`,
                  colors.focusRing,
                ),
              ]}
            >
              <Text
                numberOfLines={1}
                style={[typography.micro, { color: colors.textPrimary }]}
              >
                {tag.label}
              </Text>
              <Icon name="close" size={13} color={colors.textSecondary} />
            </Pressable>
          ))}

          <Pressable
            testID="p02-clear-all-tags"
            accessibilityRole="button"
            accessibilityLabel="Limpiar todos los filtros"
            onPress={onResetAll}
            onFocus={() => setFocusedKey('clear-all')}
            onBlur={() => setFocusedKey(null)}
            style={[
              styles.clearLink,
              getWebFocusRingStyle(
                focusedKey === 'clear-all',
                colors.focusRing,
              ),
            ]}
          >
            <Text
              style={[
                typography.bodyDense,
                { color: colors.linkOnCanvas, fontWeight: '600' },
              ]}
            >
              Limpiar todo
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  countText: {
    flexShrink: 1,
    minWidth: 0,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    flexShrink: 0,
  },
  controlButton: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: RADII.pill,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING[2],
  },
  tagChip: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearLink: {
    minHeight: TOUCH_TARGETS.min,
    paddingHorizontal: 8,
    borderRadius: RADII.sm,
    justifyContent: 'center',
  },
});
