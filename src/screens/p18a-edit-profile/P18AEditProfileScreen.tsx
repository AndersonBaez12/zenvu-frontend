import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthIcon } from '../../components/auth';
import {
  BuyerAfterSalesFrame,
  BuyerAfterSalesStatePanel,
  BuyerIcon,
  HelpAndPrivacyModal,
} from '../../components/buyer';
import { Icon } from '../../components/icons/Icons';
import { Button } from '../../components/ui/Button';
import { GlassTextField } from '../../components/ui/GlassTextField';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { MOCK_BUYER_PQRS_REFERENCE } from '../../data/buyerAfterSalesMock';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { BuyerProfileDetails } from '../../types/buyer';
import type { P18AEditProfileScreenProps } from '../../types/navigation';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function P18AEditProfileScreen({
  uiState,
  errorInfo,
  profile,
  cartSummary,
  onSave,
  onCancel,
  onNavigateBuyer,
  onOpenCart,
  onSelectDockTab,
  onRetry,
}: P18AEditProfileScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [draft, setDraft] = useState<BuyerProfileDetails>(profile);
  const [attempted, setAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [helpPrivacyOpen, setHelpPrivacyOpen] = useState(false);

  useEffect(() => setDraft(profile), [profile]);
  const errors = {
    fullName: draft.fullName.trim().length >= 3 ? null : 'Escribe tu nombre completo.',
    email: EMAIL_PATTERN.test(draft.email.trim()) ? null : 'Escribe un correo válido.',
    phone: draft.phone.replace(/\D/g, '').length >= 10 ? null : 'Escribe un teléfono válido.',
  } as const;
  const valid = Object.values(errors).every((error) => error === null);

  const update = (key: keyof BuyerProfileDetails, value: string): void => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaveError(null);
  };
  const save = async (): Promise<void> => {
    setAttempted(true);
    if (!valid || isSubmitting || uiState === 'offline') return;
    setIsSubmitting(true);
    setSaveError(null);
    try {
      const saved = await onSave({
        fullName: draft.fullName.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
      });
      if (!saved) setSaveError('No pudimos validar los cambios. Revísalos e inténtalo de nuevo.');
    } catch {
      setSaveError('No pudimos guardar los cambios. Inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <BuyerAfterSalesFrame
        testID="p18a"
        cartSummary={cartSummary}
        activeDockTab="profile"
        onNavigateBuyer={onNavigateBuyer}
        onOpenCart={onOpenCart}
        onSelectDockTab={onSelectDockTab}
      >
        <View style={styles.content}>
          <View style={styles.heading}>
            <Text testID="p18a-heading" role="heading" aria-level={1} accessibilityRole="header" style={[typography.pageTitle, { color: colors.textPrimary }]}>
              Editar datos personales
            </Text>
            <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
              Actualiza tu nombre, correo y teléfono.
            </Text>
          </View>

          <BuyerAfterSalesStatePanel
            state={uiState}
            errorInfo={errorInfo}
            emptyTitle="No pudimos cargar tus datos"
            emptyDescription="Vuelve al perfil e inténtalo de nuevo."
            onRetry={onRetry}
            testID="p18a"
          />

          {uiState === 'ideal' || uiState === 'offline' ? (
            <SurfaceCard testID="p18a-form" contentStyle={styles.form}>
              <GlassTextField
                testID="p18a-name"
                label="Nombre completo"
                value={draft.fullName}
                onChangeText={(value) => update('fullName', value)}
                autoComplete="name"
                returnKeyType="next"
                inputBoxStyle={styles.field52}
                error={attempted ? errors.fullName : null}
                errorTestID="p18a-name-error"
                ariaInvalid={Boolean(attempted && errors.fullName)}
                ariaDescribedBy={attempted && errors.fullName ? 'p18a-name-error' : undefined}
                leadingIcon={(focused) => <AuthIcon name="user" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />}
              />

              <GlassTextField
                testID="p18a-email"
                label="Correo electrónico"
                value={draft.email}
                onChangeText={(value) => update('email', value)}
                autoComplete="email"
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="next"
                inputBoxStyle={styles.field52}
                error={attempted ? errors.email : null}
                errorTestID="p18a-email-error"
                ariaInvalid={Boolean(attempted && errors.email)}
                ariaDescribedBy={attempted && errors.email ? 'p18a-email-error' : undefined}
                leadingIcon={!responsive.isCompact ? (focused) => <AuthIcon name="mail" size={18} color={focused ? colors.accentIcon : colors.textSecondary} /> : undefined}
              />

              <GlassTextField
                testID="p18a-phone"
                label="Teléfono"
                value={draft.phone}
                onChangeText={(value) => update('phone', value)}
                autoComplete="tel"
                keyboardType="phone-pad"
                returnKeyType="done"
                inputBoxStyle={styles.field52}
                error={attempted ? errors.phone : null}
                errorTestID="p18a-phone-error"
                ariaInvalid={Boolean(attempted && errors.phone)}
                ariaDescribedBy={attempted && errors.phone ? 'p18a-phone-error' : undefined}
                leadingIcon={(focused) => <BuyerIcon name="phone" size={18} color={focused ? colors.accentIcon : colors.textSecondary} />}
              />

              <Pressable
                testID="p18a-help-privacy-trigger"
                accessibilityRole="button"
                accessibilityLabel="Centro de ayuda y privacidad"
                onPress={() => setHelpPrivacyOpen(true)}
                style={({ pressed }) => [styles.privacyLink, { opacity: pressed ? 0.72 : 1 }]}
              >
                <Text style={[typography.micro, { color: colors.accentText, fontWeight: '600' }]}>
                  Centro de ayuda y privacidad
                </Text>
                <Icon name="chevron-right" size={15} color={colors.accentText} />
              </Pressable>

              {attempted && !valid ? (
                <Text testID="p18a-form-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                  Corrige los campos indicados antes de guardar.
                </Text>
              ) : null}
              {saveError ? (
                <Text testID="p18a-save-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                  {saveError}
                </Text>
              ) : null}
              {uiState === 'offline' ? (
                <Button variant="secondary" label="Reintentar conexión" onPress={onRetry} />
              ) : null}

              <View style={styles.actions}>
                <Button variant="secondary" label="Cancelar" disabled={isSubmitting} onPress={onCancel} style={styles.action} />
                <Button
                  testID="p18a-save"
                  label="Guardar cambios"
                  isSubmitting={isSubmitting}
                  disabled={isSubmitting || uiState === 'offline'}
                  onPress={() => void save()}
                  style={styles.action}
                />
              </View>
            </SurfaceCard>
          ) : null}
        </View>
      </BuyerAfterSalesFrame>

      <HelpAndPrivacyModal
        visible={helpPrivacyOpen}
        onClose={() => setHelpPrivacyOpen(false)}
        activeCaseReference={MOCK_BUYER_PQRS_REFERENCE}
        testID="p18a-help-privacy-modal"
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING[4] },
  heading: { gap: 5 },
  form: { gap: 14, padding: SPACING[4] },
  field52: { minHeight: 52 },
  privacyLink: {
    minHeight: 44,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  action: { flex: 1, minWidth: 140, minHeight: 48 },
});
