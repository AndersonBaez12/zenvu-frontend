import { AssistantSheet } from '../../components/ui/AssistantSheet';
import { TextAction } from '../../components/ui/ListParts';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AuthGreeting,
  AuthSplitShell,
  Button,
  Icon,
} from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import type { P03AuthLandingScreenProps } from '../../types/navigation';
import { LandingContextBlocks } from './LandingContextBlocks';
import { TermsSummaryModal } from './TermsSummaryModal';

/**
 * P03 · Puerta de acceso (`src/screens/p03-auth-landing/`).
 * - Móvil (`< 768px`): saludo y tres puertas con su pregunta, directo sobre el lienzo.
 * - Desktop (`>= 1024px`): split asimétrico `56% / 44%` `<= 100dvh` con 0 BottomDock y 0 buscadores.
 */
export function P03AuthLandingScreen({
  uiState,
  errorInfo,
  activeSession,
  returnContextLabel,
  onContinueToLogin,
  onContinueToRegister,
  onContinueToRecovery,
  onContinueAsGuest,
  onSignOutPreview,
  onBack,
  onRetry,
}: P03AuthLandingScreenProps): React.JSX.Element {
  const { colors, typography, accessibility, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [termsOpen, setTermsOpen] = useState<boolean>(false);
  const [assistantOpen, setAssistantOpen] = useState<boolean>(false);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  const isSplitDesktop = responsive.width >= 1024;
  const isMobile = responsive.isMobileLayout;
  const isOffline = uiState === 'offline';
  const isShort = responsive.height < 700;
  // Vidrio claro del diseño móvil
  const mobileSecondary = isHighContrast
    ? null
    : { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle };

  const contextNodes = (
    <LandingContextBlocks
      returnContextLabel={returnContextLabel}
      activeSession={activeSession}
      onSignOutPreview={onSignOutPreview}
    />
  );

  const headingCopy = (
    <View style={styles.headingBlock}>
      <Text
        testID="p03-heading"
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        style={[
          typography.pageTitle,
          styles.leftHeading,
          {
            color: colors.textPrimary,
            fontSize: (isSplitDesktop ? 28 : 26) * accessibility.fontScaleMultiplier,
            lineHeight: (isSplitDesktop ? 34 : 32) * accessibility.fontScaleMultiplier,
          },
        ]}
      >
        Accede a ZENVU
      </Text>
      <Text
        style={[
          typography.bodyDense,
          {
            color: colors.textSecondary,
            fontSize: 15 * accessibility.fontScaleMultiplier,
            lineHeight: 22 * accessibility.fontScaleMultiplier,
          },
        ]}
      >
        Compra piezas seleccionadas o administra tu tienda.
      </Text>
      {contextNodes}
    </View>
  );

  const actionsBlock = (
    <View style={styles.actionsBlock}>
      <Button
        testID="p03-login-cta"
        variant="primary"
        fullWidth
        label="Iniciar sesión"
        disabled={isOffline}
        onPress={onContinueToLogin}
        animateTrailingArrowOnHover
        style={styles.primaryCta}
        trailingIcon={
          <Icon
            name="arrow-right"
            size={16}
            color={isOffline ? colors.textSecondary : colors.accentOnBg}
          />
        }
      />
      <Button
        testID="p03-register-cta"
        variant="secondary"
        fullWidth
        label="Crear cuenta"
        disabled={isOffline}
        onPress={() => onContinueToRegister()}
        style={styles.secondaryCta}
      />
    </View>
  );

  const footerLinksNode = (
    <View style={styles.footerLinks}>
      <View style={styles.secondaryLinksRow}>
        <Pressable
          testID="p03-recovery-cta"
          accessibilityRole="button"
          accessibilityLabel="Recuperar clave"
          accessibilityState={{ disabled: isOffline }}
          disabled={isOffline}
          onPress={onContinueToRecovery ?? onContinueToLogin}
          onFocus={() => setFocusedKey('recovery')}
          onBlur={() => setFocusedKey(null)}
          style={[
            styles.inlineHitbox,
            { opacity: isOffline ? 0.55 : 1 },
            getWebFocusRingStyle(focusedKey === 'recovery', colors.focusRing, {
              disabled: isOffline,
            }),
          ]}
        >
          <Text
            style={[
              typography.micro,
              styles.recoveryLabel,
              {
                fontSize: 13 * accessibility.fontScaleMultiplier,
                color: isOffline ? colors.textSecondary : colors.accentText,
                textDecorationLine: isHighContrast ? 'underline' : 'none',
              },
            ]}
          >
            Recuperar clave
          </Text>
        </Pressable>

        <Pressable
          testID="p03-guest-cta"
          accessibilityRole="button"
          accessibilityLabel="Explorar catálogo"
          onPress={onContinueAsGuest}
          onFocus={() => setFocusedKey('guest')}
          onBlur={() => setFocusedKey(null)}
          style={[
            styles.inlineHitbox,
            getWebFocusRingStyle(focusedKey === 'guest', colors.focusRing),
          ]}
        >
          <Text
            style={[
              typography.micro,
              styles.guestLabel,
              {
                fontSize: 13 * accessibility.fontScaleMultiplier,
                color: colors.textSecondary,
                textDecorationLine: isHighContrast ? 'underline' : 'none',
              },
            ]}
          >
            Explorar catálogo
          </Text>
        </Pressable>
      </View>

      <TextAction testID="p03-assistant" label="¿Dudas? Pregunta al asistente" onPress={() => setAssistantOpen(true)} />

      <Pressable
        testID="p03-terms-trigger"
        accessibilityRole="button"
        accessibilityLabel="Consultar términos y privacidad"
        onPress={() => setTermsOpen(true)}
        onFocus={() => setFocusedKey('terms')}
        onBlur={() => setFocusedKey(null)}
        style={[
          styles.termsHitbox,
          getWebFocusRingStyle(focusedKey === 'terms', colors.focusRing),
        ]}
      >
        <Text
          style={[
            typography.micro,
            styles.termsLabel,
            {
              fontSize: 12 * accessibility.fontScaleMultiplier,
              color: colors.textSecondary,
              textDecorationLine: isHighContrast ? 'underline' : 'none',
            },
          ]}
        >
          Términos y privacidad
        </Text>
      </Pressable>
    </View>
  );

  const mobileDoor = (
    question: string,
    testID: string,
    label: string,
    variant: 'primary' | 'secondary' | 'quiet',
    disabled: boolean,
    onPress: () => void,
  ) => (
    <View style={styles.door}>
      <Text
        style={[
          typography.bodyDense,
          styles.question,
          { color: colors.textSecondary, fontSize: 14 * accessibility.fontScaleMultiplier },
        ]}
      >
        {question}
      </Text>
      <Button
        testID={testID}
        variant={variant === 'primary' ? 'primary' : 'secondary'}
        fullWidth
        label={label}
        disabled={disabled}
        onPress={onPress}
        style={[
          styles.doorButton,
          variant === 'secondary' ? mobileSecondary : null,
          variant === 'quiet' && !isHighContrast
            ? { backgroundColor: 'transparent', borderColor: colors.divider }
            : null,
        ]}
        textStyle={[styles.doorLabel, { fontSize: 16 * accessibility.fontScaleMultiplier }]}
        trailingIcon={
          <Icon
            name="arrow-right"
            size={20}
            color={variant === 'primary' && !disabled ? colors.accentOnBg : colors.textSecondary}
          />
        }
      />
    </View>
  );

  const footerLink = (
    key: string,
    testID: string,
    label: string,
    text: string,
    color: string,
    disabled: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocusedKey(key)}
      onBlur={() => setFocusedKey(null)}
      style={[
        styles.inlineHitbox,
        { opacity: disabled ? 0.55 : 1 },
        getWebFocusRingStyle(focusedKey === key, colors.focusRing, { disabled }),
      ]}
    >
      <Text
        style={[
          typography.micro,
          {
            color,
            fontSize: 13 * accessibility.fontScaleMultiplier,
            fontWeight: key === 'recovery' ? '600' : '400',
            textDecorationLine: isHighContrast ? 'underline' : 'none',
          },
        ]}
      >
        {text}
      </Text>
    </Pressable>
  );

  const mobileBody = (
    <View style={styles.mobileBody}>
      <View style={[styles.mobileMain, isShort && styles.mobileMainShort]}>
        <View style={styles.greeting}>
          <AuthGreeting
            testID="p03-heading"
            size="welcome"
            line="Pasa, estás"
            lead="en tu "
            accent="casa"
            subtitle="Tecnología escogida para ti, y un lugar para tu tienda."
          />
          {contextNodes}
        </View>
        <View style={styles.doors}>
          {mobileDoor('¿Ya nos conocemos?', 'p03-login-cta', 'Iniciar sesión', 'primary', isOffline, onContinueToLogin)}
          {mobileDoor('¿Primera vez por aquí?', 'p03-register-cta', 'Crear cuenta', 'secondary', isOffline, () => onContinueToRegister())}
          {mobileDoor('¿Solo vienes a mirar?', 'p03-guest-cta', 'Explorar catálogo', 'quiet', false, onContinueAsGuest)}
        </View>
      </View>
      <TextAction testID="p03-assistant" label="¿Dudas? Pregunta al asistente" onPress={() => setAssistantOpen(true)} />
      <View style={[styles.mobileFooter, { borderTopColor: colors.divider }]}>
        {footerLink('recovery', 'p03-recovery-cta', 'Recuperar clave', 'Recuperar clave', isOffline ? colors.textSecondary : colors.accentText, isOffline, onContinueToRecovery ?? onContinueToLogin)}
        {footerLink('terms', 'p03-terms-trigger', 'Consultar términos y privacidad', 'Términos y privacidad', colors.textSecondary, false, () => setTermsOpen(true))}
      </View>
    </View>
  );

  return (
    <>
      <AuthSplitShell
        testID="p03-auth-landing-screen"
        uiState={uiState}
        mobileLayout="editorial-cover"
        showBrandInMobileHeader
        mobileCanvas
        headerTitle="Entrar"
        backLabel="Volver al inicio"
        onBack={onBack}
        onRetry={onRetry}
        skeletonVariant="landing"
        editorialTitle="Compra con calma o gestiona tu tienda"
        editorialSubtitle="Guarda favoritos, sigue tus pedidos o publica tu catálogo."
        emptyState={{
          title: 'No pudimos abrir el acceso',
          description: 'Intenta en un momento o sigue viendo el catálogo.',
          actionLabel: 'Volver al inicio',
          onAction: onContinueAsGuest,
        }}
        errorInfo={
          errorInfo ?? {
            title: 'No pudimos cargar esta pantalla',
            message: 'Revisa tu conexión e intenta otra vez.',
          }
        }
        offlineMessage="Sin conexión. Conéctate para entrar."
      >
        {isMobile ? (
          mobileBody
        ) : (
          <View style={styles.desktopBody}>
            {headingCopy}
            {actionsBlock}
            <View style={[styles.divider, { backgroundColor: colors.divider }]} />
            {footerLinksNode}
          </View>
        )}
      </AuthSplitShell>

      <AssistantSheet visible={assistantOpen} isGuest onClose={() => setAssistantOpen(false)} onLogin={onContinueToLogin} />
      <TermsSummaryModal visible={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  desktopBody: { gap: SPACING[4] },
  headingBlock: { width: '100%', gap: 8 },
  leftHeading: { letterSpacing: -0.8 },
  mobileBody: { flexGrow: 1, width: '100%' },
  // El alto sobrante se reparte arriba y abajo: saludo y puertas van juntos.
  mobileMain: { flexGrow: 1, justifyContent: 'center', gap: 36, paddingVertical: 16 },
  mobileMainShort: { gap: 20, paddingVertical: 8 },
  greeting: { paddingHorizontal: 8, gap: 12 },
  doors: { width: '100%', gap: 20 },
  door: { width: '100%', gap: 8 },
  question: { paddingLeft: 24 },
  doorButton: { minHeight: 56, alignItems: 'stretch', paddingHorizontal: 24 },
  doorLabel: { flex: 1, textAlign: 'left' },
  mobileFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  actionsBlock: { width: '100%', gap: 12 },
  primaryCta: { minHeight: 54 },
  secondaryCta: { minHeight: 52 },
  divider: { height: 1, width: '100%' },
  footerLinks: { width: '100%', gap: 2, paddingTop: 4 },
  secondaryLinksRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  inlineHitbox: {
    minHeight: TOUCH_TARGETS.min,
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: RADII.sm,
  },
  recoveryLabel: { fontWeight: '600' },
  guestLabel: { fontWeight: '500' },
  termsHitbox: {
    alignSelf: 'center',
    minHeight: TOUCH_TARGETS.min,
    minWidth: TOUCH_TARGETS.min,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: RADII.sm,
  },
  termsLabel: { textAlign: 'center' },
});
