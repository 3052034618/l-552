import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Factory,
  AlertTriangle,
  FileSpreadsheet,
  FileBarChart,
  Settings,
  Zap,
  LogOut,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ROLE_NAMES } from '@/types';

const menuItems = [
  { path: '/dashboard', label: '核心看板', icon: LayoutDashboard },
  { path: '/factories', label: '工厂管理', icon: Factory },
  { path: '/alerts', label: '预警中心', icon: AlertTriangle, badge: true },
  { path: '/plan', label: '计划管理', icon: FileSpreadsheet },
  { path: '/reports', label: '运营报告', icon: FileBarChart },
  { path: '/settings', label: '系统设置', icon: Settings },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user, logout, alerts } = useStore();
  const activeAlerts = alerts.filter(a => a.status !== 'resolved').length;

  return (
    <aside className="w-64 h-screen bg-dark-900/80 backdrop-blur-xl border-r border-white/10 flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-warning-500 flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg">智慧环卫</h1>
            <p className="text-xs text-dark-500">监测分析平台</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group
                ${isActive
                  ? 'bg-accent-500/20 text-accent-500 border border-accent-500/30'
                  : 'text-dark-500 hover:text-white hover:bg-white/5'
                }
              `}
            >
              <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
              <span className="font-medium text-sm">{item.label}</span>
              {item.badge && activeAlerts > 0 && (
                <span className={`
                  ml-auto text-xs px-2 py-0.5 rounded-full font-medium
                  ${isActive ? 'bg-accent-500 text-white' : 'bg-danger-500 text-white animate-pulse'}
                `}>
                  {activeAlerts}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        {user && (
          <div className="glass-card p-4 mb-4">
            <div className="flex items-center gap-3">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full border-2 border-accent-500/30"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user.name}</p>
                <p className="text-xs text-dark-500 truncate">{ROLE_NAMES[user.role]}</p>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-dark-500 hover:text-danger-500 hover:bg-danger-500/10 transition-all duration-300"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">退出登录</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
