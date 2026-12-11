import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerIcon, type BuyerIconName } from '../../../components/buyer/BuyerIcons';
import { Icon } from '../../../components/icons/Icons';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { BuyerNavDestination } from '../../../types/buyer';

export interface BuyerQuickActionsCardProps {
  readonly compact?: boolean;
  readonly cartCount: number;
  readonly inTransitCount: number;
  readonly onNavigate: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onOpenProfile: () => void;
  readonly testID?: string;
}

/** Accesos rápidos del panel comprador en filas limpias con divisores 1px (sin subtarjetas anidadas) */
export function BuyerQuickActionsCard({
  compact = false,
  cartCount,
  inTransitCount,
  onNavigate,
  onOpenCart,
  onOpenProfile,
  testID = 'p10-quick-actions',
}: BuyerQuickActionsCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const items: readonly { title: string; detail: string; icon: BuyerIconName; action: () => void }[] = [
    { title: 'Catálogo', detail: 'Explorar productos', icon: 'receipt', action: () => onNavigate('catalog') },
    { title: 'Carrito', detail: cartCount > 0 ? `${cartCount} productos listos` : 'Sin productos', icon: 'cart-plus', action: onOpenCart },
    { title: 'Seguimiento', detail: `${inTransitCount} envíos activos`, icon: 'map-pin', action: () => onNavigate('orders') },
    { title: 'Mi perfil', detail: 'Datos y preferencias', icon: 'bookmark-check', action: onOpenProfile },
  ];

  return (
    <SurfaceCard testID={testID} borderRadius={RADII.hero} contentStyle={[styles.card, compact ? styles.compactCard : null]}>
      <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
        Accesos rápidos
      </Text>
      <View style={styles.list}>
        {items.map((item, index) => (
          <React.Fragment key={item.title}>
            {index > 0 ? <View style={[styles.divider, { backgroundColor: colors.divider }]} /> : null}
            <Pressable
              testID={`${testID}-item-${index}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}. ${item.detail}`}
              onPress={item.action}
              style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
            >
              <View style={[styles.iconBadge, { backgroundColor: colors.bgAccentSoft }]}>
                <BuyerIcon name={item.icon} size={18} color={colors.accentIcon} />
              </View>
              <View style={styles.copy}>
                <Text numberOfLines={1} style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
                  {item.title}
                </Text>
                <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary }]}>
                  {item.detail}
                </Text>
              </View>
              <Icon name="chevron-right" size={16} color={colors.textSecondary} />
            </Pressable>
          </React.Fragment>
        ))}
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 10 },
  compactCard: { padding: 16, gap: 8 },
  list: { width: '100%' },
  divider: { height: 1, width: '100%' },
  row: {
    minHeight: TOUCH_TARGETS.min + 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pressed: { opacity: 0.78 },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
});
