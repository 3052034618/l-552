import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Filter,
  Search,
  ChevronDown,
  AlertOctagon,
  CheckCircle,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import {
  ALERT_TYPE_NAMES,
  ROLE_NAMES,
  type Alert,
  type AlertLevel,
  type AlertStatus,
} from '@/types';

const AlertCenter: React.FC = () => {
  const navigate = useNavigate();
  const { alerts, getFilteredFactories, user } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<AlertLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AlertStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredFactories = useMemo(() => getFilteredFactories(), [getFilteredFactories]);
  const factoryIds = useMemo(
    () => new Set(filteredFactories.map(f => f.id)),
    [filteredFactories]
  );

  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      if (!factoryIds.has(alert.factoryId)) return false;

      if (searchTerm) {
        const factory = filteredFactories.find(f => f.id === alert.factoryId);
        const searchLower = searchTerm.toLowerCase();
        if (
          !factory?.name.toLowerCase().includes(searchLower) &&
          !alert.parameterName.toLowerCase().includes(searchLower)
        ) {
          return false;
        }
      }

      if (levelFilter !== 'all' && alert.level !== levelFilter) return false;
      if (statusFilter !== 'all' && alert.status !== statusFilter) return false;
      if (typeFilter !== 'all' && alert.type !== typeFilter) return false;

      return true;
    });
  }, [alerts, factoryIds, filteredFactories, searchTerm, levelFilter, statusFilter, typeFilter]);

  const activeAlerts = useMemo(
    () => filteredAlerts.filter(a => a.status !== 'resolved'),
    [filteredAlerts]
  );

  const level2Alerts = useMemo(
    () => activeAlerts.filter(a => a.level === 2),
    [activeAlerts]
  );

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusLabel = (status: AlertStatus) => {
    switch (status) {
      case 'pending':
        return '待处理';
      case 'processing':
        return '处理中';
      case 'approved':
        return '已批准';
      case 'resolved':
        return '已解决';
    }
  };

  const getStatusColor = (status: AlertStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-warning-500/20 text-warning-500';
      case 'processing':
        return 'bg-info-500/20 text-info-500';
      case 'approved':
        return 'bg-success-500/20 text-success-500';
      case 'resolved':
        return 'bg-dark-500/20 text-dark-400';
    }
  };

  const getApprovalProgress = (alert: Alert) => {
    if (alert.level !== 2 || alert.approvalSteps.length === 0) return null;
    const completed = alert.approvalSteps.filter(s => s.status !== 'pending').length;
    return { completed, total: alert.approvalSteps.length };
  };

  const canApprove = (alert: Alert) => {
    if (!user || alert.level !== 2) return false;
    if (alert.status === 'approved' || alert.status === 'resolved') return false;

    const roleOrder = ['shiftSupervisor', 'factory', 'epa'];
    const userRoleIndex = roleOrder.indexOf(user.role);
    if (userRoleIndex === -1) return false;

    const currentStep = alert.approvalSteps.findIndex(s => s.status === 'pending');
    return currentStep === userRoleIndex;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-header"
      >
        <div>
          <h2 className="page-title">预警中心</h2>
          <div className="breadcrumb mt-1">
            <span>首页</span>
            <span>/</span>
            <span className="text-white/80">预警中心</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning-500" />
            <div>
              <p className="text-2xl font-bold">{activeAlerts.length}</p>
              <p className="text-xs text-dark-400">活跃预警</p>
            </div>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-danger-500" />
            <div>
              <p className="text-2xl font-bold text-danger-500">{level2Alerts.length}</p>
              <p className="text-xs text-dark-400">二级预警</p>
            </div>
          </div>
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
              placeholder="搜索工厂名称或预警参数..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-dark-400" />
            <span className="text-sm text-dark-400">筛选：</span>
          </div>

          <div className="relative">
            <select
              value={levelFilter}
              onChange={e => setLevelFilter(e.target.value as AlertLevel | 'all')}
              className="appearance-none pl-3 pr-8 py-2 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 cursor-pointer"
            >
              <option value="all">全部级别</option>
              <option value={1}>一级预警</option>
              <option value={2}>二级预警</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as AlertStatus | 'all')}
              className="appearance-none pl-3 pr-8 py-2 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 cursor-pointer"
            >
              <option value="all">全部状态</option>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="approved">已批准</option>
              <option value="resolved">已解决</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 cursor-pointer"
            >
              <option value="all">全部类型</option>
              <option value="emission">排放超标</option>
              <option value="availability">设备可用率低</option>
              <option value="capacity">处理能力不足</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  预警级别
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  工厂名称
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  预警参数
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  阈值 / 当前值
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  持续时间
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  开始时间
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  审批进度
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredAlerts.map((alert, index) => {
                const factory = filteredFactories.find(f => f.id === alert.factoryId);
                const progress = getApprovalProgress(alert);
                const needsApproval = canApprove(alert);

                return (
                  <motion.tr
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + index * 0.03 }}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          alert.level === 2
                            ? 'bg-danger-500/20 text-danger-500'
                            : 'bg-warning-500/20 text-warning-500'
                        }`}
                      >
                        {alert.level === 2 ? '二级预警' : '一级预警'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {factory?.name || '未知工厂'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{alert.parameterName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-dark-300">{ALERT_TYPE_NAMES[alert.type]}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-dark-400">{alert.threshold}</span>
                      <span className="mx-2">/</span>
                      <span
                        className={
                          alert.level === 2 ? 'text-danger-500 font-medium' : 'text-warning-500 font-medium'
                        }
                      >
                        {alert.currentValue}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="flex items-center gap-1 text-dark-300">
                        <Clock className="w-3 h-3" />
                        {alert.duration} 分钟
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-dark-300">
                      {formatDate(alert.startTime)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {progress ? (
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-accent-500 rounded-full transition-all duration-300"
                              style={{ width: `${(progress.completed / progress.total) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-dark-400">
                            {progress.completed}/{progress.total}
                          </span>
                        </div>
                      ) : (
                        <span className="text-dark-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                          alert.status
                        )}`}
                      >
                        {getStatusLabel(alert.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/alerts/${alert.id}`)}
                          className="px-3 py-1.5 text-sm text-accent-500 hover:text-accent-400 hover:bg-accent-500/10 rounded-lg transition-colors"
                        >
                          详情
                        </button>
                        {needsApproval && (
                          <span className="px-2 py-0.5 text-xs bg-danger-500/20 text-danger-500 rounded animate-pulse">
                            待您审批
                          </span>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredAlerts.length === 0 && (
          <div className="py-16 text-center">
            <CheckCircle className="w-12 h-12 text-success-500/50 mx-auto mb-4" />
            <p className="text-dark-400">暂无符合条件的预警</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AlertCenter;
