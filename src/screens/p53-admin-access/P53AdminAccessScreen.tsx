import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventRow, LinkRow, RowCard } from '../../components/admin/AdminListParts';
import { PageHeading } from '../../components/ui/FormParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { AdminEvent } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { eventDayLabel, eventTimeLabel } from '../../utils/adminDates';

export interface P53AdminAccessScreenProps {
  readonly uiState: UiAsyncState;
  readonly userTotal: number;
  readonly roleTotal: number;
  readonly events: readonly AdminEvent[];
  readonly now: Date;
  readonly onOpenUsers: () => void;
  readonly onOpenRoles: () => void;
  readonly onRetry: () => void;
}

export function P53AdminAccessScreen({ uiState, userTotal, roleTotal, events, now, onOpenUsers, onOpenRoles, onRetry }: P53AdminAccessScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();

  if (uiState === 'loading') {
    return <View testID="p53-loading" style={styles.content}><Skeleton height={130} /><Skeleton height={190} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p53-error" title="No pudimos cargar los accesos" message="Intenta cargarlos otra vez." onRetry={onRetry} />;
  }

  const recent = events.filter((event) => event.category === 'security').slice(0, 3);

  return (
    <View testID="p53-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p53-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Control de acceso" subtitle="Quién entra a ZENVU y qué puede hacer." />
      <RowCard>
        <LinkRow testID="p53-open-users" title="Usuarios" detail="Buscar, crear o bloquear" value={userTotal.toLocaleString('es-CO')} onPress={onOpenUsers} />
        <LinkRow testID="p53-open-roles" title="Roles y permisos" detail="Qué puede hacer cada rol" value={String(roleTotal)} onPress={onOpenRoles} />
      </RowCard>
      <Text accessibilityRole="header" aria-level={2} style={[typography.sectionTitle, { color: colors.textPrimary }]}>Actividad reciente</Text>
      <RowCard>
        {recent.map((event) => {
          const day = eventDayLabel(event.atIso, now);
          return <EventRow key={event.id} event={event} time={day === 'Hoy' ? eventTimeLabel(event.atIso) : day} />;
        })}
      </RowCard>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
});
