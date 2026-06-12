import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  AlertOctagon,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Send,
  ChevronRight,
  Building2,
  Factory,
  Landmark,
  MapPin,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getAlertById } from '@/data/alerts';
import { getFactoryById } from '@/data/factories';
import {
  ROLE_NAMES,
  ALERT_TYPE_NAMES,
  EMISSION_THRESHOLDS,
  type UserRole,
} from '@/types';

const AlertDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, updateAlertApproval, realtimeData } = useStore();

  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const alert = useMemo(() => {
    if (!id) return null;
    return getAlertById(id);
  }, [id]);

  const factory = useMemo(() => {
    if (!alert) return null;
    return getFactoryById(alert.factoryId);
  }, [alert]);

  const currentStepIndex = useMemo(() => {
    if (!alert || alert.level !== 2) return -1;
    return alert.approvalSteps.findIndex(s => s.status === 'pending');
  }, [alert]);

  const canApprove = useMemo(() => {
    if (!user || !alert || alert.level !== 2) return false;
    if (alert.status === 'approved' || alert.status === 'resolved') return false;

    const roleOrder = ['shiftSupervisor', 'factory', 'epa'] as const;
    const userRoleIndex = roleOrder.indexOf(user.role as any);
    if (userRoleIndex === -1) return false;

    return currentStepIndex === userRoleIndex;
  }, [user, alert, currentStepIndex]);

  const allApproved = useMemo(() => {
    if (!alert || alert.level !== 2) return false;
    return alert.approvalSteps.every(s => s.status === 'approved');
  }, [alert]);

  const anyRejected = useMemo(() => {
    if (!alert || alert.level !== 2) return false;
    return alert.approvalSteps.some(s => s.status === 'rejected');
  }, [alert]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const handleApprove = async (approved: boolean) => {
    if (!alert || !user || !canApprove) return;

    setSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    updateAlertApproval(alert.id, user.role, approved, comment);
    setComment('');
    setSubmitting(false);
  };

  const getStepIcon = (role: UserRole) => {
    switch (role) {
      case 'shiftSupervisor':
        return <User className="w-5 h-5" />;
      case 'factory':
        return <Factory className="w-5 h-5" />;
      case 'epa':
        return <Landmark className="w-5 h-5" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  const getStepTitle = (role: UserRole) => {
    switch (role) {
      case 'shiftSupervisor':
        return '值长确认';
      case 'factory':
        return '厂长复核';
      case 'epa':
        return '环保局批准';
      default:
        return ROLE_NAMES[role];
    }
  };

  if (!alert || !factory) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <p className="text-dark-400 text-lg mb-4">预警不存在</p>
        <button
          onClick={() => navigate('/alerts')}
          className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white rounded-lg transition-colors"
        >
          返回预警中心
        </button>
      </div>
    );
  }

  const isEmissionAlert = alert.type === 'emission';
  const currentRtData = alert.unitId ? realtimeData.get(alert.unitId) : null;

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
              <h2 className="page-title">预警详情</h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  alert.level === 2
                    ? 'bg-danger-500/20 text-danger-500'
                    : 'bg-warning-500/20 text-warning-500'
                }`}
              >
                {alert.level === 2 ? (
                  <span className="flex items-center gap-1">
                    <AlertOctagon className="w-4 h-4" />
                    二级预警
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    一级预警
                  </span>
                )}
              </span>
            </div>
            <div className="breadcrumb mt-1">
              <span onClick={() => navigate('/dashboard')} className="cursor-pointer hover:text-white">
                首页
              </span>
              <span>/</span>
              <span onClick={() => navigate('/alerts')} className="cursor-pointer hover:text-white">
                预警中心
              </span>
              <span>/</span>
              <span className="text-accent-500">{alert.id}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-6">预警信息</h3>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-dark-400 block mb-1">工厂名称</label>
                <div
                  className="flex items-center gap-2 font-medium cursor-pointer hover:text-accent-500 transition-colors"
                  onClick={() => navigate(`/factory/${factory.id}`)}
                >
                  <Building2 className="w-4 h-4 text-dark-400" />
                  {factory.name}
                </div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">预警类型</label>
                <div className="font-medium">{ALERT_TYPE_NAMES[alert.type]}</div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">预警参数</label>
                <div className="font-medium">{alert.parameterName}</div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">持续时间</label>
                <div className="flex items-center gap-2 font-medium">
                  <Clock className="w-4 h-4 text-dark-400" />
                  {alert.duration} 分钟
                </div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">阈值</label>
                <div className="font-medium">{alert.threshold}</div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">当前值</label>
                <div
                  className={`font-medium text-lg ${
                    alert.level === 2 ? 'text-danger-500' : 'text-warning-500'
                  }`}
                >
                  {alert.currentValue}
                </div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">开始时间</label>
                <div className="font-medium">{formatDate(alert.startTime)}</div>
              </div>

              <div>
                <label className="text-sm text-dark-400 block mb-1">工厂地址</label>
                <div className="flex items-center gap-2 font-medium text-sm">
                  <MapPin className="w-4 h-4 text-dark-400" />
                  {factory.address}
                </div>
              </div>
            </div>

            {isEmissionAlert && currentRtData && (
              <div className="mt-6 p-4 bg-dark-800/50 rounded-xl border border-white/5">
                <h4 className="font-medium mb-3">实时排放数据</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-dark-400 block mb-1">SO₂ (mg/m³)</label>
                    <div
                      className={`font-medium ${
                        currentRtData.so2 > EMISSION_THRESHOLDS.so2
                          ? 'text-danger-500'
                          : 'text-success-500'
                      }`}
                    >
                      {currentRtData.so2}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-dark-400 block mb-1">NOx (mg/m³)</label>
                    <div
                      className={`font-medium ${
                        currentRtData.nox > EMISSION_THRESHOLDS.nox
                          ? 'text-danger-500'
                          : 'text-success-500'
                      }`}
                    >
                      {currentRtData.nox}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-dark-400 block mb-1">颗粒物 (mg/m³)</label>
                    <div
                      className={`font-medium ${
                        currentRtData.particulate > EMISSION_THRESHOLDS.particulate
                          ? 'text-danger-500'
                          : 'text-success-500'
                      }`}
                    >
                      {currentRtData.particulate}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {alert.level === 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-display font-semibold mb-6">三级审批流程</h3>

              <div className="relative">
                <div className="absolute top-8 left-[60px] right-[60px] h-1 bg-dark-700" />
                <div
                  className="absolute top-8 left-[60px] h-1 bg-accent-500 transition-all duration-500"
                  style={{
                    width: `${(currentStepIndex / 3) * 100}%`,
                  }}
                />

                <div className="flex justify-between relative">
                  {alert.approvalSteps.map((step, index) => {
                    const isCurrentStep = index === currentStepIndex;
                    const isCompleted = step.status === 'approved' || step.status === 'rejected';
                    const isRejected = step.status === 'rejected';

                    return (
                      <div key={step.id} className="flex flex-col items-center relative z-10">
                        <div
                          className={`w-16 h-16 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${
                            isCompleted
                              ? isRejected
                                ? 'bg-danger-500 border-danger-500 text-white'
                                : 'bg-success-500 border-success-500 text-white'
                              : isCurrentStep
                              ? 'bg-accent-500 border-accent-500 text-white animate-pulse'
                              : 'bg-dark-800 border-dark-700 text-dark-500'
                          }`}
                        >
                          {isCompleted ? (
                            isRejected ? (
                              <XCircle className="w-7 h-7" />
                            ) : (
                              <CheckCircle className="w-7 h-7" />
                            )
                          ) : (
                            getStepIcon(step.role)
                          )}
                        </div>

                        <div className="mt-4 text-center">
                          <p className="font-medium">{getStepTitle(step.role)}</p>
                          <p className="text-sm text-dark-400">{ROLE_NAMES[step.role]}</p>

                          {isCompleted && step.operatorName && (
                            <div className="mt-2 text-sm">
                              <p className="text-white">{step.operatorName}</p>
                              {step.comment && (
                                <p className="text-dark-400 mt-1 max-w-[150px]">{step.comment}</p>
                              )}
                              {step.timestamp && (
                                <p className="text-xs text-dark-500 mt-1">
                                  {formatDate(step.timestamp)}
                                </p>
                              )}
                            </div>
                          )}

                          {isCurrentStep && canApprove && (
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-accent-500/20 text-accent-500 rounded animate-pulse">
                              待您审批
                            </span>
                          )}

                          {isCurrentStep && !canApprove && user && (
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-info-500/20 text-info-500 rounded">
                              等待{ROLE_NAMES[step.role]}审批
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {allApproved && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-4 bg-success-500/10 border border-success-500/30 rounded-xl text-center"
                >
                  <CheckCircle className="w-8 h-8 text-success-500 mx-auto mb-2" />
                  <p className="font-medium text-success-500">审批已完成</p>
                  <p className="text-sm text-dark-400 mt-1">
                    已批准调整燃烧参数或启动停炉检修
                  </p>
                </motion.div>
              )}

              {anyRejected && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-4 bg-danger-500/10 border border-danger-500/30 rounded-xl text-center"
                >
                  <XCircle className="w-8 h-8 text-danger-500 mx-auto mb-2" />
                  <p className="font-medium text-danger-500">审批已驳回</p>
                  <p className="text-sm text-dark-400 mt-1">请根据审批意见调整后重新申请</p>
                </motion.div>
              )}

              {canApprove && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-4 bg-dark-800/50 rounded-xl border border-white/5"
                >
                  <label className="text-sm text-dark-400 block mb-2">审批意见</label>
                  <textarea
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="请输入审批意见..."
                    className="w-full px-4 py-3 bg-dark-900 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50 transition-colors resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end gap-3 mt-4">
                    <button
                      onClick={() => handleApprove(false)}
                      disabled={submitting}
                      className="px-6 py-2.5 bg-danger-500/20 hover:bg-danger-500/30 text-danger-500 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2">
                        <XCircle className="w-4 h-4" />
                        驳回
                      </span>
                    </button>
                    <button
                      onClick={() => handleApprove(true)}
                      disabled={submitting}
                      className="px-6 py-2.5 bg-accent-500 hover:bg-accent-600 text-white rounded-lg transition-colors disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2">
                        <Send className="w-4 h-4" />
                        {submitting ? '提交中...' : '通过'}
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {alert.level === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-warning-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-warning-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-display font-semibold mb-2">一级预警处理</h3>
                  <p className="text-dark-300 mb-4">
                    一级预警已自动推送至值长，请在1小时内处理。若1小时内未改善，将自动升级为二级预警并启动三级审批流程。
                  </p>
                  <div className="p-4 bg-dark-800/50 rounded-xl">
                    <h4 className="font-medium mb-2">建议处理措施：</h4>
                    <ul className="text-sm text-dark-300 space-y-1">
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-accent-500" />
                        检查燃烧工况，调整一次风量和炉排速度
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-accent-500" />
                        检查烟气净化系统运行状态
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-accent-500" />
                        确认在线监测设备运行正常
                      </li>
                      <li className="flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-accent-500" />
                        做好记录，持续观察排放趋势
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">工厂概览</h3>
            <div
              className="cursor-pointer hover:bg-white/5 rounded-xl p-4 transition-colors -mx-2"
              onClick={() => navigate(`/factory/${factory.id}`)}
            >
              <p className="font-medium mb-2">{factory.name}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-dark-400">日处理能力</span>
                  <p className="font-medium">{factory.dailyCapacity} 吨</p>
                </div>
                <div>
                  <span className="text-dark-400">机组数量</span>
                  <p className="font-medium">{factory.unitCount} 台</p>
                </div>
                <div>
                  <span className="text-dark-400">排放达标率</span>
                  <p className="font-medium">{factory.complianceRate}%</p>
                </div>
                <div>
                  <span className="text-dark-400">设备可用率</span>
                  <p className="font-medium">{factory.availabilityRate}%</p>
                </div>
              </div>
              <p className="text-sm text-accent-500 mt-3 flex items-center gap-1">
                查看工厂详情 <ChevronRight className="w-4 h-4" />
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">预警处理进度</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-dark-400 text-sm">预警生成</span>
                <span className="text-success-500 text-sm flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  已完成
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-dark-400 text-sm">推送值长</span>
                <span className="text-success-500 text-sm flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  已完成
                </span>
              </div>
              {alert.level === 2 ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-dark-400 text-sm">升级二级预警</span>
                    <span className="text-success-500 text-sm flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      已完成
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-dark-400 text-sm">启动审批流程</span>
                    <span
                      className={`text-sm flex items-center gap-1 ${
                        allApproved ? 'text-success-500' : 'text-info-500'
                      }`}
                    >
                      {allApproved ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          已完成
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4" />
                          进行中 ({currentStepIndex}/3)
                        </>
                      )}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-dark-400 text-sm">等待处理</span>
                  <span className="text-warning-500 text-sm flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    处理中
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AlertDetail;
