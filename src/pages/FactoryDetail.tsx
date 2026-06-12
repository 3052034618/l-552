import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Trash2,
  Zap,
  ThermometerSun,
  Gauge,
  AlertTriangle,
  Clock,
  Wrench,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { provinces } from '@/data/provinces';
import { getUnitsByFactoryId } from '@/data/factories';
import {
  generate7DayHistory,
  generateEmissionDistribution,
  generateMaintenanceRecords,
} from '@/data/realtime';
import { getAlertsByFactoryId } from '@/data/alerts';
import PowerTrendChart from '@/components/charts/PowerTrendChart';
import EmissionChart from '@/components/charts/EmissionChart';
import MetricCard from '@/components/MetricCard';
import {
  UNIT_STATUS_NAMES,
  ALERT_TYPE_NAMES,
  EMISSION_THRESHOLDS,
} from '@/types';
import type { MaintenanceRecord } from '@/types';

const FactoryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getFactoryById, realtimeData, units } = useStore();

  const [activeTab, setActiveTab] = useState<'trend' | 'emission' | 'maintenance'>('trend');

  const factory = useMemo(() => {
    if (!id) return null;
    return getFactoryById(id);
  }, [id, getFactoryById]);

  const factoryUnits = useMemo(() => {
    if (!id) return [];
    const storeUnits = units.get(id);
    return storeUnits || getUnitsByFactoryId(id);
  }, [id, units]);

  const province = useMemo(() => {
    if (!factory) return null;
    return provinces.find(p => p.id === factory.provinceId);
  }, [factory]);

  const historyData = useMemo(() => {
    if (!id || factoryUnits.length === 0) return [];
    return generate7DayHistory(id, factoryUnits.map(u => u.id));
  }, [id, factoryUnits]);

  const emissionData = useMemo(() => {
    if (!id || factoryUnits.length === 0) return [];
    return generateEmissionDistribution(id, factoryUnits.map(u => u.id));
  }, [id, factoryUnits]);

  const maintenanceRecords = useMemo(() => {
    if (factoryUnits.length === 0) return [];
    return generateMaintenanceRecords(factoryUnits.map(u => u.id));
  }, [factoryUnits]);

  const factoryAlerts = useMemo(() => {
    if (!id) return [];
    return getAlertsByFactoryId(id);
  }, [id]);

  const unitRealtimeData = useMemo(() => {
    const data: Record<string, any> = {};
    factoryUnits.forEach(unit => {
      const rt = realtimeData.get(unit.id);
      if (rt) data[unit.id] = rt;
    });
    return data;
  }, [factoryUnits, realtimeData]);

  if (!factory) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <p className="text-dark-400 text-lg mb-4">工厂不存在</p>
        <button
          onClick={() => navigate('/factories')}
          className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white rounded-lg transition-colors"
        >
          返回工厂列表
        </button>
      </div>
    );
  }

  const activeAlerts = factoryAlerts.filter(a => a.status !== 'resolved');
  const recentMaintenance = maintenanceRecords.slice(0, 10);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMaintenanceTypeIcon = (type: MaintenanceRecord['type']) => {
    switch (type) {
      case 'scheduled':
        return <Wrench className="w-4 h-4 text-info-500" />;
      case 'emergency':
        return <AlertTriangle className="w-4 h-4 text-danger-500" />;
      case 'inspection':
        return <CheckCircle className="w-4 h-4 text-success-500" />;
    }
  };

  const getMaintenanceTypeLabel = (type: MaintenanceRecord['type']) => {
    switch (type) {
      case 'scheduled':
        return '定期检修';
      case 'emergency':
        return '紧急维修';
      case 'inspection':
        return '安全检查';
    }
  };

  const getMaintenanceStatusLabel = (status: MaintenanceRecord['status']) => {
    switch (status) {
      case 'completed':
        return '已完成';
      case 'in_progress':
        return '进行中';
      case 'scheduled':
        return '计划中';
    }
  };

  const getMaintenanceStatusColor = (status: MaintenanceRecord['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-success-500/20 text-success-500';
      case 'in_progress':
        return 'bg-warning-500/20 text-warning-500';
      case 'scheduled':
        return 'bg-info-500/20 text-info-500';
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-header"
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="page-title">{factory.name}</h2>
            <div className="breadcrumb mt-1">
              <span onClick={() => navigate('/dashboard')} className="cursor-pointer hover:text-white">
                首页
              </span>
              <span>/</span>
              <span onClick={() => navigate('/factories')} className="cursor-pointer hover:text-white">
                工厂列表
              </span>
              <span>/</span>
              <span className="text-accent-500">{factory.name}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-dark-400">
            <MapPin className="w-4 h-4" />
            <span className="text-sm">{province?.name} · {factory.address}</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <MetricCard
          title="日处理能力"
          value={factory.dailyCapacity.toLocaleString()}
          unit="吨"
          icon={<Trash2 className="w-5 h-5" />}
          accentColor="#3B82F6"
        />
        <MetricCard
          title="今日发电量"
          value={factory.todayPower.toLocaleString()}
          unit="万度"
          icon={<Zap className="w-5 h-5" />}
          accentColor="#F97316"
        />
        <MetricCard
          title="吨垃圾发电量"
          value={factory.efficiency}
          unit="kWh/吨"
          trend={0.8}
          trendLabel="较上月"
          icon={<Gauge className="w-5 h-5" />}
          accentColor="#10B981"
        />
        <MetricCard
          title="热灼减率"
          value={factory.heatLossRate}
          unit="%"
          icon={<ThermometerSun className="w-5 h-5" />}
          accentColor="#8B5CF6"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <h3 className="text-lg font-display font-semibold mb-4">机组实时状态</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {factoryUnits.map((unit, index) => {
            const rt = unitRealtimeData[unit.id];
            return (
              <motion.div
                key={unit.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + index * 0.05 }}
                className="p-4 bg-dark-800/50 rounded-xl border border-white/5 hover:border-accent-500/30 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium">{unit.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      unit.status === 'running'
                        ? 'bg-success-500/20 text-success-500'
                        : unit.status === 'standby'
                        ? 'bg-info-500/20 text-info-500'
                        : 'bg-warning-500/20 text-warning-500'
                    }`}
                  >
                    {UNIT_STATUS_NAMES[unit.status]}
                  </span>
                </div>

                {rt && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-400">炉温</span>
                      <span
                        className={
                          rt.furnaceTemp > 1050 || rt.furnaceTemp < 850
                            ? 'text-danger-500'
                            : 'text-white'
                        }
                      >
                        {rt.furnaceTemp}°C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">蒸汽压力</span>
                      <span>{rt.steamPressure} MPa</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">发电功率</span>
                      <span>{rt.powerGeneration} MW</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">SO₂</span>
                      <span
                        className={
                          rt.so2 > EMISSION_THRESHOLDS.so2 ? 'text-danger-500' : 'text-white'
                        }
                      >
                        {rt.so2} mg/m³
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">NOx</span>
                      <span
                        className={
                          rt.nox > EMISSION_THRESHOLDS.nox ? 'text-danger-500' : 'text-white'
                        }
                      >
                        {rt.nox} mg/m³
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">颗粒物</span>
                      <span
                        className={
                          rt.particulate > EMISSION_THRESHOLDS.particulate
                            ? 'text-danger-500'
                            : 'text-white'
                        }
                      >
                        {rt.particulate} mg/m³
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-white/5">
                  <div className="flex justify-between text-xs text-dark-400">
                    <span>可用率: {unit.availabilityRate}%</span>
                    <span>累计运行: {(unit.totalRunningHours / 10000).toFixed(1)}万小时</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {activeAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-display font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-danger-500" />
            当前预警 ({activeAlerts.length})
          </h3>
          <div className="space-y-3">
            {activeAlerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + index * 0.05 }}
                onClick={() => navigate(`/alerts/${alert.id}`)}
                className={`p-4 rounded-xl cursor-pointer transition-all ${
                  alert.level === 2
                    ? 'bg-danger-500/10 border border-danger-500/30 hover:bg-danger-500/20'
                    : 'bg-warning-500/10 border border-warning-500/30 hover:bg-warning-500/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        alert.level === 2
                          ? 'bg-danger-500 text-white'
                          : 'bg-warning-500 text-white'
                      }`}
                    >
                      {alert.level === 2 ? '二级预警' : '一级预警'}
                    </span>
                    <span className="font-medium">{alert.parameterName}</span>
                  </div>
                  <span className="text-sm text-dark-400">
                    {ALERT_TYPE_NAMES[alert.type]} · 持续 {alert.duration} 分钟
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-dark-400">
                    阈值: {alert.threshold} | 当前:{' '}
                    <span
                      className={
                        alert.level === 2 ? 'text-danger-500 font-medium' : 'text-warning-500 font-medium'
                      }
                    >
                      {alert.currentValue}
                    </span>
                  </span>
                  <span className="text-accent-500 hover:text-accent-400">查看详情 →</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab('trend')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'trend'
                ? 'bg-accent-500/20 text-accent-500 border border-accent-500/30'
                : 'text-dark-400 hover:text-white hover:bg-white/5'
            }`}
          >
            发电趋势
          </button>
          <button
            onClick={() => setActiveTab('emission')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'emission'
                ? 'bg-accent-500/20 text-accent-500 border border-accent-500/30'
                : 'text-dark-400 hover:text-white hover:bg-white/5'
            }`}
          >
            排放分布
          </button>
          <button
            onClick={() => setActiveTab('maintenance')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'maintenance'
                ? 'bg-accent-500/20 text-accent-500 border border-accent-500/30'
                : 'text-dark-400 hover:text-white hover:bg-white/5'
            }`}
          >
            维修时间线
          </button>
        </div>

        {activeTab === 'trend' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-display font-semibold">近7天发电趋势</h3>
              <span className="text-sm text-dark-400">
                双Y轴显示：发电量（万度）· 吨垃圾发电量（kWh/吨）
              </span>
            </div>
            {historyData.length > 0 ? (
              <PowerTrendChart
                data={historyData}
                unitNames={factoryUnits.map(u => u.name)}
              />
            ) : (
              <div className="h-[400px] flex items-center justify-center text-dark-400">
                暂无数据
              </div>
            )}
          </div>
        )}

        {activeTab === 'emission' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-display font-semibold">排放浓度分布</h3>
              <div className="flex items-center gap-4 text-sm text-dark-400">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-danger-500" />
                  SO₂阈值: {EMISSION_THRESHOLDS.so2} mg/m³
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-danger-500" />
                  NOx阈值: {EMISSION_THRESHOLDS.nox} mg/m³
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-danger-500" />
                  颗粒物阈值: {EMISSION_THRESHOLDS.particulate} mg/m³
                </span>
              </div>
            </div>
            {emissionData.length > 0 ? (
              <EmissionChart data={emissionData} />
            ) : (
              <div className="h-[350px] flex items-center justify-center text-dark-400">
                暂无数据
              </div>
            )}
          </div>
        )}

        {activeTab === 'maintenance' && (
          <div className="space-y-4">
            <h3 className="text-lg font-display font-semibold">设备维修时间线</h3>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-white/10" />
              <div className="space-y-4">
                {recentMaintenance.map((record, index) => {
                  const unit = factoryUnits.find(u => u.id === record.unitId);
                  return (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.45 + index * 0.05 }}
                      className="relative pl-10"
                    >
                      <div
                        className={`absolute left-2 w-5 h-5 rounded-full border-2 border-dark-900 flex items-center justify-center ${
                          record.status === 'completed'
                            ? 'bg-success-500'
                            : record.status === 'in_progress'
                            ? 'bg-warning-500'
                            : 'bg-info-500'
                        }`}
                      >
                        {record.status === 'completed' ? (
                          <CheckCircle className="w-3 h-3 text-white" />
                        ) : record.status === 'in_progress' ? (
                          <Clock className="w-3 h-3 text-white animate-spin" />
                        ) : (
                          <Clock className="w-3 h-3 text-white" />
                        )}
                      </div>

                      <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            {getMaintenanceTypeIcon(record.type)}
                            <span className="font-medium">{record.description}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${getMaintenanceStatusColor(
                              record.status
                            )}`}
                          >
                            {getMaintenanceStatusLabel(record.status)}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-dark-400">
                          <span>{unit?.name}</span>
                          <span className="flex items-center gap-1">
                            <Wrench className="w-3 h-3" />
                            {getMaintenanceTypeLabel(record.type)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(record.startTime)}
                            {record.endTime && ` - ${formatDate(record.endTime)}`}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default FactoryDetail;
