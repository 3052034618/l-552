import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Factory, Zap, TrendingUp, MapPin, Search, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { provinces } from '@/data/provinces';
import { UNIT_STATUS_NAMES } from '@/types';

const Factories: React.FC = () => {
  const navigate = useNavigate();
  const { getFilteredFactories, getUnitsByFactoryId, realtimeData } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'efficiency' | 'waste' | 'compliance'>('efficiency');

  const factories = getFilteredFactories();

  const filteredFactories = useMemo(() => {
    let result = [...factories];

    if (searchTerm) {
      result = result.filter(f =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'efficiency':
          return b.efficiency - a.efficiency;
        case 'waste':
          return b.todayWaste - a.todayWaste;
        case 'compliance':
          return b.complianceRate - a.complianceRate;
        default:
          return 0;
      }
    });

    return result;
  }, [factories, searchTerm, sortBy]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">工厂管理</h2>
          <div className="breadcrumb mt-1">
            <span>首页</span>
            <span>/</span>
            <span className="text-white/80">工厂管理</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              type="text"
              placeholder="搜索工厂名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-64 bg-dark-800/50 border border-white/10 rounded-lg text-sm text-white placeholder-dark-500 focus:outline-none focus:border-accent-500/30 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-dark-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 bg-dark-800/50 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-accent-500/30 transition-all"
            >
              <option value="efficiency">按效率排序</option>
              <option value="waste">按处理量排序</option>
              <option value="compliance">按达标率排序</option>
              <option value="name">按名称排序</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFactories.map((factory, index) => {
          const factoryUnits = getUnitsByFactoryId(factory.id);
          const province = provinces.find(p => p.id === factory.provinceId);
          const runningUnits = factoryUnits.filter(u => u.status === 'running').length;

          const unitData = factoryUnits.map(u => realtimeData.get(u.id)).filter(Boolean);
          const avgTemp = unitData.length > 0
            ? Math.round(unitData.reduce((sum, d) => sum + (d?.furnaceTemp || 0), 0) / unitData.length)
            : null;

          return (
            <motion.div
              key={factory.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              onClick={() => navigate(`/factory/${factory.id}`)}
              className="glass-card-hover p-6 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-warning-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Factory className="w-6 h-6 text-accent-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold truncate max-w-[200px] group-hover:text-accent-500 transition-colors">
                      {factory.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-dark-500 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate max-w-[150px]">{province?.name}</span>
                    </div>
                  </div>
                </div>
                <span className={`
                  px-2 py-1 rounded text-xs font-medium
                  ${factory.efficiency > 580 ? 'bg-success-500/15 text-success-500' :
                    factory.efficiency > 520 ? 'bg-warning-500/15 text-warning-500' :
                    'bg-danger-500/15 text-danger-500'}
                `}>
                  {factory.efficiency} kWh/吨
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-primary-400">{factory.todayWaste.toLocaleString()}</p>
                  <p className="text-xs text-dark-500">日处理(吨)</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-accent-500">{factory.todayPower.toLocaleString()}</p>
                  <p className="text-xs text-dark-500">日发电(万度)</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-success-500">{factory.complianceRate}%</p>
                  <p className="text-xs text-dark-500">达标率</p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent-500" />
                    <span className="text-sm text-dark-400">机组状态</span>
                  </div>
                  <span className="text-sm">
                    <span className="text-success-500 font-medium">{runningUnits}</span>
                    <span className="text-dark-500">/{factoryUnits.length} 运行中</span>
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {factoryUnits.map(unit => (
                    <div
                      key={unit.id}
                      className={`
                        flex-1 h-2 rounded-full relative overflow-hidden
                        ${unit.status === 'running' ? 'bg-success-500/30' :
                          unit.status === 'standby' ? 'bg-warning-500/30' :
                          'bg-dark-600'}
                      `}
                      title={`${unit.name}: ${UNIT_STATUS_NAMES[unit.status]}`}
                    >
                      {unit.status === 'running' && (
                        <motion.div
                          className="absolute inset-0 bg-success-500"
                          initial={{ x: '-100%' }}
                          animate={{ x: '100%' }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {avgTemp && (
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-dark-500">平均炉温</span>
                  <span className={`font-medium ${avgTemp > 1000 ? 'text-danger-500' : avgTemp > 900 ? 'text-warning-500' : 'text-success-500'}`}>
                    {avgTemp}°C
                  </span>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-success-500" />
                  <span className="text-dark-400">设备可用率</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${factory.availabilityRate > 92 ? 'bg-success-500' : factory.availabilityRate > 85 ? 'bg-warning-500' : 'bg-danger-500'}`}
                      style={{ width: `${factory.availabilityRate}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{factory.availabilityRate}%</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredFactories.length === 0 && (
        <div className="glass-card p-12 text-center">
          <Factory className="w-16 h-16 mx-auto mb-4 text-dark-600" />
          <p className="text-dark-500">没有找到匹配的工厂</p>
        </div>
      )}
    </div>
  );
};

export default Factories;
