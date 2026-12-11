import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { B2BWorkspaceShell } from '../components/company/B2BWorkspaceShell';
import { MOCK_COMPANY_CARRIERS, MOCK_COMPANY_DASHBOARD, MOCK_COMPANY_OFFERS, MOCK_COMPANY_ORDERS, MOCK_COMPANY_PRODUCTS, MOCK_COMPANY_RESERVATION_RULES, MOCK_COMPANY_SESSION, MOCK_STORE_ACTIVATION, MOCK_COMPANY_STORE_PROFILE } from '../data/companyMock';
import { P30CompanyDashboardScreen } from '../screens/p30-company-dashboard';
import { P31CompanyInventoryScreen } from '../screens/p31-company-inventory';
import { P31AProductFormScreen } from '../screens/p31a-product-form';
import { P31BProductMediaScreen } from '../screens/p31b-product-media';
import { P31CStockControlScreen } from '../screens/p31c-stock-control';
import { P32CompanyOrdersScreen } from '../screens/p32-company-orders';
import { P32AOrderStatusScreen } from '../screens/p32a-order-status';
import { P33CompanyReservationsScreen } from '../screens/p33-company-reservations';
import { P33AReservationRulesScreen } from '../screens/p33a-reservation-rules';
import { P34PromotionsCouponsScreen } from '../screens/p34-promotions-coupons';
import { P34ANewPromotionScreen } from '../screens/p34a-new-promotion';
import { P34BNewCouponScreen } from '../screens/p34b-new-coupon';
import { P35OrderDispatchScreen } from '../screens/p35-order-dispatch';
import { P35ATrackingGuidesScreen } from '../screens/p35a-tracking-guides';
import { P36CompanyProfileScreen } from '../screens/p36-company-profile';
import { P36AStoreActivationScreen } from '../screens/p36a-store-activation';
import { P37CompanyReturnsScreen } from '../screens/p37-company-returns';
import { P38CompanyTeamScreen } from '../screens/p38-company-team';
import { P39CompanyAccountScreen } from '../screens/p39-company-account';
import { P39ACompanyActivityScreen } from '../screens/p39a-company-activity';
import { P40CompanyBranchesScreen } from '../screens/p40-company-branches';
import { P41CompanyNotificationsScreen } from '../screens/p41-company-notifications';
import { P42CompanyBotScreen } from '../screens/p42-company-bot';
import { MOCK_COMPANY_ACCOUNT, MOCK_COMPANY_ACTIVITY, MOCK_COMPANY_BOT, MOCK_COMPANY_BRANCHES, MOCK_COMPANY_NOTIFICATIONS, MOCK_COMPANY_DRIVERS, MOCK_COMPANY_HUBS, MOCK_COMPANY_RECEIVED_RESERVATIONS, MOCK_COMPANY_RETURNS, MOCK_COMPANY_TEAM } from '../data/companyMock';
import { MockCompanyService } from '../services/companyService';
import type { CompanyDispatch, CompanyOffer, CompanyOfferChanges, CompanyOfferDraft, CompanyStoreProfile, CompanyOrderSummary, CompanyPreviewScreenId, CompanyProduct, CompanyProductDraft, CompanyReservationRule, CompanyResult, StoreActivation } from '../types/company';
import type { UiAsyncState } from '../types/ui';

export interface CompanyPreviewRouterProps {
  readonly activeScreen: CompanyPreviewScreenId;
  readonly uiState: UiAsyncState;
  readonly onSelectScreen: (screen: CompanyPreviewScreenId) => void;
  readonly onRetry: () => void;
  readonly onSignOut?: () => void;
}

const SCREEN_TITLES: Readonly<Record<CompanyPreviewScreenId, string>> = {
  'p30-company-dashboard': 'Panel comercial',
  'p31-company-inventory': 'Catálogo e inventario',
  'p31a-product-form': 'Registrar o modificar',
  'p31b-product-media': 'Gestionar multimedia',
  'p31c-stock-control': 'Control de stock',
  'p32-company-orders': 'Pedidos',
  'p32a-order-status': 'Estado del pedido',
  'p33-company-reservations': 'Reservas',
  'p33a-reservation-rules': 'Condiciones de reserva',
  'p34-promotions-coupons': 'Promociones y cupones',
  'p34a-new-promotion': 'Nueva promoción',
  'p34b-new-coupon': 'Nuevo cupón',
  'p35-order-dispatch': 'Despachar pedido',
  'p35a-tracking-guides': 'Seguimiento y guías',
  'p36-company-profile': 'Perfil de la tienda',
  'p36a-store-activation': 'Activar la tienda',
  'p37-company-returns': 'Devoluciones',
  'p38-company-team': 'Equipo',
  'p39-company-account': 'Mis datos',
  'p39a-company-activity': 'Actividad',
  'p40-company-branches': 'Sucursales',
  'p41-company-notifications': 'Notificaciones',
  'p42-company-bot': 'Bot de ayuda',
};

