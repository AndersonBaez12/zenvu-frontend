import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { BuyerCatalogTab } from '../../../types/buyer';
import { Icon } from '../../../components/icons/Icons';

export interface BuyerCollectionTabsProps {
  readonly value: BuyerCatalogTab;
  readonly onChange: (value: BuyerCatalogTab) => void;
  readonly testID?: string;
}

const OPTIONS: readonly { id: BuyerCatalogTab; label: string }[] = [
  { id: 'recommended', label: 'Recomendados' },
  { id: 'best_sellers', label: 'Más vendidos' },
  { id: 'deals', label: 'Ofertas' },
  { id: 'all', label: 'Todos' },
];

export function BuyerCollectionTabs({ value, onChange, testID = 'p11-collection-tabs' }: BuyerCollectionTabsProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [focusedTab, setFocusedTab] = React.useState<BuyerCatalogTab | null>(null);
  const inactiveBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const contents = OPTIONS.map((option) => {
    const selected = value === option.id;
    const webPressed = Platform.OS === 'web' ? { 'aria-pressed': selected } : {};
    return (
      <Pressable
        key={option.id}
        testID={`${testID}-${option.id}`}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => onChange(option.id)}
        onFocus={() => setFocusedTab(option.id)}
        onBlur={() => setFocusedTab((current) => current === option.id ? null : current)}
        {...webPressed}
        style={[
          styles.tab,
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
          getWebFocusRingStyle(focusedTab === option.id, colors.focusRing),
        ]}
      >
        {selected ? <Icon name="check" size={14} color={isHighContrast ? colors.accentOnBg : colors.accentIcon} /> : null}
        <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '600' : '500' }]}>{option.label}</Text>
      </Pressable>
    );
  });
  return responsive.isMobileLayout ? (
    <ScrollView testID={testID} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollTabs}>{contents}</ScrollView>
  ) : (
    <View testID={testID} style={styles.wrapTabs}>{contents}</View>
  );
}

const styles = StyleSheet.create({ tab: { minHeight: TOUCH_TARGETS.min, borderRadius: RADII.pill, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }, scrollTabs: { gap: 8, paddingVertical: 2 }, wrapTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
