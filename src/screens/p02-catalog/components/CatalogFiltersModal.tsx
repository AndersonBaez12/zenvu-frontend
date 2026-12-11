import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AccessibleModal,
  Button,
  SwitchSettingRow,
} from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import type { CatalogFilters } from '../../../types/domain';
import {
  PriceRangeSection,
  type PricePreset,
} from './PriceRangeSection';

export interface CatalogFiltersModalProps {
  readonly visible: boolean;
  readonly filters: CatalogFilters;
  readonly onApply: (nextFilters: CatalogFilters) => void;
  readonly onReset: () => void;
  readonly onClose: () => void;
  readonly testID?: string;
}

function parseNumericInput(raw: string): number | undefined {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length === 0) {
    return undefined;
  }
  const value = Number(digits);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

/**
 * Modal / Bottom Sheet de filtros avanzados de P02 (Estándar ZENVU v1.2 §6.2).
 * Incluye presets de precio COP, inputs >= 16px, switches sin anidamiento interactivo y
 * botones simétricos `Limpiar filtros` / `Aplicar filtros`.
 */
export function CatalogFiltersModal({
  visible,
  filters,
  onApply,
  onReset,
  onClose,
  testID = 'p02-filters-modal',
}: CatalogFiltersModalProps): React.JSX.Element {
  const { colors, components } = useTheme();
  const responsive = useResponsive();
  const innerSurfaceColor = colors.bgModalRow;

  const [draft, setDraft] = useState<CatalogFilters>(filters);
  const [minText, setMinText] = useState<string>('');
  const [maxText, setMaxText] = useState<string>('');
  const wasVisibleRef = useRef<boolean>(false);

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      setDraft(filters);
      setMinText(
        filters.minPriceCop !== undefined ? String(filters.minPriceCop) : '',
      );
      setMaxText(
        filters.maxPriceCop !== undefined ? String(filters.maxPriceCop) : '',
      );
    }
    wasVisibleRef.current = visible;
  }, [visible, filters]);

  const handleSelectPreset = (preset: PricePreset): void => {
    setDraft((prev) => ({
      ...prev,
      minPriceCop: preset.minPriceCop,
      maxPriceCop: preset.maxPriceCop,
    }));
    setMinText(
      preset.minPriceCop !== undefined ? String(preset.minPriceCop) : '',
    );
    setMaxText(
      preset.maxPriceCop !== undefined ? String(preset.maxPriceCop) : '',
    );
  };

  const handleMinChange = (text: string): void => {
    setMinText(text);
    setDraft((prev) => ({ ...prev, minPriceCop: parseNumericInput(text) }));
  };

  const handleMaxChange = (text: string): void => {
    setMaxText(text);
    setDraft((prev) => ({ ...prev, maxPriceCop: parseNumericInput(text) }));
  };

  const handleApply = (): void => {
    const normalizedMin = draft.minPriceCop;
    const normalizedMax = draft.maxPriceCop;
    const swapped =
      normalizedMin !== undefined &&
      normalizedMax !== undefined &&
      normalizedMin > normalizedMax;

    onApply({
      ...draft,
      minPriceCop: swapped ? normalizedMax : normalizedMin,
      maxPriceCop: swapped ? normalizedMin : normalizedMax,
    });
    onClose();
  };

  const handleReset = (): void => {
    onReset();
    onClose();
  };

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title="Filtros avanzados"
      subtitle="Refina los resultados del catálogo público"
      placement={responsive.isDesktopHeader ? 'center' : 'sheet'}
      maxWidth={460}
      testID={testID}
    >
      <PriceRangeSection
        minPriceCop={draft.minPriceCop}
        maxPriceCop={draft.maxPriceCop}
        minText={minText}
        maxText={maxText}
        onSelectPreset={handleSelectPreset}
        onChangeMinText={handleMinChange}
        onChangeMaxText={handleMaxChange}
      />

      <View
        style={[
          styles.switchGroup,
          {
            backgroundColor: innerSurfaceColor,
            borderColor: colors.borderSubtle,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        <SwitchSettingRow
          title="Solo ofertas con descuento"
          description="Muestra únicamente productos con ahorro real"
          value={draft.onlyDiscounted}
          onValueChange={(value) =>
            setDraft((prev) => ({ ...prev, onlyDiscounted: value }))
          }
          switchTestID="p02-filter-discounted"
          accessibilityLabel="Mostrar solo ofertas con descuento"
        />

        <View style={[styles.divider, { backgroundColor: colors.divider }]} />

        <SwitchSettingRow
          title="Solo productos disponibles"
          description="Oculta referencias temporalmente agotadas"
          value={Boolean(draft.onlyAvailable)}
          onValueChange={(value) =>
            setDraft((prev) => ({ ...prev, onlyAvailable: value }))
          }
          switchTestID="p02-filter-available"
          accessibilityLabel="Mostrar solo productos disponibles"
        />

        <View style={[styles.divider, { backgroundColor: colors.divider }]} />

        <SwitchSettingRow
          title="Solo vendedores verificados"
          description="Tiendas verificadas por ZENVU"
          value={draft.onlyVerifiedSellers}
          onValueChange={(value) =>
            setDraft((prev) => ({ ...prev, onlyVerifiedSellers: value }))
          }
          switchTestID="p02-filter-verified"
          accessibilityLabel="Mostrar solo vendedores verificados"
        />
      </View>

      <View style={styles.footerRow}>
        <Button
          variant="secondary"
          label="Limpiar filtros"
          testID="p02-filters-clear"
          onPress={handleReset}
          style={[styles.footerButton, { backgroundColor: innerSurfaceColor }]}
        />
        <Button
          variant="primary"
          label="Aplicar filtros"
          testID="p02-filters-apply"
          onPress={handleApply}
          style={styles.footerButton}
        />
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  switchGroup: {
    borderRadius: RADII.category,
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[1],
  },
  divider: {
    height: 1,
    width: '100%',
  },
  footerRow: {
    flexDirection: 'row',
    gap: SPACING[2.5],
  },
  footerButton: {
    flex: 1,
  },
});
