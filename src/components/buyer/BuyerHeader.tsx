import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import type { BuyerNavDestination } from '../../types/buyer';
import { AccessibilityPopover } from '../ui/AccessibilityPopover';
import { Button } from '../ui/Button';
import { SlideOnChange } from '../ui/Effects';
import { SurfaceCard } from '../ui/SurfaceCard';
import { Icon } from '../icons/Icons';
import { ZenvuLogo } from '../brand/ZenvuLogo';
import type { SearchBarProps } from '../navigation/SearchBar';
import { SearchBar } from '../navigation/SearchBar';

const WEB_STICKY_STYLE: StyleProp<ViewStyle> = Platform.OS === 'web'
  ? ({ position: 'sticky', top: 0 } as unknown as ViewStyle)
  : undefined;

export interface BuyerHeaderProps {
  readonly activeDestination: BuyerNavDestination;
  readonly variant?: 'default' | 'detail';
  readonly contextTitle?: string;
  readonly bagCount: number;
  readonly desktopSearchProps?: Omit<SearchBarProps, 'compactHeight'>;
  readonly onNavigate: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onBack?: () => void;
  readonly testID?: string;
}

const NAV_ITEMS: readonly { id: BuyerNavDestination; label: string }[] = [
  { id: 'dashboard', label: 'Inicio' },
  { id: 'catalog', label: 'Catálogo' },
  { id: 'orders', label: 'Pedidos' },
];

