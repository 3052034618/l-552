import React, { useState, useEffect } from 'react';
import { Bell, Search, ChevronDown, Clock, MapPin } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { provinces } from '@/data/provinces';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const Header: React.FC = () => {
  const { selectedProvince, setSelectedProvince, alerts, user } = useStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showProvinceDropdown, setShowProvinceDropdown] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeAlerts = alerts.filter(a => a.status !== 'resolved').length;
  const selectedProvinceName = provinces.find(p => p.id === selectedProvince)?.name || '全国';

  const filteredProvinces = user?.role === 'region' && user.regionId
    ? provinces.filter(p => p.id === user.regionId || ['110000', '120000', '130000'].includes(p.id))
    : provinces;

  return (
    <header className="h-16 bg-dark-900/60 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-6">
        <div className="relative">
          <button
            onClick={() => setShowProvinceDropdown(!showProvinceDropdown)}
            disabled={user?.role === 'factory' || user?.role === 'shiftSupervisor'}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-800/50 border border-white/10
              hover:border-accent-500/30 transition-all duration-300
              ${(user?.role === 'factory' || user?.role === 'shiftSupervisor') ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <MapPin className="w-4 h-4 text-accent-500" />
            <span className="text-sm font-medium">{selectedProvinceName}</span>
            {user?.role !== 'factory' && user?.role !== 'shiftSupervisor' && (
              <ChevronDown className={`w-4 h-4 text-dark-500 transition-transform duration-300 ${showProvinceDropdown ? 'rotate-180' : ''}`} />
            )}
          </button>

          {showProvinceDropdown && user?.role !== 'factory' && user?.role !== 'shiftSupervisor' && (
            <div className="absolute top-full left-0 mt-2 w-64 max-h-80 overflow-y-auto glass-card py-2 z-50 scrollbar-thin">
              <button
                onClick={() => {
                  setSelectedProvince(null);
                  setShowProvinceDropdown(false);
                }}
                className={`
                  w-full px-4 py-2 text-left text-sm hover:bg-white/5 transition-colors
                  ${selectedProvince === null ? 'text-accent-500 bg-accent-500/10' : 'text-white/80'}
                `}
              >
                全国
              </button>
              <div className="border-t border-white/10 my-1" />
              {filteredProvinces.map(province => (
                <button
                  key={province.id}
                  onClick={() => {
                    setSelectedProvince(province.id);
                    setShowProvinceDropdown(false);
                  }}
                  className={`
                    w-full px-4 py-2 text-left text-sm hover:bg-white/5 transition-colors flex justify-between items-center
                    ${selectedProvince === province.id ? 'text-accent-500 bg-accent-500/10' : 'text-white/80'}
                  `}
                >
                  <span>{province.name}</span>
                  <span className="text-xs text-dark-500">{province.factoryCount}个厂</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            type="text"
            placeholder="搜索工厂名称..."
            className="pl-10 pr-4 py-2 w-64 bg-dark-800/50 border border-white/10 rounded-lg text-sm text-white placeholder-dark-500 focus:outline-none focus:border-accent-500/30 transition-all duration-300"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-dark-400">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-mono">
            {format(currentTime, 'yyyy-MM-dd HH:mm:ss', { locale: zhCN })}
          </span>
        </div>

        <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Bell className="w-5 h-5 text-dark-400" />
          {activeAlerts > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center animate-breathe">
              {activeAlerts}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
