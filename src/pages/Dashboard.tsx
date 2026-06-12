import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Zap, CheckCircle, Activity, ThermometerSun, AlertTriangle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { provinces } from '@/data/provinces';
import ChinaHeatMap from '@/components/charts/ChinaHeatMap';
import MetricCard from '@/components/MetricCard';
import EfficiencyRanking from '@/components/EfficiencyRanking';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const {
    selectedProvince,
    setSelectedProvince,
    getFilteredFactories,
    alerts,
    realtimeData,
  } = useStore();

  const navigate = useNavigate();
  const filteredFactories = getFilteredFactories();
  const activeAlerts = alerts.filter(a => a.status !== 'resolved');
  const level2Alerts = activeAlerts.filter(a => a.level === 2);

  const metrics = useMemo(() => {
    const totalWaste = filteredFactories.reduce((sum, f) => sum + f.todayWaste, 0);
    const totalPower = filteredFactories.reduce((sum, f) => sum + f.todayPower, 0);
    const avgCompliance = filteredFactories.reduce((sum, f) => sum + f.complianceRate, 0) / filteredFactories.length;
    const avgAvailability = filteredFactories.reduce((sum, f) => sum + f.availabilityRate, 0) / filteredFactories.length;

    const unitIds = Array.from(realtimeData.keys());
    let avgTemp = 0;
    unitIds.forEach(id => {
      const data = realtimeData.get(id);
      if (data) avgTemp += data.furnaceTemp;
    });
    if (unitIds.length > 0) avgTemp /= unitIds.length;

    return {
      totalWaste,
      totalPower,
      avgCompliance: Math.round(avgCompliance * 10) / 10,
      avgAvailability: Math.round(avgAvailability * 10) / 10,
      avgTemp: Math.round(avgTemp),
      alertCount: activeAlerts.length,
      level2Count: level2Alerts.length,
      factoryCount: filteredFactories.length,
    };
  }, [filteredFactories, activeAlerts, level2Alerts, realtimeData]);

  const selectedProvinceData = selectedProvince
    ? provinces.find(p => p.id === selectedProvince)
    : null;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">
            {selectedProvinceData ? `${selectedProvinceData.name} - ` : ''}运营总览
          </h2>
          <div className="breadcrumb mt-1">
            <span>首页</span>
            <span>/</span>
            <span className="text-white/80">核心看板</span>
            {selectedProvinceData && (
              <>
                <span>/</span>
                <span className="text-accent-500">{selectedProvinceData.name}</span>
              </>
            )}
          </div>
        </div>

        {level2Alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 px-4 py-2.5 bg-danger-500/10 border border-danger-500/30 rounded-lg alert-pulse"
          >
            <AlertTriangle className="w-5 h-5 text-danger-500 animate-bounce" />
            <div>
              <p className="text-sm font-medium text-danger-500">
                {level2Alerts.length} 个二级预警待处理
              </p>
              <p className="text-xs text-dark-500">请及时审批处理</p>
            </div>
            <button
              onClick={() => navigate('/alerts')}
              className="ml-2 px-3 py-1.5 bg-danger-500 hover:bg-danger-600 text-white text-sm rounded-lg transition-colors"
            >
              立即处理
            </button>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          title="今日垃圾处理量"
          value={metrics.totalWaste.toLocaleString()}
          unit="吨"
          trend={3.2}
          trendLabel="较昨日"
          icon={<Trash2 className="w-6 h-6" />}
          accentColor="#3B82F6"
          delay={0}
        />
        <MetricCard
          title="今日发电量"
          value={metrics.totalPower.toLocaleString()}
          unit="万度"
          trend={2.8}
          trendLabel="较昨日"
          icon={<Zap className="w-6 h-6" />}
          accentColor="#F97316"
          delay={0.05}
        />
        <MetricCard
          title="排放达标率"
          value={metrics.avgCompliance}
          unit="%"
          trend={0.5}
          trendLabel="较上周"
          icon={<CheckCircle className="w-6 h-6" />}
          accentColor="#10B981"
          delay={0.1}
        />
        <MetricCard
          title="设备可用率"
          value={metrics.avgAvailability}
          unit="%"
          trend={-1.2}
          trendLabel="较上周"
          icon={<Activity className="w-6 h-6" />}
          accentColor="#8B5CF6"
          delay={0.15}
        />
        <MetricCard
          title="平均炉温"
          value={metrics.avgTemp}
          unit="°C"
          icon={<ThermometerSun className="w-6 h-6" />}
          accentColor="#EF4444"
          delay={0.2}
        />
        <MetricCard
          title="活跃预警"
          value={metrics.alertCount}
          unit="个"
          icon={<AlertTriangle className="w-6 h-6" />}
          accentColor={metrics.alertCount > 0 ? '#EF4444' : '#10B981'}
          delay={0.25}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChinaHeatMap
            provinces={provinces}
            factories={filteredFactories}
            selectedProvince={selectedProvince}
            onProvinceClick={setSelectedProvince}
          />
        </div>
        <div className="lg:col-span-1">
          <EfficiencyRanking factories={filteredFactories} />
        </div>
      </div>

      {activeAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold">实时预警</h3>
            <button
              onClick={() => navigate('/alerts')}
              className="text-sm text-accent-500 hover:text-accent-400 transition-colors"
            >
              查看全部 →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeAlerts.slice(0, 6).map((alert, index) => {
              const factory = filteredFactories.find(f => f.id === alert.factoryId);
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + index * 0.05 }}
                  onClick={() => navigate(`/alerts/${alert.id}`)}
                  className={`
                    p-4 rounded-xl cursor-pointer transition-all duration-300
                    ${alert.level === 2
                      ? 'bg-danger-500/10 border border-danger-500/30 hover:bg-danger-500/20'
                      : 'bg-warning-500/10 border border-warning-500/30 hover:bg-warning-500/20'
                    }
                  `}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`
                      px-2 py-0.5 rounded text-xs font-medium
                      ${alert.level === 2 ? 'bg-danger-500 text-white' : 'bg-warning-500 text-white'}
                    `}>
                      {alert.level === 2 ? '二级' : '一级'}
                    </span>
                    <span className="text-sm font-medium truncate flex-1">
                      {alert.parameterName}
                    </span>
                  </div>
                  <p className="text-sm text-dark-400 truncate mb-2">
                    {factory?.name || '未知工厂'}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dark-500">
                      阈值: {alert.threshold} | 当前: <span className={alert.level === 2 ? 'text-danger-500' : 'text-warning-500'}>{alert.currentValue}</span>
                    </span>
                    <span className="text-dark-500">
                      {alert.duration}分钟
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;
