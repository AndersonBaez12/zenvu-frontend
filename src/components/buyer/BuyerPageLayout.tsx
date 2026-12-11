import React from 'react';
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useScrollMemory } from '../../hooks/useScrollMemory';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { DockTabId } from '../../types/navigation';
import type { BuyerNavDestination } from '../../types/buyer';
import type { SearchBarProps } from '../navigation/SearchBar';
import { BottomDock } from '../navigation/BottomDock';
import { ScreenContainer } from '../navigation/ScreenContainer';
import { BuyerHeader } from './BuyerHeader';

export interface BuyerPageLayoutProps {
  readonly children: ReactNode;
  readonly testID: string;
  readonly activeDestination: BuyerNavDestination;
  readonly activeDockTab?: DockTabId;
  readonly bagCount: number;
  readonly hasDock?: boolean;
  readonly variant?: 'default' | 'detail';
  readonly contextTitle?: string;
  readonly desktopSearchProps?: Omit<SearchBarProps, 'compactHeight'>;
  readonly fitContent?: boolean;
  readonly onNavigate: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onBack?: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  /** Listados: recuerda la posición al volver desde una ficha. */
  readonly scrollMemoryKey?: string;
}

export function BuyerPageLayout({
  children,
  testID,
  activeDestination,
  activeDockTab,
  bagCount,
  hasDock = true,
  variant,
  contextTitle,
  desktopSearchProps,
  fitContent = false,
  onNavigate,
  onOpenCart,
  onBack,
  onSelectDockTab,
  scrollMemoryKey,
}: BuyerPageLayoutProps): React.JSX.Element {
  const scrollMemory = useScrollMemory(scrollMemoryKey ?? testID);
  const { ref: scrollRef, ...scrollMemoryProps } = scrollMemory;
  const insets = useSafeAreaInsets();
  const scrollContent = [styles.scrollContent, hasDock ? { paddingBottom: 112 + insets.bottom } : null];

  return (
    <ScreenContainer
      testID={`${testID}-screen`}
      hasBottomDock={hasDock}
      header={
        <BuyerHeader
          testID={`${testID}-header`}
          activeDestination={activeDestination}
          variant={variant}
          contextTitle={contextTitle}
          bagCount={bagCount}
          desktopSearchProps={desktopSearchProps}
          onNavigate={onNavigate}
          onOpenCart={onOpenCart}
          onBack={onBack}
        />
      }
      footer={hasDock ? <BottomDock testID={`${testID}-bottom-dock`} activeTab={activeDockTab ?? 'home'} bagCount={bagCount} onSelectTab={onSelectDockTab} /> : undefined}
    >
      {fitContent ? (
        <View testID={`${testID}-content`} style={styles.fitContent}>{children}</View>
      ) : (
        <ScrollView ref={scrollMemoryKey ? scrollRef : undefined} {...(scrollMemoryKey ? scrollMemoryProps : null)} testID={`${testID}-scroll-view`} style={Platform.OS === 'web' && hasDock ? ({ scrollPaddingBottom: 124 + insets.bottom } as unknown as ViewStyle) : undefined} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={scrollContent}>
          {children}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingTop: 10, paddingBottom: 24, gap: 14 },
  fitContent: { flex: 1, paddingVertical: 14 },
});
