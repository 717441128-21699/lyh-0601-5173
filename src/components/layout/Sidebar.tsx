import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Diamond,
  LayoutDashboard,
  CalendarDays,
  BedDouble,
  PlusCircle,
  AlertTriangle,
  Tag,
  FileSliders,
  Eye,
  DollarSign,
  BarChart3,
  FileDown,
  Users,
  Network,
  Building2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS, type UserRole } from '@/types';
import { filterMenuByRole } from '@/utils/permission';

interface MenuItem {
  key: string;
  path: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
  group?: string;
}

const MENU_ITEMS: MenuItem[] = [
  { key: 'dashboard', path: '/dashboard', label: '首页大屏', icon: LayoutDashboard, roles: ['reception', 'revenue', 'finance', 'general'], group: '概览' },
  { key: 'roomStatus', path: '/room-status', label: '房态管理', icon: BedDouble, roles: ['reception', 'revenue', 'general'], group: '预订运营' },
  { key: 'bookingList', path: '/bookings', label: '预订管理', icon: CalendarDays, roles: ['reception', 'revenue', 'general'], group: '预订运营' },
  { key: 'newBooking', path: '/bookings/new', label: '新建预订', icon: PlusCircle, roles: ['reception', 'revenue', 'general'], group: '预订运营' },
  { key: 'overbooking', path: '/bookings/overbooking', label: '超订处理', icon: AlertTriangle, roles: ['reception', 'revenue', 'general'], group: '预订运营' },
  { key: 'pricing', path: '/pricing', label: '价格策略中心', icon: Tag, roles: ['revenue', 'general'], group: '收益管理' },
  { key: 'pricingRules', path: '/pricing/rules', label: '折扣加价规则', icon: FileSliders, roles: ['revenue', 'general'], group: '收益管理' },
  { key: 'competitor', path: '/pricing/competitor', label: '竞对监控', icon: Eye, roles: ['revenue', 'general'], group: '收益管理' },
  { key: 'roomType', path: '/system/rooms', label: '房型管理', icon: Building2, roles: ['revenue', 'general'], group: '收益管理' },
  { key: 'revenue', path: '/revenue', label: '收益分析', icon: DollarSign, roles: ['finance', 'general'], group: '财务报表' },
  { key: 'budget', path: '/revenue/budget', label: '预算对比', icon: BarChart3, roles: ['finance', 'general'], group: '财务报表' },
  { key: 'reports', path: '/revenue/reports', label: '报告导出', icon: FileDown, roles: ['finance', 'general'], group: '财务报表' },
  { key: 'userManagement', path: '/system/users', label: '用户管理', icon: Users, roles: ['general'], group: '系统管理' },
  { key: 'channel', path: '/system/channels', label: '渠道管理', icon: Network, roles: ['general'], group: '系统管理' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const location = useLocation();
  const { user } = useAuthStore();

  const filteredMenus = useMemo(() => {
    return filterMenuByRole(MENU_ITEMS, user?.role);
  }, [user?.role]);

  const groupedMenus = useMemo(() => {
    const groups: Record<string, MenuItem[]> = {};
    filteredMenus.forEach((item) => {
      const group = item.group || '其他';
      if (!groups[group]) groups[group] = [];
      groups[group].push(item);
    });
    return groups;
  }, [filteredMenus]);

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-panel via-panel to-panel-light border-r border-border flex flex-col z-40 transition-all duration-300 ${
        collapsed ? 'w-[72px]' : 'w-[240px]'
      }`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        <div className={`flex items-center gap-3 overflow-hidden transition-all ${collapsed ? 'justify-center w-full' : ''}`}>
          <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-glow">
            <Diamond className="w-5 h-5 text-primary-900" />
          </div>
          {!collapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="font-serif text-lg font-bold text-gold-400 whitespace-nowrap">悦享大酒店</span>
              <span className="text-[11px] text-slate-500 whitespace-nowrap">收益管理平台</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {Object.entries(groupedMenus).map(([groupName, items]) => (
          <div key={groupName}>
            {!collapsed && (
              <div className="px-3 mb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {groupName}
              </div>
            )}
            <div className="space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <NavLink
                    key={item.key}
                    to={item.path}
                    className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      active
                        ? 'bg-gold-500/15 text-gold-400'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-gold-400 to-gold-600" />
                    )}
                    <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-gold-400' : 'group-hover:text-gold-400/70'}`} />
                    {!collapsed && (
                      <span className={`text-sm font-medium truncate ${active ? 'text-gold-400' : ''}`}>
                        {item.label}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">收起菜单</span>
            </>
          )}
        </button>

        {!collapsed && user && (
          <div className="mt-3 p-3 rounded-lg bg-primary-800/20 border border-gold-500/10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-primary-900 font-bold text-sm">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-200 truncate">{user.name}</div>
                <div className="text-[11px] text-slate-500 truncate">{ROLE_LABELS[user.role]}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
