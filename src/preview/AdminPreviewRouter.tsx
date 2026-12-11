import React, { useMemo, useState } from 'react';
import { AdminWorkspaceShell } from '../components/admin/AdminWorkspaceShell';
import type { AdminDockTab } from '../components/admin/AdminWorkspaceShell';
import { MOCK_ADMIN_ACCOUNT, MOCK_ADMIN_BOT, MOCK_ADMIN_SESSION, MOCK_ADMIN_SETTINGS } from '../data/adminMock';
import { P50AdminDashboardScreen } from '../screens/p50-admin-dashboard';
import { P51AdminCompaniesScreen } from '../screens/p51-admin-companies';
import { P51ACompanyRegisterScreen } from '../screens/p51a-company-register';
import { P52AdminCategoriesScreen } from '../screens/p52-admin-categories';
import { P52ACategoryOrganizeScreen } from '../screens/p52a-category-organize';
import { P53AdminAccessScreen } from '../screens/p53-admin-access';
import { P53AAdminUsersScreen } from '../screens/p53a-admin-users';
import { P53BAdminRolesScreen } from '../screens/p53b-admin-roles';
import { P53CRolePermissionsScreen } from '../screens/p53c-role-permissions';
import { P54AdminAuditScreen } from '../screens/p54-admin-audit';
import { P54AActivityLogScreen } from '../screens/p54a-activity-log';
import { P54BGlobalSettingsScreen } from '../screens/p54b-global-settings';
import { P55AdminReturnsScreen } from '../screens/p55-admin-returns';
import { P56AdminCouponsScreen } from '../screens/p56-admin-coupons';
import { P56AAdminCouponFormScreen } from '../screens/p56a-admin-coupon-form';
import { P57AdminAccountScreen } from '../screens/p57-admin-account';
import { P58AdminNotificationsScreen } from '../screens/p58-admin-notifications';
import { P59AdminBotScreen } from '../screens/p59-admin-bot';
import { MockAdminService } from '../services/adminService';
import type { AdminCompanyStatus, AdminPreviewScreenId, AdminResult } from '../types/admin';
import type { UiAsyncState } from '../types/ui';

const SCREEN_TITLES: Record<AdminPreviewScreenId, string> = {
  'p50-admin-dashboard': 'Control global',
  'p51-admin-companies': 'Empresas',
  'p51a-company-register': 'Registrar empresa',
  'p52-admin-categories': 'Categorías',
  'p52a-category-organize': 'Organizar categorías',
  'p53-admin-access': 'Usuarios y roles',
  'p53a-admin-users': 'Usuarios',
  'p53b-admin-roles': 'Roles',
  'p53c-role-permissions': 'Permisos',
  'p54-admin-audit': 'Auditoría',
  'p54a-activity-log': 'Registro de actividad',
  'p54b-global-settings': 'Configuración global',
  'p55-admin-returns': 'Devoluciones',
  'p56-admin-coupons': 'Cupones',
  'p56a-admin-coupon-form': 'Nuevo cupón',
  'p57-admin-account': 'Mis datos',
  'p58-admin-notifications': 'Notificaciones',
  'p59-admin-bot': 'Bot de ayuda',
};

const BACK: Partial<Record<AdminPreviewScreenId, AdminPreviewScreenId>> = {
  'p51-admin-companies': 'p50-admin-dashboard',
  'p51a-company-register': 'p51-admin-companies',
  'p52a-category-organize': 'p52-admin-categories',
  'p53a-admin-users': 'p53-admin-access',
  'p53b-admin-roles': 'p53-admin-access',
  'p53c-role-permissions': 'p53b-admin-roles',
  'p54a-activity-log': 'p54-admin-audit',
  'p54b-global-settings': 'p54-admin-audit',
  'p55-admin-returns': 'p50-admin-dashboard',
  'p56-admin-coupons': 'p50-admin-dashboard',
  'p56a-admin-coupon-form': 'p56-admin-coupons',
  'p57-admin-account': 'p50-admin-dashboard',
  'p58-admin-notifications': 'p50-admin-dashboard',
  'p59-admin-bot': 'p50-admin-dashboard',
};

const TAB_TARGET: Record<AdminDockTab, AdminPreviewScreenId> = {
  dashboard: 'p50-admin-dashboard',
  companies: 'p51-admin-companies',
  categories: 'p52-admin-categories',
  users: 'p53-admin-access',
  audit: 'p54-admin-audit',
};

// Reloj fijo de la demo, igual que los datos de muestra
const DEMO_NOW = new Date('2026-12-10T12:00:00-05:00');

