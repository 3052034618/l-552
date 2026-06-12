import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Zap,
  Target,
  Activity,
  Gauge,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  Download,
  Calendar,
  Factory,
  Lightbulb,
  Clock,
} from 'lucide-react';
import { getReportById } from '@/data/reports';
import { getFactoryById } from '@/data/factories';
import type { WeeklyReport } from '@/types';

const ReportDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const report = useMemo(() => {
    if (!id) return null;
    return getReportById(id);
  }, [id]);

  const factory = useMemo(() => {
    if (!report) return null;
    return getFactoryById(report.factoryId);
  }, [report]);

  const avgEfficiency = useMemo(() => {
    if (!report) return 0;
    return report.weeklyData.reduce((sum, d) => sum + d.efficiency, 0) / report.weeklyData.length;
  }, [report]);

  const getTrendIcon = (value: number) => {
    if (value > 0) return <TrendingUp className="w-4 h-4 text-success-500" />;
    if (value < 0) return <TrendingDown className="w-4 h-4 text-danger-500" />;
    return <Activity className="w-4 h-4 text-dark-400" />;
  };

  const getTrendColor = (value: number) => {
    if (value > 0) return 'text-success-500';
    if (value < 0) return 'text-danger-500';
    return 'text-dark-400';
  };

  const getStatusIndicator = (value: number, thresholds: [number, number], inverted = false) => {
    const [good, warning] = thresholds;
    if (inverted) {
      if (value <= good) return { color: 'bg-success-500', label: '优秀' };
      if (value <= warning) return { color: 'bg-warning-500', label: '良好' };
      return { color: 'bg-danger-500', label: '需改进' };
    } else {
      if (value >= good) return { color: 'bg-success-500', label: '优秀' };
      if (value >= warning) return { color: 'bg-warning-500', label: '良好' };
      return { color: 'bg-danger-500', label: '需改进' };
    }
  };

  if (!report || !factory) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <p className="text-dark-400 text-lg mb-4">报告不存在</p>
        <button
          onClick={() => navigate('/reports')}
          className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white rounded-lg transition-colors"
        >
          返回报告列表
        </button>
      </div>
    );
  }

  const maxPower = Math.max(...report.weeklyData.map(d => d.power));
  const complianceStatus = getStatusIndicator(report.complianceRate, [98, 95]);
  const failureStatus = getStatusIndicator(report.equipmentFailureRate, [1.5, 2.5], true);
  const efficiencyStatus = getStatusIndicator(avgEfficiency, [550, 500]);
  const heatLossStatus = getStatusIndicator(report.heatLossRate, [3, 5], true);

  const rankingPercent = Math.round((report.efficiencyRanking / report.totalFactories) * 100);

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
            <div className="flex items-center gap-3">
              <h2 className="page-title">运营诊断报告</h2>
              <span className="px-3 py-1 bg-accent-500/20 text-accent-500 rounded-full text-sm font-medium">
                周报
              </span>
            </div>
            <div className="breadcrumb mt-1">
              <span onClick={() => navigate('/dashboard')} className="cursor-pointer hover:text-white">
                首页
              </span>
              <span>/</span>
              <span onClick={() => navigate('/reports')} className="cursor-pointer hover:text-white">
                运营报告
              </span>
              <span>/</span>
              <span className="text-accent-500">{report.id}</span>
            </div>
          </div>
        </div>

        <button
          className="px-4 py-2 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4" />
          下载PDF
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-accent-500/20 flex items-center justify-center">
                  <FileText className="w-7 h-7 text-accent-500" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-semibold">{report.factoryName}</h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-dark-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {report.weekStart} ~ {report.weekEnd}
                    </span>
                    <span className="flex items-center gap-1">
                      <Factory className="w-4 h-4" />
                      日处理能力 {factory.dailyCapacity}吨
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <p className="text-3xl font-bold text-accent-500">#{report.efficiencyRanking}</p>
                <p className="text-sm text-dark-400">全国效率排名</p>
                <p className="text-xs text-dark-500 mt-1">
                  超过 {100 - rankingPercent}% 的工厂
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-dark-800/50 rounded-xl">
                <div className="flex items-center gap-2 text-dark-400 text-xs mb-2">
                  <Zap className="w-4 h-4" />
                  周发电量
                </div>
                <p className="text-2xl font-bold">{report.powerGeneration.total.toLocaleString()}</p>
                <p className="text-xs text-dark-400">万度</p>
                <div className="flex items-center gap-2 mt-2 text-xs">
                  <div className="flex items-center gap-1">
                    {getTrendIcon(report.powerGeneration.yoy)}
                    <span className={getTrendColor(report.powerGeneration.yoy)}>
                      {report.powerGeneration.yoy > 0 ? '+' : ''}{report.powerGeneration.yoy}%
                    </span>
                    <span className="text-dark-500">同比</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(report.powerGeneration.mom)}
                    <span className={getTrendColor(report.powerGeneration.mom)}>
                      {report.powerGeneration.mom > 0 ? '+' : ''}{report.powerGeneration.mom}%
                    </span>
                    <span className="text-dark-500">环比</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-dark-800/50 rounded-xl">
                <div className="flex items-center gap-2 text-dark-400 text-xs mb-2">
                  <Target className="w-4 h-4" />
                  排放达标率
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">{report.complianceRate}%</p>
                  <span className={`w-2 h-2 rounded-full ${complianceStatus.color}`} />
                </div>
                <p className="text-xs text-dark-400 mt-1">{complianceStatus.label}</p>
              </div>

              <div className="p-4 bg-dark-800/50 rounded-xl">
                <div className="flex items-center gap-2 text-dark-400 text-xs mb-2">
                  <Activity className="w-4 h-4" />
                  设备故障率
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">{report.equipmentFailureRate}%</p>
                  <span className={`w-2 h-2 rounded-full ${failureStatus.color}`} />
                </div>
                <p className="text-xs text-dark-400 mt-1">{failureStatus.label}</p>
              </div>

              <div className="p-4 bg-dark-800/50 rounded-xl">
                <div className="flex items-center gap-2 text-dark-400 text-xs mb-2">
                  <Gauge className="w-4 h-4" />
                  热灼减率
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">{report.heatLossRate}%</p>
                  <span className={`w-2 h-2 rounded-full ${heatLossStatus.color}`} />
                </div>
                <p className="text-xs text-dark-400 mt-1">{heatLossStatus.label}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">本周数据趋势</h3>

            <div className="relative h-[300px] mb-4">
              <div className="absolute inset-0 flex items-end gap-2">
                {report.weeklyData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex flex-col gap-1 h-full justify-end">
                      <div
                        className="w-full bg-gradient-to-t from-accent-500 to-accent-400 rounded-t transition-all hover:opacity-80"
                        style={{ height: `${(day.power / maxPower) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-dark-500 mt-2">{day.date}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center">
              {report.weeklyData.map((day, index) => (
                <div key={index} className="p-2 bg-dark-800/50 rounded-lg">
                  <p className="text-xs text-dark-400 mb-1">{day.date}</p>
                  <p className="text-sm font-medium">{day.power}万度</p>
                  <p className="text-xs text-dark-500">{day.waste}吨</p>
                  <p className="text-xs text-accent-500">{day.efficiency}kWh/吨</p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-accent-500 rounded" />
                <span className="text-dark-400">发电量</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 bg-dark-700 rounded" />
                <span className="text-dark-400">垃圾处理量</span>
              </div>
            </div>
          </motion.div>

          {report.recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-display font-semibold mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-warning-500" />
                优化建议
              </h3>

              <div className="space-y-3">
                {report.recommendations.map((rec, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + index * 0.05 }}
                    className="p-4 bg-dark-800/50 rounded-xl border border-white/5 hover:border-accent-500/20 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-sm font-bold text-accent-500">{index + 1}</span>
                      </div>
                      <div>
                        <p className="text-dark-200">{rec}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-dark-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            建议1-2周内实施
                          </span>
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            预计提升效率 2-5%
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">效率对比分析</h3>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-dark-400">吨垃圾发电量</span>
                  <span className="text-sm font-medium">
                    {Math.round(avgEfficiency)} kWh/吨
                  </span>
                </div>
                <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent-500 to-accent-400 rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min((avgEfficiency / 650) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-dark-500 mt-1">
                  <span>400</span>
                  <span>行业平均 520</span>
                  <span>650</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <div className="text-center">
                  <p className="text-2xl font-bold text-success-500">
                    {(avgEfficiency / 520 * 100 - 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-dark-400">较行业平均</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-info-500">
                    {(avgEfficiency / 650 * 100).toFixed(0)}%
                  </p>
                  <p className="text-xs text-dark-400">达到优秀值</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">健康度评分</h3>

            <div className="relative w-48 h-48 mx-auto">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(report.complianceRate / 100) * 251.2} 251.2`}
                  transform="rotate(-90 50 50)"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#F97316" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-4xl font-bold">{Math.round(
                  (report.complianceRate * 0.4 +
                   (100 - report.equipmentFailureRate * 10) * 0.3 +
                   (avgEfficiency / 650 * 100) * 0.3)
                )}</p>
                <p className="text-sm text-dark-400">综合评分</p>
              </div>
            </div>

            <div className="space-y-3 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-400">排放合规</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{Math.round(report.complianceRate * 0.4)}分</span>
                  {report.complianceRate >= 98 ? (
                    <CheckCircle className="w-4 h-4 text-success-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-warning-500" />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-400">设备稳定</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{Math.round((100 - report.equipmentFailureRate * 10) * 0.3)}分</span>
                  {report.equipmentFailureRate <= 1.5 ? (
                    <CheckCircle className="w-4 h-4 text-success-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-warning-500" />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-dark-400">发电效率</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{Math.round((avgEfficiency / 650 * 100) * 0.3)}分</span>
                  {avgEfficiency >= 550 ? (
                    <CheckCircle className="w-4 h-4 text-success-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-warning-500" />
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">检修计划建议</h3>

            <div className="space-y-3">
              {report.equipmentFailureRate > 2 && (
                <div className="p-3 bg-danger-500/10 border border-danger-500/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-danger-500" />
                    <span className="font-medium text-danger-500">紧急检修</span>
                  </div>
                  <p className="text-sm text-dark-300">设备故障率偏高，建议安排全面检修</p>
                </div>
              )}

              {avgEfficiency < 520 && (
                <div className="p-3 bg-warning-500/10 border border-warning-500/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-warning-500" />
                    <span className="font-medium text-warning-500">效率优化</span>
                  </div>
                  <p className="text-sm text-dark-300">建议检查余热锅炉，清理受热面积灰</p>
                </div>
              )}

              {report.heatLossRate > 4 && (
                <div className="p-3 bg-warning-500/10 border border-warning-500/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-warning-500" />
                    <span className="font-medium text-warning-500">燃烧优化</span>
                  </div>
                  <p className="text-sm text-dark-300">热灼减率偏高，建议优化燃烧控制参数</p>
                </div>
              )}

              {report.equipmentFailureRate <= 1.5 && avgEfficiency >= 550 && report.heatLossRate <= 3 && (
                <div className="p-3 bg-success-500/10 border border-success-500/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-success-500" />
                    <span className="font-medium text-success-500">状态良好</span>
                  </div>
                  <p className="text-sm text-dark-300">各项指标正常，按计划进行例行维护即可</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetail;
