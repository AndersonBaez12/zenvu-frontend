import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CompanyIdentity, CompanyStatusBadge, PressableRow } from '../../components/admin/AdminListParts';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { PageHeading } from '../../components/ui/FormParts';
import { ListCard, StatusPill } from '../../components/ui/ListParts';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { AdminCompany, AdminCompanyStatus, AdminOverview } from '../../types/admin';
import type { UiAsyncState } from '../../types/ui';

export interface P50AdminDashboardScreenProps {
  readonly uiState: UiAsyncState;
  readonly overview: AdminOverview;
  readonly companies: readonly AdminCompany[];
  readonly onSetStatus: (companyId: string, status: AdminCompanyStatus) => void;
  readonly onOpenCompanies: () => void;
  readonly onOpenUsers: () => void;
  readonly onOpenAlerts: () => void;
  readonly onOpenLog: () => void;
  readonly onSignOut: () => void;
  readonly onRetry: () => void;
  /** Devoluciones objetadas que esperan decisión. */
  readonly openReturns?: number;
  readonly onOpenReturns?: () => void;
  readonly onOpenCoupons?: () => void;
  readonly onOpenAccount?: () => void;
  readonly onOpenNotifications?: () => void;
  readonly unreadNotifications?: number;
  readonly onOpenBot?: () => void;
}

export function P50AdminDashboardScreen({ uiState, overview, companies, onSetStatus, onOpenCompanies, onOpenUsers, onOpenAlerts, onOpenLog, onSignOut, onRetry, openReturns = 0, onOpenReturns, onOpenCoupons, onOpenAccount, onOpenNotifications, unreadNotifications = 0, onOpenBot }: P50AdminDashboardScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [rejecting, setRejecting] = useState<AdminCompany | null>(null);

  const link = (testID: string, title: string, detail: string, onPress: () => void): React.JSX.Element => (
    <PressableRow testID={testID} accessibilityLabel={`${title}. ${detail}`} onPress={onPress}>
      <View style={styles.copy}>
        <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text>
      </View>
      <Icon name="chevron-right" size={17} color={colors.textSecondary} />
    </PressableRow>
  );

  if (uiState === 'loading') {
    return <View testID="p50-loading" style={styles.content}><Skeleton height={140} /><Skeleton height={260} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p50-error" title="No pudimos cargar el panel" message="Intenta cargarlo otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const pending = companies.filter((item) => item.status === 'pending');
  const subtitle = pending.length === 0
    ? 'No hay empresas esperando respuesta.'
    : pending.length === 1 ? 'Hay 1 empresa esperando respuesta.' : `Hay ${pending.length} empresas esperando respuesta.`;
  const stats = [
    { id: 'companies', label: 'Empresas activas', detail: 'Ver todas', value: overview.activeCompanies, onPress: onOpenCompanies },
    { id: 'users', label: 'Usuarios registrados', detail: 'Compradores y vendedores', value: overview.users, onPress: onOpenUsers },
    { id: 'alerts', label: 'Alertas', detail: 'Necesitan revisión', value: overview.alerts, onPress: onOpenAlerts },
    { id: 'log', label: 'Operaciones críticas', detail: 'Últimas 24 horas', value: overview.criticalOperations, onPress: onOpenLog },
  ];

  return (
    <View testID="p50-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p50-offline" message="Sin conexión. Mostrando los últimos datos." onRetry={onRetry} /> : null}
      <PageHeading title="Control global" subtitle={subtitle} />

      {onOpenReturns ? (
        <ListCard>
          <PressableRow testID="p50-open-returns" accessibilityLabel={`Devoluciones objetadas: ${openReturns}`} onPress={onOpenReturns}>
            <View style={styles.copy}>
              <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>Devoluciones objetadas</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>La tienda y el comprador no están de acuerdo</Text>
            </View>
            {openReturns > 0 ? <StatusPill label={String(openReturns)} tone="warn" /> : null}
            <Icon name="chevron-right" size={17} color={colors.textSecondary} />
          </PressableRow>
          {onOpenNotifications ? link('p50-open-notifications', 'Notificaciones', unreadNotifications > 0 ? `${unreadNotifications} sin leer` : 'Todo leído', onOpenNotifications) : null}
          {onOpenBot ? link('p50-open-bot', 'Bot de ayuda', 'Canales de soporte y ventas', onOpenBot) : null}
          {onOpenCoupons ? link('p50-open-coupons', 'Cupones de la plataforma', 'Sirven en cualquier tienda', onOpenCoupons) : null}
          {onOpenAccount ? link('p50-open-account', 'Mis datos', 'Tu nombre, correo y teléfono', onOpenAccount) : null}
        </ListCard>
      ) : null}

      {pending.map((company) => (
        <SurfaceCard key={company.id} borderRadius={RADII.card} contentStyle={styles.card}>
          <View testID={`p50-pending-${company.id}`} style={styles.identity}>
            <CompanyIdentity company={company} />
            <CompanyStatusBadge status={company.status} />
          </View>
          <View style={styles.actions}>
            <Button testID={`p50-reject-${company.id}`} variant="secondary" label="Rechazar" accessibilityLabel={`Rechazar ${company.name}`} disabled={offline} onPress={() => setRejecting(company)} style={styles.action} />
            <Button testID={`p50-approve-${company.id}`} label="Aprobar" accessibilityLabel={`Aprobar ${company.name}`} disabled={offline} onPress={() => onSetStatus(company.id, 'active')} style={styles.action} />
          </View>
        </SurfaceCard>
      ))}

      <Text accessibilityRole="header" aria-level={2} style={[typography.sectionTitle, { color: colors.textPrimary }]}>La plataforma</Text>
      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.list}>
        {stats.map((stat, index) => {
          const body = (
            <>
              <View style={styles.copy}>
                <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{stat.label}</Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>{stat.detail}</Text>
              </View>
              <Text style={[typography.sectionTitle, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{stat.value.toLocaleString('es-CO')}</Text>
            </>
          );
          return (
            <View key={stat.label} style={index < stats.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null}>
              <PressableRow testID={`p50-open-${stat.id}`} accessibilityLabel={`${stat.label}: ${stat.value}. ${stat.detail}`} onPress={stat.onPress}>
                {body}
                <Icon name="chevron-right" size={17} color={colors.textSecondary} />
              </PressableRow>
            </View>
          );
        })}
      </SurfaceCard>

      <Button testID="p50-signout" variant="ghost" fullWidth label="Cerrar sesión" onPress={onSignOut} textStyle={{ color: colors.statusDanger }} />

      <AccessibleModal testID="p50-reject-sheet" visible={rejecting !== null} placement="sheet" title={`¿Rechazar ${rejecting?.name ?? ''}?`} onClose={() => setRejecting(null)}>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>No podrá vender en ZENVU. Esta decisión no se puede deshacer.</Text>
        <Button testID="p50-reject-confirm" fullWidth label="Rechazar empresa" onPress={() => { if (rejecting) onSetStatus(rejecting.id, 'rejected'); setRejecting(null); }} />
        <Button variant="ghost" fullWidth label="Volver" onPress={() => setRejecting(null)} />
      </AccessibleModal>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', gap: SPACING[3] },
  card: { padding: 14, gap: 12 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[1] },
  action: { flexGrow: 1 },
  list: { paddingHorizontal: 16, paddingVertical: 4 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  semibold: { fontWeight: '600' },
});
