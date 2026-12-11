import React, { useMemo, useState } from 'react';
import { MOCK_BUYER_NOTIFICATIONS, MOCK_BUYER_PROFILE_DETAILS, MOCK_BUYER_TRACKING } from '../data/buyerAfterSalesMock';
import { MOCK_BUYER_SCORING } from '../data/buyerMock';
import { MOCK_PRODUCTS } from '../data/catalogMock';
import { P13FavoritesScreen } from '../screens/p13-favorites';
import { P14ReservationsScreen } from '../screens/p14-reservations';
import { P14AReservationPaymentScreen } from '../screens/p14a-reservation-payment';
import { P15OrderTrackingScreen } from '../screens/p15-order-tracking';
import { P16HistoryScreen } from '../screens/p16-history';
import { P17NotificationsScreen } from '../screens/p17-notifications';
import { P18ProfileScreen } from '../screens/p18-profile';
import { P18AEditProfileScreen } from '../screens/p18a-edit-profile';
import { P19AddressesScreen } from '../screens/p19-addresses';
import { P19AReturnScreen } from '../screens/p19a-return';
import { BUYER_DEMO_NOW, MOCK_BUYER_RETURN_ORDER } from '../data/buyerAccountMock';
import { useAddressBook, type AddressBook } from '../hooks/useAddressBook';
import { MockBuyerAccountService } from '../services/buyerAccountService';
import type { BuyerResult, BuyerReturnOrder, BuyerNavDestination, BuyerNotification, BuyerOperationRecord, BuyerOrderSummary, BuyerProfileDetails, BuyerReservationPaymentRequest, BuyerReservationSummary, CartSummary } from '../types/buyer';
import type { BuyerAfterSalesScreenId, DockTabId, PreviewScreenId } from '../types/navigation';
import type { UiAsyncState } from '../types/ui';

export interface BuyerAfterSalesRouterProps {
  readonly activeScreen: BuyerAfterSalesScreenId;
  readonly uiState: UiAsyncState;
  readonly cartSummary: CartSummary;
  readonly favoriteIds: readonly string[];
  readonly orders: readonly BuyerOrderSummary[];
  readonly operations: readonly BuyerOperationRecord[];
  readonly reservations: readonly BuyerReservationSummary[];
  readonly onToggleFavorite: (productId: string) => void;
  readonly onSubmitReservationPayment: (request: BuyerReservationPaymentRequest) => Promise<boolean>;
  readonly onNavigateBuyer: (destination: BuyerNavDestination) => void;
  readonly onOpenCart: () => void;
  readonly onSelectDockTab: (tab: DockTabId) => void;
  readonly onSelectScreen: (screen: PreviewScreenId) => void;
  readonly onRetry: () => void;
  /** La entrega el router del comprador para que el checkout vea los mismos datos. */
  readonly addressBook?: AddressBook;
}

export function BuyerAfterSalesRouter({ activeScreen, uiState, cartSummary, favoriteIds, orders, operations, reservations, onToggleFavorite, onSubmitReservationPayment, onNavigateBuyer, onOpenCart, onSelectDockTab, onSelectScreen, onRetry, addressBook }: BuyerAfterSalesRouterProps): React.JSX.Element {
  const [selectedReservationId, setSelectedReservationId] = useState<string>('reservation-0042');
  const [notifications, setNotifications] = useState<readonly BuyerNotification[]>(MOCK_BUYER_NOTIFICATIONS);
  const [profile, setProfile] = useState<BuyerProfileDetails>(MOCK_BUYER_PROFILE_DETAILS);
  const account = useMemo(() => new MockBuyerAccountService(), []);
  const ownBook = useAddressBook();
  const book = addressBook ?? ownBook;
  const [returnOrder, setReturnOrder] = useState<BuyerReturnOrder>(MOCK_BUYER_RETURN_ORDER);
  const keep = <T,>(apply: (data: T) => void) => (result: BuyerResult<T>): BuyerResult<T> => {
    if (result.ok) apply(result.data);
    return result;
  };
  const selectedReservation = useMemo(() => reservations.find((item) => item.id === selectedReservationId) ?? null, [reservations, selectedReservationId]);
  const trackedOrder = orders.find((item) => item.orderCode === 'ORD-0091') ?? null;

  const markAsRead = (notificationId: string): void => {
    setNotifications((current) => current.map((item) => item.id === notificationId ? { ...item, isRead: true } : item));
  };

  const saveProfile = async (nextProfile: BuyerProfileDetails): Promise<boolean> => {
    if (!nextProfile.fullName.trim() || !nextProfile.email.includes('@') || !nextProfile.phone.trim()) return false;
    await Promise.resolve();
    setProfile(nextProfile);
    onSelectScreen('p18-profile');
    return true;
  };

  if (activeScreen === 'p19-addresses') return <P19AddressesScreen uiState={uiState} addresses={book.addresses} onSave={book.save} onSetPrimary={book.setPrimary} onRemove={book.remove} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p19a-return') return <P19AReturnScreen uiState={uiState} order={returnOrder} now={BUYER_DEMO_NOW} onRequest={(ids) => account.requestReturn(ids).then(keep(setReturnOrder))} onRegisterGuide={(carrier, guide) => account.registerReturnGuide(carrier, guide).then(keep(setReturnOrder))} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p13-favorites') return <P13FavoritesScreen uiState={uiState} favoriteProductIds={favoriteIds} products={MOCK_PRODUCTS} cartSummary={cartSummary} onToggleFavorite={onToggleFavorite} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p14-reservations') return <P14ReservationsScreen uiState={uiState} reservations={reservations} cartSummary={cartSummary} onPayRemaining={(reservationId) => { setSelectedReservationId(reservationId); onSelectScreen('p14a-reservation-payment'); }} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p14a-reservation-payment') return <P14AReservationPaymentScreen uiState={uiState} reservation={selectedReservation} cartSummary={cartSummary} onSubmitPayment={onSubmitReservationPayment} onBackToReservations={() => onSelectScreen('p14-reservations')} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p15-order-tracking') return <P15OrderTrackingScreen uiState={uiState} order={trackedOrder} tracking={trackedOrder ? MOCK_BUYER_TRACKING : null} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p16-history') return <P16HistoryScreen uiState={uiState} orders={orders} operations={operations} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p17-notifications') return <P17NotificationsScreen uiState={uiState} notifications={notifications} onMarkAsRead={markAsRead} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  if (activeScreen === 'p18-profile') return <P18ProfileScreen uiState={uiState} profile={profile} scoring={MOCK_BUYER_SCORING} orderCount={orders.length} favoritesCount={favoriteIds.length} reservationCount={reservations.length} onEditProfile={() => onSelectScreen('p18a-edit-profile')} onOpenAddresses={() => onSelectScreen('p19-addresses')} onSignOut={() => onSelectScreen('p03-auth-landing')} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
  return <P18AEditProfileScreen uiState={uiState} profile={profile} onSave={saveProfile} onCancel={() => onSelectScreen('p18-profile')} cartSummary={cartSummary} onNavigateBuyer={onNavigateBuyer} onOpenCart={onOpenCart} onSelectDockTab={onSelectDockTab} onRetry={onRetry} />;
}
