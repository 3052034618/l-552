import React, { useMemo, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  Download,
  FileSpreadsheet,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MapPin,
  Clock,
  DollarSign,
  Zap,
  Factory,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import {
  parseExcelFile,
  generateExcelTemplate,
  createSupplyPlan,
} from '@/utils/excel';
import type { SupplyPlan } from '@/types';
import { getFactoryById } from '@/data/factories';

const PlanManagement: React.FC = () => {
  const { addSupplyPlan, supplyPlans, getFilteredFactories, user } = useStore();

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SupplyPlan | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredFactories = useMemo(() => getFilteredFactories(), [getFilteredFactories]);
  const factoryIds = useMemo(
    () => new Set(filteredFactories.map(f => f.id)),
    [filteredFactories]
  );

  const userPlans = useMemo(
    () => supplyPlans.filter(p => factoryIds.has(p.factoryId)),
    [supplyPlans, factoryIds]
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const parsedData = await parseExcelFile(file);
      const plan = createSupplyPlan(parsedData);
      addSupplyPlan(plan);
      setSelectedPlan(plan);
    } catch (error) {
      setUploadError('文件解析失败，请检查文件格式');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDownloadTemplate = () => {
    const blob = generateExcelTemplate();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '月度垃圾供应计划模板.xlsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setUploadError('请上传Excel文件（.xlsx或.xls格式）');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const parsedData = await parseExcelFile(file);
      const plan = createSupplyPlan(parsedData);
      addSupplyPlan(plan);
      setSelectedPlan(plan);
    } catch (error) {
      setUploadError('文件解析失败，请检查文件格式');
    } finally {
      setUploading(false);
    }
  };

  const generateDemoPlan = () => {
    const factory = filteredFactories[0];
    if (!factory) return;

    const dailyWaste = Array.from({ length: 30 }, (_, i) => {
      const base = factory.todayWaste;
      const variance = (Math.random() - 0.5) * 300;
      const weekendFactor = (i % 7 === 5 || i % 7 === 6) ? 1.15 : 1;
      return Math.round((base + variance) * weekendFactor);
    });

    const plan = createSupplyPlan({
      factoryId: factory.id,
      month: '2024-01',
      dailyWaste,
    });

    addSupplyPlan(plan);
    setSelectedPlan(plan);
  };

  const displayPlan = selectedPlan || userPlans[0];

  const totalWaste = displayPlan?.dailyWaste.reduce((a, b) => a + b, 0) || 0;
  const totalGap = displayPlan?.predictedGap.filter(g => g > 0).reduce((a, b) => a + b, 0) || 0;
  const maxGap = Math.max(...(displayPlan?.predictedGap || [0]));
  const gapDays = displayPlan?.predictedGap.filter(g => g > 0).length || 0;

  const planFactory = displayPlan ? getFactoryById(displayPlan.factoryId) : null;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-header"
      >
        <div>
          <h2 className="page-title">月度计划管理</h2>
          <div className="breadcrumb mt-1">
            <span>首页</span>
            <span>/</span>
            <span className="text-white/80">月度计划管理</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadTemplate}
            className="px-4 py-2 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            下载模板
          </button>
          <button
            onClick={generateDemoPlan}
            className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white rounded-lg flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            生成示例计划
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <h3 className="text-lg font-display font-semibold mb-4">上传供应计划</h3>

            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/20 hover:border-accent-500/50 rounded-xl p-8 text-center cursor-pointer transition-all hover:bg-white/5"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />

              {uploading ? (
                <div className="flex flex-col items-center">
                  <RefreshCw className="w-12 h-12 text-accent-500 animate-spin mb-4" />
                  <p className="font-medium">正在解析文件...</p>
                </div>
              ) : (
                <>
                  <FileSpreadsheet className="w-12 h-12 text-accent-500 mx-auto mb-4" />
                  <p className="font-medium mb-1">点击或拖拽上传Excel文件</p>
                  <p className="text-sm text-dark-400">支持 .xlsx 和 .xls 格式</p>
                </>
              )}
            </div>

            {uploadError && (
              <div className="mt-4 p-3 bg-danger-500/10 border border-danger-500/30 rounded-lg flex items-center gap-2">
                <XCircle className="w-4 h-4 text-danger-500 flex-shrink-0" />
                <p className="text-sm text-danger-500">{uploadError}</p>
              </div>
            )}

            <div className="mt-4 p-3 bg-dark-800/50 rounded-lg">
              <h4 className="text-sm font-medium mb-2">文件格式说明：</h4>
              <ul className="text-xs text-dark-400 space-y-1">
                <li>• 第一列：工厂ID</li>
                <li>• 第二列：月份（如 2024-01）</li>
                <li>• 第三列：日期</li>
                <li>• 第四列：日垃圾供应量（吨）</li>
              </ul>
            </div>
          </motion.div>

          {userPlans.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-display font-semibold mb-4">历史计划</h3>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                {userPlans.map((plan, index) => {
                  const factory = getFactoryById(plan.factoryId);
                  const hasGap = plan.predictedGap.some(g => g > 0);

                  return (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.18 + index * 0.03 }}
                      onClick={() => setSelectedPlan(plan)}
                      className={`p-4 rounded-xl cursor-pointer transition-all ${
                        selectedPlan?.id === plan.id
                          ? 'bg-accent-500/20 border border-accent-500/30'
                          : 'bg-dark-800/50 border border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{factory?.name || '未知工厂'}</span>
                        {hasGap ? (
                          <span className="px-2 py-0.5 text-xs bg-warning-500/20 text-warning-500 rounded">
                            有缺口
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs bg-success-500/20 text-success-500 rounded">
                            能力充足
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-sm text-dark-400">
                        <span>{plan.month}</span>
                        <span className="flex items-center gap-1">
                          查看详情
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          {displayPlan && planFactory ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                <div className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-blue-500" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold">{totalWaste.toLocaleString()}</p>
                  <p className="text-sm text-dark-400">月度计划总量（吨）</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-danger-500/20 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-danger-500" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-danger-500">{gapDays}</p>
                  <p className="text-sm text-dark-400">缺口天数</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-warning-500/20 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-warning-500" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-warning-500">{maxGap.toLocaleString()}</p>
                  <p className="text-sm text-dark-400">最大缺口（吨）</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-info-500/20 flex items-center justify-center">
                      <Factory className="w-5 h-5 text-info-500" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold">{planFactory.dailyCapacity.toLocaleString()}</p>
                  <p className="text-sm text-dark-400">日处理能力（吨）</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="glass-card p-6"
              >
                <h3 className="text-lg font-display font-semibold mb-4">30天处置缺口预测</h3>

                <div className="relative h-[300px] mb-4">
                  <div className="absolute inset-0 flex items-end gap-1">
                    {displayPlan.dailyWaste.map((waste, index) => {
                      const gap = displayPlan.predictedGap[index];
                      const hasGap = gap > 0;
                      const maxValue = Math.max(...displayPlan.dailyWaste, planFactory.dailyCapacity) * 1.1;
                      const wasteHeight = (waste / maxValue) * 100;
                      const capacityHeight = (planFactory.dailyCapacity / maxValue) * 100;

                      return (
                        <div key={index} className="flex-1 flex flex-col items-center justify-end h-full">
                          <div className="w-full flex flex-col gap-0.5" style={{ height: `${wasteHeight}%` }}>
                            <div
                              className={`w-full rounded-t transition-all hover:opacity-80 ${
                                hasGap ? 'bg-danger-500' : 'bg-accent-500'
                              }`}
                              style={{ height: '100%' }}
                            />
                          </div>
                          {index % 5 === 0 && (
                            <span className="text-xs text-dark-500 mt-2">{index + 1}日</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div
                    className="absolute left-0 right-0 border-t-2 border-dashed border-success-500/50"
                    style={{
                      bottom: `${(planFactory.dailyCapacity / Math.max(...displayPlan.dailyWaste, planFactory.dailyCapacity) * 1.1) * 100}%`,
                    }}
                  >
                    <span className="absolute right-0 -top-5 text-xs text-success-500">
                      日处理能力 {planFactory.dailyCapacity}吨
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 bg-accent-500 rounded" />
                    <span className="text-dark-400">计划供应量</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 bg-danger-500 rounded" />
                    <span className="text-dark-400">超出处理能力</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-0.5 border-t-2 border-dashed border-success-500" />
                    <span className="text-dark-400">处理能力线</span>
                  </div>
                </div>
              </motion.div>

              {totalGap > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card p-6"
                >
                  <h3 className="text-lg font-display font-semibold mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-warning-500" />
                    推荐调运方案
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">调运来源</h4>
                      <div className="space-y-3">
                        {displayPlan.recommendedPlan.sourceFactories.map((source, index) => (
                          <motion.div
                            key={source.factoryId}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.35 + index * 0.05 }}
                            className="p-4 bg-dark-800/50 rounded-xl border border-white/5"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">{source.factoryName}</span>
                              <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-500 rounded">
                                {source.distance} km
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-dark-400">可调运量</span>
                              <span className="text-accent-500 font-medium">
                                {source.amount.toLocaleString()} 吨
                              </span>
                            </div>
                          </motion.div>
                        ))}

                        {displayPlan.recommendedPlan.sourceFactories.length === 0 && (
                          <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5 text-center">
                            <p className="text-dark-400">附近暂无可用调运资源</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-3">备用机组启动</h4>
                        <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5">
                          {displayPlan.recommendedPlan.standbyUnits.length > 0 ? (
                            <div className="space-y-2">
                              {displayPlan.recommendedPlan.standbyUnits.map((unit, index) => (
                                <div
                                  key={index}
                                  className="flex items-center justify-between"
                                >
                                  <span className="flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-warning-500" />
                                    {unit}
                                  </span>
                                  <span className="text-xs px-2 py-0.5 bg-warning-500/20 text-warning-500 rounded">
                                    建议启动
                                  </span>
                                </div>
                              ))}
                              <p className="text-xs text-dark-400 mt-2 pt-2 border-t border-white/5">
                                启动备用机组可增加约 300-500 吨/日处理能力
                              </p>
                            </div>
                          ) : (
                            <div className="text-center py-2">
                              <CheckCircle className="w-6 h-6 text-success-500 mx-auto mb-1" />
                              <p className="text-sm text-success-500">无需启动备用机组</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-3">方案评估</h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-dark-800/50 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                              <DollarSign className="w-3 h-3" />
                              预估成本
                            </div>
                            <p className="text-lg font-bold">
                              ¥{displayPlan.recommendedPlan.estimatedCost.toLocaleString()}
                            </p>
                          </div>
                          <div className="p-3 bg-dark-800/50 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2 text-dark-400 text-xs mb-1">
                              <Clock className="w-3 h-3" />
                              预计时长
                            </div>
                            <p className="text-lg font-bold">
                              {displayPlan.recommendedPlan.estimatedTime} 小时
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-warning-500/10 border border-warning-500/30 rounded-xl">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium text-warning-500">处置预警</p>
                            <p className="text-sm text-dark-300 mt-1">
                              预计本月有 {gapDays} 天超出处理能力，累计缺口约 {totalGap.toLocaleString()} 吨。
                              建议提前协调调运或启动备用机组，避免垃圾积压。
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {totalGap === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card p-8 text-center"
                >
                  <CheckCircle className="w-16 h-16 text-success-500 mx-auto mb-4" />
                  <h3 className="text-xl font-display font-semibold mb-2">处理能力充足</h3>
                  <p className="text-dark-400">
                    根据预测，本月供应计划在工厂处理能力范围内，无需额外调运或启动备用机组。
                  </p>
                </motion.div>
              )}
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-12 text-center"
            >
              <FileSpreadsheet className="w-16 h-16 text-dark-600 mx-auto mb-4" />
              <h3 className="text-xl font-display font-semibold mb-2">暂无计划数据</h3>
              <p className="text-dark-400 mb-6">
                请上传月度垃圾供应计划Excel文件，或点击"生成示例计划"查看功能演示
              </p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={handleDownloadTemplate}
                  className="px-6 py-2.5 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  下载模板
                </button>
                <button
                  onClick={generateDemoPlan}
                  className="px-6 py-2.5 bg-accent-500 hover:bg-accent-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  生成示例
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlanManagement;
