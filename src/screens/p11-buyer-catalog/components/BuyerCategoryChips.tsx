import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { Category, CategoryId } from '../../../types/domain';
import { Icon } from '../../../components/icons/Icons';

export interface BuyerCategoryChipsProps {
  readonly categories: readonly Category[];
  readonly selectedId: CategoryId;
  readonly onSelect: (id: CategoryId) => void;
  readonly testID?: string;
}

export function BuyerCategoryChips({ categories, selectedId, onSelect, testID = 'p11-category-chips' }: BuyerCategoryChipsProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const inactiveBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const chips = categories.map((category) => {
    const selected = category.id === selectedId;
    const ariaProps = Platform.OS === 'web' ? { 'aria-pressed': selected } : {};
    return (
      <Pressable
        key={category.id}
        testID={`${testID}-${category.id}`}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => onSelect(category.id)}
        {...ariaProps}
        style={[
          styles.chip,
          {
            backgroundColor: selected
              ? isHighContrast
                ? colors.accentBg
                : colors.bgAccentSoft
              : colors.bgSurface,
            borderColor: selected
              ? isHighContrast
                ? colors.borderInteractive
                : colors.accentIcon
              : inactiveBorder,
            borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
          },
        ]}
      >
        {selected ? <Icon name="check" size={13} color={isHighContrast ? colors.accentOnBg : colors.accentIcon} /> : null}
        <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '600' : '500' }]}>{category.label}</Text>
        {category.productCount !== undefined ? <Text style={[typography.micro, { color: colors.textSecondary }]}>{category.productCount}</Text> : null}
      </Pressable>
    );
  });
  return responsive.isMobileLayout ? (
    <ScrollView testID={testID} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>{chips}</ScrollView>
  ) : (
    <View testID={testID} style={styles.wrapRow}>{chips}</View>
  );
}

const styles = StyleSheet.create({ chip: { minHeight: TOUCH_TARGETS.min, borderRadius: RADII.pill, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }, scrollRow: { gap: 7, paddingVertical: 2 }, wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 } });
