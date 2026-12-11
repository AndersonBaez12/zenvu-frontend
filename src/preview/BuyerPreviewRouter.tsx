import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BuyerCartModal } from '../components/buyer';
import { BuyerAfterSalesRouter } from './BuyerAfterSalesRouter';
import { BUYER_DEMO_NOW, MOCK_BUYER_RETURN_ORDER } from '../data/buyerAccountMock';
import { MOCK_PRODUCT_REVIEWS } from '../data/reviewsMock';
import { checkReview } from '../utils/reviews';
import { MOCK_SHARED_CHATS } from '../data/chatMock';
import { addChatMessage, createSharedChat } from '../utils/sharedChat';
import { useReturnOrder } from '../hooks/useReturnOrder';
import { useAddressBook } from '../hooks/useAddressBook';
import { MOCK_BUYER_AFTERSALES_RESERVATIONS, MOCK_BUYER_FAVORITE_IDS, MOCK_BUYER_OPERATIONS, MOCK_BUYER_PAYMENTS } from '../data/buyerAfterSalesMock';
import { MOCK_BUYER_CART_ITEMS, MOCK_BUYER_ORDERS, MOCK_BUYER_PAYMENT_RISK_CONTEXT, MOCK_BUYER_PROFILE, MOCK_BUYER_RESERVATIONS, MOCK_BUYER_SCORING, MOCK_BUYER_VARIANTS } from '../data/buyerMock';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '../data/catalogMock';
import { P10BuyerDashboardScreen } from '../screens/p10-buyer-dashboard';
import { P11BuyerCatalogScreen } from '../screens/p11-buyer-catalog';
import { P11ABuyerProductDetailScreen } from '../screens/p11a-buyer-product-detail';
import { P12BuyerOrdersScreen } from '../screens/p12-buyer-orders';
import { P12ACartScreen } from '../screens/p12a-cart';
import { P12BCheckoutScreen } from '../screens/p12b-checkout';
import { P12CPaymentScreen } from '../screens/p12c-payments';
import { createReservationPaymentHandler, mergeBuyerReservations } from '../services/buyerAfterSalesService';
import { createCartSummary, DEFAULT_BUYER_CATALOG_FILTERS, filterBuyerCatalogProducts, MockBuyerService } from '../services/buyerService';
import { createBuyerCheckoutQuote, MockBuyerCheckoutService } from '../services/buyerCheckoutService';
import type { BuyerBannerNotice, BuyerCartOptions, BuyerCatalogFilters, BuyerCheckoutQuote, BuyerDashboardSummary, BuyerOperationRecord, BuyerPaymentMethod, BuyerPaymentRecord, BuyerOrderTab, BuyerPaymentConfirmation, BuyerPaymentRequest, BuyerReservationSummary, BuyerResult, CartSummary, ReservationRequestPayload } from '../types/buyer';
import type { BuyerCheckoutDeliveryDetails, DockTabId, PreviewScreenId } from '../types/navigation';
import type { UiAsyncState } from '../types/ui';
import { isBuyerAfterSalesScreenId } from './previewConfig';

const INITIAL_BUYER_RESERVATIONS = mergeBuyerReservations(MOCK_BUYER_RESERVATIONS, MOCK_BUYER_AFTERSALES_RESERVATIONS);

const PAYMENT_METHOD_LABEL: Record<BuyerPaymentMethod, string> = { card: 'Tarjeta', pse: 'PSE', wompi: 'Wompi', mercado_pago: 'Mercado Pago', epayco: 'ePayco' };

export interface BuyerPreviewRouterProps {
  /** Producto que el visitante quería antes de iniciar sesión. */
  readonly initialProductId?: string;
  readonly activeScreen: PreviewScreenId;
  readonly uiState: UiAsyncState;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (productId: string) => void;
  readonly onSelectScreen: (screen: PreviewScreenId) => void;
  readonly onRetry: () => void;
}

