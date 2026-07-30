import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Laptop,
  Users,
  FileCheck,
  Wrench,
  ShieldAlert,
  Key,
  Layers,
  BarChart3,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { PermissionKey } from '../../types';

interface SidebarProps {
  currentPath: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { t, assets, tickets, licenses, handovers } = useApp();
  const { hasPermission } = useAuth();

  const totalAssetsCount = assets.length;
  const maintenanceCount = tickets.filter((t) => t.status !== 'completed').length;
  const expiringLicensesCount = licenses.length;
  void expiringLicensesCount;
  const missingHandoverCount = assets.filter((asset) => {
    if (asset.status !== 'in_use' || !asset.assignedEmployeeId) return false;
    return !handovers.some(
      (handover) =>
        handover.assetId === asset.id &&
        handover.employeeId === asset.assignedEmployeeId &&
        handover.status === 'active'
    );
  }).length;
  void handovers;

  const menuItems: Array<{
    id: string;
    label: string;
    icon: typeof LayoutDashboard;
    permission: PermissionKey;
    badge?: number;
    badgeColor?: string;
  }> = [
    {
      id: '/dashboard',
      label: t.dashboard,
      icon: LayoutDashboard,
      permission: 'dashboard.view',
    },
    {
      id: '/assets',
      label: t.assets,
      icon: Laptop,
      permission: 'assets.view',
      badge: totalAssetsCount,
    },
    {
      id: '/employees',
      label: t.employees,
      icon: Users,
      permission: 'employees.view',
    },
    {
      id: '/custody',
      label: t.handover,
      icon: FileCheck,
      permission: 'custody.view',
      badge: missingHandoverCount > 0 ? missingHandoverCount : undefined,
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      id: '/maintenance',
      label: t.maintenance,
      icon: Wrench,
      permission: 'maintenance.view',
      badge: maintenanceCount > 0 ? maintenanceCount : undefined,
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      id: '/warranties',
      label: t.warranties,
      icon: ShieldAlert,
      permission: 'warranties.view',
    },
    {
      id: '/licenses',
      label: t.licenses,
      icon: Key,
      permission: 'licenses.view',
    },
    {
      id: '/accessories',
      label: t.accessories,
      icon: Layers,
      permission: 'accessories.view',
    },
    {
      id: '/reports',
      label: t.reports,
      icon: BarChart3,
      permission: 'reports.view',
    },
    {
      id: '/settings',
      label: t.settings,
      icon: Settings,
      permission: 'settings.manage',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed inset-y-0 start-0 z-50 w-72 bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out md:static md:z-auto md:w-64 md:shadow-2xs md:bg-white md:border-e md:border-slate-200/80 md:shrink-0 md:min-h-[calc(100vh-5rem)] md:translate-x-0 md:rtl:translate-x-0 select-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        }`}
      >
        {/* App Logo */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">
              IT
            </div>
            <div>
              <h1 className="text-xs font-bold text-slate-900 tracking-tight leading-tight">
                {t.appName}
              </h1>
              <span className="text-[10px] text-slate-400 font-medium block">Enterprise SaaS</span>
            </div>
          </div>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Nav Menu */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {menuItems.filter((item) => hasPermission(item.permission)).map((item) => {
            const isActive = currentPath === item.id || currentPath.startsWith(`${item.id}/`);
            const Icon = item.icon;

            return (
              <div key={item.id} className="space-y-1">
                <NavLink
                  to={item.id}
                  onClick={onCloseMobile}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white font-bold shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.badgeColor || (isActive ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600')
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>

              </div>
            );
          })}
        </nav>

      </aside>
    </>
  );
};
