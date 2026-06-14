import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb, Dropdown, Badge, Avatar, Modal, message } from 'antd';
import type { MenuProps } from 'antd';
import {
  Menu,
  Bell,
  Clock,
  LogOut,
  User,
  Settings,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import dayjs from 'dayjs';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/services/auth';
import { ROLE_LABELS } from '@/types';

const BREADCRUMB_MAP: Record<string, string[]> = {
  '/dashboard': ['首页大屏'],
  '/room-status': ['预订运营', '房态管理'],
  '/bookings': ['预订运营', '预订管理'],
  '/bookings/new': ['预订运营', '预订管理', '新建预订'],
  '/bookings/overbooking': ['预订运营', '预订管理', '超订处理'],
  '/pricing': ['收益管理', '价格策略中心'],
  '/pricing/rules': ['收益管理', '价格策略中心', '折扣加价规则'],
  '/pricing/competitor': ['收益管理', '价格策略中心', '竞对监控'],
  '/revenue': ['财务报表', '收益分析'],
  '/revenue/budget': ['财务报表', '收益分析', '预算对比'],
  '/revenue/reports': ['财务报表', '收益分析', '报告导出'],
  '/system/users': ['系统管理', '用户管理'],
  '/system/channels': ['系统管理', '渠道管理'],
  '/system/rooms': ['收益管理', '房型管理'],
};

const getBreadcrumbItems = (pathname: string) => {
  for (const [key, items] of Object.entries(BREADCRUMB_MAP)) {
    if (pathname === key || (key !== '/dashboard' && pathname.startsWith(key))) {
      return items;
    }
  }
  return ['未知页面'];
};

interface HeaderBarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const HeaderBar: React.FC<HeaderBarProps> = ({ collapsed, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [currentTime, setCurrentTime] = useState(dayjs());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(dayjs()), 1000);
    return () => clearInterval(timer);
  }, []);

  const breadcrumbItems = getBreadcrumbItems(location.pathname);

  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出登录',
      content: '确定要退出当前账号吗？',
      okText: '退出',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await authApi.logout();
        } catch {
          // ignore logout api error
        } finally {
          logout();
          message.success('已退出登录');
          navigate('/login', { replace: true });
        }
      },
    });
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <User className="w-4 h-4" />,
      label: '个人信息',
    },
    {
      key: 'settings',
      icon: <Settings className="w-4 h-4" />,
      label: '账号设置',
    },
    { type: 'divider' },
    {
      key: 'help',
      icon: <HelpCircle className="w-4 h-4" />,
      label: '帮助文档',
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogOut className="w-4 h-4" />,
      label: <span className="text-red-400">退出登录</span>,
      onClick: handleLogout,
    },
  ];

  const notificationItems: MenuProps['items'] = [
    {
      key: '1',
      label: (
        <div className="py-1">
          <div className="text-sm font-medium text-slate-200">新预订提醒</div>
          <div className="text-xs text-slate-400 mt-1">订单 #ORD20240115001 待确认</div>
          <div className="text-[11px] text-slate-500 mt-1">5分钟前</div>
        </div>
      ),
    },
    {
      key: '2',
      label: (
        <div className="py-1">
          <div className="text-sm font-medium text-slate-200">超订预警</div>
          <div className="text-xs text-slate-400 mt-1">标准大床房明日超订 3 间</div>
          <div className="text-[11px] text-slate-500 mt-1">1小时前</div>
        </div>
      ),
    },
    {
      key: '3',
      label: (
        <div className="py-1">
          <div className="text-sm font-medium text-slate-200">价格策略生效</div>
          <div className="text-xs text-slate-400 mt-1">周末加价策略已自动生效</div>
          <div className="text-[11px] text-slate-500 mt-1">3小时前</div>
        </div>
      ),
    },
  ];

  return (
    <header
      className={`sticky top-0 z-30 h-16 bg-panel/80 backdrop-blur-md border-b border-border flex items-center px-6 transition-all duration-300 ${
        collapsed ? 'ml-[72px]' : 'ml-[240px]'
      }`}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          onClick={onToggle}
          className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Breadcrumb
          className="flex items-center"
          separator={<ChevronRight className="w-3 h-3 text-slate-600" />}
          items={breadcrumbItems.map((item, index) => ({
            title: (
              <span
                className={`text-sm ${
                  index === breadcrumbItems.length - 1
                    ? 'text-slate-200 font-medium'
                    : 'text-slate-500'
                }`}
              >
                {item}
              </span>
            ),
          }))}
        />
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-panel-light/50 border border-border/50">
          <Clock className="w-4 h-4 text-gold-400" />
          <div className="text-sm">
            <span className="text-slate-200 font-mono font-medium">
              {currentTime.format('HH:mm:ss')}
            </span>
            <span className="text-slate-500 ml-2 text-xs">
              {currentTime.format('YYYY-MM-DD ddd')}
            </span>
          </div>
        </div>

        <Dropdown menu={{ items: notificationItems }} placement="bottomRight" trigger={['click']}>
          <button className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-all relative">
            <Badge count={3} size="small" dot offset={[-4, 4]}>
              <Bell className="w-5 h-5" />
            </Badge>
          </button>
        </Dropdown>

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <div className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-lg hover:bg-white/5 cursor-pointer transition-all">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium text-slate-200 leading-tight">
                {user?.name || '用户'}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">
                {user?.role ? ROLE_LABELS[user.role] : ''}
              </div>
            </div>
            <Avatar
              size={36}
              className="bg-gradient-to-br from-gold-400 to-gold-600 text-primary-900 font-bold"
            >
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
          </div>
        </Dropdown>
      </div>
    </header>
  );
};

export default HeaderBar;
