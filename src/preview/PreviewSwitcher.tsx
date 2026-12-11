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
import {
  DEMO_PRODUCTS,
  isAuthScreenId,
  isBuyerScreenId,
  PHASE3_PREVIEW_SCREENS,
  PHASE4_PREVIEW_SCREENS,
  PHASE5_PREVIEW_SCREENS,
  PHASE6_PREVIEW_SCREENS,
  PHASE7_PREVIEW_SCREENS,
  PHASE8_PREVIEW_SCREENS,
  ADMIN_PREVIEW_SCREENS,
  PREVIEW_SCREEN_OPTIONS,
  STATE_OPTIONS,
  isCompanyScreenId,
  isAdminScreenId,
} from './previewConfig';
import { PreviewScreenOptionsSection } from './PreviewScreenOptionsSection';

export { PREVIEW_SCREEN_OPTIONS } from './previewConfig';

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
 * Trigger flotante discreto + modal accesible agrupado en Público · Fase 3 (P01–P02A)
 * y Autenticación · Fase 4 (P03–P04B).
 * Invariante Fase 3: el trigger permanece oculto cuando `activeScreen === 'p01-home'`.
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
  const isAuthScreen = isAuthScreenId(activeScreen);
  const isCompanyScreen = isCompanyScreenId(activeScreen);
  const isBuyerDetail =
    isBuyerScreenId(activeScreen) &&
    activeScreen === 'p11a-buyer-product-detail';
  const isCompanyDetail = activeScreen === 'p37-company-returns' || activeScreen === 'p38-company-team' || activeScreen === 'p39-company-account' || activeScreen === 'p39a-company-activity' || activeScreen === 'p40-company-branches' || activeScreen === 'p41-company-notifications' || activeScreen === 'p42-company-bot' || activeScreen === 'p32a-order-status' || activeScreen === 'p33-company-reservations' || activeScreen === 'p33a-reservation-rules' || activeScreen === 'p34-promotions-coupons' || activeScreen === 'p34a-new-promotion' || activeScreen === 'p34b-new-coupon' || activeScreen === 'p35-order-dispatch' || activeScreen === 'p35a-tracking-guides' || activeScreen === 'p36-company-profile' || activeScreen === 'p36a-store-activation';
  const isAdminScreen = isAdminScreenId(activeScreen);
  const companyMobileModalHeight = (isCompanyScreen || isAdminScreen) && isMobilePlacement
    ? Math.floor(responsive.height * 0.82)
    : undefined;
  const triggerPositionStyle: ViewStyle =
    isMobilePlacement && !isAuthScreen && !isBuyerDetail && !isCompanyDetail && !isAdminScreen
      ? {
          top: Math.max(14, insets.top + 12),
          left: responsive.isCompact ? 58 : 64,
        }
      : {
          bottom: Math.max(12, insets.bottom + 12),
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
      {activeScreen !== 'p01-home' ? (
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
              {isMobilePlacement
                ? activeScreenShort
                : `Vista: ${activeScreenShort}`}
            </Text>
          ) : null}
        </Pressable>
      ) : null}

      <AccessibleModal
        visible={open}
        onClose={() => setOpen(false)}
        title="Previsualización aislada ZENVU"
          subtitle="Alterna pantallas de Fase 3 a Fase 8 y los 5 estados UI"
        placement={responsive.isDesktopHeader ? 'center' : 'sheet'}
        testID="preview-switcher-modal"
        contentStyle={companyMobileModalHeight ? { height: companyMobileModalHeight, maxHeight: companyMobileModalHeight } : undefined}
      >
        <View style={styles.modalSection}>
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textPrimary, fontWeight: '600' },
            ]}
          >
            Público · Fase 3
          </Text>
          <View style={styles.pillRow}>
            {PHASE3_PREVIEW_SCREENS.map((screen) =>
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
            Autenticación · Fase 4
          </Text>
          <View style={styles.pillRow}>
            {PHASE4_PREVIEW_SCREENS.map((screen) =>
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
            Comprador · Fase 5
          </Text>
          <View style={styles.pillRow}>
            {PHASE5_PREVIEW_SCREENS.map((screen) =>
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
          <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>Comprador · Fase 6</Text>
          <View style={styles.pillRow}>
            {PHASE6_PREVIEW_SCREENS.map((screen) =>
              renderPill(
                screen.id,
                `preview-screen-${screen.id}`,
                screen.label,
                activeScreen === screen.id,
                () => { onSelectScreen(screen.id); setOpen(false); },
              ),
            )}
          </View>
        </View>

        <PreviewScreenOptionsSection
          title="Comprador · Fase 7"
          screens={PHASE7_PREVIEW_SCREENS}
          renderOption={(screen) => renderPill(
            screen.id,
            `preview-screen-${screen.id}`,
            screen.label,
            activeScreen === screen.id,
            () => { onSelectScreen(screen.id); setOpen(false); },
          )}
        />

        <PreviewScreenOptionsSection
          title="Administrador"
          screens={ADMIN_PREVIEW_SCREENS}
          renderOption={(screen) => renderPill(
            screen.id,
            `preview-screen-${screen.id}`,
            screen.label,
            activeScreen === screen.id,
            () => { onSelectScreen(screen.id); setOpen(false); },
          )}
        />

        <PreviewScreenOptionsSection
          title="Empresa · Fase 8"
          screens={PHASE8_PREVIEW_SCREENS}
          renderOption={(screen) => renderPill(
            screen.id,
            `preview-screen-${screen.id}`,
            screen.label,
            activeScreen === screen.id,
            () => { onSelectScreen(screen.id); setOpen(false); },
          )}
        />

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
  modalSection: { gap: SPACING[2] },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[2] },
  modalPill: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
