import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { ROLE_NAMES, type UserRole } from '@/types';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginAsRole, loading, error } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    }
  };

  const handleQuickLogin = (role: UserRole) => {
    loginAsRole(role);
    navigate('/dashboard');
  };

  const quickLoginRoles: UserRole[] = ['group', 'region', 'factory', 'shiftSupervisor', 'epa'];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-success-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent-500 to-warning-500 flex items-center justify-center"
            >
              <Zap className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="font-display text-3xl font-bold mb-2">智慧环卫监测平台</h1>
            <p className="text-dark-500">全国垃圾焚烧发电厂运营与排放监测分析系统</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 mb-8">
            <div>
              <label className="block text-sm font-medium mb-2 text-dark-400">用户名</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="请输入用户名"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-dark-400">密码</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-12"
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3 rounded-lg bg-danger-500/10 border border-danger-500/30 text-danger-500 text-sm"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 h-11"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  登录中...
                </>
              ) : (
                '登 录'
              )}
            </button>
          </form>

          <div className="border-t border-white/10 pt-6">
            <p className="text-center text-sm text-dark-500 mb-4">快速体验不同角色</p>
            <div className="grid grid-cols-2 gap-2">
              {quickLoginRoles.map((role, index) => (
                <motion.button
                  key={role}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  onClick={() => handleQuickLogin(role)}
                  className="px-4 py-2.5 bg-dark-800/50 hover:bg-dark-700/50 border border-white/10 hover:border-accent-500/30 rounded-lg text-sm font-medium transition-all duration-300 hover:shadow-lg hover:shadow-accent-500/5"
                >
                  {ROLE_NAMES[role]}
                </motion.button>
              ))}
            </div>
            <p className="text-center text-xs text-dark-600 mt-4">
              默认密码: 123456
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
