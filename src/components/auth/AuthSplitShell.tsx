import type { ReactNode } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import {
  getDuration,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_OFFSET,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';
import type { UiAsyncState, UiErrorInfo } from '../../types/ui';
import { ScreenContainer } from '../navigation/ScreenContainer';
import { AccessibilityPopover } from '../ui/AccessibilityPopover';
import { AuthDesktopLayout } from './AuthDesktopLayout';
import { AuthActionBar, AuthMobileLayout } from './AuthMobileSheet';
import { AuthShellHeader } from './AuthShellHeader';
import type {
  AuthSkeletonLayoutMode,
  AuthSkeletonVariant,
} from './AuthSkeleton';
import { AuthStateSlot, type AuthEmptyStateConfig } from './AuthStateSlot';

export type { AuthEmptyStateConfig } from './AuthStateSlot';
export type AuthMobileLayoutMode = AuthSkeletonLayoutMode;

export interface AuthSplitShellProps {
  readonly children: ReactNode;
  readonly uiState?: UiAsyncState;
  readonly mobileLayout?: AuthMobileLayoutMode;
  readonly headerTitle?: string;
  readonly showBrandInMobileHeader?: boolean;
  readonly brandLockupVariant?: 'hero' | 'compact';
  readonly mobileHeroHeader?: ReactNode;
  readonly mobileHeroExtra?: ReactNode;
  /** Vitrina móvil: ocupa el alto libre entre el titular y el mostrador */
  readonly mobileStage?: ReactNode;
  /** Móvil sin vitrina ni mostrador: el contenido va directo sobre el lienzo (ideal/offline) */
  readonly mobileCanvas?: boolean;
  /** Contenido de la barra de acción fija bajo el scroll (solo móvil) */
  readonly mobileActionBar?: ReactNode;
  /** Al cambiar (p. ej. paso del registro) el scroll móvil vuelve arriba */
  readonly scrollResetKey?: string | number;
  readonly mobileFooterSlot?: ReactNode;
  readonly mobileSheetContentGap?: number;
  readonly backLabel?: string;
  readonly onBack: () => void;
  readonly cardTitle?: string;
  readonly cardSubtitle?: string;
  readonly editorialTitle?: string;
  readonly editorialSubtitle?: string;
  readonly skeletonVariant?: AuthSkeletonVariant;
  readonly emptyState?: AuthEmptyStateConfig;
  readonly errorInfo?: UiErrorInfo;
  readonly onRetry?: () => void;
  readonly secondaryErrorLabel?: string;
  readonly onSecondaryErrorAction?: () => void;
  readonly offlineMessage?: string;
  readonly compactDesktopCard?: boolean;
  readonly cardContentStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/**
 * Marco editorial unificado Auth (`P03`, `P03A`, `P03B`, `P04`, `P04B`):
 * - Móvil (`< 768px`): `AuthMobileLayout` (titular, vitrina y mostrador) + barra de acción fija.
 * - Tablet/Desktop (`>= 768px`): `AuthDesktopLayout` (`<= 100dvh`, 0 BottomDock).
 */
export function AuthSplitShell({
  children,
  uiState = 'ideal',
  mobileLayout = 'anchored-sheet',
  headerTitle = 'Entrar',
  showBrandInMobileHeader = false,
  brandLockupVariant = 'compact',
  mobileHeroHeader,
  mobileHeroExtra,
  mobileStage,
  mobileCanvas = false,
  mobileActionBar,
  scrollResetKey,
  mobileFooterSlot,
  mobileSheetContentGap = 16,
  backLabel = 'Volver',
  onBack,
  cardTitle,
  cardSubtitle,
  editorialTitle,
  editorialSubtitle,
  skeletonVariant = 'login',
  emptyState,
  errorInfo,
  onRetry,
  secondaryErrorLabel,
  onSecondaryErrorAction,
  offlineMessage = 'Sin conexión. Conéctate para continuar.',
  compactDesktopCard = false,
  cardContentStyle,
  testID = 'auth-split-shell',
}: AuthSplitShellProps): React.JSX.Element {
  const { colors, typography, reduceMotion } = useTheme();
  const responsive = useResponsive();
  const [a11yOpen, setA11yOpen] = useState<boolean>(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [scrollResetKey]);

  const isSplitDesktop = responsive.width >= 1024;
  const isMobileLayout = responsive.isMobileLayout;

  const initialEnterY = isMobileLayout
    ? MOTION_OFFSET.authSheetEnterY
    : MOTION_OFFSET.cardEnterY;

  const entryOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const entryTranslateY = useRef(
    new Animated.Value(reduceMotion ? 0 : initialEnterY),
  ).current;

  useEffect(() => {
    if (reduceMotion) {
      entryOpacity.setValue(1);
      entryTranslateY.setValue(0);
      return undefined;
    }

    const duration = getDuration(
      isMobileLayout ? MOTION_DURATION.authCover : MOTION_DURATION.normal,
      reduceMotion,
    );
    const cfg = {
      duration,
      easing: MOTION_EASING.easeOutQuint,
      useNativeDriver: NATIVE_DRIVER,
    };
    const anim = Animated.parallel([
      Animated.timing(entryOpacity, { toValue: 1, ...cfg }),
      Animated.timing(entryTranslateY, { toValue: 0, ...cfg }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [reduceMotion, isMobileLayout, entryOpacity, entryTranslateY]);

  const shellMaxWidth = responsive.width >= 1440 ? 1220 : 1160;
  const isNonIdealHeadingState =
    uiState === 'loading' || uiState === 'empty' || uiState === 'error';

  const stateSlotNode = isNonIdealHeadingState ? (
    <AuthStateSlot
      uiState={uiState}
      skeletonVariant={skeletonVariant}
      mobileLayout={mobileLayout}
      emptyState={emptyState}
      errorInfo={errorInfo}
      backLabel={backLabel}
      onBack={onBack}
      onRetry={onRetry}
      secondaryErrorLabel={secondaryErrorLabel}
      onSecondaryErrorAction={onSecondaryErrorAction}
      testID={testID}
    />
  ) : null;

  const fallbackHeadingNode = cardTitle ? (
    <View style={styles.headingWrap}>
      <Text
        testID={`${testID}-heading`}
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        style={[
          typography.pageTitle,
          {
            color: colors.textPrimary,
            fontSize: isMobileLayout
              ? responsive.isCompact
                ? 24
                : 28
              : isSplitDesktop
                ? 26
                : 24,
            lineHeight: isMobileLayout
              ? responsive.isCompact
                ? 29
                : 33
              : undefined,
            letterSpacing: isMobileLayout ? -0.7 : undefined,
          },
        ]}
      >
        {cardTitle}
      </Text>
      {cardSubtitle ? (
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
          {cardSubtitle}
        </Text>
      ) : null}
    </View>
  ) : null;

  const actionBarNode =
    isMobileLayout && !isNonIdealHeadingState && mobileActionBar ? (
      <AuthActionBar testID={`${testID}-action-bar`}>{mobileActionBar}</AuthActionBar>
    ) : null;

  const bodyNode = isMobileLayout ? (
    <AuthMobileLayout
      uiState={uiState}
      brandLockupVariant={brandLockupVariant}
      showBrandInMobileHeader={showBrandInMobileHeader}
      sheetContentGap={mobileSheetContentGap}
      offlineMessage={offlineMessage}
      onRetry={onRetry}
      sheetOpacity={entryOpacity}
      sheetTranslateY={entryTranslateY}
      stateSlotNode={stateSlotNode}
      mobileHeroHeader={mobileHeroHeader ?? fallbackHeadingNode}
      mobileHeroExtra={mobileHeroExtra}
      mobileStage={mobileStage}
      canvas={mobileCanvas}
      mobileFooterSlot={mobileFooterSlot}
      cardContentStyle={cardContentStyle}
      hasActionBar={actionBarNode !== null}
      testID={testID}
    >
      {children}
    </AuthMobileLayout>
  ) : (
    <AuthDesktopLayout
      uiState={uiState}
      isSplitDesktop={isSplitDesktop}
      shellMaxWidth={shellMaxWidth}
      brandLockupVariant={brandLockupVariant}
      compactDesktopCard={compactDesktopCard}
      offlineMessage={offlineMessage}
      onRetry={onRetry}
      editorialTitle={editorialTitle}
      editorialSubtitle={editorialSubtitle}
      entryOpacity={entryOpacity}
      stateSlotNode={stateSlotNode}
      headingNode={fallbackHeadingNode}
      cardContentStyle={cardContentStyle}
      testID={testID}
    >
      {children}
    </AuthDesktopLayout>
  );

  const screen = (
    <ScreenContainer
      testID={testID}
      hasBottomDock={false}
      header={
        <AuthShellHeader
          backLabel={backLabel}
          shellMaxWidth={shellMaxWidth}
          showBrandInMobileHeader={showBrandInMobileHeader}
          canvas={mobileCanvas}
          onBack={onBack}
          onOpenA11y={() => setA11yOpen(true)}
          testID={testID}
        />
      }
      contentStyle={[
        isMobileLayout
          ? styles.mobileMainReset
          : responsive.fitDesktopViewport
            ? styles.mainContentDesktopFit
            : styles.mainContent,
      ]}
    >
      {isNonIdealHeadingState ? (
        <Text
          testID={`${testID}-state-heading`}
          role={Platform.OS === 'web' ? 'heading' : undefined}
          aria-level={Platform.OS === 'web' ? 1 : undefined}
          accessibilityRole="header"
          style={styles.srOnly}
        >
          {headerTitle}
        </Text>
      ) : null}

      {isSplitDesktop && responsive.fitDesktopViewport ? (
        <View style={styles.fitViewportWrap}>{bodyNode}</View>
      ) : (
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={
            isMobileLayout
              ? styles.mobileScrollContent
              : [
                  styles.scrollContent,
                  isSplitDesktop ? styles.scrollContentSplit : null,
                ]
          }
        >
          {bodyNode}
        </ScrollView>
      )}

      {actionBarNode}

      <AccessibilityPopover
        visible={a11yOpen}
        onClose={() => setA11yOpen(false)}
        testID={`${testID}-a11y-popover`}
      />
    </ScreenContainer>
  );

  if (!isMobileLayout) return screen;

  return (
    <KeyboardAvoidingView
      style={styles.scroll}
      behavior={Platform.OS === 'web' ? undefined : 'padding'}
    >
      {screen}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mobileMainReset: { paddingHorizontal: 0, paddingBottom: 0 },
  mainContent: { paddingBottom: 16 },
  mainContentDesktopFit: { paddingBottom: 12 },
  fitViewportWrap: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: { flex: 1 },
  mobileScrollContent: { flexGrow: 1, width: '100%' },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING[3],
  },
  scrollContentSplit: { paddingVertical: SPACING[4] },
  srOnly: {
    position: 'absolute',
    left: -9999,
    width: 1,
    height: 1,
    overflow: 'hidden',
  },
  headingWrap: { gap: 6 },
});
