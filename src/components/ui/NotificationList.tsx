import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AppNotification } from '../../types/notification';
import type { UiAsyncState } from '../../types/ui';
import { eventDayLabel, eventTimeLabel } from '../../utils/adminDates';
import { FlashWhen } from './Effects';
import { PageHeading } from './FormParts';
import { ListCard, PressableRow, StatusPill, TextAction } from './ListParts';
import { EmptyState, ErrorState, OfflineBanner, Skeleton } from './States';

export interface NotificationListProps {
  readonly testID: string;
  readonly uiState: UiAsyncState;
  readonly notifications: readonly AppNotification[];
  readonly now: Date;
  readonly onMarkRead: (id: string) => void;
  readonly onMarkAll: () => void;
  readonly onRetry: () => void;
}

export function NotificationList({ testID, uiState, notifications, now, onMarkRead, onMarkAll, onRetry }: NotificationListProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  if (uiState === 'loading') return <View testID={`${testID}-loading`} style={styles.content}><Skeleton height={52} /><Skeleton height={220} /></View>;
  if (uiState === 'error') return <ErrorState testID={`${testID}-error`} title="No pudimos cargar tus avisos" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  if (uiState === 'empty' || notifications.length === 0) return <EmptyState testID={`${testID}-empty`} title="No tienes avisos" description="Aquí verás lo que necesite tu atención." icon="sparkle" actionLabel="Actualizar" onAction={onRetry} />;

  const unread = notifications.filter((item) => !item.isRead).length;
  return (
    <View testID={`${testID}-content`} style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID={`${testID}-offline`} message="Sin conexión. Mostrando lo guardado." onRetry={onRetry} /> : null}
      <PageHeading title="Notificaciones" subtitle={unread === 0 ? 'Todo leído.' : unread === 1 ? '1 sin leer.' : `${unread} sin leer.`} />
      {unread > 0 ? <TextAction testID={`${testID}-all`} label="Marcar todas como leídas" onPress={onMarkAll} /> : null}
      <ListCard>
        {notifications.map((item) => (
          <PressableRow key={item.id} testID={`${testID}-item-${item.id}`} accessibilityLabel={`${item.isRead ? '' : 'Sin leer. '}${item.title}. ${item.message}`} onPress={() => onMarkRead(item.id)}>
            <View style={styles.copy}>
              <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: item.isRead ? '500' : '700' }]}>{item.title}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.message}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{eventDayLabel(item.createdAtIso, now)} · {eventTimeLabel(item.createdAtIso)}</Text>
            </View>
            {item.isRead ? null : <StatusPill label="Nueva" tone="ok" />}
            <FlashWhen active={item.isRead} borderRadius={RADII.md} />
          </PressableRow>
        ))}
      </ListCard>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  copy: { flex: 1, minWidth: 0, gap: 2 },
});
