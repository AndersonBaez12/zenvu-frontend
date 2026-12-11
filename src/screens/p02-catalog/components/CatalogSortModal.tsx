import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { CatalogSortOption } from '../../../types/domain';
import { SORT_OPTION_LABELS } from './ActiveFiltersBar';

export interface CatalogSortModalProps {
  readonly visible: boolean;
  readonly currentSort: CatalogSortOption;
  readonly onSelectSort: (nextSort: CatalogSortOption) => void;
  readonly onClose: () => void;
  readonly testID?: string;
}

const SORT_OPTIONS: readonly {
  readonly value: CatalogSortOption;
  readonly description: string;
}[] = [
  {
    value: 'featured',
    description: 'Destacados seleccionados primero',
  },
  {
    value: 'price_asc',
    description: 'Del precio más bajo al más alto en COP',
  },
  {
    value: 'price_desc',
    description: 'Del precio más alto al más bajo en COP',
  },
  {
    value: 'rating_desc',
    description: 'Mejor calificados por compradores verificados',
  },
  {
    value: 'discount_desc',
    description: 'Mayor porcentaje de ahorro primero',
  },
];

/** Selector accesible de ordenamiento (`role="radiogroup"` + `role="radio"` con `checked`) */
export function CatalogSortModal({
  visible,
  currentSort,
  onSelectSort,
  onClose,
  testID = 'p02-sort-modal',
}: CatalogSortModalProps): React.JSX.Element {
  const { colors, components, typography, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [focusedOption, setFocusedOption] =
    useState<CatalogSortOption | null>(null);
  const innerSurfaceColor = colors.bgModalRow;

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title="Ordenar catálogo"
      subtitle="Elige cómo organizar los resultados"
      placement={responsive.isDesktopHeader ? 'center' : 'sheet'}
      maxWidth={400}
      testID={testID}
    >
      <View accessibilityRole="radiogroup" style={styles.list}>
        {SORT_OPTIONS.map((option) => {
          const isChecked = currentSort === option.value;
          const label = SORT_OPTION_LABELS[option.value];

          return (
            <Pressable
              key={option.value}
              testID={`p02-sort-option-${option.value}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isChecked }}
              accessibilityLabel={label}
              onPress={() => {
                onSelectSort(option.value);
                onClose();
              }}
              onFocus={() => setFocusedOption(option.value)}
              onBlur={() => setFocusedOption(null)}
              style={[
                styles.optionRow,
                {
                  backgroundColor: isChecked
                    ? isHighContrast
                      ? colors.accentBg
                      : colors.bgAccentSoft
                    : innerSurfaceColor,
                  borderColor: isChecked
                    ? isHighContrast
                      ? colors.borderInteractive
                      : colors.accentIcon
                    : colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
                getWebFocusRingStyle(
                  focusedOption === option.value,
                  colors.focusRing,
                ),
              ]}
            >
              <View style={styles.textWrap}>
                <Text
                  style={[
                    typography.bodyDense,
                    {
                      color:
                        isChecked && isHighContrast
                          ? colors.accentOnBg
                          : colors.textPrimary,
                      fontWeight: '600',
                    },
                  ]}
                >
                  {label}
                </Text>
                <Text
                  style={[
                    typography.micro,
                    {
                      color:
                        isChecked && isHighContrast
                          ? colors.accentOnBg
                          : colors.textSecondary,
                    },
                  ]}
                >
                  {option.description}
                </Text>
              </View>

              {isChecked ? (
                <Icon
                  name="check"
                  size={18}
                  color={isHighContrast ? colors.accentOnBg : colors.accentIcon}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING[2],
  },
  optionRow: {
    minHeight: TOUCH_TARGETS.ctaHeight,
    borderRadius: RADII.category,
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[3],
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
