import React from 'react';
import type { ReactNode } from 'react';
import { BuyerPageLayout } from './BuyerPageLayout';
import type { BuyerNavDestination, CartSummary } from '../../types/buyer';
import type { DockTabId } from '../../types/navigation';

export interface BuyerAfterSalesFrameProps {
  readonly children: ReactNode;
  readonly testID: string;
  readonly cartSummary: CartSummary;
  readonly activeDockTab?: DockTabId;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
}

export function BuyerAfterSalesFrame({ children, testID, cartSummary, activeDockTab = 'profile', onNavigateBuyer, onOpenCart, onSelectDockTab }: BuyerAfterSalesFrameProps): React.JSX.Element {
  return (
    <BuyerPageLayout testID={testID} activeDestination="orders" activeDockTab={activeDockTab} bagCount={cartSummary.totalItems} onNavigate={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab}>
      {children}
    </BuyerPageLayout>
  );
}