// Fecha fija de la muestra para que las ofertas de ejemplo no venzan en la vista previa
const DEMO_NOW = new Date('2026-12-10T12:00:00-05:00');

// Por debajo de este ancho el panel lateral no cabe junto a la tabla
const DRAWER_MIN_WIDTH = 1200;

function replaceProduct(current: readonly CompanyProduct[], next: CompanyProduct): readonly CompanyProduct[] {
  return current.some((item) => item.tenantId === next.tenantId && item.id === next.id)
    ? current.map((item) => item.tenantId === next.tenantId && item.id === next.id ? next : item)
    : [...current, next];
}

export function CompanyPreviewRouter({ activeScreen, uiState, onSelectScreen, onRetry, onSignOut }: CompanyPreviewRouterProps): React.JSX.Element {
  const service = useMemo(() => new MockCompanyService(MOCK_COMPANY_SESSION, undefined, undefined, () => DEMO_NOW), []);
  const [products, setProducts] = useState<readonly CompanyProduct[]>(MOCK_COMPANY_PRODUCTS);
  const [dashboard, setDashboard] = useState(MOCK_COMPANY_DASHBOARD);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(MOCK_COMPANY_PRODUCTS[0]?.id ?? null);
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [offers, setOffers] = useState(MOCK_COMPANY_OFFERS);
  const [profile, setProfile] = useState(MOCK_COMPANY_STORE_PROFILE);
  const [activation, setActivation] = useState(MOCK_STORE_ACTIVATION);
  const [received, setReceived] = useState(MOCK_COMPANY_RECEIVED_RESERVATIONS);
  const [returns, setReturns] = useState(MOCK_COMPANY_RETURNS);
  const [team, setTeam] = useState(MOCK_COMPANY_TEAM);
  const [drivers, setDrivers] = useState(MOCK_COMPANY_DRIVERS);
  const [account, setAccount] = useState(MOCK_COMPANY_ACCOUNT);
  const [activity, setActivity] = useState(MOCK_COMPANY_ACTIVITY);
  const [branches, setBranches] = useState(MOCK_COMPANY_BRANCHES);
  const [notifications, setNotifications] = useState(MOCK_COMPANY_NOTIFICATIONS);
  const [bot, setBot] = useState(MOCK_COMPANY_BOT);
  const [orders, setOrders] = useState(MOCK_COMPANY_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState('company-order-3');
  const [drawerOrderId, setDrawerOrderId] = useState<string | null>(null);
  const isWide = useWindowDimensions().width >= DRAWER_MIN_WIDTH;
  const [ordersTab, setOrdersTab] = useState<CompanyOrderSummary['status']>('Pendiente');
  const [rules, setRules] = useState(MOCK_COMPANY_RESERVATION_RULES);
  const [ruleProductId, setRuleProductId] = useState<string | undefined>(undefined);
  const [rulesOrigin, setRulesOrigin] = useState<CompanyPreviewScreenId>('p33-company-reservations');
  const tenantId = MOCK_COMPANY_SESSION.tenantId;
  const selectedProduct = products.find((item) => item.id === selectedProductId) ?? null;

  const refreshWorkspace = useCallback(async (): Promise<void> => {
    const [productResult, dashboardResult, rulesResult, offersResult] = await Promise.all([
      service.listProducts(tenantId, { search: '', status: 'all' }, 1, 24),
      service.getDashboard(tenantId),
      service.listReservationRules(tenantId),
      service.listOffers(tenantId),
    ]);
    if (rulesResult.ok) setRules(rulesResult.data);
    if (offersResult.ok) setOffers(offersResult.data);
    if (dashboardResult.ok) setDashboard(dashboardResult.data);
    if (!productResult.ok) return;

    const allProducts = [...productResult.data.items];
    for (let page = 2; page <= productResult.data.pageCount; page += 1) {
      const pageResult = await service.listProducts(tenantId, { search: '', status: 'all' }, page, 24);
      if (!pageResult.ok) return;
      allProducts.push(...pageResult.data.items);
    }
    setProducts(allProducts);
  }, [service, tenantId]);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const keep = <T,>(apply: (data: T) => void) => (result: CompanyResult<T>): CompanyResult<T> => {
    if (result.ok) apply(result.data);
    return result;
  };
  const replaceById = <T extends { readonly id: string }>(next: T) => (current: readonly T[]): readonly T[] => current.map((item) => (item.id === next.id ? next : item));

  const navigate = (screen: CompanyPreviewScreenId): void => {
    setNotice(undefined);
    onSelectScreen(screen);
  };

  const selectDockTab = (tab: 'dashboard' | 'inventory' | 'shipments' | 'profile'): void => {
    if (tab === 'dashboard') navigate('p30-company-dashboard');
    else if (tab === 'inventory') navigate('p31-company-inventory');
    else if (tab === 'shipments') navigate('p32-company-orders');
    else navigate('p36-company-profile');
  };

  const saveProduct = async (draft: CompanyProductDraft, productId?: string): Promise<CompanyResult<CompanyProduct>> => {
    const result = await service.saveProduct(tenantId, draft, productId);
    if (result.ok) {
      setProducts((current) => replaceProduct(current, result.data));
      setSelectedProductId(result.data.id);
      await refreshWorkspace();
    }
    return result;
  };

  const setProductActive = async (productId: string, isActive: boolean): Promise<CompanyResult<CompanyProduct>> => {
    const result = await service.setProductActive(tenantId, productId, isActive);
    if (result.ok) setProducts((current) => replaceProduct(current, result.data));
    return result;
  };

  const saveMedia = async (productId: string, images: CompanyProduct['images']): Promise<CompanyResult<CompanyProduct>> => {
    const result = await service.saveMedia(tenantId, productId, images);
    if (result.ok) {
      setProducts((current) => replaceProduct(current, result.data));
      await refreshWorkspace();
    }
    return result;
  };

  const updateStock = async (productId: string, stock: number): Promise<CompanyResult<CompanyProduct>> => {
    const result = await service.updateStock(tenantId, productId, stock);
    if (result.ok) {
      setProducts((current) => replaceProduct(current, result.data));
      await refreshWorkspace();
    }
    return result;
  };

  const saveOrderStatus = async (orderId: string, status: CompanyOrderSummary['status']): Promise<CompanyResult<CompanyOrderSummary>> => {
    const result = await service.updateOrderStatus(tenantId, orderId, status);
    if (result.ok) {
      setOrders((current) => current.map((item) => (item.id === orderId ? result.data : item)));
      await refreshWorkspace();
    }
    return result;
  };

  const saveRule = async (draft: Omit<CompanyReservationRule, 'tenantId'>): Promise<CompanyResult<CompanyReservationRule>> => {
    const result = await service.saveReservationRule(tenantId, draft);
    if (result.ok) await refreshWorkspace();
    return result;
  };

  const createOffer = async (draft: CompanyOfferDraft): Promise<CompanyResult<CompanyOffer>> => {
    const result = await service.createOffer(tenantId, draft);
    if (result.ok) await refreshWorkspace();
    return result;
  };

  const applyOffer = async (pending: Promise<CompanyResult<CompanyOffer>>): Promise<CompanyResult<CompanyOffer>> => {
    const result = await pending;
    if (result.ok) await refreshWorkspace();
    return result;
  };
  const updateOffer = (offerId: string, changes: CompanyOfferChanges) => applyOffer(service.updateOffer(tenantId, offerId, changes));
  const setOfferActive = (offerId: string, isActive: boolean) => applyOffer(service.setOfferActive(tenantId, offerId, isActive));

  const reloadBranches = async <T,>(pending: Promise<CompanyResult<T>>): Promise<CompanyResult<T>> => {
    const result = await pending;
    const list = await service.listBranches(tenantId);
    if (list.ok) setBranches(list.data);
    return result;
  };
  const markRead = (id?: string): void => { void service.markNotificationsRead(tenantId, id).then(keep((next) => setNotifications(next))); };

  // Los avisos nuevos (por ejemplo, poco inventario) se leen al entrar
  useEffect(() => {
    if (activeScreen !== 'p41-company-notifications' && activeScreen !== 'p36-company-profile') return;
    void service.listNotifications(tenantId).then((result) => { if (result.ok) setNotifications(result.data); });
  }, [activeScreen, service, tenantId]);

  // La actividad se lee al entrar: cada operación la va llenando en el servicio
  useEffect(() => {
    if (activeScreen !== 'p39a-company-activity') return;
    void service.listActivity(tenantId).then((result) => { if (result.ok) setActivity(result.data); });
  }, [activeScreen, service, tenantId]);

  const openDispatch = (orderId: string): void => {
    setSelectedOrderId(orderId);
    navigate('p35-order-dispatch');
  };

  const applyOrder = async (result: CompanyResult<CompanyOrderSummary>): Promise<CompanyResult<CompanyOrderSummary>> => {
    if (result.ok) {
      setOrders((current) => current.map((item) => (item.id === result.data.id ? result.data : item)));
      await refreshWorkspace();
    }
    return result;
  };

  const dispatchOrder = async (orderId: string, dispatch: CompanyDispatch) => applyOrder(await service.dispatchOrder(tenantId, orderId, dispatch));
  const saveGuide = async (orderId: string, guide: string) => applyOrder(await service.updateGuide(tenantId, orderId, guide));

  const saveProfile = async (draft: Omit<CompanyStoreProfile, 'tenantId'>): Promise<CompanyResult<CompanyStoreProfile>> => {
    const result = await service.saveStoreProfile(tenantId, draft);
    if (result.ok) setProfile(result.data);
    return result;
  };

  const keepActivation = async (pending: Promise<CompanyResult<StoreActivation>>): Promise<CompanyResult<StoreActivation>> => {
    const result = await pending;
    if (result.ok) setActivation(result.data);
    return result;
  };

  let content: React.ReactNode;
  if (activeScreen === 'p30-company-dashboard') {
    content = <P30CompanyDashboardScreen uiState={uiState} dashboard={dashboard} onOpenInventory={() => navigate('p31-company-inventory')} onViewAllOrders={() => navigate('p32-company-orders')} onOpenReservations={() => navigate('p33-company-reservations')} onOpenOffers={() => navigate('p34-promotions-coupons')} onRetry={onRetry} />;
  } else if (activeScreen === 'p31-company-inventory') {
    content = <P31CompanyInventoryScreen onSetActive={setProductActive} uiState={uiState} products={products} onNavigate={navigate} onEditProduct={(productId) => { setSelectedProductId(productId); navigate('p31a-product-form'); }} onRetry={onRetry} />;
  } else if (activeScreen === 'p31a-product-form') {
    content = <P31AProductFormScreen onSetActive={setProductActive} uiState={uiState} products={products} selectedProduct={selectedProduct} onSelectProduct={setSelectedProductId} onCreateNew={() => setSelectedProductId(null)} onSave={saveProduct} onOpenReservationRules={(productId) => { setRuleProductId(productId); setRulesOrigin('p31a-product-form'); navigate('p33a-reservation-rules'); }} onRetry={onRetry} />;
  } else if (activeScreen === 'p31b-product-media') {
    content = <P31BProductMediaScreen uiState={uiState} products={products} selectedProduct={selectedProduct} onSelectProduct={setSelectedProductId} onSaveMedia={saveMedia} onRetry={onRetry} />;
  } else if (activeScreen === 'p32-company-orders') {
    const tenantOrders = orders.filter((order) => order.tenantId === tenantId);
    const drawerOrder = isWide ? tenantOrders.find((order) => order.id === drawerOrderId) : undefined;
    content = <P32CompanyOrdersScreen onOpenReturns={() => navigate('p37-company-returns')}
      initialStatus={ordersTab}
      onStatusChange={(status) => { setOrdersTab(status); setDrawerOrderId(null); }}
      uiState={uiState}
      orders={tenantOrders}
      storeName={MOCK_COMPANY_SESSION.commercialName}
      onOpenOrder={(orderId) => {
        setSelectedOrderId(orderId);
        if (isWide) setDrawerOrderId(orderId);
        else navigate('p32a-order-status');
      }}
      selectedOrderId={drawerOrder?.id}
      detail={drawerOrder ? <P32AOrderStatusScreen key={drawerOrder.id} embedded onDispatch={openDispatch} uiState={uiState} order={drawerOrder} onSaveStatus={saveOrderStatus} onBack={() => setDrawerOrderId(null)} onRetry={onRetry} /> : undefined}
      onCloseDetail={() => setDrawerOrderId(null)}
      onOpenGuides={() => navigate('p35a-tracking-guides')}
      onRetry={onRetry}
    />;
  } else if (activeScreen === 'p32a-order-status') {
    content = <P32AOrderStatusScreen onDispatch={openDispatch} uiState={uiState} order={orders.find((order) => order.tenantId === tenantId && order.id === selectedOrderId) ?? null} onSaveStatus={saveOrderStatus} onBack={() => navigate('p32-company-orders')} onRetry={onRetry} />;
  } else if (activeScreen === 'p33-company-reservations') {
    content = <P33CompanyReservationsScreen uiState={uiState} rules={rules.filter((rule) => rule.tenantId === tenantId)} products={products} onConfigure={(productId) => { setRuleProductId(productId); setRulesOrigin('p33-company-reservations'); navigate('p33a-reservation-rules'); }} onRetry={onRetry} reservations={received.filter((item) => item.tenantId === tenantId)} onCancelReservation={(id) => service.cancelReservation(tenantId, id).then(keep((next) => setReceived(replaceById(next))))} />;
  } else if (activeScreen === 'p33a-reservation-rules') {
    content = <P33AReservationRulesScreen uiState={uiState} products={products} rules={rules.filter((rule) => rule.tenantId === tenantId)} initialProductId={ruleProductId} onSave={saveRule} onRetry={onRetry} />;
  } else if (activeScreen === 'p34-promotions-coupons') {
    content = <P34PromotionsCouponsScreen uiState={uiState} offers={offers} now={DEMO_NOW} onNewPromotion={() => navigate('p34a-new-promotion')} onNewCoupon={() => navigate('p34b-new-coupon')} onUpdate={updateOffer} onSetActive={setOfferActive} onRetry={onRetry} />;
  } else if (activeScreen === 'p34a-new-promotion') {
    content = <P34ANewPromotionScreen uiState={uiState} products={products} now={DEMO_NOW} onCreate={createOffer} onCreated={() => navigate('p34-promotions-coupons')} onRetry={onRetry} />;
  } else if (activeScreen === 'p34b-new-coupon') {
    content = <P34BNewCouponScreen uiState={uiState} now={DEMO_NOW} onCreate={createOffer} onCreated={() => navigate('p34-promotions-coupons')} onRetry={onRetry} />;
  } else if (activeScreen === 'p35-order-dispatch') {
    content = <P35OrderDispatchScreen uiState={uiState} order={orders.find((order) => order.tenantId === tenantId && order.id === selectedOrderId) ?? null} carriers={MOCK_COMPANY_CARRIERS} drivers={drivers.filter((item) => item.tenantId === tenantId)} hubs={MOCK_COMPANY_HUBS.filter((item) => item.tenantId === tenantId)} onAddDriver={(draft) => service.addDriver(tenantId, draft).then(keep((next) => setDrivers((current) => [...current, next])))} onDispatch={dispatchOrder} onDispatched={() => { setOrdersTab('Enviado'); setDrawerOrderId(null); navigate('p35a-tracking-guides'); }} onViewOrders={() => navigate('p32-company-orders')} onRetry={onRetry} />;
  } else if (activeScreen === 'p35a-tracking-guides') {
    content = <P35ATrackingGuidesScreen uiState={uiState} orders={orders.filter((order) => order.tenantId === tenantId)} onSaveGuide={saveGuide} onRetry={onRetry} />;
  } else if (activeScreen === 'p36-company-profile') {
    content = <P36CompanyProfileScreen uiState={uiState} profile={profile} verified={MOCK_COMPANY_SESSION.verified} onOpenActivation={() => navigate('p36a-store-activation')} onOpenTeam={() => navigate('p38-company-team')} onOpenAccount={() => navigate('p39-company-account')} onOpenActivity={() => navigate('p39a-company-activity')} onOpenBranches={() => navigate('p40-company-branches')} onOpenNotifications={() => navigate('p41-company-notifications')} unreadNotifications={notifications.filter((item) => !item.isRead).length} onOpenBot={() => navigate('p42-company-bot')} onSave={saveProfile} onSignOut={() => onSignOut?.()} onRetry={onRetry} />;
  } else if (activeScreen === 'p37-company-returns') {
    content = <P37CompanyReturnsScreen uiState={uiState} returns={returns.filter((item) => item.tenantId === tenantId)} now={DEMO_NOW} onConfirm={(id) => service.confirmReturn(tenantId, id).then(keep((next) => setReturns(replaceById(next))))} onObject={(id, cause, evidence) => service.objectReturn(tenantId, id, cause, evidence).then(keep((next) => setReturns(replaceById(next))))} onRetry={onRetry} />;
  } else if (activeScreen === 'p38-company-team') {
    content = <P38CompanyTeamScreen uiState={uiState} members={team.filter((item) => item.tenantId === tenantId)} onAdd={(email, roles) => service.addMember(tenantId, email, roles).then(keep((next) => setTeam((current) => [...current, next])))} onUpdateRoles={(id, roles) => service.updateMemberRoles(tenantId, id, roles).then(keep((next) => setTeam(replaceById(next))))} onRemove={(id) => service.removeMember(tenantId, id).then(keep((gone) => setTeam((current) => current.filter((item) => item.id !== gone.id))))} onRetry={onRetry} />;
  } else if (activeScreen === 'p39-company-account') {
    content = <P39CompanyAccountScreen uiState={uiState} data={account} onSave={(draft) => service.saveAccount(tenantId, draft).then(keep((next) => { setAccount(next); setTeam((current) => current.map((item) => (item.isSelf ? { ...item, name: `${next.firstName} ${next.lastName}`, email: next.email } : item))); }))} onRetry={onRetry} />;
  } else if (activeScreen === 'p39a-company-activity') {
    content = <P39ACompanyActivityScreen uiState={uiState} storeName={MOCK_COMPANY_SESSION.commercialName} activity={activity} now={DEMO_NOW} onRetry={onRetry} />;
  } else if (activeScreen === 'p40-company-branches') {
    content = <P40CompanyBranchesScreen uiState={uiState} branches={branches} onSave={(draft, id) => reloadBranches(service.saveBranch(tenantId, draft, id))} onSetOpen={(id, isOpen) => reloadBranches(service.setBranchOpen(tenantId, id, isOpen))} onRemove={(id) => reloadBranches(service.removeBranch(tenantId, id))} onRetry={onRetry} />;
  } else if (activeScreen === 'p41-company-notifications') {
    content = <P41CompanyNotificationsScreen uiState={uiState} notifications={notifications} now={DEMO_NOW} onMarkRead={(id) => markRead(id)} onMarkAll={() => markRead()} onRetry={onRetry} />;
  } else if (activeScreen === 'p42-company-bot') {
    content = <P42CompanyBotScreen uiState={uiState} settings={bot} onSave={(next) => service.saveBot(tenantId, next).then(keep((saved) => setBot(saved)))} onRetry={onRetry} />;
  } else if (activeScreen === 'p36a-store-activation') {
    content = <P36AStoreActivationScreen uiState={uiState} activation={activation} storeName={profile.name} verified={MOCK_COMPANY_SESSION.verified} onStartIdentity={(personType, consent) => service.startIdentityVerification(tenantId, personType, consent)} onIdentityFinished={() => keepActivation(service.completeIdentityVerification(tenantId))} onUploadRut={(file) => keepActivation(service.uploadRut(tenantId, file))} onRetry={onRetry} />;
  } else {
    content = <P31CStockControlScreen uiState={uiState} products={products} onUpdateStock={updateStock} onRetry={onRetry} />;
  }

  const backTargets: Partial<Record<CompanyPreviewScreenId, CompanyPreviewScreenId>> = {
    'p32a-order-status': 'p32-company-orders',
    'p33-company-reservations': 'p30-company-dashboard',
    'p33a-reservation-rules': rulesOrigin,
    'p34-promotions-coupons': 'p30-company-dashboard',
    'p34a-new-promotion': 'p34-promotions-coupons',
    'p34b-new-coupon': 'p34-promotions-coupons',
    'p35-order-dispatch': 'p32a-order-status',
    'p35a-tracking-guides': 'p32-company-orders',
    'p36-company-profile': 'p30-company-dashboard',
    'p36a-store-activation': 'p36-company-profile',
    'p37-company-returns': 'p32-company-orders',
    'p38-company-team': 'p36-company-profile',
    'p39-company-account': 'p36-company-profile',
    'p39a-company-activity': 'p36-company-profile',
    'p40-company-branches': 'p36-company-profile',
    'p41-company-notifications': 'p36-company-profile',
    'p42-company-bot': 'p36-company-profile',
  };
  const backTarget = backTargets[activeScreen];

  return <B2BWorkspaceShell testID={activeScreen} activeScreen={activeScreen} title={SCREEN_TITLES[activeScreen]} session={MOCK_COMPANY_SESSION} notice={notice} onNavigate={navigate} onSelectDockTab={selectDockTab} onBack={backTarget ? () => navigate(backTarget) : undefined}>{content}</B2BWorkspaceShell>;
}
