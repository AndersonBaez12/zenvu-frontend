import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthCheckbox, AuthIcon, Button, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import type { Ley1581Consents, RegistrationRole } from '../../../types/auth';
import { maskEmailAddress } from '../../../utils/authValidation';
import { CommercialTerms } from './CommercialTerms';
import type { Ley1581ModalTopic } from './Ley1581Modal';

export interface RegisterStepVerificationProps {
  readonly role: RegistrationRole;
  readonly fullName: string;
  readonly storeDraftName: string;
  readonly email: string;
  readonly consents: Ley1581Consents;
  readonly termsError: string | null;
  readonly dataError: string | null;
  readonly isSubmitting: boolean;
  readonly canSubmit: boolean;
  readonly onToggleConsent: (
    key: keyof Ley1581Consents,
    nextValue: boolean,
  ) => void;
  readonly onOpenLegalModal: (topic: Ley1581ModalTopic) => void;
  readonly onEditStepOne: () => void;
  readonly onSubmit: () => void;
  readonly commercialAccepted: boolean;
  readonly commercialError: string | null;
  readonly onToggleCommercial: (next: boolean) => void;
  /** Móvil: el resumen es la etiqueta grande y el CTA vive en la barra fija */
  readonly isMobile?: boolean;
}

export type RegisterSummaryLabelProps = Pick<
  RegisterStepVerificationProps,
  'role' | 'fullName' | 'storeDraftName' | 'email' | 'isSubmitting' | 'onEditStepOne'
>;

