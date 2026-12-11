import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BuyerAfterSalesFrame, BuyerAfterSalesStatePanel } from '../../components/buyer';
import { BuyerIcon } from '../../components/buyer/BuyerIcons';
import { Button } from '../../components/ui/Button';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { BuyerNotification } from '../../types/buyer';
import type { P17NotificationsScreenProps } from '../../types/navigation';

type NotificationTab = 'all' | 'unread';

export function P17NotificationsScreen({
  uiState,
  errorInfo,
  notifications,
  cartSummary,
  onMarkAsRead,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P17NotificationsScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [tab, setTab] = useState<NotificationTab>('all');
  const [focusedTab, setFocusedTab] = useState<NotificationTab | null>(null);
  const visible = useMemo(
    () => (tab === 'all' ? notifications : notifications.filter((item) => !item.isRead)),
    [notifications, tab],
  );
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <BuyerAfterSalesFrame
      testID="p17"
      cartSummary={cartSummary}
      onNavigateBuyer={onNavigateBuyer}
      onOpenCart={onOpenCart}
      onSelectDockTab={onSelectDockTab}
    >
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text testID="p17-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Notificaciones
          </Text>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            {unreadCount} no leídas
          </Text>
        </View>

        <View testID="p17-tabs" accessibilityRole="tablist" style={styles.tabs}>
          <TabButton
            id="all"
            label="Todas"
            selected={tab === 'all'}
            focused={focusedTab === 'all'}
            onFocus={() => setFocusedTab('all')}
            onBlur={() => setFocusedTab(null)}
            onPress={() => setTab('all')}
          />
          <TabButton
            id="unread"
            label="No leídas"
            selected={tab === 'unread'}
            focused={focusedTab === 'unread'}
            onFocus={() => setFocusedTab('unread')}
            onBlur={() => setFocusedTab(null)}
            onPress={() => setTab('unread')}
          />
        </View>

        <BuyerAfterSalesStatePanel
          state={uiState}
          errorInfo={errorInfo}
          emptyTitle="No tienes notificaciones"
          emptyDescription="Te avisaremos aquí cuando haya novedades."
          onRetry={onRetry}
          testID="p17"
        />

        {uiState === 'ideal' && visible.length === 0 ? (
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            No hay notificaciones en esta sección.
          </Text>
        ) : null}

        {uiState === 'ideal'
          ? visible.map((notification) => (
              <NotificationCard key={notification.id} notification={notification} onMarkAsRead={onMarkAsRead} />
            ))
          : null}

        {uiState === 'offline' ? (
          <Button variant="secondary" label="Reintentar conexión" onPress={onRetry} />
        ) : null}
      </View>
    </BuyerAfterSalesFrame>
  );
}

function TabButton({
  id,
  label,
  selected,
  focused,
  onFocus,
  onBlur,
  onPress,
}: {
  readonly id: NotificationTab;
  readonly label: string;
  readonly selected: boolean;
  readonly focused: boolean;
  readonly onFocus: () => void;
  readonly onBlur: () => void;
  readonly onPress: () => void;
}): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const ariaSelected = Platform.OS === 'web' ? { 'aria-selected': selected } : {};
  const inactiveBorder = isHighContrast ? colors.borderInteractive : isDark ? colors.borderSubtle : colors.divider;
  const inactiveBg = isHighContrast || reduceTransparency || isDark ? colors.bgSubtle : 'rgba(255, 255, 255, 0.62)';

  return (
    <Pressable
      testID={`p17-tab-${id}`}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      {...ariaSelected}
      onFocus={onFocus}
      onBlur={onBlur}
      onPress={onPress}
      style={[
        styles.tab,
        {
          borderColor: selected ? (isHighContrast ? colors.borderInteractive : colors.accentIcon) : inactiveBorder,
          backgroundColor: selected ? (isHighContrast ? colors.accentBg : colors.bgAccentSoft) : inactiveBg,
          borderWidth: selected ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
        },
        getWebFocusRingStyle(focused, colors.focusRing),
      ]}
    >
      <Text style={[typography.bodyDense, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

function NotificationCard({
  notification,
  onMarkAsRead,
}: {
  readonly notification: BuyerNotification;
  readonly onMarkAsRead: (id: string) => void;
}): React.JSX.Element {
  const { colors, typography, isHighContrast } = useTheme();
  const isUnread = !notification.isRead;

  return (
    <SurfaceCard testID={`p17-notice-${notification.id}`} contentStyle={styles.notice}>
      <View
        style={[
          styles.noticeIcon,
          { backgroundColor: isUnread ? colors.bgAccentSoft : colors.bgSubtle },
        ]}
      >
        <BuyerIcon
          name={notification.category === 'order' ? 'truck' : notification.category === 'reservation' ? 'bookmark-check' : 'info'}
          size={19}
          color={isUnread ? colors.accentIcon : colors.textSecondary}
        />
      </View>

      <View style={styles.noticeCopy}>
        <View style={styles.noticeTitleRow}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: isUnread ? '700' : '500', flex: 1 }]}>
            {notification.title}
          </Text>
          <View style={styles.statusTag}>
            {isUnread ? (
              <View style={[styles.unreadDot, { backgroundColor: isHighContrast ? colors.accentIcon : colors.accentBg }]} />
            ) : null}
            <Text
              accessibilityLabel={isUnread ? 'No leída' : 'Leída'}
              style={[typography.micro, { color: isUnread ? colors.accentText : colors.textSecondary, fontWeight: isUnread ? '600' : '400' }]}
            >
              {isUnread ? 'No leída' : 'Leída'}
            </Text>
          </View>
        </View>

        <Text style={[typography.micro, { color: colors.textSecondary }]}>{notification.message}</Text>

        <View style={styles.metaFooter}>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            {formatDate(notification.createdAtIso)}
          </Text>
          {isUnread ? (
            <Button
              testID={`p17-mark-read-${notification.id}`}
              variant="ghost"
              label="Marcar como leída"
              onPress={() => onMarkAsRead(notification.id)}
              textStyle={[typography.micro, { color: colors.accentText, fontWeight: '600' }]}
              style={styles.markReadBtn}
            />
          ) : null}
        </View>
      </View>
    </SurfaceCard>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeZone: 'America/Bogota' }).format(new Date(value));
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: RADII.pill, paddingHorizontal: 12 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: SPACING[4] },
  noticeIcon: { width: 38, height: 38, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  noticeCopy: { flex: 1, minWidth: 0, gap: 6 },
  noticeTitleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  statusTag: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0 },
  unreadDot: { width: 8, height: 8, borderRadius: RADII.pill },
  metaFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 2 },
  markReadBtn: { paddingHorizontal: 8, paddingVertical: 6 },
});
