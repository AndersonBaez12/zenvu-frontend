import React from 'react';
import type { PressableProps } from 'react-native';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { BuyerOrderTab } from '../../../types/buyer';

export interface BuyerOrderTabsProps {
  readonly value: BuyerOrderTab;
  readonly counts: Readonly<Record<BuyerOrderTab, number>>;
  readonly onChange: (tab: BuyerOrderTab) => void;
  readonly testID?: string;
}

const OPTIONS: readonly { id: BuyerOrderTab; label: string }[] = [
  { id: 'active', label: 'Activos' },
  { id: 'history', label: 'Historial' },
  { id: 'reservations', label: 'Reservas' },
];

export function BuyerOrderTabs({ value, counts, onChange, testID = 'p12-order-tabs' }: BuyerOrderTabsProps): React.JSX.Element {
  const { colors, components, typography, isDark, isHighContrast, reduceTransparency } = useTheme();
  const responsive = useResponsive();
  const tabRefs = React.useRef<Array<React.ElementRef<typeof Pressable> | null>>([]);
  const [focusedTab, setFocusedTab] = React.useState<BuyerOrderTab | null>(null);
  const trackBg =
    isHighContrast || reduceTransparency || isDark
      ? colors.bgSubtle
      : 'rgba(255, 255, 255, 0.56)';
  const trackBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const options = OPTIONS.map((item, index) => {
    const selected = value === item.id;
    const keyHandler = (event: { nativeEvent?: { key?: string }; preventDefault?: () => void }): void => {
      const nextTab = getBuyerOrderTabKeyTarget(item.id, event.nativeEvent?.key ?? '');
      if (!nextTab) return;
      event.preventDefault?.();
      focusBuyerOrderTab(nextTab, tabRefs.current, onChange);
    };
    const webProps = Platform.OS === 'web'
      ? ({ role: 'tab', 'aria-selected': selected, 'aria-controls': `${testID}-panel`, tabIndex: selected ? 0 : -1, onKeyDown: keyHandler } as unknown as PressableProps)
      : {};
    return (
      <Pressable
        key={item.id}
        testID={`${testID}-${item.id}`}
        nativeID={`${testID}-${item.id}-tab`}
        ref={(node) => { tabRefs.current[index] = node; }}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        onPress={() => onChange(item.id)}
        onFocus={() => setFocusedTab(item.id)}
        onBlur={() => setFocusedTab((current) => current === item.id ? null : current)}
        {...webProps}
        style={[
          styles.tab,
          {
            backgroundColor: selected
              ? isHighContrast
                ? colors.accentBg
                : colors.bgAccentSoft
              : 'transparent',
            borderColor: selected
              ? isHighContrast
                ? colors.borderInteractive
                : colors.accentIcon
              : 'transparent',
            borderWidth: selected ? (isHighContrast ? 2 : 1.5) : 0,
          },
          getWebFocusRingStyle(focusedTab === item.id, colors.focusRing),
        ]}
      >
        <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>{item.label}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{counts[item.id]}</Text>
      </Pressable>
    );
  });
  const tabs = responsive.isCompact ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollTabs}>{options}</ScrollView> : <View style={styles.tabs}>{options}</View>;
  return (
    <View testID={testID} role={Platform.OS === 'web' ? 'tablist' : undefined} aria-label="Filtrar pedidos y compras" style={[styles.root, { backgroundColor: trackBg, borderColor: trackBorder, borderWidth: components.borderWidth }]}>
      {tabs}
    </View>
  );
}

export function getBuyerOrderTabKeyTarget(current: BuyerOrderTab, key: string): BuyerOrderTab | null {
  const currentIndex = OPTIONS.findIndex((item) => item.id === current);
  if (currentIndex < 0) return null;
  if (key === 'Home') return OPTIONS[0]?.id ?? null;
  if (key === 'End') return OPTIONS[OPTIONS.length - 1]?.id ?? null;
  if (key === 'ArrowRight') return OPTIONS[(currentIndex + 1) % OPTIONS.length]?.id ?? null;
  if (key === 'ArrowLeft') return OPTIONS[(currentIndex + OPTIONS.length - 1) % OPTIONS.length]?.id ?? null;
  return null;
}

export function focusBuyerOrderTab(
  tab: BuyerOrderTab,
  refs: readonly (Pick<React.ElementRef<typeof Pressable>, 'focus'> | null)[],
  onChange: (nextTab: BuyerOrderTab) => void,
): void {
  const index = OPTIONS.findIndex((item) => item.id === tab);
  if (index < 0) return;
  onChange(tab);
  refs[index]?.focus();
}

const styles = StyleSheet.create({ root: { width: '100%', borderRadius: RADII.pill, padding: 4 }, tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 }, scrollTabs: { gap: 4 }, tab: { flex: 1, minWidth: 88, minHeight: TOUCH_TARGETS.min, borderRadius: RADII.pill, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 } });
