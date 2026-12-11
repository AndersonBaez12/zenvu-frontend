import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { UiAsyncState } from '../../types/ui';
import { Icon } from '../icons/Icons';
import { OfflineBanner } from '../ui/States';
import { AuthBrandLockup } from './AuthBrandLockup';
import { AuthStage, useAuthStageRetirement } from './AuthStage';

export {
  AuthStateSlot,
  type AuthEmptyStateConfig,
  type AuthStateSlotProps,
} from './AuthStateSlot';

export interface AuthMobileSheetProps {
  readonly children: ReactNode;
  readonly footerSlot?: ReactNode;
  readonly contentGap?: number;
  readonly contentStyle?: StyleProp<ViewStyle>;
  /** `false` cuando hay vitrina: el mostrador toma su alto natural */
  readonly grow?: boolean;
  /** `true` cuando debajo hay barra de acción fija (esta reserva el safe area) */
  readonly hasActionBar?: boolean;
  readonly testID?: string;
}

interface WebSheetShadowStyle extends ViewStyle {
  readonly boxShadow?: string;
}

/**
 * El mostrador: hoja sólida `bgSheetSolid` anclada al borde inferior (`radiusTop: 32`).
 */
export function AuthMobileSheet({
  children,
  footerSlot,
  contentGap = 16,
  contentStyle,
  grow = true,
  hasActionBar = false,
  testID,
}: AuthMobileSheetProps): React.JSX.Element {
  const { colors, isDark, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();

  const webShadow: WebSheetShadowStyle =
    Platform.OS === 'web' && !isHighContrast
      ? {
          boxShadow: isDark
            ? '0 -12px 32px rgba(0, 0, 0, 0.36)'
            : '0 -10px 30px rgba(27, 27, 25, 0.06)',
        }
      : {};

  return (
    <View
      testID={testID}
      style={[
        styles.sheetOuter,
        grow ? styles.grow : styles.natural,
        {
          backgroundColor: colors.bgSheetSolid,
          borderColor: isHighContrast ? colors.borderInteractive : 'transparent',
          borderTopWidth: isHighContrast ? 2 : 0,
          borderLeftWidth: isHighContrast ? 2 : 0,
          borderRightWidth: isHighContrast ? 2 : 0,
        },
        webShadow,
      ]}
    >
      <View
        style={[
          styles.innerContainer,
          grow ? styles.grow : null,
          {
            paddingHorizontal: responsive.isCompact ? 16 : 20,
            paddingTop: responsive.width < 360 ? 16 : 22,
            paddingBottom: hasActionBar
              ? 12
              : Math.max(responsive.height < 640 ? 10 : 20, insets.bottom + 10),
          },
          contentStyle,
        ]}
      >
        <View style={[styles.formGroup, grow ? styles.formGrow : null, { gap: contentGap }]}>
          {children}
        </View>
        {footerSlot ? <View style={styles.sheetFooter}>{footerSlot}</View> : null}
      </View>
    </View>
  );
}

export interface AuthActionBarProps {
  readonly children: ReactNode;
  readonly testID?: string;
}

/** Barra de acción fija de los formularios largos: CTA fuera del scroll, al alcance del pulgar. */
export function AuthActionBar({
  children,
  testID,
}: AuthActionBarProps): React.JSX.Element {
  const { colors, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();

  return (
    <View
      testID={testID}
      style={[
        styles.actionBar,
        {
          backgroundColor: colors.bgSheetSolid,
          borderTopColor: isHighContrast ? colors.borderInteractive : colors.divider,
          borderTopWidth: isHighContrast ? 2 : 1,
          paddingHorizontal: responsive.isCompact ? 16 : 20,
          paddingBottom: Math.max(12, insets.bottom + 8),
        },
      ]}
    >
      <View style={styles.actionBarInner}>{children}</View>
    </View>
  );
}

/** Resumen del fallo junto al CTA: el detalle puede haber quedado fuera de la vista. */
export function AuthActionBarAlert({
  message,
  testID,
}: {
  readonly message: string;
  readonly testID?: string;
}): React.JSX.Element {
  const { colors, typography } = useTheme();

  return (
    <View
      testID={testID}
      role="alert"
      accessibilityLiveRegion="assertive"
      style={styles.barAlert}
    >
      <Icon name="alert" size={14} color={colors.statusDanger} />
      <Text
        numberOfLines={2}
        style={[typography.micro, styles.barAlertText, { color: colors.statusDanger }]}
      >
        {message}
      </Text>
    </View>
  );
}

export interface AuthMobileLayoutProps {
  readonly uiState: UiAsyncState;
  readonly brandLockupVariant: 'hero' | 'compact';
  readonly showBrandInMobileHeader?: boolean;
  readonly sheetContentGap: number;
  readonly offlineMessage: string;
  readonly onRetry?: () => void;
  readonly sheetOpacity: Animated.Value;
  readonly sheetTranslateY: Animated.Value;
  readonly stateSlotNode: ReactNode;
  readonly mobileHeroHeader?: ReactNode;
  readonly mobileHeroExtra?: ReactNode;
  readonly mobileStage?: ReactNode;
  readonly canvas?: boolean;
  readonly mobileFooterSlot?: ReactNode;
  readonly cardContentStyle?: StyleProp<ViewStyle>;
  readonly hasActionBar?: boolean;
  readonly testID: string;
  readonly children: ReactNode;
}

/**
 * Composición móvil Auth: titular opcional sobre lienzo, vitrina que absorbe el alto
 * y mostrador abajo. Sin vitrina el mostrador conserva `flexGrow: 1`.
 */
export function AuthMobileLayout({
  uiState,
  brandLockupVariant,
  showBrandInMobileHeader = false,
  sheetContentGap,
  offlineMessage,
  onRetry,
  sheetOpacity,
  sheetTranslateY,
  stateSlotNode,
  mobileHeroHeader,
  mobileHeroExtra,
  mobileStage,
  canvas = false,
  mobileFooterSlot,
  cardContentStyle,
  hasActionBar = false,
  testID,
  children,
}: AuthMobileLayoutProps): React.JSX.Element {
  const { colors } = useTheme();
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const { forScroll } = useAuthStageRetirement();
  const isIdle = stateSlotNode === null;

  const stageNode = isIdle ? (
    mobileStage
  ) : uiState === 'loading' ? (
    <View style={styles.skeletonStage} aria-hidden>
      <View style={[styles.skeletonBlock, { backgroundColor: colors.bgSubtle }]} />
    </View>
  ) : (
    <AuthStage />
  );
  const hasStage = Boolean(stageNode);

  const showTopCanvasBlock =
    isIdle &&
    (!showBrandInMobileHeader || Boolean(mobileHeroHeader) || Boolean(mobileHeroExtra));

  if (canvas && isIdle) {
    return (
      <View testID={`${testID}-single-layout`} style={styles.mobileFullColumn}>
        <Animated.View
          testID={`${testID}-card`}
          style={[
            styles.canvasColumn,
            {
              paddingHorizontal: responsive.isCompact ? 16 : 20,
              paddingBottom: Math.max(responsive.height < 640 ? 8 : 16, insets.bottom + 8),
              opacity: sheetOpacity,
              transform: [{ translateY: sheetTranslateY }],
            },
          ]}
        >
          {uiState === 'offline' ? (
            <OfflineBanner
              testID={`${testID}-offline-banner`}
              message={offlineMessage}
              onRetry={onRetry}
            />
          ) : null}
          {children}
        </Animated.View>
      </View>
    );
  }

  return (
    <View testID={`${testID}-single-layout`} style={styles.mobileFullColumn}>
      {showTopCanvasBlock ? (
        <View
          testID={`${testID}-mobile-hero`}
          style={[
            styles.mobileCanvasHeader,
            {
              paddingHorizontal: responsive.isCompact ? 16 : 20,
              paddingTop: responsive.height < 640 ? 4 : 10,
              paddingBottom: responsive.height < 640 ? 10 : 16,
            },
          ]}
        >
          {!showBrandInMobileHeader ? (
            <View style={styles.brandCenterWrap}>
              <AuthBrandLockup
                variant={brandLockupVariant}
                align="center"
                compactViewport={responsive.isCompact}
                testID={`${testID}-brand-lockup`}
              />
            </View>
          ) : null}
          {mobileHeroHeader}
          {mobileHeroExtra}
        </View>
      ) : null}

      {stageNode}

      <Animated.View
        style={[
          styles.sheetSlot,
          !hasStage || forScroll ? styles.grow : styles.natural,
          { opacity: sheetOpacity, transform: [{ translateY: sheetTranslateY }] },
        ]}
      >
        <AuthMobileSheet
          testID={`${testID}-card`}
          grow={!hasStage || forScroll}
          hasActionBar={hasActionBar}
          contentGap={sheetContentGap}
          contentStyle={cardContentStyle}
          footerSlot={isIdle ? mobileFooterSlot : undefined}
        >
          {uiState === 'offline' ? (
            <OfflineBanner
              testID={`${testID}-offline-banner`}
              message={offlineMessage}
              onRetry={onRetry}
            />
          ) : null}
          {stateSlotNode ?? children}
        </AuthMobileSheet>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  natural: { flexGrow: 0 },
  mobileFullColumn: {
    flexGrow: 1,
    width: '100%',
  },
  canvasColumn: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  mobileCanvasHeader: {
    width: '100%',
    gap: 8,
  },
  brandCenterWrap: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 6,
  },
  skeletonStage: {
    flexGrow: 1,
    width: '100%',
    paddingHorizontal: 40,
    paddingVertical: 24,
  },
  skeletonBlock: { flexGrow: 1, borderRadius: RADII.category },
  sheetSlot: {
    flexShrink: 0,
    width: '100%',
    zIndex: 1,
  },
  sheetOuter: {
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    overflow: 'hidden',
  },
  innerContainer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  formGroup: { width: '100%' },
  formGrow: { flexGrow: 1 },
  sheetFooter: {
    width: '100%',
    marginTop: 'auto',
    paddingTop: 20,
    gap: 8,
    alignItems: 'center',
  },
  actionBar: { width: '100%', paddingTop: 12 },
  barAlert: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  barAlertText: { flexShrink: 1, fontWeight: '600' },
  actionBarInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 4,
  },
});
