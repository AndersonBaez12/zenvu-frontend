import React, { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccessibleModal, Icon } from '../components';
import { useResponsive } from '../hooks/useResponsive';
import { getWebFocusRingStyle } from '../theme/focus';
import { useTheme } from '../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../theme/tokens';
import type { PreviewScreenId } from '../types/navigation';
import type { UiAsyncState } from '../types/ui';

export const PREVIEW_SCREEN_OPTIONS: readonly {
  readonly id: PreviewScreenId;
  readonly shortLabel: string;
  readonly label: string;
  readonly pageTitle: string;
}[] = [
  {
    id: 'p01-home',
    shortLabel: 'P01',
    label: 'P01 · Inicio',
    pageTitle: 'ZENVU — Inicio',
  },
  {
    id: 'p02-catalog',
    shortLabel: 'P02',
    label: 'P02 · Catálogo público',
    pageTitle: 'ZENVU — Catálogo público',
  },
  {
    id: 'p02a-product-detail',
    shortLabel: 'P02A',
    label: 'P02A · Detalle de producto',
    pageTitle: 'ZENVU — Detalle de producto',
  },
];

const STATE_OPTIONS: readonly {
  readonly id: UiAsyncState;
  readonly label: string;
}[] = [
  { id: 'ideal', label: 'Ideal' },
  { id: 'loading', label: 'Carga' },
  { id: 'empty', label: 'Vacío' },
  { id: 'error', label: 'Error' },
  { id: 'offline', label: 'Sin conexión' },
];

const DEMO_PRODUCTS = [
  { id: 'prod-laptop-z15', label: 'Laptop Gaming Z15 (Retracto 5 días)' },
  { id: 'prod-sneakers-blancos', label: 'Sneakers taller (Personalizado Art. 47)' },
] as const;

const WEB_FIXED_FAB_STYLE: StyleProp<ViewStyle> =
  Platform.OS === 'web'
    ? ({ position: 'fixed' } as unknown as ViewStyle)
    : undefined;

export interface PreviewSwitcherProps {
  readonly activeScreen: PreviewScreenId;
  readonly uiState: UiAsyncState;
  readonly selectedProductId: string;
  readonly onSelectScreen: (screen: PreviewScreenId) => void;
  readonly onSelectUiState: (state: UiAsyncState) => void;
  readonly onSelectDemoProduct: (productId: string) => void;
}

/**
 * Trigger flotante discreto + modal accesible para previsualizar en 1 clic
 * P01 / P02 / P02A, los 5 estados UI y producto estándar vs personalizado
 * sin añadir altura al flujo vertical (`100dvh` intacto en P01 escritorio).
 */
