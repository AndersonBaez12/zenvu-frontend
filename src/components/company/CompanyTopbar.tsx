import React from 'react';
import type { CompanySession } from '../../types/company';
import { WorkspaceTopbar } from '../navigation/WorkspaceTopbar';

export interface CompanyTopbarProps {
  readonly title: string;
  readonly session: CompanySession;
  readonly showSidebarToggle: boolean;
  readonly sidebarCollapsed: boolean;
  readonly onToggleSidebar: () => void;
  readonly onBack?: () => void;
  readonly isPageHeading?: boolean;
}

export function CompanyTopbar({ session, ...props }: CompanyTopbarProps): React.JSX.Element {
  return <WorkspaceTopbar {...props} idPrefix="company" menuName="empresa" subtitle={`${session.commercialName} · ${session.verified ? 'Tienda verificada' : 'Tienda en revisión'}`} />;
}