/** Estado comprador volátil de P10–P18A. No lee ni escribe almacenamiento. */
export function BuyerPreviewRouter({ activeScreen, uiState, favoriteIds, onToggleFavorite, onSelectScreen, onRetry, initialProductId }: BuyerPreviewRouterProps): React.JSX.Element {
  const service = useMemo(() => new MockBuyerService({ reservations: INITIAL_BUYER_RESERVATIONS }), []);
  const checkoutService = useMemo(() => new MockBuyerCheckoutService(), []);
  const addressBook = useAddressBook();
  const returnFlow = useReturnOrder();
  const [reviews, setReviews] = useState(MOCK_PRODUCT_REVIEWS);
  const publishReview = (orderId: string, productId: string, rating: number, comment: string): string | null => {
    const order = orders.find((item) => item.id === orderId);
    if (!order) return 'No encontramos ese pedido.';
    const error = checkReview(reviews, order, productId, rating, comment);
    if (!error) setReviews((current) => [...current, { id: `review-${current.length + 1}`, productId, orderId, author: 'Tú', rating, comment: comment.trim(), createdAtIso: BUYER_DEMO_NOW.toISOString() }]);
    return error;
  };
  const [buyerFavoriteIds, setBuyerFavoriteIds] = useState<readonly string[]>(() => [...new Set([...favoriteIds, ...MOCK_BUYER_FAVORITE_IDS])]);
  const [filters, setFilters] = useState<BuyerCatalogFilters>(DEFAULT_BUYER_CATALOG_FILTERS);
  const [cartSummary, setCartSummary] = useState<CartSummary>(() => createCartSummary(MOCK_BUYER_CART_ITEMS));
  const [orders, setOrders] = useState([...MOCK_BUYER_ORDERS]);
  const [pendingCheckout, setPendingCheckout] = useState<BuyerCheckoutQuote | null>(null);
  const [deliveryDetails, setDeliveryDetails] = useState<BuyerCheckoutDeliveryDetails | null>(null);
  const [paymentConfirmation, setPaymentConfirmation] = useState<BuyerPaymentConfirmation | null>(null);
  const [reservations, setReservations] = useState<readonly BuyerReservationSummary[]>(INITIAL_BUYER_RESERVATIONS);
  const reservationsRef = useRef<readonly BuyerReservationSummary[]>(INITIAL_BUYER_RESERVATIONS);
  const [operations, setOperations] = useState<readonly BuyerOperationRecord[]>(MOCK_BUYER_OPERATIONS);
  const [payments, setPayments] = useState<readonly BuyerPaymentRecord[]>(MOCK_BUYER_PAYMENTS);
  const [dashboardSummary, setDashboardSummary] = useState<BuyerDashboardSummary>(() => ({
    greeting: `Hola, ${MOCK_BUYER_PROFILE.firstName}`,
    profile: MOCK_BUYER_PROFILE,
    scoring: MOCK_BUYER_SCORING,
    kpis: { inTransitCount: 1, favoritesCount: buyerFavoriteIds.length, pendingReservationsCount: 1, unreadNotificationsCount: 3 },
    recentOrders: MOCK_BUYER_ORDERS.slice(0, 3),
  }));
  const [selectedProductId, setSelectedProductId] = useState(initialProductId ?? 'prod-laptop-z15');
  const [sharedChats, setSharedChats] = useState(MOCK_SHARED_CHATS);
  const sharedChat = sharedChats.find((chat) => chat.productId === selectedProductId) ?? null;
  const startSharedChat = (): void => {
    if (!sharedChat) setSharedChats((current) => [...current, createSharedChat(selectedProductId, current.length + 1)]);
  };
  const sendSharedMessage = (text: string): string | null => {
    const next = sharedChat ? addChatMessage(sharedChat, text) : 'No encontramos este chat.';
    if (typeof next === 'string') return next;
    setSharedChats((current) => current.map((chat) => (chat.productId === next.productId ? next : chat)));
    return null;
  };
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [activeOrdersTab, setActiveOrdersTab] = useState<BuyerOrderTab>('active');
  const [cartModalOpen, setCartModalOpen] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<BuyerBannerNotice | null>(null);
  const [isSubmittingProductId, setIsSubmittingProductId] = useState<string | null>(null);
  const [isSubmittingCart, setIsSubmittingCart] = useState(false);
  const [isSubmittingReservation, setIsSubmittingReservation] = useState(false);
  const [isSubmittingActionId, setIsSubmittingActionId] = useState<string | null>(null);
  const actionSequence = useRef(0);
  const paymentFingerprints = useRef(new Map<string, string>());

  const selectedProduct = useMemo(() => MOCK_PRODUCTS.find((product) => product.id === selectedProductId) ?? null, [selectedProductId]);
  const catalogProducts = useMemo(() => filterBuyerCatalogProducts(MOCK_PRODUCTS, filters), [filters]);
  const buyerCategories = useMemo(() => MOCK_CATEGORIES.filter((category) => category.featuredInCatalog), []);
  const cartQuantityForProduct = cartSummary.items.find((item) => item.productId === selectedProductId)?.quantity ?? 0;

  useEffect(() => {
    let active = true;
    void service.getDashboardSummary(buyerFavoriteIds).then((result) => {
      if (active && result.ok) setDashboardSummary(result.data);
    });
    return () => { active = false; };
  }, [service, buyerFavoriteIds, orders, reservations]);

  const navigate = (destination: 'dashboard' | 'catalog' | 'orders'): void => {
    const next: PreviewScreenId = destination === 'dashboard'
      ? 'p10-buyer-dashboard'
      : destination === 'catalog'
        ? 'p11-buyer-catalog'
        : 'p12-buyer-orders';
    onSelectScreen(next);
  };

  const selectDockTab = (tab: DockTabId): void => {
    if (tab === 'categories' || tab === 'zenvu') navigate('catalog');
    else if (tab === 'bag') navigate('orders');
    else if (tab === 'profile') onSelectScreen('p18-profile');
    else navigate('dashboard');
  };

  const toggleBuyerFavorite = (productId: string): void => {
    const wasFavorite = buyerFavoriteIds.includes(productId);
    setBuyerFavoriteIds((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]);
    if (favoriteIds.includes(productId) === wasFavorite) onToggleFavorite(productId);
  };

  const commitReservations = (next: readonly BuyerReservationSummary[]): void => {
    reservationsRef.current = next;
    setReservations(next);
  };

  const submitReservationPayment = createReservationPaymentHandler(
    () => reservationsRef.current,
    commitReservations,
    paymentFingerprints.current,
    (reservation, request) => {
      const id = `reservation-payment-${request.idempotencyKey}`;
      setOperations((current) => [{ id, label: reservation.remainingCop === 0 ? 'Pago de saldo' : 'Abono de reserva', reference: reservation.reservationCode, status: 'Confirmado', amountCop: request.amountCop, createdAtIso: new Date().toISOString() }, ...current.filter((item) => item.id !== id)]);
    },
  );

  const openCart = (): void => {
    if (activeScreen === 'p12-buyer-orders') onSelectScreen('p12a-cart');
    else setCartModalOpen(true);
  };

  const reportResult = <T,>(result: BuyerResult<T>, successTitle: string, successMessage: string): boolean => {
    if (result.ok) {
      setBannerNotice({ tone: 'success', title: successTitle, message: successMessage });
      return true;
    }
    setBannerNotice({ tone: 'danger', title: 'No pudimos completar la acción', message: result.error.message });
    return false;
  };

  const invalidateCheckout = (): void => {
    if (!pendingCheckout) return;
    setPendingCheckout(null);
    setDeliveryDetails(null);
    setPaymentConfirmation(null);
    if (activeScreen === 'p12b-checkout' || activeScreen === 'p12c-payments') onSelectScreen('p12a-cart');
  };

  const addToCart = async (productId: string, quantity = 1, options?: BuyerCartOptions): Promise<boolean> => {
    // Desde el catálogo o favoritos primero hay que elegir variante o escribir la personalización
    const needsChoice = Boolean(MOCK_BUYER_VARIANTS[productId]) || MOCK_PRODUCTS.find((item) => item.id === productId)?.isPersonalized;
    if (needsChoice && !options) {
      setSelectedProductId(productId);
      onSelectScreen('p11a-buyer-product-detail');
      return false;
    }
    invalidateCheckout();
    setIsSubmittingCart(true);
    setIsSubmittingProductId(productId);
    try {
      actionSequence.current += 1;
      const result = await service.addToCart(productId, quantity, `buyer-cart-${productId}-${actionSequence.current}`, undefined, options);
      if (result.ok) setCartSummary(result.data);
      return reportResult(result, 'Producto añadido', 'El resumen de tu bolsa se actualizó en esta sesión de prueba.');
    } finally {
      setIsSubmittingCart(false);
      setIsSubmittingProductId(null);
    }
  };

  const updateCartQuantity = async (productId: string, quantity: number): Promise<void> => {
    invalidateCheckout();
    const result = await service.updateCartItemQuantity(productId, quantity);
    if (result.ok) setCartSummary(result.data);
    else reportResult(result, '', '');
  };

  const updatePersonalization = async (lineId: string, text: string): Promise<void> => {
    invalidateCheckout();
    const result = await service.updatePersonalization(lineId, text);
    if (result.ok) setCartSummary(result.data);
    else reportResult(result, '', '');
  };

  const removeCartItem = async (productId: string): Promise<void> => {
    invalidateCheckout();
    const result = await service.removeCartItem(productId);
    if (result.ok) setCartSummary(result.data);
    else reportResult(result, '', '');
  };

  const clearCart = async (): Promise<void> => {
    invalidateCheckout();
    const result = await service.clearCart();
    if (result.ok) setCartSummary(result.data);
    else reportResult(result, '', '');
  };

  const continueToCheckout = (couponCode: string | null): void => {
    const result = createBuyerCheckoutQuote(cartSummary.items, couponCode, MOCK_BUYER_PAYMENT_RISK_CONTEXT);
    if (!result.ok) {
      setBannerNotice({ tone: 'danger', title: 'No pudimos confirmar el carrito', message: result.error.message });
      return;
    }
    if (result.data.hasPendingShippingQuote) {
      setBannerNotice({ tone: 'warning', title: 'Falta confirmar el envío', message: 'El costo de envío debe estar disponible antes de continuar al pago.' });
      return;
    }
    setPendingCheckout(result.data);
    setDeliveryDetails(null);
    setPaymentConfirmation(null);
    setCartModalOpen(false);
    onSelectScreen('p12b-checkout');
  };

  const submitPayment = async (
    request: Omit<BuyerPaymentRequest, 'gatewayToken'>,
  ): Promise<BuyerResult<BuyerPaymentConfirmation>> => {
    if (!pendingCheckout) return { ok: false, error: { code: 'VALIDATION_ERROR', message: 'Confirma el resumen antes de pagar.' } };
    const result = await checkoutService.submitTokenizedPayment(pendingCheckout, {
      ...request,
      ...(deliveryDetails ? { deliveryDetails } : {}),
      gatewayToken: checkoutService.issueGatewayToken(request.idempotencyKey),
    });
    if (result.ok) {
      if (deliveryDetails?.addressId) await addressBook.markInUse(deliveryDetails.addressId);
      service.registerMockOrder(result.data.order);
      setOrders((current) => [result.data.order, ...current.filter((order) => order.id !== result.data.order.id)]);
      const operationId = `order-payment-${result.data.order.id}`;
      setOperations((current) => [{ id: operationId, label: 'Pago de pedido', reference: result.data.order.orderCode, status: 'Confirmado', amountCop: result.data.order.totalCop, createdAtIso: result.data.order.createdAtIso }, ...current.filter((item) => item.id !== operationId)]);
      const paid = result.data;
      setPayments((current) => [
        { id: `payment-${paid.order.id}`, reference: paid.paymentReference, methodLabel: PAYMENT_METHOD_LABEL[request.paymentMethod], amountCop: paid.order.totalCop, createdAtIso: paid.order.createdAtIso, status: 'Aprobado', orders: [{ orderCode: paid.order.orderCode, amountCop: paid.order.totalCop }] },
        ...current.filter((item) => item.id !== `payment-${paid.order.id}`),
      ]);
      setSelectedOrderId(result.data.order.id);
      setActiveOrdersTab('active');
      const emptied = await service.clearCart();
      if (emptied.ok) setCartSummary(emptied.data);
      setPaymentConfirmation(result.data);
      setBannerNotice({ tone: 'success', title: 'Pago confirmado', message: 'El pedido quedó en esta sesión de prueba.' });
    }
    return result;
  };

  const createReservation = async (payload: ReservationRequestPayload): Promise<boolean> => {
    setIsSubmittingReservation(true);
    try {
      actionSequence.current += 1;
      const result = await service.createReservation(payload, `buyer-reservation-${actionSequence.current}`);
      if (result.ok) {
        commitReservations(mergeBuyerReservations(reservationsRef.current, [result.data]));
        setOperations((current) => [{ id: `reservation-deposit-${result.data.id}`, label: 'Abono de reserva', reference: result.data.reservationCode, status: 'Confirmado', amountCop: result.data.depositCop, createdAtIso: result.data.createdAtIso }, ...current]);
      }
      return reportResult(result, 'Reserva creada', 'El abono y el saldo quedaron separados en esta sesión de prueba.');
    } finally {
      setIsSubmittingReservation(false);
    }
  };

  const cancelReservation = async (reservationId: string): Promise<boolean> => {
    setIsSubmittingActionId(reservationId);
    try {
      const result = await service.cancelReservation(reservationId);
      if (result.ok) {
        commitReservations(reservationsRef.current.map((item) => item.id === reservationId ? { ...item, status: result.data.status } : item));
      }
      return reportResult(result, 'Reserva cancelada', 'El estado se actualizó solo en la memoria de esta previsualización.');
    } finally {
      setIsSubmittingActionId(null);
    }
  };

  const selectOrder = (orderId: string): void => {
    const order = orders.find((item) => item.id === orderId);
    setSelectedOrderId(orderId);
    setActiveOrdersTab(order?.status === 'delivered' || order?.status === 'cancelled' ? 'history' : 'active');
    navigate('orders');
  };

  const openReservations = (): void => {
    setActiveOrdersTab('reservations');
    navigate('orders');
  };

  const goToCartOrders = (): void => {
    setCartModalOpen(false);
    setActiveOrdersTab('active');
    navigate('orders');
  };

  const screen = isBuyerAfterSalesScreenId(activeScreen) ? (
    <BuyerAfterSalesRouter
      addressBook={addressBook}
      activeScreen={activeScreen}
      uiState={uiState}
      cartSummary={cartSummary}
      favoriteIds={buyerFavoriteIds}
      orders={orders}
      operations={operations}
      payments={payments}
      returnFlow={returnFlow}
      reservations={reservations}
      onToggleFavorite={toggleBuyerFavorite}
      onSubmitReservationPayment={submitReservationPayment}
      onNavigateBuyer={navigate}
      onOpenCart={openCart}
      onSelectDockTab={selectDockTab}
      onSelectScreen={onSelectScreen}
      onRetry={onRetry}
    />
  ) : activeScreen === 'p10-buyer-dashboard' ? (
    <P10BuyerDashboardScreen
      uiState={uiState}
      summary={{ ...dashboardSummary, kpis: { ...dashboardSummary.kpis, favoritesCount: buyerFavoriteIds.length } }}
      cartSummary={cartSummary}
      bannerNotice={bannerNotice}
      onNavigateBuyer={navigate}
      onSelectOrder={selectOrder}
      onOpenOrdersTab={(tab) => { setActiveOrdersTab(tab); navigate('orders'); }}
      onOpenCart={() => setCartModalOpen(true)}
      onUpdateCartItemQuantity={(id, quantity) => { void updateCartQuantity(id, quantity); }}
      onRemoveCartItem={(id) => { void removeCartItem(id); }}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  ) : activeScreen === 'p11-buyer-catalog' ? (
    <P11BuyerCatalogScreen
      uiState={uiState}
      products={catalogProducts}
      totalCount={catalogProducts.length}
      categories={buyerCategories}
      filters={filters}
      favoriteProductIds={buyerFavoriteIds}
      cartSummary={cartSummary}
      bannerNotice={bannerNotice}
      isSubmittingProductId={isSubmittingProductId}
      onFiltersChange={setFilters}
      onResetFilters={() => setFilters(DEFAULT_BUYER_CATALOG_FILTERS)}
      onSelectProduct={(productId) => { setSelectedProductId(productId); onSelectScreen('p11a-buyer-product-detail'); }}
      onToggleFavorite={toggleBuyerFavorite}
      onAddToCart={(productId) => addToCart(productId).then(() => undefined)}
      onOpenCart={() => setCartModalOpen(true)}
      onNavigateBuyer={navigate}
      onUpdateCartItemQuantity={(id, quantity) => { void updateCartQuantity(id, quantity); }}
      onRemoveCartItem={(id) => { void removeCartItem(id); }}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  ) : activeScreen === 'p11a-buyer-product-detail' ? (
    <P11ABuyerProductDetailScreen
      reviews={reviews.filter((review) => review.productId === selectedProductId)}
      sharedChat={sharedChat}
      onStartSharedChat={startSharedChat}
      onSendSharedMessage={sendSharedMessage}
      onToggleSharedLink={(linkEnabled) => setSharedChats((current) => current.map((chat) => (chat.productId === selectedProductId ? { ...chat, linkEnabled } : chat)))}
      uiState={uiState}
      product={selectedProduct}
      isFavorite={buyerFavoriteIds.includes(selectedProductId)}
      cartQuantityForProduct={cartQuantityForProduct}
      cartSummary={cartSummary}
      isSubmittingCart={isSubmittingCart}
      isSubmittingReservation={isSubmittingReservation}
      bannerNotice={bannerNotice}
      onBack={() => onSelectScreen('p11-buyer-catalog')}
      onNavigateBuyer={navigate}
      onToggleFavorite={toggleBuyerFavorite}
      onAddToCart={addToCart}
      variants={MOCK_BUYER_VARIANTS[selectedProductId]}
      key={selectedProductId}
      onCreateReservation={createReservation}
      onOpenCart={() => setCartModalOpen(true)}
      onOpenReservations={openReservations}
      onUpdateCartItemQuantity={(id, quantity) => { void updateCartQuantity(id, quantity); }}
      onRemoveCartItem={(id) => { void removeCartItem(id); }}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  ) : activeScreen === 'p12a-cart' ? (
    <P12ACartScreen
      uiState={uiState}
      cartSummary={cartSummary}
      bannerNotice={bannerNotice}
      onClearCart={() => { void clearCart(); }}
      onUpdatePersonalization={(id, text) => { void updatePersonalization(id, text); }}
      onContinueToCheckout={continueToCheckout}
      onNavigateBuyer={navigate}
      onOpenCart={() => setCartModalOpen(true)}
      onUpdateCartItemQuantity={(id, quantity) => { void updateCartQuantity(id, quantity); }}
      onRemoveCartItem={(id) => { void removeCartItem(id); }}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  ) : activeScreen === 'p12b-checkout' ? (
    <P12BCheckoutScreen
      uiState={uiState}
      checkout={pendingCheckout}
      addresses={addressBook.addresses}
      onSaveAddress={(draft) => addressBook.save(draft)}
      cartItemCount={cartSummary.totalItems}
      onBackToCart={() => onSelectScreen('p12a-cart')}
      onConfirmSummary={(details) => {
        setDeliveryDetails(details);
        setPaymentConfirmation(null);
        onSelectScreen('p12c-payments');
      }}
      onNavigateBuyer={navigate}
      onOpenCart={openCart}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  ) : activeScreen === 'p12c-payments' ? (
    <P12CPaymentScreen
      uiState={uiState}
      checkout={pendingCheckout}
      deliveryDetails={deliveryDetails}
      cartItemCount={cartSummary.totalItems}
      confirmation={paymentConfirmation}
      onSubmitPayment={submitPayment}
      onBackToCheckout={() => onSelectScreen('p12b-checkout')}
      onViewOrders={() => { setActiveOrdersTab('active'); onSelectScreen('p12-buyer-orders'); }}
      onNavigateBuyer={navigate}
      onOpenCart={() => setCartModalOpen(true)}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  ) : (
    <P12BuyerOrdersScreen
      returnableOrderCode={MOCK_BUYER_RETURN_ORDER.orderCode}
      reviews={reviews}
      onReview={publishReview}
      onReturnOrder={() => onSelectScreen('p19a-return')}
      onCancelOrder={(orderId) => {
        void service.cancelOrder(orderId, BUYER_DEMO_NOW).then((result) => {
          if (result.ok) setOrders((current) => current.map((order) => (order.id === orderId ? result.data : order)));
          reportResult(result, 'Pedido cancelado', 'Quedó en tu historial con la fecha del reembolso.');
        });
      }}
      uiState={uiState}
      activeTab={activeOrdersTab}
      orders={orders}
      reservations={reservations}
      cartSummary={cartSummary}
      initialOrderId={selectedOrderId}
      isSubmittingActionId={isSubmittingActionId}
      bannerNotice={bannerNotice}
      onTabChange={setActiveOrdersTab}
      onSelectProduct={(productId) => { setSelectedProductId(productId); onSelectScreen('p11a-buyer-product-detail'); }}
      onCancelReservation={cancelReservation}
      onExploreCatalog={() => navigate('catalog')}
      onOpenCart={openCart}
      onNavigateBuyer={navigate}
      onUpdateCartItemQuantity={(id, quantity) => { void updateCartQuantity(id, quantity); }}
      onRemoveCartItem={(id) => { void removeCartItem(id); }}
      onSelectDockTab={selectDockTab}
      onRetry={onRetry}
    />
  );

  return (
    <>
      {screen}
      <BuyerCartModal
        visible={cartModalOpen}
        summary={cartSummary}
        onClose={() => setCartModalOpen(false)}
        onUpdateQuantity={(id, quantity) => { void updateCartQuantity(id, quantity); }}
        onRemoveItem={(id) => { void removeCartItem(id); }}
        onGoToOrders={goToCartOrders}
        testID="buyer-cart-modal"
      />
    </>
  );
}
