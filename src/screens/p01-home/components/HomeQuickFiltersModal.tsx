import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, SwitchSettingRow } from '../../../components';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { Category, CategoryId } from '../../../types/domain';

export interface HomeQuickFiltersContentProps {
  readonly visible: boolean;
  readonly categories: readonly Category[];
  readonly selectedCategoryId: CategoryId;
  readonly onlyDiscounted: boolean;
  readonly onApply: (nextCategoryId: CategoryId, nextDiscounted: boolean) => void;
  readonly onClearFilters: () => void;
}

/**
 * Contenido con borrador local (`draft`) para filtros rápidos de P01.
 * Inicializa `draft` únicamente al abrir (`false -> true`) y confirma al pulsar `Aplicar filtros`.
 */
export function HomeQuickFiltersContent({
  visible,
  categories,
  selectedCategoryId,
  onlyDiscounted,
  onApply,
  onClearFilters,
}: HomeQuickFiltersContentProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();
  const innerSurfaceColor = colors.bgModalRow;
  const [draftCategoryId, setDraftCategoryId] =
    useState<CategoryId>(selectedCategoryId);
  const [draftOnlyDiscounted, setDraftOnlyDiscounted] =
    useState<boolean>(onlyDiscounted);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const wasVisibleRef = useRef<boolean>(false);

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      setDraftCategoryId(selectedCategoryId);
      setDraftOnlyDiscounted(onlyDiscounted);
    }
    wasVisibleRef.current = visible;
  }, [visible, selectedCategoryId, onlyDiscounted]);

  const options = [
    { id: 'all' as CategoryId, label: 'Todas' },
    ...categories.slice(0, 5).map((c) => ({ id: c.id, label: c.label })),
  ];

  return (
    <>
      <View style={styles.section}>
        <Text
          style={[
            typography.bodyDense,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          Categoría
        </Text>
        <View style={styles.chipWrap}>
          {options.map((option) => {
            const selected = draftCategoryId === option.id;
            const keyId = `flt-${option.id}`;
            const webPressed =
              Platform.OS === 'web' ? { 'aria-pressed': selected } : {};
            return (
              <Pressable
                key={option.id}
                testID={`p01-filter-cat-${option.id}`}
                accessibilityRole="button"
                onPress={() => setDraftCategoryId(option.id)}
                onFocus={() => setFocusedId(keyId)}
                onBlur={() => setFocusedId(null)}
                {...webPressed}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? colors.accentBg
                      : innerSurfaceColor,
                    borderColor: selected
                      ? colors.borderInteractive
                      : colors.borderSubtle,
                    borderWidth: components.borderWidth,
                  },
                  getWebFocusRingStyle(focusedId === keyId, colors.focusRing),
                ]}
              >
                <Text
                  style={[
                    typography.bodyDense,
                    {
                      color: selected ? colors.accentOnBg : colors.textPrimary,
                      fontWeight: selected ? '600' : '500',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View
        style={[
          styles.switchBox,
          {
            backgroundColor: innerSurfaceColor,
            borderColor: colors.borderSubtle,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        <SwitchSettingRow
          title="Solo ofertas con descuento"
          description="Muestra únicamente productos con ahorro verificado"
          value={draftOnlyDiscounted}
          onValueChange={setDraftOnlyDiscounted}
          switchTestID="p01-filter-discounted-switch"
          accessibilityLabel="Mostrar solo ofertas con descuento"
        />
      </View>

      <View style={styles.actionsRow}>
        <Button
          variant="secondary"
          label="Limpiar filtros"
          testID="p01-filters-clear"
          onPress={onClearFilters}
          style={[styles.flexAction, { backgroundColor: innerSurfaceColor }]}
        />
        <Button
          variant="primary"
          label="Aplicar filtros"
          testID="p01-filters-apply"
          onPress={() => onApply(draftCategoryId, draftOnlyDiscounted)}
          style={styles.flexAction}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING[2],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  chip: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchBox: {
    borderRadius: RADII.category,
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[1],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING[2.5],
  },
  flexAction: {
    flex: 1,
  },
});