export function PreviewSwitcher({
  activeScreen,
  uiState,
  selectedProductId,
  onSelectScreen,
  onSelectUiState,
  onSelectDemoProduct,
}: PreviewSwitcherProps): React.JSX.Element {
  const { colors, components, typography, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<boolean>(false);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const activeScreenShort =
    PREVIEW_SCREEN_OPTIONS.find((s) => s.id === activeScreen)?.shortLabel ??
    'P01';
  const isMobilePlacement = !responsive.isDesktopHeader;
  const triggerPositionStyle: ViewStyle = isMobilePlacement
    ? {
        top: Math.max(14, insets.top + 12),
        left: responsive.isCompact ? 58 : 64,
      }
    : {
        bottom: 10,
        right: 12,
      };

  const renderPill = (
    keyId: string,
    testID: string,
    label: string,
    selected: boolean,
    onPress: () => void,
    softAccent = false,
  ): React.JSX.Element => {
    const webPressed = Platform.OS === 'web' ? { 'aria-pressed': selected } : {};
    const bg = selected
      ? softAccent && !isHighContrast
        ? colors.bgAccentSoft
        : colors.accentBg
      : colors.bgSubtle;
    const fg =
      selected && (!softAccent || isHighContrast)
        ? colors.accentOnBg
        : colors.textPrimary;

    return (
      <Pressable
        key={keyId}
        testID={testID}
        accessibilityRole="button"
        onPress={onPress}
        onFocus={() => setFocusedKey(keyId)}
        onBlur={() => setFocusedKey(null)}
        {...webPressed}
        style={[
          styles.modalPill,
          {
            backgroundColor: bg,
            borderColor:
              selected || isHighContrast
                ? softAccent && !isHighContrast
                  ? colors.accentIcon
                  : colors.borderInteractive
                : colors.borderSubtle,
            borderWidth: components.borderWidth,
          },
          getWebFocusRingStyle(focusedKey === keyId, colors.focusRing),
        ]}
      >
        <Text style={[typography.micro, { color: fg, fontWeight: '600' }]}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <>
      <Pressable
        testID="preview-switcher-trigger"
        accessibilityRole="button"
        accessibilityLabel="Abrir selector de vista y estados de previsualización"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPress={() => setOpen(true)}
        onFocus={() => setFocusedKey('fab')}
        onBlur={() => setFocusedKey(null)}
        style={[
          styles.floatingTrigger,
          isMobilePlacement ? styles.floatingTriggerMobile : null,
          WEB_FIXED_FAB_STYLE,
          triggerPositionStyle,
          {
            backgroundColor: colors.bgSurface,
            borderColor: colors.borderSubtle,
            borderWidth: Math.max(1, components.borderWidth),
          },
          getWebFocusRingStyle(focusedKey === 'fab', colors.focusRing),
        ]}
      >
        <Icon name="sliders" size={14} color={colors.accentIcon} />
        {!responsive.isCompact ? (
          <Text
            style={[
              typography.micro,
              {
                color: colors.textPrimary,
                fontWeight: '600',
                fontSize: isMobilePlacement ? 11 : 12,
              },
            ]}
          >
            {isMobilePlacement ? activeScreenShort : `Vista: ${activeScreenShort}`}
          </Text>
        ) : null}
      </Pressable>

      <AccessibleModal
        visible={open}
        onClose={() => setOpen(false)}
        title="Previsualización aislada ZENVU"
        subtitle="Alterna pantallas, productos y los 5 estados UI"
        placement={responsive.isDesktopHeader ? 'center' : 'sheet'}
        testID="preview-switcher-modal"
      >
        <View style={styles.modalSection}>
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textPrimary, fontWeight: '600' },
            ]}
          >
            Pantalla pública
          </Text>
          <View style={styles.pillRow}>
            {PREVIEW_SCREEN_OPTIONS.map((screen) =>
              renderPill(
                screen.id,
                `preview-screen-${screen.id}`,
                screen.label,
                activeScreen === screen.id,
                () => {
                  onSelectScreen(screen.id);
                  setOpen(false);
                },
              ),
            )}
          </View>
        </View>

        <View style={styles.modalSection}>
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textPrimary, fontWeight: '600' },
            ]}
          >
            Estado de vista (5 estados obligatorios)
          </Text>
          <View style={styles.pillRow}>
            {STATE_OPTIONS.map((st) =>
              renderPill(
                `st-${st.id}`,
                `preview-state-${st.id}`,
                st.label,
                uiState === st.id,
                () => onSelectUiState(st.id),
              ),
            )}
          </View>
        </View>

        <View style={styles.modalSection}>
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textPrimary, fontWeight: '600' },
            ]}
          >
            Producto en detalle (P02A)
          </Text>
          <View style={styles.pillRow}>
            {DEMO_PRODUCTS.map((item) =>
              renderPill(
                item.id,
                `preview-product-${item.id}`,
                item.label,
                selectedProductId === item.id,
                () => {
                  onSelectDemoProduct(item.id);
                  setOpen(false);
                },
                true,
              ),
            )}
          </View>
        </View>
      </AccessibleModal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingTrigger: {
    position: 'absolute',
    zIndex: 60,
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  floatingTriggerMobile: {
    minHeight: 28,
    height: 28,
    paddingHorizontal: 8,
    gap: 4,
    opacity: 0.88,
  },
  modalSection: {
    gap: SPACING[2],
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  modalPill: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
