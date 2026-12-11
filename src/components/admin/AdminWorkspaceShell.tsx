import React, { useState } from 'react';
import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AdminPreviewScreenId } from '../../types/admin';
import { Icon } from '../icons/Icons';
import { RoleDock } from '../navigation/RoleDock';
import type { RoleDockTab } from '../navigation/RoleDock';
import { ScreenContainer } from '../navigation/ScreenContainer';
import { WorkspaceTopbar } from '../navigation/WorkspaceTopbar';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';

/** `companies` no tiene pestaña propia: se abre con el botón Z. */
export type AdminDockTab = 'dashboard' | 'users' | 'categories' | 'audit' | 'companies';

const LEFT: readonly RoleDockTab<AdminDockTab>[] = [
  { id: 'dashboard', icon: 'home', label: 'Panel' },
  { id: 'users', icon: 'profile', label: 'Usuarios' },
];
const RIGHT: readonly RoleDockTab<AdminDockTab>[] = [
  { id: 'categories', icon: 'grid', label: 'Categorías', iconOnlyWhenCompact: true },
  { id: 'audit', icon: 'shield', label: 'Auditoría', iconOnlyWhenCompact: true },
];

const SIDEBAR: readonly { readonly tab: AdminDockTab; readonly label: string; readonly icon: 'home' | 'package' | 'profile' | 'grid' | 'shield' }[] = [
  { tab: 'dashboard', label: 'Panel', icon: 'home' },
  { tab: 'companies', label: 'Empresas', icon: 'package' },
  { tab: 'users', label: 'Usuarios', icon: 'profile' },
  { tab: 'categories', label: 'Categorías', icon: 'grid' },
  { tab: 'audit', label: 'Auditoría', icon: 'shield' },
];

const SECTION: Record<AdminPreviewScreenId, AdminDockTab> = {
  'p50-admin-dashboard': 'dashboard',
  'p51-admin-companies': 'companies',
  'p51a-company-register': 'companies',
  'p52-admin-categories': 'categories',
  'p52a-category-organize': 'categories',
  'p53-admin-access': 'users',
  'p53a-admin-users': 'users',
  'p53b-admin-roles': 'users',
  'p53c-role-permissions': 'users',
  'p54-admin-audit': 'audit',
  'p54a-activity-log': 'audit',
  'p54b-global-settings': 'audit',
  'p55-admin-returns': 'dashboard',
  'p56-admin-coupons': 'dashboard',
  'p56a-admin-coupon-form': 'dashboard',
  'p57-admin-account': 'dashboard',
  'p58-admin-notifications': 'dashboard',
  'p59-admin-bot': 'dashboard',
};

export interface AdminWorkspaceShellProps {
  readonly children: ReactNode;
  readonly activeScreen: AdminPreviewScreenId;
  readonly title: string;
  readonly notice?: string;
  readonly onSelectTab: (tab: AdminDockTab) => void;
  readonly onBack?: () => void;
}

export function AdminWorkspaceShell({ children, activeScreen, title, notice, onSelectTab, onBack }: AdminWorkspaceShellProps): React.JSX.Element {
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const { colors, typography, components, isDark, isHighContrast } = useTheme();
  const [collapsed, setCollapsed] = useState<boolean>(() => responsive.width < 1024);
  const section = SECTION[activeScreen];
  const webScrollPaddingStyle: ViewStyle | undefined =
    Platform.OS === 'web' && responsive.showBottomDock ? ({ scrollPaddingBottom: 120 } as unknown as ViewStyle) : undefined;

  return (
    <ScreenContainer
      testID="admin-workspace"
      hasBottomDock={responsive.showBottomDock}
      contentStyle={styles.screenMain}
      header={<WorkspaceTopbar idPrefix="admin" menuName="administración" title={title} subtitle="Administración de ZENVU" onBack={onBack} showSidebarToggle={!responsive.showBottomDock} sidebarCollapsed={collapsed} onToggleSidebar={() => setCollapsed((current) => !current)} />}
      footer={responsive.showBottomDock ? <RoleDock left={LEFT} right={RIGHT} activeTab={section} onSelectTab={onSelectTab} centerLabel="Ver empresas" onCenterPress={() => onSelectTab('companies')} navLabel="Navegación de administración" testID="admin-dock" /> : undefined}
    >
      <View style={[styles.layout, responsive.showBottomDock ? styles.mobileLayout : null]}>
        {!responsive.showBottomDock ? (
          <View testID="admin-sidebar" role={Platform.OS === 'web' ? 'navigation' : undefined} accessibilityLabel="Navegación de administración" style={[styles.sidebar, collapsed ? styles.collapsed : null, { backgroundColor: colors.bgSurface, borderColor: isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider, borderWidth: components.borderWidth }]}>
            {SIDEBAR.map((item) => (
              <Button key={item.tab} testID={`admin-sidebar-${item.tab}`} variant={section === item.tab ? 'secondary' : 'ghost'} isPressed={section === item.tab} accessibilityLabel={item.label} label={collapsed ? undefined : item.label} leadingIcon={<Icon name={item.icon} size={18} color={colors.accentIcon} />} onPress={() => onSelectTab(item.tab)} hoverEffect="highlight" style={styles.navButton} />
            ))}
          </View>
        ) : null}
        <View style={styles.mainColumn}>
          {notice ? (
            <Reveal resetKey={notice}>
              <View testID="admin-notice" role={Platform.OS === 'web' ? 'status' : undefined} accessibilityLiveRegion="polite" style={[styles.notice, { backgroundColor: colors.bgSubtle, borderColor: colors.borderSubtle, borderWidth: components.borderWidth }]}>
                <Text style={[typography.micro, { color: colors.textPrimary }]}>{notice}</Text>
              </View>
            </Reveal>
          ) : null}
          <ScrollView key={activeScreen} testID="admin-scroll" style={webScrollPaddingStyle} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scrollContent, responsive.showBottomDock ? { paddingBottom: 120 + insets.bottom } : null]}>
            <View style={styles.page}>{children}</View>
          </ScrollView>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenMain: { flexDirection: 'row', gap: SPACING[3], paddingBottom: 0 },
  layout: { flex: 1, width: '100%', flexDirection: 'row', gap: SPACING[3], minWidth: 0 },
  mobileLayout: { flexDirection: 'column' },
  sidebar: { width: 236, flexShrink: 0, alignSelf: 'stretch', padding: SPACING[2], gap: 4, borderRadius: 20 },
  collapsed: { width: 72, alignItems: 'center' },
  navButton: { minHeight: 46, justifyContent: 'flex-start' },
  mainColumn: { flex: 1, minWidth: 0, minHeight: 0 },
  scrollContent: { flexGrow: 1, paddingTop: SPACING[2], paddingBottom: SPACING[6] },
  page: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  notice: { padding: 12, borderRadius: RADII.md },
});
