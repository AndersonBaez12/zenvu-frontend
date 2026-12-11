import React from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Icon } from '../icons/Icons';
import { Button } from '../ui/Button';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { CompanyPreviewScreenId } from '../../types/company';

const NAVIGATION: readonly { readonly id: CompanyPreviewScreenId; readonly label: string; readonly icon: NavIcon }[] = [
  { id: 'p30-company-dashboard', label: 'Panel comercial', icon: 'home' },
  { id: 'p31-company-inventory', label: 'Inventario', icon: 'grid' },
  { id: 'p31a-product-form', label: 'Registrar / modificar', icon: 'package' },
  { id: 'p31b-product-media', label: 'Multimedia', icon: 'package' },
  { id: 'p31c-stock-control', label: 'Control de stock', icon: 'sliders' },
  { id: 'p32-company-orders', label: 'Pedidos', icon: 'clock' },
  { id: 'p33-company-reservations', label: 'Reservas', icon: 'refresh' },
  { id: 'p37-company-returns', label: 'Devoluciones', icon: 'package' },
  { id: 'p34-promotions-coupons', label: 'Promociones', icon: 'sparkle' },
  { id: 'p36-company-profile', label: 'Perfil de la tienda', icon: 'home' },
  { id: 'p38-company-team', label: 'Equipo', icon: 'grid' },
  { id: 'p39a-company-activity', label: 'Actividad', icon: 'sort' },
  { id: 'p40-company-branches', label: 'Sucursales', icon: 'package' },
  { id: 'p41-company-notifications', label: 'Notificaciones', icon: 'clock' },
  { id: 'p42-company-bot', label: 'Bot de ayuda', icon: 'sliders' },
];

// Las pantallas de detalle marcan su sección en el menú
const PARENT_SCREEN: Partial<Record<CompanyPreviewScreenId, CompanyPreviewScreenId>> = {
  'p32a-order-status': 'p32-company-orders',
  'p33a-reservation-rules': 'p33-company-reservations',
  'p34a-new-promotion': 'p34-promotions-coupons',
  'p34b-new-coupon': 'p34-promotions-coupons',
  'p35-order-dispatch': 'p32-company-orders',
  'p35a-tracking-guides': 'p32-company-orders',
};

type NavIcon = 'home' | 'grid' | 'package' | 'sliders' | 'clock' | 'refresh' | 'sparkle' | 'sort';

export interface CompanySidebarProps {
  readonly activeScreen: CompanyPreviewScreenId;
  readonly collapsed: boolean;
  readonly onNavigate: (screen: CompanyPreviewScreenId) => void;
}

export function CompanySidebar({ activeScreen, collapsed, onNavigate }: CompanySidebarProps): React.JSX.Element {
  const { colors, components, isDark, isHighContrast } = useTheme();
  const sidebarBorder = isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider;
  const current = PARENT_SCREEN[activeScreen] ?? activeScreen;
  return <View testID="company-sidebar" role={Platform.OS === 'web' ? 'navigation' : undefined} accessibilityLabel="Navegación de empresa" style={[styles.sidebar, collapsed ? styles.collapsed : null, { backgroundColor: colors.bgSurface, borderColor: sidebarBorder, borderWidth: components.borderWidth }]}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.items, collapsed ? styles.itemsCollapsed : null]}>
    {NAVIGATION.map((item) => <Button key={item.id} testID={`company-sidebar-${item.id}`} variant={current === item.id ? 'secondary' : 'ghost'} isPressed={current === item.id} accessibilityLabel={item.label} label={collapsed ? undefined : item.label} leadingIcon={<CompanyNavIcon name={item.icon} />} onPress={() => onNavigate(item.id)} hoverEffect="highlight" style={styles.navButton} />)}
    </ScrollView>
  </View>;
}

function CompanyNavIcon({ name }: { readonly name: NavIcon }): React.JSX.Element {
  const { colors } = useTheme();
  return <Icon name={name} size={18} color={colors.accentIcon} />;
}

const styles = StyleSheet.create({
  sidebar: { width: 236, flexShrink: 0, alignSelf: 'stretch', minHeight: 0, overflow: 'hidden', borderRadius: 20 },
  collapsed: { width: 72 },
  items: { padding: SPACING[2], gap: 4 },
  itemsCollapsed: { alignItems: 'center' },
  navButton: { minHeight: 46, justifyContent: 'flex-start' },
});
