import React, { useState } from 'react';
import type { StyleProp, TextInputProps, ViewProps, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { BORDER_WIDTH, RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { SurfaceCard } from '../ui/SurfaceCard';

export interface SearchBarProps {
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly onSubmit?: (query: string) => void;
  readonly onOpenFilters?: () => void;
  readonly activeFilterCount?: number;
  readonly placeholder?: string;
  readonly compactHeight?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface WebInputStyle {
  readonly outlineStyle?: 'none';
}

function formatFiltersLabel(count: number): string {
  if (count <= 0) {
    return 'Abrir filtros';
  }
  if (count === 1) {
    return 'Abrir filtros, 1 filtro activo';
  }
  return `Abrir filtros, ${count} filtros activos`;
}

/**
 * Buscador en cápsula oficial ZENVU (48px en móvil / 44px en cabecera desktop).
 * - Contenedor externo `role="search"` en web; `<TextInput>` usa `role="searchbox"` e `inputMode="search"`.
 * - Foco visible de alto contraste (`focusRing`) en input y controles internos.
 */
export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  onOpenFilters,
  activeFilterCount = 0,
  placeholder = 'Buscar productos...',
  compactHeight = false,
  style,
  testID = 'zenvu-search-bar',
}: SearchBarProps): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast } = useTheme();
  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
  const [isClearFocused, setIsClearFocused] = useState<boolean>(false);
  const [isFiltersFocused, setIsFiltersFocused] = useState<boolean>(false);

  const dividerColor = isHighContrast
    ? colors.divider
    : isDark
      ? 'rgba(255, 255, 255, 0.16)'
      : 'rgba(27, 27, 25, 0.14)';

  const height = compactHeight ? TOUCH_TARGETS.min : TOUCH_TARGETS.searchBar;
  const webNoOutline: WebInputStyle =
    Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

  const webSearchLandmarkProps: Partial<ViewProps> =
    Platform.OS === 'web'
      ? ({ role: 'search' } as unknown as Partial<ViewProps>)
      : {};

  const webInputRoleProps: Partial<TextInputProps> =
    Platform.OS === 'web'
      ? { role: 'searchbox' as TextInputProps['role'] }
      : {};

  return (
    <View {...webSearchLandmarkProps} style={[styles.outerWrap, style]}>
      <SurfaceCard
        testID={testID}
        variant="surface"
        borderRadius={RADII.pill}
        elevation="searchBar"
        bordered={false}
        style={[
          styles.wrapper,
          {
            minHeight: height,
            borderRadius: RADII.pill,
            borderWidth:
              isInputFocused || isHighContrast
                ? BORDER_WIDTH.highContrast
                : components.borderWidth,
            borderColor: isInputFocused
              ? colors.focusRing
              : colors.borderSubtle,
          },
          // Contorno real: también se ve en el modo de colores forzados de Windows
          getWebFocusRingStyle(isInputFocused, colors.focusRing),
        ]}
        contentStyle={[styles.row, { minHeight: height - 2 }]}
      >
        <View style={styles.leadingIcon}>
          <Icon name="search" size={19} color={colors.textSecondary} />
        </View>

        <TextInput
          testID={`${testID}-input`}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={() => onSubmit?.(value)}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          inputMode="search"
          returnKeyType="search"
          accessibilityLabel="Buscar productos"
          {...webInputRoleProps}
          style={[
            typography.input,
            styles.input,
            { color: colors.textPrimary },
            webNoOutline as StyleProp<ViewStyle>,
          ]}
        />

        {value.length > 0 ? (
          <Pressable
            testID={`${testID}-clear`}
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
            onPress={() => onChangeText('')}
            onFocus={() => setIsClearFocused(true)}
            onBlur={() => setIsClearFocused(false)}
            style={[
              styles.actionHitbox,
              getWebFocusRingStyle(isClearFocused, colors.focusRing, {
                offset: -2,
              }),
            ]}
          >
            <View
              style={[styles.clearBadge, { backgroundColor: colors.bgSubtle }]}
            >
              <Icon name="close" size={14} color={colors.textPrimary} />
            </View>
          </Pressable>
        ) : null}

        {onOpenFilters ? (
          <>
            <View
              testID={`${testID}-divider`}
              style={[styles.divider, { backgroundColor: dividerColor }]}
            />
            <Pressable
              testID={`${testID}-filters`}
              accessibilityRole="button"
              accessibilityLabel={formatFiltersLabel(activeFilterCount)}
              onPress={onOpenFilters}
              onFocus={() => setIsFiltersFocused(true)}
              onBlur={() => setIsFiltersFocused(false)}
              style={[
                styles.filterButton,
                getWebFocusRingStyle(isFiltersFocused, colors.focusRing, {
                  offset: -2,
                }),
              ]}
            >
              <Icon name="sliders" size={19} color={colors.textPrimary} />
              {activeFilterCount > 0 ? (
                <View
                  testID={`${testID}-filter-dot`}
                  style={[
                    styles.filterDot,
                    {
                      backgroundColor: colors.accentBg,
                      borderColor: colors.bgSurface,
                    },
                  ]}
                />
              ) : null}
            </Pressable>
          </>
        ) : null}
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    width: '100%',
  },
  wrapper: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 4,
  },
  leadingIcon: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
  },
  actionHitbox: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  clearBadge: {
    width: 26,
    height: 26,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: 1,
    height: 22,
    marginHorizontal: 2,
    flexShrink: 0,
  },
  filterButton: {
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  filterDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
});
