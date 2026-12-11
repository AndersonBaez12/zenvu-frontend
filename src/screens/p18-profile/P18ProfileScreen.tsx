import { AssistantSheet } from '../../components/ui/AssistantSheet';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthIcon } from '../../components/auth';
import {
  BuyerAfterSalesFrame,
  BuyerAfterSalesStatePanel,
  HelpAndPrivacyModal,
} from '../../components/buyer';
import { BuyerIcon, type BuyerIconName } from '../../components/buyer/BuyerIcons';
import { Icon } from '../../components/icons/Icons';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ProgressFill } from '../../components/ui/Reveal';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { MOCK_BUYER_PQRS_REFERENCE } from '../../data/buyerAfterSalesMock';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { P18ProfileScreenProps } from '../../types/navigation';

interface AccountRowItem {
  readonly id: string;
  readonly testID: string;
  readonly label: string;
  readonly detail: string;
  readonly icon: 'user' | 'shield' | BuyerIconName;
  readonly action: () => void;
}

export function P18ProfileScreen({
  uiState,
  errorInfo,
  profile,
  scoring,
  orderCount,
  favoritesCount,
  reservationCount,
  cartSummary,
  onEditProfile,
  onOpenAddresses,
  onSignOut,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P18ProfileScreenProps): React.JSX.Element {
  const { colors, typography, components, isHighContrast, accessibility } = useTheme();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [helpPrivacyOpen, setHelpPrivacyOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [focusedRow, setFocusedRow] = useState<string | null>(null);
  const initials = profile.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('');

  const kpis = [
    { label: 'Pedidos', value: String(orderCount) },
    { label: 'Favoritos', value: String(favoritesCount) },
    { label: 'Reservas', value: String(reservationCount) },
  ] as const;

  const accountRows: readonly AccountRowItem[] = [
    {
      id: 'edit-profile',
      testID: 'p18-action-edit-profile',
      label: 'Editar datos personales',
      detail: 'Nombre, correo y teléfono',
      icon: 'user',
      action: onEditProfile,
    },
    ...(onOpenAddresses ? [{
      id: 'addresses',
      testID: 'p18-action-addresses',
      label: 'Mis direcciones',
      detail: 'A dónde enviamos tus pedidos',
      icon: 'map-pin',
      action: onOpenAddresses,
    } as const] : []),
    {
      id: 'orders',
      testID: 'p18-action-orders',
      label: 'Pedidos y reservas',
      detail: `${orderCount} pedidos · ${reservationCount} reservas`,
      icon: 'truck',
      action: () => onNavigateBuyer('orders'),
    },
    {
      id: 'assistant',
      testID: 'p18-assistant',
      label: 'Asistente ZENVU',
      detail: 'Dudas sobre compras y pedidos',
      icon: 'shield',
      action: () => setAssistantOpen(true),
    },
    {
      id: 'help-privacy',
      testID: 'p18-help-privacy-trigger',
      label: 'Centro de ayuda y privacidad',
      detail: 'Tus datos, solicitudes y garantías',
      icon: 'shield',
      action: () => setHelpPrivacyOpen(true),
    },
  ];

  const renderRowIcon = (icon: AccountRowItem['icon']): React.JSX.Element => {
    if (icon === 'user') return <AuthIcon name="user" size={18} color={colors.accentIcon} />;
    if (icon === 'shield') return <Icon name="shield" size={18} color={colors.accentIcon} />;
    return <BuyerIcon name={icon} size={18} color={colors.accentIcon} />;
  };

  return (
    <>
      <AssistantSheet visible={assistantOpen} isGuest={false} onClose={() => setAssistantOpen(false)} />
      <BuyerAfterSalesFrame
        testID="p18"
        cartSummary={cartSummary}
        activeDockTab="profile"
        onNavigateBuyer={onNavigateBuyer}
        onOpenCart={onOpenCart}
        onSelectDockTab={onSelectDockTab}
      >
        <View style={styles.content}>
          <Text testID="p18-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
            Mi perfil
          </Text>
          <BuyerAfterSalesStatePanel
            state={uiState}
            errorInfo={errorInfo}
            emptyTitle="No pudimos cargar tu perfil"
            emptyDescription="Intenta de nuevo en un momento."
            onRetry={onRetry}
            testID="p18"
          />

          {uiState === 'ideal' ? (
            <>
              <SurfaceCard testID="p18-profile-card" contentStyle={styles.profileCard}>
                <View
                  style={[
                    styles.avatar,
                    {
                      backgroundColor: colors.bgAccentSoft,
                      borderColor: isHighContrast ? colors.borderInteractive : colors.accentIcon,
                      borderWidth: isHighContrast ? 2 : 1.5,
                    },
                  ]}
                >
                  <Text accessibilityLabel={`Iniciales ${initials}`} style={[typography.sectionTitle, { color: colors.accentText }]}>
                    {initials}
                  </Text>
                </View>
                <View style={styles.profileCopy}>
                  <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                    {profile.fullName}
                  </Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>{profile.email}</Text>
                  <Text style={[typography.micro, { color: colors.accentText, fontWeight: '600' }]}>
                    Perfil de comprador
                  </Text>
                </View>
                <Button testID="p18-edit-profile" variant="secondary" label="Editar perfil" onPress={onEditProfile} />
              </SurfaceCard>

              <SurfaceCard testID="p18-scoring" contentStyle={styles.scoringCard}>
                <View style={styles.scoreHeading}>
                  <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                    Tu reputación
                  </Text>
                  <Text style={[typography.sectionTitle, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>
                    {scoring.score.toFixed(2)} / 5.00
                  </Text>
                </View>
                <Text style={[typography.micro, { color: colors.accentText, fontWeight: '600' }]}>{scoring.tierLabel}</Text>
                <View
                  accessibilityRole="progressbar"
                  accessibilityLabel="Tu reputación"
                  accessibilityValue={{ min: 0, max: 5, now: scoring.score }}
                  style={[styles.scoreTrack, { backgroundColor: colors.bgSubtle }]}
                >
                  <ProgressFill percent={(scoring.score / 5) * 100} style={[styles.scoreFill, { backgroundColor: colors.accentBg }]} />
                </View>

                <View style={[styles.kpis, accessibility.fontScaleMultiplier >= 1.5 ? styles.kpisWrap : null]}>
                  {kpis.map((item) => (
                    <View
                      key={item.label}
                      testID={`p18-kpi-${item.label.toLowerCase()}`}
                      style={[
                        styles.kpi,
                        {
                          backgroundColor: colors.bgSubtle,
                          borderColor: isHighContrast ? colors.borderInteractive : 'transparent',
                          borderWidth: isHighContrast ? components.borderWidth : 0,
                        },
                      ]}
                    >
                      <Text style={[typography.sectionTitle, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{item.value}</Text>
                      <Text numberOfLines={1} style={[typography.micro, { color: colors.textSecondary }]}>{item.label}</Text>
                    </View>
                  ))}
                </View>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  Se calcula con tus compras completadas y pagos a tiempo.
                </Text>
              </SurfaceCard>

              <SurfaceCard testID="p18-account-list" contentStyle={styles.accountListCard}>
                {accountRows.map((row, index) => (
                  <React.Fragment key={row.id}>
                    {index > 0 ? <View style={[styles.rowDivider, { backgroundColor: colors.divider }]} /> : null}
                    <Pressable
                      testID={row.testID}
                      accessibilityRole="button"
                      accessibilityLabel={`${row.label}. ${row.detail}`}
                      onPress={row.action}
                      onFocus={() => setFocusedRow(row.id)}
                      onBlur={() => setFocusedRow((current) => (current === row.id ? null : current))}
                      style={({ pressed }) => [
                        styles.accountRow,
                        { opacity: pressed ? 0.78 : 1 },
                        getWebFocusRingStyle(focusedRow === row.id, colors.focusRing),
                      ]}
                    >
                      <View style={styles.accountRowIcon}>{renderRowIcon(row.icon)}</View>
                      <View style={styles.accountRowCopy}>
                        <Text
                          numberOfLines={accessibility.fontScaleMultiplier >= 1.5 ? 2 : 1}
                          style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}
                        >
                          {row.label}
                        </Text>
                        <Text
                          numberOfLines={accessibility.fontScaleMultiplier >= 1.5 ? 2 : 1}
                          style={[typography.micro, { color: colors.textSecondary }]}
                        >
                          {row.detail}
                        </Text>
                      </View>
                      <Icon name="chevron-right" size={18} color={colors.textSecondary} />
                    </Pressable>
                  </React.Fragment>
                ))}
              </SurfaceCard>

              <View testID="p18-privacy-summary" style={styles.privacySummary}>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  Protegemos tus datos personales conforme a la Ley 1581 de 2012.
                </Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  Radicado {MOCK_BUYER_PQRS_REFERENCE}
                </Text>
              </View>

              <Button testID="p18-sign-out" variant="secondary" label="Cerrar sesión" onPress={() => setConfirmSignOut(true)} />
            </>
          ) : null}
        </View>
      </BuyerAfterSalesFrame>

      <HelpAndPrivacyModal
        visible={helpPrivacyOpen}
        onClose={() => setHelpPrivacyOpen(false)}
        activeCaseReference={MOCK_BUYER_PQRS_REFERENCE}
        testID="p18-help-privacy-modal"
      />

      <AccessibleModal
        visible={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        title="¿Cerrar sesión?"
        subtitle="Tendrás que volver a entrar con tu correo."
        placement="center"
        maxWidth={420}
        testID="p18-signout-dialog"
      >
        <View style={styles.dialogActions}>
          <Button variant="secondary" label="Seguir en mi cuenta" onPress={() => setConfirmSignOut(false)} style={styles.dialogButton} />
          <Button testID="p18-signout-confirm" label="Cerrar sesión" onPress={onSignOut} style={styles.dialogButton} />
        </View>
      </AccessibleModal>
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  profileCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14, padding: SPACING[4] },
  avatar: { width: 64, height: 64, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  profileCopy: { flex: 1, minWidth: 170, gap: 4 },
  scoringCard: { gap: 10, padding: SPACING[4] },
  scoreHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scoreTrack: { width: '100%', height: 8, borderRadius: RADII.pill, overflow: 'hidden' },
  scoreFill: { height: '100%', borderRadius: RADII.pill },
  kpis: { flexDirection: 'row', flexWrap: 'nowrap', gap: 8 },
  kpisWrap: { flexWrap: 'wrap' },
  kpi: { flex: 1, minWidth: 88, gap: 3, padding: 12, borderRadius: RADII.lg },
  accountListCard: { paddingVertical: 4, paddingHorizontal: 16 },
  accountRow: {
    minHeight: 56,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.md,
  },
  accountRowIcon: { width: 24, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  accountRowCopy: { flex: 1, minWidth: 0, gap: 2 },
  rowDivider: { height: 1, width: '100%' },
  privacySummary: { gap: 3, paddingHorizontal: 2 },
  dialogActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dialogButton: { flex: 1, minWidth: 145, minHeight: 48 },
});
