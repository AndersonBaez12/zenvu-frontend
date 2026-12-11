import React from 'react';
import { RoleDock } from '../navigation/RoleDock';
import type { RoleDockTab } from '../navigation/RoleDock';

export type CompanyDockTab = 'dashboard' | 'inventory' | 'shipments' | 'profile';

const LEFT: readonly RoleDockTab<CompanyDockTab>[] = [
  { id: 'dashboard', icon: 'home', label: 'Panel' },
  { id: 'inventory', icon: 'grid', label: 'Inventario', iconOnlyWhenCompact: true },
];
const RIGHT: readonly RoleDockTab<CompanyDockTab>[] = [
  { id: 'shipments', icon: 'package', label: 'Envíos' },
  { id: 'profile', icon: 'profile', label: 'Perfil' },
];

export interface CompanyBottomDockProps {
  readonly activeTab: CompanyDockTab;
  readonly onSelectTab: (tab: CompanyDockTab) => void;
  readonly testID?: string;
}

export function CompanyBottomDock({ activeTab, onSelectTab, testID = 'company-bottom-dock' }: CompanyBottomDockProps): React.JSX.Element {
  return <RoleDock left={LEFT} right={RIGHT} activeTab={activeTab} onSelectTab={onSelectTab} centerLabel="Ver mi catálogo" onCenterPress={() => onSelectTab('inventory')} navLabel="Navegación de empresa" testID={testID} />;
}
