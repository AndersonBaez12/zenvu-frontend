import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { RADII, SPACING } from '../../theme/tokens';
import type { UiAsyncState } from '../../types/ui';
import { OfflineBanner } from '../ui/States';
import { SurfaceCard } from '../ui/SurfaceCard';
import { AuthBrandLockup } from './AuthBrandLockup';
import { AuthEditorialPanel } from './AuthEditorialPanel';

export interface AuthDesktopLayoutProps {
  readonly uiState: UiAsyncState;
  readonly isSplitDesktop: boolean;
  readonly shellMaxWidth: number;
  readonly brandLockupVariant: 'hero' | 'compact';
  readonly compactDesktopCard: boolean;
  readonly offlineMessage: string;
  readonly onRetry?: () => void;
  readonly editorialTitle?: string;
  readonly editorialSubtitle?: string;
  readonly entryOpacity: Animated.Value;
  readonly stateSlotNode: ReactNode;
  readonly headingNode: ReactNode;
  readonly cardContentStyle?: StyleProp<ViewStyle>;
  readonly testID: string;
  readonly children: ReactNode;
}

/**
 * Composición Tablet (`768–1023px`) y Desktop (`>= 1024px`) de `AuthSplitShell`:
 * split asimétrico `56%` panel fotográfico editorial / `44%` columna de acceso (`<= 100dvh`).
 */
export function AuthDesktopLayout({
  uiState,
  isSplitDesktop,
  shellMaxWidth,
  brandLockupVariant,
  compactDesktopCard,
  offlineMessage,
  onRetry,
  editorialTitle,
  editorialSubtitle,
  entryOpacity,
  stateSlotNode,
  headingNode,
  cardContentStyle,
  testID,
  children,
}: AuthDesktopLayoutProps): React.JSX.Element {
  const responsive = useResponsive();
  const desktopFormMaxHeight = responsive.height >= 860 ? 780 : 716;
  const desktopCardPadding =
    isSplitDesktop && compactDesktopCard && responsive.fitDesktopViewport
      ? 22
      : 32;

  const desktopSlot = stateSlotNode ?? (
    <View style={styles.formStack}>
      {uiState === 'offline' ? (
        <OfflineBanner
          testID={`${testID}-offline-banner`}
          message={offlineMessage}
          onRetry={onRetry}
        />
      ) : null}

      <Animated.View
        style={{
          opacity: entryOpacity,
        }}
      >
        <SurfaceCard
          testID={`${testID}-card`}
          variant="surface"
          borderRadius={RADII.sheet + 4}
          elevation="card"
          contentStyle={[
            {
              padding: isSplitDesktop ? desktopCardPadding : 24,
              gap: compactDesktopCard && responsive.fitDesktopViewport ? 12 : 16,
            },
            cardContentStyle,
          ]}
        >
          {headingNode}
          {children}
        </SurfaceCard>
      </Animated.View>
    </View>
  );

  if (!isSplitDesktop) {
    return (
      <View testID={`${testID}-single-layout`} style={styles.tabletColumn}>
        <View style={styles.tabletBrandWrap}>
          <AuthBrandLockup
            variant={brandLockupVariant}
            align="center"
            testID={`${testID}-brand-lockup`}
          />
        </View>
        {desktopSlot}
      </View>
    );
  }

  return (
    <View
      testID={`${testID}-split-layout`}
      style={[
        styles.splitRow,
        { maxWidth: shellMaxWidth, gap: responsive.width >= 1440 ? 40 : 28 },
      ]}
    >
      <View style={styles.desktopEditorialCol}>
        <AuthEditorialPanel
          title={editorialTitle}
          subtitle={editorialSubtitle}
          testID={`${testID}-editorial-panel`}
        />
      </View>
      <View style={styles.desktopFormCol}>
        {responsive.fitDesktopViewport ? (
          <ScrollView
            testID={`${testID}-desktop-form-scroll`}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={[styles.desktopFormScroll, { maxHeight: desktopFormMaxHeight }]}
            contentContainerStyle={styles.desktopFormScrollContent}
          >
            {desktopSlot}
          </ScrollView>
        ) : (
          desktopSlot
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formStack: { width: '100%', gap: SPACING[3] },
  splitRow: {
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  desktopEditorialCol: { flex: 56, minWidth: 0 },
  desktopFormCol: {
    flex: 44,
    minWidth: 380,
    maxWidth: 468,
    justifyContent: 'center',
  },
  desktopFormScroll: { width: '100%' },
  desktopFormScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabletColumn: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: SPACING[5],
  },
  tabletBrandWrap: { width: '100%', alignItems: 'center' },
});
