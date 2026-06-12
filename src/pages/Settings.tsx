import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Bell,
  Shield,
  Database,
  Globe,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Save,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { EMISSION_THRESHOLDS } from '@/types';

const Settings: React.FC = () => {
  const { user } = useStore();

  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'thresholds' | 'system'>('account');
  const [showPassword, setShowPassword] = useState(false);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    email: user?.username + '@wastenergy.com',
    phone: '138****8888',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    pushAlerts: true,
    alertLevel: 2 as 1 | 2,
    dailyReport: true,
    weeklyReport: true,
  });

  const [thresholds, setThresholds] = useState({
    so2: EMISSION_THRESHOLDS.so2,
    nox: EMISSION_THRESHOLDS.nox,
    particulate: EMISSION_THRESHOLDS.particulate,
    availability: 85,
    duration: 10,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'account', label: '账户设置', icon: <User className="w-4 h-4" /> },
    { id: 'notifications', label: '通知设置', icon: <Bell className="w-4 h-4" /> },
    { id: 'thresholds', label: '阈值配置', icon: <Shield className="w-4 h-4" /> },
    { id: 'system', label: '系统信息', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-header"
      >
        <div>
          <h2 className="page-title">系统设置</h2>
          <div className="breadcrumb mt-1">
            <span>首页</span>
            <span>/</span>
            <span className="text-white/80">系统设置</span>
          </div>
        </div>

        {saved && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 px-4 py-2 bg-success-500/20 border border-success-500/30 rounded-lg"
          >
            <CheckCircle className="w-4 h-4 text-success-500" />
            <span className="text-sm text-success-500">设置已保存</span>
          </motion.div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-4"
        >
          <div className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-accent-500/20 text-accent-500 border border-accent-500/30'
                    : 'text-dark-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {tab.icon}
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {user && (
            <div className="mt-6 p-4 bg-dark-800/50 rounded-xl border border-white/5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-500 to-orange-600 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs text-dark-400">
                    {user.role === 'group' ? '集团管理员' :
                     user.role === 'region' ? '区域经理' :
                     user.role === 'factory' ? '厂长' :
                     user.role === 'shiftSupervisor' ? '值长' : '环保局'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3"
        >
          {activeTab === 'account' && (
            <div className="glass-card p-6 space-y-6">
              <h3 className="text-lg font-display font-semibold">账户设置</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-dark-400 mb-2">用户名</label>
                  <input
                    type="text"
                    value={user?.username || ''}
                    disabled
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm text-dark-400"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">显示名称</label>
                  <input
                    type="text"
                    value={user?.name || ''}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">邮箱</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">手机号码</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <h4 className="font-medium mb-4">修改密码</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative">
                    <label className="block text-sm text-dark-400 mb-2">当前密码</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.oldPassword}
                      onChange={e => setFormData({ ...formData, oldPassword: e.target.value })}
                      className="w-full px-4 py-2.5 pr-10 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-9 text-dark-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm text-dark-400 mb-2">新密码</label>
                    <input
                      type="password"
                      value={formData.newPassword}
                      onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                      className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-dark-400 mb-2">确认新密码</label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-accent-500 hover:bg-accent-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  保存设置
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass-card p-6 space-y-6">
              <h3 className="text-lg font-display font-semibold">通知设置</h3>

              <div className="space-y-4">
                {[
                  {
                    key: 'emailAlerts',
                    label: '邮件预警通知',
                    description: '接收预警信息邮件通知',
                  },
                  {
                    key: 'smsAlerts',
                    label: '短信预警通知',
                    description: '接收重要预警短信通知',
                  },
                  {
                    key: 'pushAlerts',
                    label: '系统推送通知',
                    description: '接收系统内实时推送通知',
                  },
                  {
                    key: 'dailyReport',
                    label: '每日运营报告',
                    description: '每日发送运营数据汇总',
                  },
                  {
                    key: 'weeklyReport',
                    label: '每周诊断报告',
                    description: '每周发送运营诊断报告',
                  },
                ].map(item => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 bg-dark-800/50 rounded-xl border border-white/5"
                  >
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-sm text-dark-400">{item.description}</p>
                    </div>
                    <button
                      onClick={() =>
                        setNotifications({
                          ...notifications,
                          [item.key]: !notifications[item.key as keyof typeof notifications],
                        })
                      }
                      className={`w-12 h-6 rounded-full transition-all ${
                        notifications[item.key as keyof typeof notifications]
                          ? 'bg-accent-500'
                          : 'bg-dark-700'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                          notifications[item.key as keyof typeof notifications]
                            ? 'translate-x-6'
                            : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10">
                <label className="block text-sm font-medium mb-3">预警级别通知</label>
                <div className="flex gap-4">
                  {[1, 2].map(level => (
                    <button
                      key={level}
                      onClick={() => setNotifications({ ...notifications, alertLevel: level as 1 | 2 })}
                      className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                        notifications.alertLevel === level
                          ? level === 2
                            ? 'bg-danger-500/20 border-danger-500'
                            : 'bg-warning-500/20 border-warning-500'
                          : 'bg-dark-800/50 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <p className="font-medium">
                        {level === 2 ? '二级及以上' : '全部预警'}
                      </p>
                      <p className="text-xs text-dark-400 mt-1">
                        {level === 2 ? '仅接收严重预警' : '接收所有级别预警'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-accent-500 hover:bg-accent-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  保存设置
                </button>
              </div>
            </div>
          )}

          {activeTab === 'thresholds' && (
            <div className="glass-card p-6 space-y-6">
              <h3 className="text-lg font-display font-semibold">阈值配置</h3>

              <div className="p-4 bg-warning-500/10 border border-warning-500/30 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-warning-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-warning-500">注意</p>
                  <p className="text-sm text-dark-300 mt-1">
                    修改阈值将影响系统预警判断，请谨慎操作。所有修改将记录在系统日志中。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    SO₂ 排放阈值 (mg/m³)
                  </label>
                  <input
                    type="number"
                    value={thresholds.so2}
                    onChange={e => setThresholds({ ...thresholds, so2: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                  <p className="text-xs text-dark-500 mt-1">国家标准：100 mg/m³</p>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    NOx 排放阈值 (mg/m³)
                  </label>
                  <input
                    type="number"
                    value={thresholds.nox}
                    onChange={e => setThresholds({ ...thresholds, nox: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                  <p className="text-xs text-dark-500 mt-1">国家标准：300 mg/m³</p>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    颗粒物排放阈值 (mg/m³)
                  </label>
                  <input
                    type="number"
                    value={thresholds.particulate}
                    onChange={e => setThresholds({ ...thresholds, particulate: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                  <p className="text-xs text-dark-500 mt-1">国家标准：30 mg/m³</p>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    设备可用率阈值 (%)
                  </label>
                  <input
                    type="number"
                    value={thresholds.availability}
                    onChange={e => setThresholds({ ...thresholds, availability: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                  <p className="text-xs text-dark-500 mt-1">低于此值将触发预警</p>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    超标持续时间 (分钟)
                  </label>
                  <input
                    type="number"
                    value={thresholds.duration}
                    onChange={e => setThresholds({ ...thresholds, duration: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-dark-800 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-accent-500/50"
                  />
                  <p className="text-xs text-dark-500 mt-1">连续超标此时间将触发预警</p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() =>
                    setThresholds({
                      so2: EMISSION_THRESHOLDS.so2,
                      nox: EMISSION_THRESHOLDS.nox,
                      particulate: EMISSION_THRESHOLDS.particulate,
                      availability: 85,
                      duration: 10,
                    })
                  }
                  className="px-6 py-2.5 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  恢复默认
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-accent-500 hover:bg-accent-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  保存设置
                </button>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="glass-card p-6 space-y-6">
              <h3 className="text-lg font-display font-semibold">系统信息</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-accent-500/20 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-accent-500" />
                    </div>
                    <div>
                      <p className="font-medium">系统版本</p>
                      <p className="text-xs text-dark-400">v2.4.1</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-400">发布时间</span>
                      <span>2024-01-15</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">更新时间</span>
                      <span>2024-01-20</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">构建号</span>
                      <span>2024012001</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-success-500/20 flex items-center justify-center">
                      <Database className="w-5 h-5 text-success-500" />
                    </div>
                    <div>
                      <p className="font-medium">数据状态</p>
                      <p className="text-xs text-success-500 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        运行正常
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-400">接入工厂</span>
                      <span>127 家</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">接入机组</span>
                      <span>386 台</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">数据更新</span>
                      <span className="text-success-500">5秒/次</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-info-500/20 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-info-500" />
                    </div>
                    <div>
                      <p className="font-medium">安全信息</p>
                      <p className="text-xs text-dark-400">访问控制正常</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-400">最后登录</span>
                      <span>2024-01-20 09:30</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">登录IP</span>
                      <span>192.168.1.***</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">会话状态</span>
                      <span className="text-success-500">活跃</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-dark-800/50 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-warning-500/20 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-warning-500" />
                    </div>
                    <div>
                      <p className="font-medium">系统告警</p>
                      <p className="text-xs text-warning-500">3 条待处理</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-400">活跃预警</span>
                      <span className="text-warning-500">8 个</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">待审批</span>
                      <span className="text-danger-500">2 个</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">系统消息</span>
                      <span>12 条</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <h4 className="font-medium mb-3">技术支持</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="p-3 bg-dark-800/50 rounded-lg">
                    <p className="text-dark-400">技术热线</p>
                    <p className="font-medium mt-1">400-888-8888</p>
                  </div>
                  <div className="p-3 bg-dark-800/50 rounded-lg">
                    <p className="text-dark-400">支持邮箱</p>
                    <p className="font-medium mt-1">support@wastenergy.com</p>
                  </div>
                  <div className="p-3 bg-dark-800/50 rounded-lg">
                    <p className="text-dark-400">在线客服</p>
                    <p className="font-medium mt-1">7×24 小时</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
