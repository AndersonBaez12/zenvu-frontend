import React from 'react';
import { NotificationList, type NotificationListProps } from '../../components/ui/NotificationList';

export type P58AdminNotificationsScreenProps = Omit<NotificationListProps, 'testID'>;

export function P58AdminNotificationsScreen(props: P58AdminNotificationsScreenProps): React.JSX.Element {
  return <NotificationList testID="p58" {...props} />;
}
