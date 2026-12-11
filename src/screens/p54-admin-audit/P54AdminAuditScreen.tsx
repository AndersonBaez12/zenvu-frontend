import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventRow, LinkRow, RowCard } from '../../components/admin/AdminListParts';
import { PageHeading } from '../../components/ui/FormParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { AdminEvent, AdminSettings } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';
import { eventDayLabel, eventTimeLabel } from '../../utils/adminDates';

export interface P54AdminAuditScreenProps {
  readonly uiState: UiAsyncState;
  readonly settings: AdminSettings;
  readonly events: readonly AdminEvent[];
  readonly now: Date;
  readonly onOpenLog: () => void;
  readonly onOpenSettings: () => void;
  readonly onRetry: () => void;
}

export function P54AdminAuditScreen({ uiState, settings, events, now, onOpenLog, onOpenSettings, onRetry }: P54AdminAuditScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();

  if (uiState === 'loading') {
    return <View testID="p54-loading" style={styles.content}><Skeleton height={70} /><Skeleton height={260} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p54-error" title="No pudimos cargar la auditoría" message="Intenta cargarla otra vez." onRetry={onRetry} />;
  }

  const attention = events.filter((event) => event.level !== 'ok').slice(0, 3);

  return (
    <View testID="p54-content" style={styles.content}>
      {uiState === 'offline' ? <OfflineBanner testID="p54-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Auditoría" subtitle="Control técnico de la plataforma." />
      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.status}>
        <View style={[styles.dot, { backgroundColor: settings.maintenance ? colors.statusWarning : colors.statusSuccess }]} />
        <View testID="p54-status" style={styles.copy}>
          <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{settings.maintenance ? 'En mantenimiento' : 'La plataforma está en línea'}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{settings.maintenance ? 'Solo los administradores pueden entrar.' : 'Sin mantenimiento programado.'}</Text>
        </View>
      </SurfaceCard>
      <RowCard>
        <LinkRow testID="p54-open-log" title="Registro de actividad" detail="Seguridad y sistema" onPress={onOpenLog} />
        <LinkRow testID="p54-open-settings" title="Configuración global" detail="Mantenimiento, nombre y sesiones" onPress={onOpenSettings} />
      </RowCard>
      {attention.length > 0 ? (
        <>
          <Text accessibilityRole="header" aria-level={2} style={[typography.sectionTitle, { color: colors.textPrimary }]}>Para revisar</Text>
          <RowCard>
            {attention.map((event) => {
              const day = eventDayLabel(event.atIso, now);
              return <EventRow key={event.id} event={event} time={day === 'Hoy' ? eventTimeLabel(event.atIso) : day} />;
            })}
          </RowCard>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  status: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  dot: { width: 10, height: 10, borderRadius: RADII.pill, flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  semibold: { fontWeight: '600' },
});
