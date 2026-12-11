import React from 'react';
import { NotificationList, type NotificationListProps } from '../../components/ui/NotificationList';

export type P41CompanyNotificationsScreenProps = Omit<NotificationListProps, 'testID'>;

export function P41CompanyNotificationsScreen(props: P41CompanyNotificationsScreenProps): React.JSX.Element {
  return <NotificationList testID="p41" {...props} />;
}