export function BuyerHeader({
  activeDestination,
  variant = 'default',
  contextTitle = 'Detalle de producto',
  bagCount,
  desktopSearchProps,
  onNavigate,
  onOpenCart,
  onBack,
  testID = 'buyer-header',
}: BuyerHeaderProps): React.JSX.Element {
  const { colors, components, typography, isDark, toggleTheme } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [a11yOpen, setA11yOpen] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const cartControl = (
    <Button
      variant="icon"
      testID={`${testID}-cart`}
      accessibilityLabel={`Abrir bolsa, ${bagCount} productos`}
      onPress={onOpenCart}
      leadingIcon={<View style={styles.cartIconWrap}><Icon name="bag" size={19} color={colors.textPrimary} />{bagCount > 0 ? <SlideOnChange value={bagCount} bump style={styles.cartCountSlot}><Text style={[styles.cartCount, { backgroundColor: colors.accentBg, color: colors.accentOnBg }]}>{bagCount > 99 ? '99+' : bagCount}</Text></SlideOnChange> : null}</View>}
      style={styles.headerIcon}
    />
  );
  const themeControl = (
    <Button
      variant="icon"
      testID={`${testID}-theme-toggle`}
      accessibilityLabel={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      onPress={toggleTheme}
      leadingIcon={<Icon name={isDark ? 'moon' : 'sun'} size={19} color={colors.textPrimary} />}
      style={styles.headerIcon}
    />
  );
  const a11yControl = (
    <Button
      variant="icon"
      testID={`${testID}-a11y-trigger`}
      accessibilityLabel="Opciones de accesibilidad"
      onPress={() => setA11yOpen(true)}
      leadingIcon={<Icon name="accessibility" size={20} color={colors.accentIcon} />}
      style={styles.headerIcon}
    />
  );

  return (
    <>
      {responsive.isDesktopHeader ? (
        <View
          testID={`${testID}-desktop`}
          role={Platform.OS === 'web' ? 'banner' : undefined}
          style={[
            styles.desktopRoot,
            WEB_STICKY_STYLE,
            {
              paddingTop: insets.top,
              borderBottomWidth: components.borderWidth,
              borderBottomColor: colors.borderSubtle,
            },
          ]}
        >
          <SurfaceCard
            variant="dock"
            borderRadius={0}
            elevation="none"
            bordered={false}
            style={styles.desktopSurface}
            contentStyle={styles.desktopSurfaceContent}
          >
            <View style={[styles.desktopContent, { maxWidth: responsive.containerMaxWidth, paddingHorizontal: responsive.horizontalPadding }]}>
              <Pressable
                testID={`${testID}-brand`}
                accessibilityRole="button"
                accessibilityLabel="Ir al panel del comprador"
                onPress={() => onNavigate('dashboard')}
                style={styles.desktopBrand}
              >
                <ZenvuLogo variant="horizontal" compact={responsive.width < 1024} showTagline={false} />
              </Pressable>
              <View role={Platform.OS === 'web' ? 'navigation' : undefined} accessibilityLabel="Navegación del comprador" style={styles.navRow}>
                {NAV_ITEMS.map((item) => {
                  const selected = activeDestination === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      testID={`${testID}-nav-${item.id}`}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => onNavigate(item.id)}
                      onFocus={() => setFocusedId(item.id)}
                      onBlur={() => setFocusedId(null)}
                      style={[styles.navButton, { backgroundColor: selected ? colors.bgAccentSoft : 'transparent' }, getWebFocusRingStyle(focusedId === item.id, colors.focusRing)]}
                    >
                      <Text style={[typography.micro, { color: selected ? colors.accentText : colors.textSecondary, fontWeight: selected ? '700' : '500' }]}>{item.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {desktopSearchProps ? (
                <SearchBar {...desktopSearchProps} compactHeight testID={desktopSearchProps.testID ?? 'buyer-desktop-search'} style={styles.desktopSearch} />
              ) : null}
              <View style={styles.controls}>
                {cartControl}
                {themeControl}
                {a11yControl}
              </View>
            </View>
          </SurfaceCard>
        </View>
      ) : (
        <View
          testID={`${testID}-mobile`}
          role={Platform.OS === 'web' ? 'banner' : undefined}
          style={[styles.mobileRoot, { paddingTop: Math.max(8, insets.top + 6), paddingHorizontal: responsive.horizontalPadding }]}
        >
          <View style={styles.mobileLeft}>
            {variant === 'detail' ? (
              <Button variant="icon" testID={`${testID}-back`} accessibilityLabel="Volver al catálogo" onPress={onBack} leadingIcon={<Icon name="arrow-left" size={20} color={colors.textPrimary} />} style={styles.headerIcon} />
            ) : <View style={styles.leftPlaceholder} />}
          </View>
          <View style={styles.mobileCenter}>
            {variant === 'detail' ? (
              <Text numberOfLines={1} style={[typography.sectionTitle, { textAlign: 'center', color: colors.textPrimary }]}>{contextTitle}</Text>
            ) : (
              <Pressable accessibilityRole="button" accessibilityLabel="Ir al panel del comprador" onPress={() => onNavigate('dashboard')}>
                <ZenvuLogo variant="stacked" compact={responsive.isCompact} showTagline />
              </Pressable>
            )}
          </View>
          <View style={[styles.controls, responsive.isCompact ? styles.compactControls : null]}>
            {variant === 'detail' ? cartControl : null}
            {themeControl}
            {a11yControl}
          </View>
        </View>
      )}
      <AccessibilityPopover visible={a11yOpen} onClose={() => setA11yOpen(false)} testID={`${testID}-a11y`} />
    </>
  );
}

const styles = StyleSheet.create({
  desktopRoot: { width: '100%', zIndex: 40 },
  desktopSurface: { width: '100%' },
  desktopSurfaceContent: { width: '100%', alignItems: 'center' },
  desktopContent: { width: '100%', height: 64, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8 },
  desktopBrand: { flexShrink: 0, minWidth: 92, justifyContent: 'center', borderRadius: RADII.md, minHeight: TOUCH_TARGETS.min },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: 2, flexShrink: 0 },
  navButton: { minHeight: TOUCH_TARGETS.min, paddingHorizontal: 8, borderRadius: RADII.pill, justifyContent: 'center' },
  desktopSearch: { flex: 1, minWidth: 140, maxWidth: 320 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  compactControls: { gap: 6 },
  headerIcon: { width: TOUCH_TARGETS.min, height: TOUCH_TARGETS.min, minHeight: TOUCH_TARGETS.min },
  cartIconWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  cartCountSlot: { position: 'absolute', top: -10, right: -13 },
  cartCount: { minWidth: 18, height: 18, lineHeight: 18, paddingHorizontal: 4, textAlign: 'center', borderRadius: RADII.pill, fontSize: 12, fontWeight: '700', overflow: 'hidden' },
  mobileRoot: { minHeight: 60, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 8 },
  mobileLeft: { width: TOUCH_TARGETS.min, flexShrink: 0 },
  leftPlaceholder: { width: TOUCH_TARGETS.min, height: TOUCH_TARGETS.min },
  mobileCenter: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
});
