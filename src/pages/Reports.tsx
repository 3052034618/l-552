import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Search,
  ChevronRight,
  Download,
  Zap,
  Target,
  Activity,
  Gauge,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getLatestReports } from '@/data/reports';
import type { WeeklyReport } from '@/types';

const Reports: React.FC = () => {
  const navigate = useNavigate();
  const { getFilteredFactories, user } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'efficiency' | 'power'>('date');

  const filteredFactories = useMemo(() => getFilteredFactories(), [getFilteredFactories]);
  const factoryIds = useMemo(
    () => new Set(filteredFactories.map(f => f.id)),
    [filteredFactories]
  );

  const reports = useMemo(() => {
    let data = getLatestReports(50).filter(r => factoryIds.has(r.factoryId));

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      data = data.filter(
        r =>
          r.factoryName.toLowerCase().includes(searchLower) ||
          r.weekStart.includes(searchLower) ||
          r.weekEnd.includes(searchLower)
      );
    }

    data = [...data].sort((a, b) => {
      switch (sortBy) {
        case 'efficiency':
          return b.weeklyData.reduce((sum, d) => sum + d.efficiency, 0) / b.weeklyData.length -
                 a.weeklyData.reduce((sum, d) => sum + d.efficiency, 0) / a.weeklyData.length;
        case 'power':
          return b.powerGeneration.total - a.powerGeneration.total;
        default:
          return new Date(b.weekEnd).getTime() - new Date(a.weekEnd).getTime();
      }
    });

    return data;
  }, [factoryIds, searchTerm, sortBy]);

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

  const getReportStatus = (report: WeeklyReport) => {
    const avgEfficiency = report.weeklyData.reduce((sum, d) => sum + d.efficiency, 0) / report.weeklyData.length;
    const hasIssues = report.recommendations.length > 1 ||
                     report.complianceRate < 95 ||
                     report.equipmentFailureRate > 2.5 ||
                     avgEfficiency < 500;

    if (hasIssues) return { label: '需关注', color: 'bg-warning-500/20 text-warning-500', icon: <AlertTriangle className="w-3 h-3" /> };
    return { label: '优秀', color: 'bg-success-500/20 text-success-500', icon: <CheckCircle className="w-3 h-3" /> };
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-header"
      >
        <div>
          <h2 className="page-title">运营诊断报告</h2>
          <div className="breadcrumb mt-1">
            <span>首页</span>
            <span>/</span>
            <span className="text-white/80">运营诊断报告</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="px-4 py-2 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            导出报告
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="搜索工厂名称或日期..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-dark-400">排序：</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 cursor-pointer"
            >
              <option value="date">按日期</option>
              <option value="efficiency">按效率</option>
              <option value="power">按发电量</option>
            </select>
          </div>
        </div>
      </motion.div>

      <div className="space-y-4">
        {reports.map((report, index) => {
          const status = getReportStatus(report);
          const avgEfficiency = report.weeklyData.reduce((sum, d) => sum + d.efficiency, 0) / report.weeklyData.length;

          return (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.03 }}
              onClick={() => navigate(`/reports/${report.id}`)}
              className="glass-card p-6 cursor-pointer hover:border-accent-500/30 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent-500/20 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-accent-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-display font-semibold">{report.factoryName}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${status.color}`}>
                        {status.icon}
                        {status.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-sm text-dark-400">
                      <Calendar className="w-4 h-4" />
                      <span>{report.weekStart} ~ {report.weekEnd}</span>
                      <span className="mx-2">·</span>
                      <span>全国排名 #{report.efficiencyRanking}/{report.totalFactories}</span>
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-dark-500 group-hover:text-accent-500 group-hover:translate-x-1 transition-all" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="p-3 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                    <Zap className="w-3 h-3" />
                    周发电量
                  </div>
                  <p className="text-xl font-bold">{report.powerGeneration.total.toLocaleString()}<span className="text-sm font-normal text-dark-400">万度</span></p>
                  <div className="flex items-center gap-1 mt-1 text-xs">
                    {getTrendIcon(report.powerGeneration.yoy)}
                    <span className={getTrendColor(report.powerGeneration.yoy)}>
                      {report.powerGeneration.yoy > 0 ? '+' : ''}{report.powerGeneration.yoy}% 同比
                    </span>
                    <span className="text-dark-500 mx-1">|</span>
                    {getTrendIcon(report.powerGeneration.mom)}
                    <span className={getTrendColor(report.powerGeneration.mom)}>
                      {report.powerGeneration.mom > 0 ? '+' : ''}{report.powerGeneration.mom}% 环比
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                    <Target className="w-3 h-3" />
                    排放达标率
                  </div>
                  <p className="text-xl font-bold">{report.complianceRate}<span className="text-sm font-normal text-dark-400">%</span></p>
                  <div className="mt-1 text-xs">
                    <span className={report.complianceRate >= 98 ? 'text-success-500' : report.complianceRate >= 95 ? 'text-warning-500' : 'text-danger-500'}>
                      {report.complianceRate >= 98 ? '优秀' : report.complianceRate >= 95 ? '良好' : '需改进'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                    <Activity className="w-3 h-3" />
                    设备故障率
                  </div>
                  <p className="text-xl font-bold">{report.equipmentFailureRate}<span className="text-sm font-normal text-dark-400">%</span></p>
                  <div className="mt-1 text-xs">
                    <span className={report.equipmentFailureRate <= 1.5 ? 'text-success-500' : report.equipmentFailureRate <= 2.5 ? 'text-warning-500' : 'text-danger-500'}>
                      {report.equipmentFailureRate <= 1.5 ? '低' : report.equipmentFailureRate <= 2.5 ? '中' : '高'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                    <Gauge className="w-3 h-3" />
                    平均效率
                  </div>
                  <p className="text-xl font-bold">{Math.round(avgEfficiency)}<span className="text-sm font-normal text-dark-400">kWh/吨</span></p>
                  <div className="mt-1 text-xs">
                    <span className={avgEfficiency >= 550 ? 'text-success-500' : avgEfficiency >= 500 ? 'text-warning-500' : 'text-danger-500'}>
                      {avgEfficiency >= 550 ? '优秀' : avgEfficiency >= 500 ? '良好' : '偏低'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                    <AlertTriangle className="w-3 h-3" />
                    优化建议
                  </div>
                  <p className="text-xl font-bold">{report.recommendations.length}<span className="text-sm font-normal text-dark-400">条</span></p>
                  <div className="mt-1 text-xs">
                    <span className={report.recommendations.length <= 1 ? 'text-success-500' : report.recommendations.length <= 2 ? 'text-warning-500' : 'text-danger-500'}>
                      {report.recommendations.length <= 1 ? '无需调整' : report.recommendations.length <= 2 ? '建议关注' : '需要改进'}
                    </span>
                  </div>
                </div>
              </div>

              {report.recommendations.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <h4 className="text-sm font-medium mb-2">主要优化建议：</h4>
                  <div className="flex flex-wrap gap-2">
                    {report.recommendations.slice(0, 3).map((rec, idx) => (
                      <span key={idx} className="px-3 py-1 bg-dark-800/50 rounded-full text-xs text-dark-300 max-w-md truncate">
                        {rec}
                      </span>
                    ))}
                    {report.recommendations.length > 3 && (
                      <span className="px-3 py-1 bg-dark-800/50 rounded-full text-xs text-dark-400">
                        +{report.recommendations.length - 3} 条更多
                      </span>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {reports.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-12 text-center"
        >
          <FileText className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <h3 className="text-xl font-display font-semibold mb-2">暂无报告数据</h3>
          <p className="text-dark-400">
            系统将每周自动生成运营诊断报告，请稍后查看
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default Reports;