/** Etiqueta grande del paso 2 móvil: absorbe el alto libre sobre el mostrador */
export function RegisterSummaryLabel({
  role,
  fullName,
  storeDraftName,
  email,
  isSubmitting,
  onEditStepOne,
}: RegisterSummaryLabelProps): React.JSX.Element {
  const { colors, typography, accessibility, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const isSeller = role === 'seller';
  const scale = accessibility.fontScaleMultiplier;

  return (
    <View style={styles.labelSlot}>
    <View
      testID="p03b-step2-summary"
      style={[
        styles.label,
        responsive.height < 640 ? styles.labelShort : null,
        {
          backgroundColor: colors.bgSheetSolid,
          borderColor: isHighContrast ? colors.borderInteractive : 'transparent',
        },
      ]}
    >
      {responsive.height < 640 ? null : (
        <View aria-hidden style={[styles.labelHole, { backgroundColor: colors.bgCanvas }]} />
      )}
      <Text
        style={[
          typography.pageTitle,
          styles.centered,
          { color: colors.textPrimary, fontSize: 26 * scale, lineHeight: 32 * scale },
        ]}
      >
        {isSeller ? storeDraftName.trim() || fullName.trim() : fullName.trim()}
      </Text>
      <Text style={[typography.bodyDense, styles.centered, { color: colors.textPrimary }]}>
        {isSeller ? 'Tienda' : 'Comprador'}
      </Text>
      <Text style={[typography.bodyDense, styles.centered, { color: colors.textSecondary }]}>
        {maskEmailAddress(email)}
      </Text>
      {isSeller ? (
        <Text style={[typography.micro, styles.centered, { color: colors.textSecondary }]}>
          Tienda en revisión hasta que la aprobemos.
        </Text>
      ) : null}
      <Button
        testID="p03b-back-to-step1"
        variant="ghost"
        label="Editar datos"
        disabled={isSubmitting}
        onPress={onEditStepOne}
        textStyle={{ color: colors.accentText }}
      />
    </View>
    </View>
  );
}

/**
 * Paso 2 de P03B (`2 Confirmar`):
 * - Resumen limpio de cuenta y rol.
 * - 3 casillas desmarcadas por defecto sin jerga legal en pantalla principal.
 */
export function RegisterStepVerification({
  role,
  fullName,
  storeDraftName,
  email,
  consents,
  termsError,
  dataError,
  isSubmitting,
  canSubmit,
  onToggleConsent,
  onOpenLegalModal,
  onEditStepOne,
  onSubmit,
  isMobile = false,
  commercialAccepted,
  commercialError,
  onToggleCommercial,
}: RegisterStepVerificationProps): React.JSX.Element {
  const { colors, components, typography, isHighContrast } = useTheme();
  const isSeller = role === 'seller';
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : colors.divider;

  return (
    <View testID="p03b-step2-container" style={styles.root}>
      {isMobile ? null : (
      <View
        testID="p03b-step2-summary"
        style={[
          styles.summaryCard,
          {
            backgroundColor: colors.bgInput,
            borderColor: subtleBorder,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        <View style={styles.summaryTop}>
          <View style={styles.summaryLead}>
            {isSeller ? (
              <AuthIcon name="store" size={18} color={colors.accentIcon} />
            ) : (
              <Icon name="profile" size={18} color={colors.accentIcon} />
            )}
            <View style={styles.summaryTextWrap}>
              <Text
                style={[
                  typography.bodyDense,
                  { color: colors.textPrimary, fontWeight: '600' },
                ]}
              >
                {isSeller ? storeDraftName.trim() || fullName.trim() : fullName.trim()}
              </Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                {`${isSeller ? 'Tienda' : 'Comprador'} · ${maskEmailAddress(email)}`}
              </Text>
            </View>
          </View>

          <Button
            testID="p03b-back-to-step1"
            variant="ghost"
            label="Editar datos"
            disabled={isSubmitting}
            onPress={onEditStepOne}
            textStyle={[typography.micro, { color: colors.accentText }]}
            style={styles.editButton}
          />
        </View>

        {isSeller ? (
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Tienda en revisión hasta que la aprobemos.
          </Text>
        ) : null}
      </View>
      )}

      <View style={styles.consentsBlock}>
        <Text
          style={[
            typography.micro,
            styles.consentsHeading,
            { color: colors.textSecondary },
          ]}
        >
          Antes de crear tu cuenta
        </Text>

        <View
          testID="p03b-consents-card"
          style={[
            styles.consentsCard,
            isMobile
              ? styles.consentsFlat
              : {
                  backgroundColor: colors.bgInput,
                  borderColor: subtleBorder,
                  borderWidth: components.borderWidth,
                },
          ]}
        >
          <AuthCheckbox
            testID="p03b-consent-terms"
            checked={consents.termsAccepted}
            onChange={(next) => onToggleConsent('termsAccepted', next)}
            label="Acepto los términos de uso."
            actionLabel="Términos y privacidad"
            actionAccessibilityLabel="Abrir términos y privacidad"
            onActionPress={() => onOpenLegalModal('terms')}
            error={termsError}
            disabled={isSubmitting}
            required
          />

          <View style={[styles.consentDivider, { backgroundColor: colors.divider }]} />

          {isSeller ? (
            <>
              <AuthCheckbox
                testID="p03b-consent-commercial"
                checked={commercialAccepted}
                onChange={onToggleCommercial}
                label="Acepto los términos comerciales para vender en ZENVU."
                error={commercialError}
                disabled={isSubmitting}
                required
              />
              <CommercialTerms />
              <View style={[styles.consentDivider, { backgroundColor: colors.divider }]} />
            </>
          ) : null}

          <AuthCheckbox
            testID="p03b-consent-data"
            checked={consents.personalDataAccepted}
            onChange={(next) => onToggleConsent('personalDataAccepted', next)}
            label="Autorizo el uso de mis datos para operar mi cuenta."
            actionLabel="Privacidad"
            actionAccessibilityLabel="Abrir privacidad y datos personales"
            onActionPress={() => onOpenLegalModal('arco')}
            error={dataError}
            disabled={isSubmitting}
            required
          />

          <View style={[styles.consentDivider, { backgroundColor: colors.divider }]} />

          <AuthCheckbox
            testID="p03b-consent-marketing"
            checked={consents.marketingAccepted}
            onChange={(next) => onToggleConsent('marketingAccepted', next)}
            label="Recibir novedades y ofertas por correo (opcional)."
            disabled={isSubmitting}
          />
        </View>
      </View>

      {isMobile ? null : (
        <Button
          testID="p03b-submit-button"
          variant="primary"
          fullWidth
          label="Crear cuenta"
          isSubmitting={isSubmitting}
          disabled={!canSubmit}
          onPress={onSubmit}
          style={styles.submitCta}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: SPACING[3] },
  labelSlot: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  label: {
    flexGrow: 1,
    width: '100%',
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: SPACING[6],
    gap: 4,
  },
  labelShort: { borderRadius: 20, paddingVertical: 4, gap: 0 },
  labelHole: { position: 'absolute', top: 14, width: 14, height: 14, borderRadius: 7 },
  centered: { textAlign: 'center', maxWidth: '100%' },
  consentsFlat: { paddingHorizontal: 0 },
  summaryCard: {
    borderRadius: RADII.category,
    padding: 14,
    gap: SPACING[2],
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING[2],
    flexWrap: 'wrap',
  },
  summaryLead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2.5],
    flex: 1,
    minWidth: 160,
  },
  summaryTextWrap: { flex: 1, minWidth: 0, gap: 2 },
  editButton: { paddingHorizontal: 10 },
  consentsBlock: { width: '100%', gap: 6 },
  consentsHeading: { fontWeight: '600' },
  consentsCard: {
    width: '100%',
    borderRadius: RADII.category,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 2,
  },
  consentDivider: { height: 1, width: '100%', marginVertical: 2 },
  submitCta: { minHeight: 54 },
});
