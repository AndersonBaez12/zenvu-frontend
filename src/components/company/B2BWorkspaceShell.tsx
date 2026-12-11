import React, { useState } from 'react';
import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContainer } from '../navigation/ScreenContainer';
import { Reveal } from '../ui/Reveal';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { CompanyPreviewScreenId, CompanySession } from '../../types/company';
import { CompanyBottomDock } from './CompanyBottomDock';
import type { CompanyDockTab } from './CompanyBottomDock';
import { CompanySidebar } from './CompanySidebar';
import { CompanyTopbar } from './CompanyTopbar';

export interface B2BWorkspaceShellProps {
  readonly children: ReactNode;
  readonly testID: string;
  readonly activeScreen: CompanyPreviewScreenId;
  readonly title: string;
  readonly session: CompanySession;
  readonly notice?: string;
  readonly fitDesktopViewport?: boolean;
  readonly onNavigate: (screen: CompanyPreviewScreenId) => void;
  readonly onSelectDockTab: (tab: CompanyDockTab) => void;
  readonly onBack?: () => void;
}

export function B2BWorkspaceShell({ children, testID, activeScreen, title, session, notice, fitDesktopViewport = false, onNavigate, onSelectDockTab, onBack }: B2BWorkspaceShellProps): React.JSX.Element {
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const { colors, typography, components } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => responsive.width < 1024);
  const dockTab: CompanyDockTab = activeScreen === 'p36-company-profile' || activeScreen === 'p36a-store-activation' || activeScreen === 'p38-company-team' || activeScreen === 'p39-company-account' || activeScreen === 'p39a-company-activity' || activeScreen === 'p40-company-branches' || activeScreen === 'p41-company-notifications' || activeScreen === 'p42-company-bot'
    ? 'profile'
    : activeScreen === 'p30-company-dashboard' || activeScreen === 'p33-company-reservations' || activeScreen === 'p33a-reservation-rules' || activeScreen === 'p34-promotions-coupons' || activeScreen === 'p34a-new-promotion' || activeScreen === 'p34b-new-coupon'
    ? 'dashboard'
    : activeScreen === 'p32-company-orders' || activeScreen === 'p32a-order-status' || activeScreen === 'p35-order-dispatch' || activeScreen === 'p35a-tracking-guides' || activeScreen === 'p37-company-returns' ? 'shipments' : 'inventory';
  // Estas pantallas no tienen título propio en escritorio: la barra superior hace de h1
  const topbarIsHeading = activeScreen === 'p30-company-dashboard' || activeScreen.startsWith('p31');
  const webScrollPaddingStyle: ViewStyle | undefined =
    Platform.OS === 'web' && responsive.showBottomDock
      ? ({ scrollPaddingBottom: 120 } as unknown as ViewStyle)
      : undefined;
  const pageContent = responsive.fitDesktopViewport && fitDesktopViewport
    ? <View testID={`${testID}-fit-content`} style={styles.fitContent}>{children}</View>
    : <ScrollView key={activeScreen} testID={`${testID}-scroll`} style={webScrollPaddingStyle} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scrollContent, responsive.showBottomDock ? { paddingBottom: 120 + insets.bottom } : null]}>{children}</ScrollView>;

  return <ScreenContainer
    testID={`${testID}-workspace`}
    hasBottomDock={responsive.showBottomDock}
    contentStyle={styles.screenMain}
    header={<CompanyTopbar onBack={onBack} title={title} session={session} isPageHeading={topbarIsHeading} showSidebarToggle={!responsive.showBottomDock} sidebarCollapsed={sidebarCollapsed} onToggleSidebar={() => setSidebarCollapsed((current) => !current)} />}
    footer={responsive.showBottomDock ? <CompanyBottomDock activeTab={dockTab} onSelectTab={onSelectDockTab} testID={`${testID}-dock`} /> : undefined}
  >
    <View testID={`${testID}-workspace-layout`} style={[styles.layout, responsive.showBottomDock ? styles.mobileLayout : null]}>
      {!responsive.showBottomDock ? <CompanySidebar activeScreen={activeScreen} collapsed={sidebarCollapsed} onNavigate={onNavigate} /> : null}
      <View style={styles.mainColumn}>
        {notice ? <Reveal resetKey={notice}><View testID={`${testID}-notice`} role={Platform.OS === 'web' ? 'status' : undefined} accessibilityLiveRegion="polite" style={[styles.notice, { backgroundColor: colors.bgSubtle, borderColor: colors.borderSubtle, borderWidth: components.borderWidth }]}><Text style={[typography.micro, { color: colors.textPrimary }]}>{notice}</Text></View></Reveal> : null}
        {pageContent}
      </View>
    </View>
  </ScreenContainer>;
}

const styles = StyleSheet.create({
  screenMain: { flexDirection: 'row', gap: SPACING[3], paddingBottom: 0 },
  layout: { flex: 1, width: '100%', flexDirection: 'row', gap: SPACING[3], minWidth: 0, minHeight: 0 },
  mobileLayout: { flexDirection: 'column' },
  mainColumn: { flex: 1, minWidth: 0, minHeight: 0 },
  scrollContent: { flexGrow: 1, gap: SPACING[4], paddingTop: SPACING[2], paddingBottom: SPACING[6] },
  fitContent: { flex: 1, minHeight: 0, gap: SPACING[4], paddingVertical: SPACING[3] },
  notice: { padding: 12, borderRadius: RADII.md },
});