export interface AdminPreviewRouterProps {
  readonly activeScreen: AdminPreviewScreenId;
  readonly uiState: UiAsyncState;
  readonly onSelectScreen: (screen: AdminPreviewScreenId) => void;
  readonly onRetry: () => void;
  readonly onSignOut: () => void;
}

export function AdminPreviewRouter({ activeScreen, uiState, onSelectScreen, onRetry, onSignOut }: AdminPreviewRouterProps): React.JSX.Element {
  const service = useMemo(() => new MockAdminService(MOCK_ADMIN_SESSION, () => DEMO_NOW), []);
  const [, setVersion] = useState(0);
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [roleId, setRoleId] = useState('role-company');

  const companiesResult = service.listCompanies();
  const categoriesResult = service.listCategories();
  const overviewResult = service.getOverview();
  const companies = companiesResult.ok ? companiesResult.data : [];
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const overview = overviewResult.ok ? overviewResult.data : { activeCompanies: 0, users: 0, alerts: 0, criticalOperations: 0 };

  const usersResult = service.listUsers();
  const rolesResult = service.listRoles();
  const eventsResult = service.listEvents();
  const settingsResult = service.getSettings();
  const returnsResult = service.listReturnCases();
  const returnCases = returnsResult.ok ? returnsResult.data : [];
  const couponsResult = service.listCoupons();
  const coupons = couponsResult.ok ? couponsResult.data : [];
  const noticesResult = service.listNotifications();
  const notices = noticesResult.ok ? noticesResult.data : [];
  const botResult = service.getBot();
  const bot = botResult.ok ? botResult.data : MOCK_ADMIN_BOT;
  const accountResult = service.getAccount();
  const account = accountResult.ok ? accountResult.data : MOCK_ADMIN_ACCOUNT;
  const users = usersResult.ok ? usersResult.data : [];
  const roles = rolesResult.ok ? rolesResult.data : [];
  const events = eventsResult.ok ? eventsResult.data : [];
  const settings = settingsResult.ok ? settingsResult.data : MOCK_ADMIN_SETTINGS;

  // Cada cambio vuelve a leer el servicio
  const apply = <T,>(result: AdminResult<T>): AdminResult<T> => {
    if (result.ok) setVersion((current) => current + 1);
    return result;
  };

  const navigate = (screen: AdminPreviewScreenId): void => {
    setNotice(undefined);
    onSelectScreen(screen);
  };

  const selectTab = (tab: AdminDockTab): void => {
    navigate(TAB_TARGET[tab]);
  };

  const setStatus = (companyId: string, status: AdminCompanyStatus): void => {
    const result = apply(service.setCompanyStatus(companyId, status));
    setNotice(result.ok ? undefined : result.error.message);
  };

  let content: React.ReactNode;
  if (activeScreen === 'p50-admin-dashboard') {
    content = <P50AdminDashboardScreen uiState={uiState} overview={overview} companies={companies} onSetStatus={setStatus} onOpenCompanies={() => navigate('p51-admin-companies')} openReturns={returnCases.filter((item) => item.status === 'Objetada').length} onOpenReturns={() => navigate('p55-admin-returns')} onOpenCoupons={() => navigate('p56-admin-coupons')} onOpenAccount={() => navigate('p57-admin-account')} onOpenNotifications={() => navigate('p58-admin-notifications')} unreadNotifications={notices.filter((item) => !item.isRead).length} onOpenBot={() => navigate('p59-admin-bot')} onOpenUsers={() => navigate('p53a-admin-users')} onOpenAlerts={() => navigate('p54-admin-audit')} onOpenLog={() => navigate('p54a-activity-log')} onSignOut={onSignOut} onRetry={onRetry} />;
  } else if (activeScreen === 'p51-admin-companies') {
    content = <P51AdminCompaniesScreen uiState={uiState} companies={companies} activeTotal={overview.activeCompanies} onSetStatus={setStatus} onRegister={() => navigate('p51a-company-register')} onRetry={onRetry} />;
  } else if (activeScreen === 'p51a-company-register') {
    content = <P51ACompanyRegisterScreen uiState={uiState} onRegister={(draft) => apply(service.registerCompany(draft))} onRegistered={() => navigate('p51-admin-companies')} onRetry={onRetry} />;
  } else if (activeScreen === 'p52-admin-categories') {
    content = <P52AdminCategoriesScreen uiState={uiState} categories={categories} onCreate={(name, parentId) => apply(service.createCategory(name, parentId))} onOrganize={() => navigate('p52a-category-organize')} onRetry={onRetry} />;
  } else if (activeScreen === 'p53-admin-access') {
    content = <P53AdminAccessScreen uiState={uiState} userTotal={overview.users} roleTotal={roles.length} events={events} now={DEMO_NOW} onOpenUsers={() => navigate('p53a-admin-users')} onOpenRoles={() => navigate('p53b-admin-roles')} onRetry={onRetry} />;
  } else if (activeScreen === 'p53a-admin-users') {
    content = <P53AAdminUsersScreen uiState={uiState} users={users} roles={roles} userTotal={overview.users} currentEmail={account.email} onCreate={(email, role) => apply(service.createUser(email, role))} onSetRole={(id, role) => apply(service.setUserRole(id, role))} onSetBlocked={(id, blocked) => apply(service.setUserBlocked(id, blocked))} onRetry={onRetry} />;
  } else if (activeScreen === 'p53b-admin-roles') {
    content = <P53BAdminRolesScreen uiState={uiState} roles={roles} onOpenRole={(id) => { setRoleId(id); navigate('p53c-role-permissions'); }} onCreate={(name) => apply(service.createRole(name))} onRetry={onRetry} />;
  } else if (activeScreen === 'p53c-role-permissions') {
    content = <P53CRolePermissionsScreen uiState={uiState} roles={roles} roleId={roleId} onSelectRole={setRoleId} onSave={(id, permissions) => apply(service.savePermissions(id, permissions))} onDelete={(id) => apply(service.deleteRole(id))} onDeleted={() => { setRoleId('role-company'); navigate('p53b-admin-roles'); }} onRetry={onRetry} />;
  } else if (activeScreen === 'p54-admin-audit') {
    content = <P54AdminAuditScreen uiState={uiState} settings={settings} events={events} now={DEMO_NOW} onOpenLog={() => navigate('p54a-activity-log')} onOpenSettings={() => navigate('p54b-global-settings')} onRetry={onRetry} />;
  } else if (activeScreen === 'p54a-activity-log') {
    content = <P54AActivityLogScreen uiState={uiState} events={events} now={DEMO_NOW} onRetry={onRetry} />;
  } else if (activeScreen === 'p55-admin-returns') {
    content = <P55AdminReturnsScreen uiState={uiState} cases={returnCases} now={DEMO_NOW} onResolve={(id, decision, note) => apply(service.resolveReturn(id, decision, note))} onRetry={onRetry} />;
  } else if (activeScreen === 'p56-admin-coupons') {
    content = <P56AdminCouponsScreen uiState={uiState} coupons={coupons} now={DEMO_NOW} onNew={() => navigate('p56a-admin-coupon-form')} onUpdate={(id, changes) => apply(service.updateCoupon(id, changes))} onSetActive={(id, isActive) => { apply(service.setCouponActive(id, isActive)); }} onRetry={onRetry} />;
  } else if (activeScreen === 'p56a-admin-coupon-form') {
    content = <P56AAdminCouponFormScreen uiState={uiState} now={DEMO_NOW} onCreate={(draft) => apply(service.createCoupon(draft))} onCreated={() => navigate('p56-admin-coupons')} onRetry={onRetry} />;
  } else if (activeScreen === 'p57-admin-account') {
    content = <P57AdminAccountScreen uiState={uiState} data={account} onSave={(draft) => apply(service.saveAccount(draft))} onRetry={onRetry} />;
  } else if (activeScreen === 'p58-admin-notifications') {
    content = <P58AdminNotificationsScreen uiState={uiState} notifications={notices} now={DEMO_NOW} onMarkRead={(id) => { apply(service.markNotificationsRead(id)); }} onMarkAll={() => { apply(service.markNotificationsRead()); }} onRetry={onRetry} />;
  } else if (activeScreen === 'p59-admin-bot') {
    content = <P59AdminBotScreen uiState={uiState} settings={bot} onSave={(next) => apply(service.saveBot(next))} onRetry={onRetry} />;
  } else if (activeScreen === 'p54b-global-settings') {
    content = <P54BGlobalSettingsScreen uiState={uiState} settings={settings} onSave={(draft) => apply(service.saveSettings(draft))} onRetry={onRetry} />;
  } else {
    content = <P52ACategoryOrganizeScreen uiState={uiState} categories={categories} onRename={(id, name) => apply(service.renameCategory(id, name))} onDelete={(id) => apply(service.deleteCategory(id))} onSaveOrder={(ids) => apply(service.reorderCategories(ids))} onSaved={() => navigate('p52-admin-categories')} onRetry={onRetry} />;
  }

  const backTarget = BACK[activeScreen];

  return (
    <AdminWorkspaceShell activeScreen={activeScreen} title={SCREEN_TITLES[activeScreen]} notice={notice} onSelectTab={selectTab} onBack={backTarget ? () => navigate(backTarget) : undefined}>
      {content}
    </AdminWorkspaceShell>
  );
}
